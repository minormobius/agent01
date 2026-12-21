// Reduced-order experiment for a disrupted patch of ice. Units are SI,
// except angles on the map in degrees and block coordinates in kilometres.
const pi = Math.PI,
  rad = pi / 180,
  yr = 31557600,
  g = 1.315,
  rho = 917,
  R = 1560800;
export const center = [9, 87],
  count = 139,
  duration = 100000 * yr;
export const fractions = [0.03, 0.06, 0.12, 0.2, 0.32, 0.5, 1];
export const logEtas = Array.from({ length: 15 }, (_, i) => 15.5 + i * 0.25);
export const targets = { moved: 0.78, rotated: 0.81, angle: 11 };
export function local(lat, lon) {
  return [
    ((((lon - center[1] + 540) % 360) - 180) * R * rad * Math.cos(center[0] * rad)) / 1000,
    ((lat - center[0]) * R * rad) / 1000,
  ];
}
export function coords(x, y) {
  return [center[0] + (1000 * y) / (R * rad), center[1] + (1000 * x) / (R * rad * Math.cos(center[0] * rad))];
}
// Linear eccentricity tide. On the sphere U/(n²R²e) = r'Br.
// Its covariant Hessian restricted to the tangent plane is 2(Bt - (r'Br)I).
export function stress(lat, lon, phase, ecc = 0.0094) {
  const p = lat * rad,
    l = lon * rad,
    a = Math.cos(phase),
    b = Math.sin(phase);
  const east = [-Math.sin(l), Math.cos(l), 0],
    north = [-Math.sin(p) * Math.cos(l), -Math.sin(p) * Math.sin(l), Math.cos(p)];
  const up = [Math.cos(p) * Math.cos(l), Math.cos(p) * Math.sin(l), Math.sin(p)];
  function B(x, y) {
    return a * (3 * x[0] * y[0] - 1.5 * (x[1] * y[1] + x[2] * y[2])) + 3 * b * (x[0] * y[1] + x[1] * y[0]);
  }
  const h = 1.2,
    L = 0.3,
    nu = 0.33,
    E = 9e9;
  const common = (h - 2 * L) * B(up, up);
  const ee = common + 2 * L * B(east, east),
    nn = common + 2 * L * B(north, north);
  const F = ((E / (1 - nu * nu)) * ((2 * pi) / (3.551181 * 86400)) ** 2 * R * ecc) / g;
  return [F * (ee + nu * nn), F * (nn + nu * ee), F * (1 - nu) * 2 * L * B(east, north)];
}

