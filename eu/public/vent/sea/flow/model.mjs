// Horizontal transport in a steady layer beneath a level upper surface.
// Coordinates are metres (positive right, positive down on the map).
// H is thickness in m. Face flux is m³/s. Tracer is a fraction of one pulse.
import { height } from '../../field/field.mjs';
const { abs, min, max, hypot, exp, sqrt, cbrt, PI } = Math;
const array = (n) => new Float64Array(n);
const sum = (x) => x.reduce((a, b) => a + b, 0);
export const backgrounds = [0.0011746183255001504, 0.00835339691783396];
export const defaults = { speed: backgrounds[0], angle: 0, diffusion: 0.03, source: -1, flat: false };
export const hours = 24,
  framesPerHour = 4;
const average = (a, b) => (2 * a * b) / (a + b);

// The layer starts at the bed and ends at z=30 m in terrace coordinates.
// Hindrance from a mineral stack is a narrow Gaussian with its modeled height.
// The same normalized kernel spreads the entrainment and tracer source over cells.
export function geometry(seed, patches, opts = {}, ny = 80) {
  const nx = 3 * ny,
    n = nx * ny,
    dx = 200 / ny,
    depth = array(n),
    pump = array(n),
    pulse = array(n);
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      depth[j * nx + i] = opts.flat ? 30 : 30 - height((i + 0.5) * dx - 300, (j + 0.5) * dx - 100, seed);
    }
  for (const p of patches) {
    const cx = (p.x + 300) / dx - 0.5,
      cy = (p.z + 100) / dx - 0.5,
      spread = 4,
      range = Math.ceil((3 * spread) / dx);
    const cells = [];
    let norm = 0;
    for (let y = max(0, Math.round(cy) - range); y <= min(ny - 1, Math.round(cy) + range); y++) {
      for (let x = max(0, Math.round(cx) - range); x <= min(nx - 1, Math.round(cx) + range); x++) {
        const v = exp((-((x - cx) ** 2 + (y - cy) ** 2) * dx ** 2) / (2 * spread ** 2));
        cells.push([y * nx + x, v]);
        norm += v;
        if (!opts.flat) depth[y * nx + x] -= p.height * v;
      }
    }
    // Ideal pure plume, from the mouth to the lid. Count only entrained
    // ambient water. The original vent water is injected and rises locally.
    const rise = max(0, 30 - (opts.flat ? 0 : p.y + p.height));
    const buoyancy = (1.32 * 1.5e-4 * p.W) / (1000 * 4000);
    const lift = 0.11 * cbrt(buoyancy) * rise ** (5 / 3);
    const amount = opts.source === p.i ? 1 : opts.source >= 0 ? 0 : p.food;
    for (const [i, v] of cells) {
      pump[i] += (lift * v) / norm;
      pulse[i] += (amount * v) / norm;
    }
  }
  const weight = sum(pulse);
  if (!(weight > 0)) throw Error('Select an outlet that releases dye.');
  const volume = array(n);
  for (let i = 0; i < n; i++) {
    depth[i] = max(3, depth[i]);
    volume[i] = depth[i] * dx * dx;
    pulse[i] /= weight;
  }
  return { nx, ny, n, dx, volume, pump, pulse, depth };
}

export function outlets(sim, year) {
  return sim.R.sites.map(({ x, y, z, i }) => {
    const { W, food, height } = sim.frames[year][i];
    return { x, y, z, i, W, food, height };
  });
}

