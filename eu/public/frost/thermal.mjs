// Equinoctial sensitivity experiment. SI internally except angles in degrees,
// thermal exchange in micrometers of compact ice per Earth year.
export const day = 3.551181 * 86400,
  year = 365.25 * 86400,
  rad = Math.PI / 180,
  density = 920;
export const steps = 144,
  sunlight = 1361 / 5.2 ** 2,
  sigma = 0.9 * 5.670374419e-8;
export const clip = (x, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));
export const wrap = (a, n = 360) => ((a % n) + n) % n;
export const eclipseRadius = Math.asin(71492 / 671100) / rad;
const latent = (2.83e6 * density * 1e-6) / year;
// IAPWS 2011 Eq. 6, ice Ih. Below 50 K thermal emission of water is negligible.
export function pressure(t) {
  if (t < 50) return 0;
  const v = t / 273.16;
  return (
    611.657 *
    Math.exp(
      (-21.2144006 * v ** 0.00333333333 + 27.3203819 * v ** 1.20666667 - 6.1059813 * v ** 1.70333333) / v,
    )
  );
}
export function lift(t) {
  return (pressure(t) * year * 1e6) / (density * Math.sqrt(2 * Math.PI * 461.52 * t));
}
// Cache to 0.01 K for the inner iteration.
const vapor = Float64Array.from({ length: 22001 }, (_, i) => (i ? lift(i / 100) : 0));
const rate = (t) => vapor[clip(Math.round(100 * t), 0, 22000)];
export function sky(lat, lon, phase, eclipse = true, width = 0) {
  // Phase zero is mid-eclipse, with the Sun over the sub-Jovian meridian.
  const h = (phase + lon) * rad,
    p = lat * rad;
  const east = -Math.sin(h),
    north = -Math.sin(p) * Math.cos(h),
    up = Math.cos(p) * Math.cos(h);
  const offset = Math.abs(wrap(phase + 180) - 180);
  const sun = eclipse ? (width ? clip(0.5 + (offset - eclipseRadius) / width) : +(offset > eclipseRadius)) : 1;
  return {
    east,
    north,
    up,
    sun,
    az: wrap(Math.atan2(east, north) / rad),
    el: Math.asin(clip(up, -1, 1)) / rad,
    hour: wrap(12 + (phase + lon) / 15, 24),
  };
}
export function track(lat, lon, eclipse = true, n = steps) {
  return Array.from({ length: n }, (_, i) => sky(lat, lon, (i * 360) / n, eclipse, 360 / n));
}
// Finite volumes in diurnal skin depths. Capacity per unit area is
// Gamma sqrt(P/pi) dz, interface conductance is Gamma sqrt(pi/P)/dz.
// Zero steady gradient at depth. Add the small constant internal flux
// at the boundary after subtracting its conductive steady profile.
export function column(gamma, n = steps, refine = 1) {
  const widths = [];
  let depth = 0;
  for (let dz = 0.14; depth < 7; dz *= 1.35) {
    depth += dz;
    for (let k = 0; k < refine; k++) widths.push(dz / refine);
  }
  const N = widths.length;
  const list = () => new Float64Array(N + 1),
    cap = list(),
    k = list(),
    a = list(),
    b = list(),
    c = list(),
    u = list(),
    t = list();
  const scale = gamma * Math.sqrt(Math.PI / day);
  for (let i = 1; i <= N; i++) {
    cap[i] = ((scale * n) / Math.PI) * widths[i - 1];
    k[i - 1] = (scale * 2) / (widths[i - 1] + (i > 1 ? widths[i - 2] : 0));
  }
  // Eliminate the lower nodes of the backward Euler system once.
  for (let i = N; i > 0; i--) {
    const inv = 1 / (cap[i] + k[i - 1] + (i < N ? k[i] * (1 - a[i + 1]) : 0));
    a[i] = k[i - 1] * inv;
    b[i] = cap[i] * inv;
    c[i] = k[i] * inv;
  }
  const g = k[0] * (1 - a[1]);
  return function solve(input, out = new Float32Array(n), passes = 10) {
    let total = 0;
    for (const q of input) total += q;
    const mean = total / n,
      Teq = (mean / sigma) ** 0.25;
    t.fill(Teq);
    let T = Teq,
      err = 0;
    for (let loop = 0; loop < passes; loop++) {
      let tsum = 0,
        energy = 0;
      for (let j = 0; j < n; j++) {
        u[N] = b[N] * t[N];
        for (let i = N - 1; i > 0; i--) u[i] = b[i] * t[i] + c[i] * u[i + 1];
        const rhs = input[j] + k[0] * u[1];
        // Solve the nonlinear massless surface boundary, including latent cooling.
        for (let k = 0; k < 3; k++) {
          const r = sigma * T * T * T,
            loss = latent * rate(T);
          T -= (T * (r + g) + loss - rhs) / (4 * r + g + (loss * 6100) / (T * T));
        }
        t[0] = T;
        for (let i = 1; i <= N; i++) t[i] = a[i] * t[i - 1] + u[i];
        tsum += T;
        energy += sigma * T * T * T * T + latent * rate(T);
        out[j] = T;
      }
      err = energy / n - mean;
      // In the periodic state every layer has the same mean. Remove
      // the slowly decaying deep offset during spin-up.
      if (loop < passes - 1) {
        const offset = tsum / n - t[N];
        for (let i = 1; i <= N; i++) t[i] += offset;
      }
    }
    return { series: out, err };
  };
}
// Optical ice order. A first-order laboratory annealing approximation
// competes with an assumed ion dose. Solve the periodically repeated day.
export function summarize({ series, err }, dose = 1) {
  let high = -Infinity,
    low = Infinity,
    loss = 0,
    sinter = 0,
    mean = 0;
  const dt = day / series.length,
    damage = dose / (15 * 86400);
  let offset = 0,
    slope = 1,
    area = 0,
    weight = 0;
  for (const t of series) {
    low = Math.min(low, t);
    high = Math.max(high, t);
    loss += rate(t);
    mean += t;
    sinter += +(t >= 115);
    const thermal = Math.exp(-5370 / t) / 9.54e-14;
    const z = (thermal + damage) * dt;
    if (!z) {
      area += offset;
      weight += slope;
      continue;
    }
    const eq = thermal / (thermal + damage),
      step = -Math.expm1(-z);
    area += eq + ((offset - eq) * step) / z;
    weight += (slope * step) / z;
    slope *= 1 - step;
    offset += (eq - offset) * step;
  }
  const initial = slope < 1 ? offset / (1 - slope) : 0;
  return {
    high,
    low,
    loss: loss / series.length,
    mean: mean / series.length,
    sinter: sinter / series.length,
    crystal: (area + weight * initial) / series.length,
    err,
  };
}
export function flat(suns, albedo, gamma, heat = 0.05, dose = 1, passes = 10, refine = 1) {
  const q = Float64Array.from(suns, (s) => heat + sunlight * (1 - albedo) * Math.max(0, s.up) * s.sun);
  const sol = column(gamma, q.length, refine)(q, undefined, passes);
  return { ...summarize(sol, dose), series: sol.series };
}