export function tracers(seed = 1610) {
  function u() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const trial = [];
  for (let k = 0; k < 144; k++) {
    if ([0, 11, 132, 143, 137].includes(k)) continue;
    const x = (((k % 12) - 5.5 + 0.28 * (u() - 0.5)) * 100) / 12;
    const y = ((Math.floor(k / 12) - 5.5 + 0.28 * (u() - 0.5)) * 100) / 12;
    const a = pi * u();
    trial.push({
      x,
      y,
      r: 2 + 1.8 * u(),
      a,
      c: Math.cos(a),
      s: Math.sin(a),
      p1: 0.4 + 1.2 * u(),
      p2: 0.4 + 1.2 * u(),
      soft: 10 ** (u() - 0.5),
    });
  }
  return trial;
}
// Exact signed cycle integral. At each of the two pressure cutoffs,
// break [0,2pi] where a contact opens or a yield threshold is crossed.
// The 64-point pilot is retained for quadrature sensitivity tests.
export function average(normal, shear, P) {
  const [a, b] = normal,
    [c, d] = shear;
  function integral(sign) {
    const u = sign * c + 0.45 * a,
      v = sign * d + 0.45 * b,
      k = 5000 + 0.45 * P;
    const cuts = [0, 2 * pi];
    function roots(x, y, z) {
      const magnitude = Math.hypot(x, y);
      if (magnitude <= z) return;
      const arg = Math.atan2(y, x),
        delta = Math.acos(z / magnitude);
      cuts.push((arg + delta + 2 * pi) % (2 * pi), (arg - delta + 2 * pi) % (2 * pi));
    }
    roots(a, b, P);
    roots(u, v, k);
    cuts.sort((x, y) => x - y);
    let sum = 0;
    for (let i = 1; i < cuts.length; i++) {
      const start = cuts[i - 1],
        end = cuts[i],
        mid = 0.5 * (start + end),
        x = Math.cos(mid),
        y = Math.sin(mid);
      if (a * x + b * y < P && u * x + v * y > k)
        sum +=
          u * (Math.sin(end) - Math.sin(start)) - v * (Math.cos(end) - Math.cos(start)) - k * (end - start);
    }
    return sum / (2 * pi);
  }
  return integral(1) - integral(-1);
}
// Two opposing faults bound each independent block. Apply a simple Coulomb
// slider only during compressive contact. A perfectly symmetric pair has
// zero translational bias, but can exert a couple.
export function contact(block, pressure, steps = 0, ecc = 0.0094) {
  const { x, y, c, s, p1, p2 } = block;
  const [lat, lon] = coords(x, y);
  const [A, B, C] = stress(lat, lon, 0, ecc),
    [D, E, F] = stress(lat, lon, pi / 2, ecc);
  const P = rho * g * 300 * pressure;
  if (!steps) {
    const normal = [c * c * A + s * s * B + 2 * c * s * C, c * c * D + s * s * E + 2 * c * s * F];
    const shear = [c * s * (B - A) + (c * c - s * s) * C, c * s * (E - D) + (c * c - s * s) * F];
    const right = average(normal, shear, P * p1),
      left = average(normal, shear, P * p2);
    return { net: (right - left) / 2, couple: (right + left) / 2, peak: Math.hypot(...shear) };
  }
  function slip(load, tau) {
    return load <= 0 ? 0 : Math.sign(tau) * Math.max(0, Math.abs(tau) - 5000 - 0.45 * load);
  }
  let net = 0,
    couple = 0,
    peak = 0;
  for (let k = 0; k < steps; k++) {
    const a = ((k + 0.5) * 2 * pi) / steps,
      co = Math.cos(a),
      si = Math.sin(a);
    const ee = A * co + D * si,
      nn = B * co + E * si,
      en = C * co + F * si;
    const normal = c * c * ee + s * s * nn + 2 * c * s * en;
    const shear = c * s * (nn - ee) + (c * c - s * s) * en;
    const right = slip(P * p1 - normal, shear),
      left = slip(P * p2 - normal, shear);
    net += right - left;
    couple += right + left;
    peak = Math.max(peak, Math.abs(shear));
  }
  return { net: net / (2 * steps), couple: couple / (2 * steps), peak };
}
export function population(seed = 1610, steps = 0, ecc = 0.0094) {
  return tracers(seed).map((b) => ({ ...b, contacts: fractions.map((p) => contact(b, p, steps, ecc)) }));
}
// 5 by 5 stencil around 9 N, 87 E. Central differences at the inner
// nine ocean centres. The upper current contributes to exchange and drag.
export function field(world, mode = 'full') {
  const { cells, ice } = world;
  const localHeat = mode !== 'uniform',
    currents = localHeat && mode !== 'still';
  const drag = currents && mode !== 'noDrag';
  const lid = cells.map(([h, q, m]) => {
    const delta = (((localHeat ? q : 0) + (currents ? m : 0)) * 1e6 * yr) / (1000 * 334000);
    return h - Math.max(-0.1 * h, Math.min(0.1 * h, delta));
  });
  const out = [];
  for (let j = 1; j <= 3; j++)
    for (let i = 1; i <= 3; i++) {
      const k = j * 5 + i,
        [h, q, m, e, n] = cells[k];
      const dy = 2 * rad * R,
        dx = dy * Math.cos((9 + (2 - j) * 2) * rad);
      const head = rho * g * (1 - rho / 1000) * lid[k];
      const speed = Math.hypot(e, n),
        friction = drag ? 1000 * 0.0025 * speed : 0;
      const tx = (-head * (lid[k + 1] - lid[k - 1])) / (2 * dx) + friction * e;
      const ty = (-head * (lid[k - 5] - lid[k + 5])) / (2 * dy) + friction * n;
      const T = 100 * 2.68 ** Math.min(1, (830 * ice) / lid[k]);
      out.push({
        tx,
        ty,
        T,
        h: lid[k],
        raw: h,
        q: localHeat ? q : 0,
        m: currents ? m : 0,
        drag: friction * speed,
        speed,
      });
    }
  return out;
}
export function sample(grid, x, y) {
  const v = 1 - (y * 1000) / (2 * rad * R),
    u = 1 + (x * 1000) / (2 * rad * R * Math.cos(9 * rad));
  const i = Math.floor(u),
    j = Math.floor(v),
    k = 3 * j + i,
    fx = u - i,
    fy = v - j;
  const value = (key) =>
    (1 - fy) * ((1 - fx) * grid[k][key] + fx * grid[k + 1][key]) +
    fy * ((1 - fx) * grid[k + 3][key] + fx * grid[k + 4][key]);
  return { tx: value('tx'), ty: value('ty'), T: value('T') };
}
export function response(world, blocks, mode = 'full') {
  const grid = field(world, mode);
  return blocks.map((b) => {
    const { tx, ty, T } = sample(grid, b.x, b.y);
    const compliance = duration * 1000 * b.soft * Math.exp((-60000 / 8.314) * (1 / T - 1 / 230));
    return { tx, ty, T, compliance };
  });
}
export function simulate(blocks, load, pIndex, logEta, mode = 'full') {
  const eta = 10 ** logEta;
  return blocks.map((b, i) => {
    const l = load[i],
      K = l.compliance / (eta * 1000);
    const { net, couple, peak } = mode === 'noTide' ? { net: 0, couple: 0, peak: 0 } : b.contacts[pIndex];
    const dx = K * (l.tx - net * b.s),
      dy = K * (l.ty + net * b.c);
    const rotation = (K * couple) / (b.r * rad);
    return { dx, dy, distance: Math.hypot(dx, dy), rotation, peak };
  });
}
export function metrics(motions, km = 0.5, degrees = 3, tol = 0.1) {
  let moved = 0,
    moderate = 0,
    rotated = 0,
    positive = 0,
    angle = 0,
    total = 0,
    extreme = 0;
  for (const b of motions) {
    const a = Math.abs(b.rotation);
    if (b.distance >= km) {
      moved++;
      if (b.distance >= 1 && b.distance <= 5) moderate++;
    }
    if (a >= degrees) {
      rotated++;
      angle += a;
      if (b.rotation > 0) positive++;
    }
    total += a;
    if (a > 90 || b.distance > 10) extreme++;
  }
  const n = motions.length;
  const translation = Math.abs(moved / n - targets.moved) <= tol;
  const range = translation && moderate * 2 > moved;
  const pass = range && Math.abs(rotated / n - targets.rotated) <= tol;
  return {
    moved,
    moderate,
    rotated,
    positive,
    mean: rotated ? angle / rotated : 0,
    all: total / n,
    extreme,
    translation,
    range,
    pass,
  };
}