// Linear bottom drag balances the horizontal pressure gradient. Prescribe
// potential phi = -U·x on the perimeter; continuity fixes phi inside.
// The matrix is symmetric positive definite. Solve with diagonally
// preconditioned conjugate gradients. Only shared faces couple cells.
export function water(grid, params, lift = true) {
  const { nx, ny, n, depth: H, dx, pump } = grid;
  const u = params.speed * Math.cos((params.angle * PI) / 180),
    v = params.speed * Math.sin((params.angle * PI) / 180);
  const diag = array(n),
    east = array(n),
    south = array(n),
    rhs = array(n),
    phi = array(n),
    drain = array(n);
  for (let i = 0; i < n; i++) {
    const x = i % nx,
      y = Math.floor(i / nx),
      d = H[i];
    drain[i] = lift ? pump[i] : 0;
    phi[i] = -dx * ((x + 0.5 - nx / 2) * u + (y + 0.5 - ny / 2) * v);
    if (x < nx - 1) east[i] = average(d, H[i + 1]);
    if (y < ny - 1) south[i] = average(d, H[i + nx]);
    diag[i] =
      (x ? east[i - 1] : 2 * d) +
      (x < nx - 1 ? east[i] : 2 * d) +
      (y ? south[i - nx] : 2 * d) +
      (y < ny - 1 ? south[i] : 2 * d);
    rhs[i] =
      -drain[i] +
      2 *
        d *
        ((x ? 0 : phi[i] + u * dx * 0.5) +
          (x < nx - 1 ? 0 : phi[i] - u * dx * 0.5) +
          (y ? 0 : phi[i] + v * dx * 0.5) +
          (y < ny - 1 ? 0 : phi[i] - v * dx * 0.5));
  }
  const initial = phi.slice(),
    r = array(n),
    p = array(n),
    Ap = array(n);
  function apply(a) {
    for (let i = 0; i < n; i++)
      Ap[i] =
        diag[i] * a[i] -
        (i ? east[i - 1] * a[i - 1] : 0) -
        (i + 1 < n ? east[i] * a[i + 1] : 0) -
        (i >= nx ? south[i - nx] * a[i - nx] : 0) -
        (i + nx < n ? south[i] * a[i + nx] : 0);
  }
  apply(phi);
  let rho = 0;
  for (let i = 0; i < n; i++) {
    r[i] = rhs[i] - Ap[i];
    p[i] = r[i] / diag[i];
    rho += p[i] * r[i];
  }
  let iter = 0;
  const tol = max(1e-26, rho * 1e-19);
  while (rho > tol && iter++ < nx * 6) {
    apply(p);
    let den = 0;
    for (let i = 0; i < n; i++) den += p[i] * Ap[i];
    const alpha = rho / den;
    let next = 0;
    for (let i = 0; i < n; i++) {
      phi[i] += alpha * p[i];
      r[i] -= alpha * Ap[i];
      next += (r[i] * r[i]) / diag[i];
    }
    const beta = next / rho;
    for (let i = 0; i < n; i++) p[i] = r[i] / diag[i] + beta * p[i];
    rho = next;
  }
  const U = new Float32Array(n),
    V = new Float32Array(n);
  const right = array(n),
    down = array(n),
    edge = array(n);
  let incoming = 0,
    outgoing = 0,
    residual = 0;
  for (let i = 0; i < n; i++) {
    const x = i % nx,
      y = Math.floor(i / nx),
      d = H[i],
      P = initial[i];
    const L = x ? -right[i - 1] : 2 * d * (phi[i] - P - u * dx * 0.5);
    const T = y ? -down[i - nx] : 2 * d * (phi[i] - P - v * dx * 0.5);
    const R = (right[i] = x === nx - 1 ? 2 * d * (phi[i] - P + u * dx * 0.5) : east[i] * (phi[i] - phi[i + 1]));
    const B = (down[i] =
      y === ny - 1 ? 2 * d * (phi[i] - P + v * dx * 0.5) : south[i] * (phi[i] - phi[i + nx]));
    U[i] = (R - L) / (2 * dx * d);
    V[i] = (B - T) / (2 * dx * d);
    residual = max(residual, abs(L + R + T + B + drain[i]));
    const record = (f) => {
      if (f > 0) {
        edge[i] += f;
        outgoing += f;
      } else incoming -= f;
    };
    if (x === 0) record(L);
    if (y === 0) record(T);
    if (x === nx - 1) record(R);
    if (y === ny - 1) record(B);
  }
  const up = sum(drain);
  if (residual > 1e-7 || abs(incoming - outgoing - up) > 1e-5) throw Error('Water balance did not converge.');
  return { U, V, drain, right, down, edge, up, incoming, outgoing, residual, iter };
}

