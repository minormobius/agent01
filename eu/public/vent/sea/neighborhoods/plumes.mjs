// Conservative integral plume calculation. Coordinates x,z on the bed, y up.
// Volume flux Q, vertical kinematic momentum M, buoyancy flux B, all SI.
import { geometry, water, outlets, backgrounds } from '../flow/model.mjs';
const { max, min, exp, floor, hypot, sqrt, cbrt, PI } = Math;
const kQ = 0.11,
  kM = sqrt((3 * kQ) / 4),
  entrain = (5 * kQ) / (3 * sqrt(kM));
export const flow = { quiet: backgrounds[0], swift: backgrounds[1], still: 0 };
const total = (xs, f) => xs.reduce((a, b) => a + f(b), 0);
function rise(p, h) {
  const { Q, M, B } = p;
  if (p.pure) {
    const z = p.age + h,
      q = kQ * cbrt(B) * z ** (5 / 3),
      m = kM * cbrt(B) ** 2 * z ** (4 / 3);
    p.age = z;
    p.Q = q;
    p.M = m;
  } else {
    const u = Q + 0.5 * h * entrain * sqrt(M),
      v = M + (0.5 * h * B * Q) / M;
    p.Q += h * entrain * sqrt(v);
    p.M += (h * B * u) / v;
  }
  return ((Q + p.Q) / (M + p.M)) * h;
}
const radius = (p) => p.Q / sqrt(PI * p.M);
function join(list, touch, events, y) {
  const n = list.length,
    parents = list.map((_, k) => k);
  const root = (i) => {
    while (parents[i] !== i) i = parents[i];
    return i;
  };
  let changed = false;
  const r = list.map(radius);
  for (let a = 0; a < n; a++)
    for (let b = 0; b < a; b++) {
      const v = list[a],
        w = list[b],
        d = touch * (r[a] + r[b]);
      if ((v.x - w.x) ** 2 + (v.z - w.z) ** 2 <= d * d) {
        parents[root(a)] = root(b);
        changed = true;
      }
    }
  if (!changed) return list;
  const groups = [];
  list.forEach((v, i) => (groups[root(i)] ??= []).push(v));
  const out = [];
  for (const g of groups)
    if (g) {
      if (g.length === 1) {
        out.push(g[0]);
        continue;
      }
      const Q = total(g, (v) => v.Q),
        M = total(g, (v) => v.M),
        B = total(g, (v) => v.B);
      const x = total(g, (v) => v.Q * v.x) / Q,
        z = total(g, (v) => v.Q * v.z) / Q;
      const ids = g.flatMap((v) => v.ids);
      events.push({ x, z, y, ids });
      out.push({ x, z, Q, M, B, ids, pure: false });
    }
  return out;
}
function spray(grid, x, z, w, spread) {
  const { dx, ny, nx, pump } = grid;
  const i = (x + 300) / dx - 0.5,
    j = (z + 100) / dx - 0.5,
    S = spread / dx,
    m = 1 / (2 * S * S);
  const a = max(0, Math.round(i - 3 * S)),
    b = min(nx - 1, Math.round(i + 3 * S)),
    c = max(0, Math.round(j - 3 * S)),
    d = min(ny - 1, Math.round(j + 3 * S));
  let denom = 0;
  for (let k = c; k <= d; k++)
    for (let q = a; q <= b; q++) denom += exp(-m * ((q - i) ** 2 + (j - k) ** 2));
  if (!denom) return false;
  for (let k = c; k <= d; k++)
    for (let q = a; q <= b; q++) pump[k * nx + q] += (w * exp(-m * ((q - i) ** 2 + (j - k) ** 2))) / denom;
  return true;
}
export function prepare(sim, year = 250, ny = 56) {
  const patch = outlets(sim, year).map((p) => ({ ...p, q: sim.frames[year][p.i].q }));
  const grid = geometry(sim.R.seed, patch, {}, ny);
  const sources = patch
    .filter((a) => a.W > 0)
    .map((a) => {
      const B = (1.315 * 0.00015 * a.W) / (1030 * 4000),
        Q = a.q / 1030000;
      const age = (Q / (kQ * cbrt(B))) ** 0.6;
      return {
        x: a.x,
        z: a.z,
        y: a.y + a.height,
        M: kM * cbrt(B) ** 2 * age ** (4 / 3),
        Q,
        B,
        age,
        pure: true,
        ids: [a.i],
      };
    })
    .sort((a, b) => a.y - b.y);
  if (sources.some((s) => s.y >= 30)) throw Error('lid below source');
  return { grid, patch, sources };
}
export function plume(
  pre,
  { speed = flow.quiet, touch = 1, step = 0.5, detail = false, pressure = false, angle = 0 } = {},
) {
  const { grid, patch, sources } = pre;
  const { nx, ny, dx, pump } = grid;
  const params = { speed, angle };
  pump.fill(0);
  const { U, V } = pre.flat
    ? {
        U: new Float32Array(nx * ny).fill(speed * Math.cos((angle * PI) / 180)),
        V: new Float32Array(nx * ny).fill(speed * Math.sin((angle * PI) / 180)),
      }
    : water(grid, params, false);
  let start = floor(sources[0].y / step) * step,
    idx = 0,
    entrained = 0,
    escaped = 0,
    drift = 0;
  const profiles = [],
    events = [];
  let active = [];
  for (let y = start; y < 30 - 1e-8; y += step) {
    const stop = min(y + step, 30);
    while (idx < sources.length && sources[idx].y < stop) active.push({ ...sources[idx++] });
    for (const p of active) {
      const h = stop - max(p.y ?? y, y),
        q = p.Q;
      const dt = rise(p, h),
        x = p.x,
        z = p.z;
      const node =
        max(0, min(nx - 1, floor((300 + x) / dx))) + nx * max(0, min(ny - 1, floor((100 + z) / dx)));
      p.x += dt * U[node];
      p.z += dt * V[node];
      const dv = p.Q - q;
      entrained += dv;
      if (pressure && !spray(grid, (x + p.x) / 2, (z + p.z) / 2, dv, max(1.4, dx * 0.65, radius(p) * 0.7)))
        escaped += dv;
      if (detail)
        p.trail = [x, max(y, p.y ?? y), z, p.x, stop, p.z, radius(p), p.ids.length, p.Q, p.ids[0]];
    }
    if (detail) for (const p of active) profiles.push(p.trail);
    if (touch) active = join(active, touch, events, stop);
  }
  if (idx !== sources.length) throw Error('dropped source');
  const qErr = Math.abs(total(active, (p) => p.Q) - entrained - total(sources, (p) => p.Q));
  const bErr = Math.abs(total(active, (p) => p.B) - total(sources, (p) => p.B));
  const incomingB = total(sources, (p) => p.B);
  const sizes = active.map((s) => s.ids.length);
  if (!(qErr < 1e-9 && bErr < 1e-12 && sizes.reduce((a, b) => a + b, 0) === sources.length))
    throw Error('plume conservation');
  const lids = active.map((s) => ({
    x: s.x,
    z: s.z,
    r: radius(s),
    q: s.Q,
    ids: s.ids,
    W: (s.B * 1030 * 4000) / (1.315 * 0.00015),
  }));
  const stats = {
    vents: sources.length,
    plumes: active.length,
    biggest: max(...sizes),
    largestShare: max(...active.map((s) => s.B)) / incomingB,
    joined: sources.length - sizes.filter((i) => i === 1).length,
    entrained,
    escaped,
    qErr,
    bErr,
  };
  const field = pressure ? water(grid, params, true) : null;
  if (field && Math.abs(field.up + escaped - entrained) > 1e-6) throw Error('layer closure');
  return { stats, lids, events, profiles, field };
}

// The near-mouth model initializes finite jets, then uses the terrace equations.
export { rise, radius, join };
