import { rad, steps, clip, track, flat, column, summarize, sigma, sunlight } from './thermal.mjs';
import { index, attrition } from './globe.mjs';
// The patch uses the walker's east / south frame with sample centers at the vertices.
export const span = 97,
  directions = 48,
  reach = 64;
export const center = (span * span - 1) / 2;
const tau = 2 * Math.PI;
export function settings(params) {
  const q = Object.fromEntries(params);
  const val = (k, lo, hi, fallback) => (Number.isFinite(+q[k]) ? clip(+q[k], lo, hi) : fallback);
  return {
    eclipse: q.eclipse !== '0',
    feedback: q.feedback === '1',
    bias: val('bias', -0.08, 0.08, 0),
    factor: val('factor', 0.5, 1.5, 1),
    dose: val('dose', 0.25, 4, 1),
    spacing: q.spacing === '30' ? 30 : 2,
    ir: val('ir', 0, 1, 1),
    heat: val('heat', 0.005, 0.2, 0.05),
  };
}
export function encode(opts) {
  const { eclipse, feedback, bias, factor, dose, spacing, heat } = opts;
  return {
    eclipse: +eclipse,
    feedback: +feedback,
    bias,
    factor,
    dose,
    spacing,
    heat,
    ...(opts.ir < 1 ? { ir: opts.ir } : {}),
  };
}
// A tracer accounting exercise, evolving a 10 um surface layer for 100
// Earth years under the prior flux. Retain the nonvolatile component
// as H2O leaves. Buried material carries away the surface mix.
export function skin(loss, arrival, dose) {
  const net = arrival - loss - attrition(dose),
    depth = 10,
    years = 100;
  const salt =
    net > 0 ? 0.02 * Math.exp((-net * years) / depth) : Math.min(0.25, 0.02 * (1 - (net * years) / depth));
  // Mix incoming molecules into a fixed depth. Replacement by exposed
  // substrate dilutes this tracer when removal exceeds deposition.
  const turnover = Math.max(arrival, loss + attrition(dose));
  const fresh = turnover ? (arrival / turnover) * -Math.expm1((-turnover * years) / depth) : 0;
  // Gross thermally exchanged thickness relative to a 100 um grain.
  // A proxy for opportunities to sinter, not a measured grain growth law.
  const neck = 1 - Math.exp((-loss * years) / 100);
  return { net, salt, fresh, neck };
}
function rays() {
  const beams = [];
  for (let i = 0; i < directions; i++) {
    const angle = (tau * i) / directions,
      dx = Math.sin(angle),
      dz = -Math.cos(angle);
    const path = [];
    for (let r = 1; r <= reach; r += r < 12 ? 1 : r < 30 ? 2 : 3) {
      const a = dx * r,
        b = dz * r,
        x = Math.floor(a),
        z = Math.floor(b);
      path.push([x, z, a - x, b - z, r]);
    }
    beams.push({ path, dx, dz });
  }
  return beams;
}
const beams = rays();
export function elevations(model, x, z, spacing) {
  const margin = reach + 2,
    w = span + 2 * margin,
    mid = (w - 1) / 2;
  const heights = new Float32Array(w * w);
  for (let j = 0; j < w; j++)
    for (let i = 0; i < w; i++)
      heights[j * w + i] = model.ground(x + (i - mid) * spacing, z + (j - mid) * spacing);
  return { w, margin, heights, spacing };
}
export function horizon(grid, id, angles) {
  const { w, margin, heights: h, spacing } = grid;
  const k = margin * (w + 1) + Math.floor(id / span) * w + (id % span);
  const sx = (h[k - 1] - h[k + 1]) / (2 * spacing),
    sz = (h[k - w] - h[k + w]) / (2 * spacing);
  const ny = 1 / Math.hypot(sx, sz, 1),
    nx = sx * ny,
    nz = sz * ny;
  let sky = 0;
  for (let j = 0; j < directions; j++) {
    let slope = 0;
    const { path, dx, dz } = beams[j];
    for (const [x, z, u, v, r] of path) {
      const n = k + x + w * z;
      const dh =
        (1 - v) * ((1 - u) * h[n] + u * h[n + 1]) + v * ((1 - u) * h[n + w] + u * h[n + w + 1]) - h[k];
      slope = Math.max(slope, dh / (spacing * r));
    }
    angles[j] = Math.atan(slope) / rad;
    // Integral of projected solid angle from the local horizon to the zenith.
    const dot = nx * dx + nz * dz,
      beta = Math.atan(Math.max(slope, -dot / ny));
    sky += 0.5 * ny * Math.cos(beta) ** 2 + dot * (Math.PI / 4 - beta / 2 - Math.sin(2 * beta) / 4);
  }
  angles[directions] = angles[0];
  return { nx, ny, nz, height: h[k], view: clip((2 * sky) / directions) };
}
export function lighting(normal, angles, sun) {
  if (sun.up <= 0) return 0;
  const a = (sun.az * directions) / 360,
    k = Math.floor(a),
    u = a - k;
  if (sun.el < angles[k] * (1 - u) + angles[k + 1] * u) return 0;
  return Math.max(0, sun.east * normal.nx + sun.up * normal.ny - sun.north * normal.nz);
}
export function context(world, lat, lon, opts) {
  const k = index(lat, lon);
  return {
    lat,
    lon,
    opts,
    albedo: clip(world.albedo[k] + opts.bias, 0.3, 0.9),
    gamma: world.gamma[k] * opts.factor,
    dose: world.dose[k] * opts.dose,
    arrival: world.arrival[k],
    mapped: !!world.mapped[k],
  };
}
export function setup(p) {
  const { lat, lon, opts, albedo, gamma, dose } = p;
  const suns = track(lat, lon, opts.eclipse);
  const ref = flat(suns, albedo, gamma, opts.heat, dose);
  const thermal = Float64Array.from(ref.series, (v) => 0.9 * sigma * v ** 4 * (opts.ir ?? 1));
  return { ...p, suns, ref, thermal, solve: column(gamma) };
}
export function forcing(ctx, angles, normal, flux) {
  let shadow = 0,
    direct = 0,
    daylight = 0;
  for (let j = 0; j < steps; j++) {
    const sun = ctx.suns[j],
      q = lighting(normal, angles, sun);
    if (sun.up > 1e-8) {
      daylight++;
      if (q < 1e-8) shadow++;
    }
    flux[j] = sunlight * q * sun.sun;
    direct += flux[j];
  }
  return { shade: shadow / (daylight || 1), sunlight: direct / steps };
}
export function sample(ctx, flux, view, output = new Float32Array(steps), q = new Float64Array(steps)) {
  const { albedo, gamma, dose, opts, thermal } = ctx;
  const arrival = ctx.arrival * view;
  function solve(a, g) {
    for (let j = 0; j < steps; j++) q[j] = opts.heat + (1 - a) * flux[j] + (1 - view) * thermal[j];
    const m = summarize((g === gamma ? ctx.solve : column(g))(q, output), dose);
    return { ...m, ...skin(m.loss, arrival, dose), albedo: a, gamma: g, arrival };
  }
  const initial = solve(albedo, gamma);
  if (!opts.feedback) return initial;
  // One bounded sensitivity step. The patch exchanges water with the fixed
  // planetary reservoir. These response coefficients are exploratory.
  const a = clip(
    albedo + 0.05 * initial.fresh - 0.35 * (initial.salt - 0.02) - 0.025 * initial.neck,
    0.3,
    0.9,
  );
  const g = gamma * (1 + 0.25 * initial.neck - 0.12 * initial.fresh);
  return solve(a, g);
}
export function patch(grid, p, onProgress = () => {}) {
  const ctx = setup(p),
    n = span * span;
  const out = { ctx: p, span, series: new Float32Array(n * steps), light: new Uint8Array(n * steps) };
  const fields = [
    'height',
    'view',
    'shade',
    'sunlight',
    'albedo',
    'gamma',
    'high',
    'low',
    'mean',
    'loss',
    'net',
    'arrival',
    'crystal',
    'fresh',
    'sinter',
    'neck',
    'salt',
    'err',
  ];
  for (const field of fields) out[field] = new Float32Array(n);
  const flux = new Float64Array(steps),
    q = new Float64Array(steps),
    angles = new Float64Array(directions + 1);
  for (let i = 0; i < n; i++) {
    const normal = horizon(grid, i, angles);
    const light = forcing(ctx, angles, normal, flux);
    for (let j = 0; j < steps; j++) out.light[i * steps + j] = Math.round((255 * flux[j]) / sunlight);
    const m = sample(ctx, flux, normal.view, out.series.subarray(i * steps, (i + 1) * steps), q);
    const record = { ...normal, ...light, ...m };
    for (const key of fields) out[key][i] = record[key];
    if (i % (span * 10) === 0) onProgress(i / n);
  }
  return out;
}
// Re-solve the selected point at all combinations of plausible offsets.
// Values bracket assumptions. They are not a confidence interval.
export function sensitivity(grid, p, id) {
  const angles = new Float64Array(directions + 1),
    normal = horizon(grid, id, angles);
  const flux = new Float64Array(steps),
    bounds = [];
  for (const da of [-0.03, 0, 0.03])
    for (const mult of [0.75, 1, 1.25]) {
      const ctx = setup({ ...p, albedo: clip(p.albedo + da, 0.3, 0.9), gamma: p.gamma * mult });
      forcing(ctx, angles, normal, flux);
      const series = new Float32Array(steps);
      bounds.push({ ...sample(ctx, flux, normal.view, series), series });
    }
  const ref = setup(p);
  forcing(ref, angles, normal, flux);
  return { bounds, reference: ref.ref, angles, flux };
}