// Transfer coefficients for each internal face combine upwind advection and
// Fickian diffusion. No dye re-enters from outside. Boundary diffusion is zero.
// Step size limits total mass loss from any one cell to 85% per substep.
export function transport(grid, flow, K, record = true, target = null, filter = null) {
  const { nx, n, volume, depth } = grid,
    { right, down, drain, edge } = flow;
  const loss = array(n),
    E = array(n),
    W = array(n),
    S = array(n),
    N = array(n);
  function connect(i, j, f, a, b) {
    const mixing = K * average(depth[i], depth[j]);
    a[i] = (max(0, f) + mixing) / volume[i];
    b[j] = (max(0, -f) + mixing) / volume[j];
    loss[i] += a[i];
    loss[j] += b[j];
  }
  let fastest = 0;
  for (let i = 0; i < n; i++) {
    if (i % nx !== nx - 1) connect(i, i + 1, right[i], E, W);
    if (i + nx < n) connect(i, i + nx, down[i], S, N);
    loss[i] += (drain[i] + edge[i]) / volume[i];
    fastest = max(fastest, loss[i]);
  }
  const interval = 3600 / framesPerHour,
    steps = max(1, Math.ceil((interval * fastest) / 0.85)),
    dt = interval / steps;
  // Optional first-order food removal. Each intercepted parcel is debited once.
  const uptake = filter && filter.rate.map(rate => -Math.expm1(-dt * rate));
  let m = grid.pulse.slice(),
    next = array(n),
    lifted = 0,
    exited = 0,
    arrived = 0,
    intercepted = 0,
    error = 0;
  const budget = [],
    history = record ? new Float32Array((hours * framesPerHour + 1) * n) : null;
  for (let t = 0; t <= hours * framesPerHour; t++) {
    let left = 0,
      peak = 0,
      px = 0,
      py = 0;
    for (let i = 0; i < n; i++) {
      left += m[i];
      px += m[i] * ((i % nx) + 0.5);
      py += m[i] * (Math.floor(i / nx) + 0.5);
      const conc = m[i] / volume[i];
      peak = max(peak, conc);
      if (record) history[t * n + i] = conc;
    }
    error = max(error, abs(left + arrived + intercepted + lifted + exited - 1));
    budget.push({
      h: t / framesPerHour,
      left,
      lifted,
      arrived,
      intercepted,
      exited,
      peak,
      x: left ? (px * grid.dx) / left - 300 : 0,
      z: left ? (py * grid.dx) / left - 100 : 0,
    });
    if (t === hours * framesPerHour) break;
    for (let tick = 0; tick < steps; tick++) {
      for (let i = 0; i < n; i++) {
        const incoming =
          (i ? E[i - 1] * m[i - 1] : 0) +
          (i + 1 < n ? W[i + 1] * m[i + 1] : 0) +
          (i >= nx ? S[i - nx] * m[i - nx] : 0) +
          (i + nx < n ? N[i + nx] * m[i + nx] : 0);
        next[i] = m[i] * (1 - dt * loss[i]) + dt * incoming;
        const out = (dt * m[i]) / volume[i];
        if (target && target[i]) {
          arrived += next[i];
          next[i] = 0;
        }
        if (uptake && uptake[i]) {
          const bite = next[i] * uptake[i];
          filter.taken[i] += bite;
          next[i] -= bite;
          intercepted += bite;
        }
        lifted += out * drain[i];
        exited += out * edge[i];
      }
      const swap = m;
      m = next;
      next = swap;
    }
  }
  if (!(error < 1e-8)) throw Error('Tracer inventory failed.');
  return { budget, history, error, steps };
}
export function experiment(seed, patches, opts = {}, ny = 80) {
  const params = { ...defaults, ...opts };
  const grid = geometry(seed, patches, params, ny);
  return [true, false].map((on) => {
    const flow = water(grid, params, on);
    const { U, V, up, incoming, outgoing, residual } = flow;
    return {
      nx: grid.nx,
      ny: grid.ny,
      U,
      V,
      up,
      incoming,
      outgoing,
      residual,
      ...transport(grid, flow, params.diffusion),
    };
  });
}