// Follow-up hypothesis. Fit a local affine displacement from the four
// nearest neighbours and take the antisymmetric part (half curl).
export function spinWeights(blocks) {
  return blocks.map((b, i) => {
    const stencil = blocks
      .map((p, k) => ({ k, x: p.x - b.x, y: p.y - b.y }))
      .filter((t) => t.k !== i)
      .sort((a, b) => Math.hypot(a.x, a.y) - Math.hypot(b.x, b.y))
      .slice(0, 4);
    let xx = 0,
      xy = 0,
      yy = 0;
    for (const { x, y } of stencil) {
      xx += x * x;
      xy += x * y;
      yy += y * y;
    }
    const det = xx * yy - xy * xy;
    if (!(det > 0)) throw Error('Degenerate reference patch');
    return stencil.map(({ k, x, y }) => ({ k, wx: (x * yy - y * xy) / det, wy: (y * xx - x * xy) / det }));
  });
}
export function spin(stencil, motions, i) {
  const b = motions[i];
  let curl = 0;
  for (const { k, wx, wy } of stencil[i]) {
    const a = motions[k];
    curl += wx * (a.dy - b.dy) - wy * (a.dx - b.dx);
  }
  return (0.5 * curl) / rad;
}
export function turn(stencil, motions, law) {
  if (law === 'contacts') return motions;
  for (let i = 0; i < motions.length; i++) {
    const m = motions[i];
    m.rotation = (law === 'combined' ? m.rotation : 0) + spin(stencil, motions, i);
  }
  return motions;
}

export function evaluate(world, pressure, logEta, law = 'combined', mode = 'full', blocks = population()) {
  const loads = response(world, blocks, mode);
  const motions = turn(spinWeights(blocks), simulate(blocks, loads, pressure, logEta, mode), law);
  return { blocks, loads, motions, metrics: metrics(motions), grid: field(world, mode) };
}

// Descriptive checks held outside the screen. In the north-up tangent
// plane, positive numbers mean inward travel and clockwise orbital motion.
// Give every detected mover equal weight regardless of its travel distance.
export function directions(blocks, motions, inner = 25, outer = 40) {
  let inward = 0,
    clockwise = 0,
    margin = 0,
    center = 0;
  for (const [i, { x, y }] of blocks.entries()) {
    const { dx, dy, distance } = motions[i],
      r = Math.hypot(x, y);
    if (distance < 0.5 || !r) continue;
    if (r >= outer) {
      inward -= (x * dx + y * dy) / (r * distance);
      margin++;
    }
    if (r <= inner) {
      clockwise += (y * dx - x * dy) / (r * distance);
      center++;
    }
  }
  return {
    margin,
    center,
    inward: margin ? inward / margin : null,
    clockwise: center ? clockwise / center : null,
  };
}

// Symmetric part of the same displacement gradient. The difference
// between the principal strains is maximum engineering shear. This
// diagnostic supplies illustration axes only, and assumes small strain.
export function strain(stencil, motions, i) {
  const b = motions[i];
  let xx = 0,
    yy = 0,
    xy2 = 0;
  for (const { k, wx, wy } of stencil[i]) {
    const x = motions[k].dx - b.dx,
      y = motions[k].dy - b.dy;
    xx += wx * x;
    yy += wy * y;
    xy2 += wx * y + wy * x;
  }
  const shear = Math.hypot(xx - yy, xy2);
  return { shear, extension: (xx + yy + shear) / 2, axis: 0.5 * Math.atan2(xy2, xx - yy) };
}
