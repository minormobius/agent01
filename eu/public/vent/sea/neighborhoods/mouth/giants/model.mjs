// A mineral column growing under a renewing crown. SI except g/s and °C.
import sources from './sources.mjs';
import mixing from './mixing.mjs';
import { createWall, wallBand } from '../engine.mjs';
import { flow } from '../../plumes.mjs';
const { PI, exp, expm1, log, max, min } = Math;
const water = 1030,
  rock = 2710,
  solid = 0.4,
  gravity = 1.315,
  mu = 0.00035,
  bath = 4;
const standardBore = 0.025,
  tip = 0.0025,
  outer = 0.0045,
  crownLength = 0.15;
const seconds = 365 * 86400;
const speed = flow.swift,
  access = Math.sqrt(speed / 0.0084);
export const groups = {
  one: [3],
  three: [2, 3, 4],
  six: [0, 1, 2, 3, 4, 5],
  all: sources.map((_, i) => i),
};
export const defaults = {
  feed: 'six',
  design: 'core',
  radius: 1,
  alk: 2,
  keep: 23,
  wear: 0,
  leak: 0,
  k: 1.2,
  E: 1,
};
export function feed(key) {
  const outlets = groups[key].map((i) => sources[i]);
  const sum = (k) => outlets.reduce((a, s) => a + s[k], 0);
  const q = sum('q'),
    W = sum('watts');
  return { q, W, t: bath + W / (4 * q), n: sum('n'), codes: outlets.map((s) => s.code) };
}
// Interpolate equilibrium potential after mixing discharge with its own
// mass of fresh ocean water. One kg of vent fluid is the denominator.
export function yieldMg(alk, mixT) {
  if (!(mixT >= 4 && mixT <= 100) || !mixing[alk]) throw RangeError('Outside chemistry table');
  const x = (mixT - 4) / 2,
    i = min(47, Math.floor(x));
  return mixing[alk][i] * (1 - (x - i)) + mixing[alk][i + 1] * (x - i);
}
function pressure(q, r, length, K) {
  const v = (q * 0.001) / (water * PI * r * r),
    re = (water * v * 2 * r) / mu;
  const lam = (8 * mu * v * length) / (r * r);
  const turb = (0.3164 * max(re, 1) ** -0.25 * (length / (2 * r)) * water * v * v) / 2;
  const blend = min(1, max(0, (re - 2000) / 2000));
  return lam + blend * (turb - lam) + (K * water * v * v) / 2;
}
// No extra flow from draft. It may only help pay the resistance of the
// specified conduits. Bypass any flow that cannot fit under that limit.
function route(s, o, h) {
  const bore = o.bore ?? standardBore;
  const core = o.design === 'core',
    r = core ? bore : tip,
    n = core ? 1 : s.n;
  const R = core ? o.radius : outer,
    k = core ? o.k : 0.52;
  const G = (2 * PI * n) / (log(R / r) / k + 1 / (115 * R));
  const leak = -Math.log1p(-o.leak / 100);
  const survival = exp(-leak * h);
  // Integration of the steady energy equation with q(z)=q0 exp(-leak z).
  const distance = (z) => (leak ? expm1(leak * z) / leak : z);
  const at = (q, z) => (s.t - bath) * exp((-G * distance(z)) / (4 * q));
  function margin(q) {
    const cost = pressure(q / n, r, h, 1) + pressure((q * survival) / s.n, tip, crownLength, 2);
    // Lower bound on buoyancy. Coolest temperature over the whole riser.
    return 30 + water * gravity * 0.00015 * h * at(q, h) - cost;
  }
  let q = s.q;
  if (margin(q) < 0) {
    let low = 0,
      high = q;
    for (let i = 0; i < 36; i++) {
      const mid = (low + high) / 2;
      if (margin(mid) >= 0) low = mid;
      else high = mid;
    }
    q = low;
  }
  const topQ = q * survival,
    topT = bath + at(q, h);
  return {
    q,
    topQ,
    topT,
    topW: 4 * topQ * (topT - bath),
    baseSkin: bath + (G * (s.t - bath)) / (n * 2 * PI * R * 115),
    margin: margin(q),
  };
}
// Use the existing 3 mm thermal bands and their carbon upkeep with optional
// imported carbon in the forest experiment. The crown always costs a fresh skin as it steps up.
function crown(wall, s, r, dead, collector) {
  const count = 50,
    each = r.topQ / s.n;
  const coldKg = min(0.094 * access * 2 * PI * outer * crownLength, wall.p.bath * 0.001 * access);
  const supply = {
    count,
    split: 0,
    to: 0,
    areaBands: count,
    coldKg,
    each,
    imported: collector?.delivery || 0,
    n: s.n,
    dead,
  };
  let inlet = r.topT,
    work = 0,
    surplus = 0,
    active = 0,
    used = 0,
    sink = 0,
    tipNet = 0;
  for (let j = 0; j < count; j++) {
    const { b, kg, fixed, cost } = wallBand(wall, supply, j, inlet);
    if (collector) {
      used += s.n * min(b.importC * 86400, max(0, fixed - 300 * kg));
      sink += s.n * min(fixed, 2 * wall.p.leak * kg);
    }
    inlet = b.out;
    tipNet = fixed - cost;
    if (tipNet > 0) active += 3;
    work += s.n * b.work;
    surplus += s.n * tipNet;
  }
  if (collector) surplus -= collector.area * 0.3 + used * collector.cost;
  return { out: inlet, work, surplus, active, tipNet, used, sink };
}
// Cylinder with a free top, clamped foot, and water-filled pores. Put all
// submerged weight at the tip to conservatively screen Euler buckling.
function frame(s, o, h, collector) {
  const bore = o.bore ?? standardBore;
  const R = o.radius;
  const A = PI * (R * R - bore * bore),
    I = (PI * (R ** 4 - bore ** 4)) / 4;
  const backbone = A * solid * rock;
  const pipes = s.n * PI * (outer ** 2 - tip ** 2) * rock;
  const collectors = ((collector?.mg || 0) * 1e-6) / crownLength;
  const kgM = backbone + pipes + collectors;
  const mass = kgM * h + (pipes + collectors) * crownLength;
  const force = mass * gravity * (1 - water / rock);
  const buckling = (PI * PI * o.E * 1e9 * I) / (4 * (h + crownLength) ** 2);
  const dragMoment = 0.5 * water * 1.2 * speed ** 2 * R * h * h;
  const stress = force / A + (dragMoment * R) / I;
  const safety = min(buckling / force, 1e6 / stress);
  // Per metre, original tissue and mineral matrix price on the fine ducts only.
  let carbon = (0.16 * pipes * 1e6) / 0.1000869 + (6 * s.n * (2 * PI * outer) * 1e6) / 3.5;
  if (collector) carbon += ((0.16 * collector.mg) / 0.1000869 + (6 * collector.area) / 3.5) / crownLength;
  return { safety, kgM, mass, carbon };
}
export function inspect(o, h, s = feed(o.feed), w = createWall(0), dead = false, collector = null) {
  const a = frame(s, o, h, collector),
    r = route(s, o, h),
    c = crown(w, s, r, dead, collector);
  const mixT = (c.out + bath) / 2;
  const potential = yieldMg(o.alk, mixT);
  const deposit = (r.topQ * 0.001 * seconds * potential * 1e-6 * o.keep) / 100;
  // Equivalent bulk surface retreat of the exterior, repaired first.
  const perMicron = 2 * PI * o.radius * h * solid * rock * 1e-6;
  const repair = perMicron * o.wear,
    kgY = deposit - repair;
  const wearLimit = h > 0 ? deposit / perMicron : Infinity;
  const metabolic = dead ? 0 : c.surplus * 365 - (a.carbon * max(0, kgY)) / a.kgM;
  return {
    h,
    ...a,
    ...r,
    ...c,
    mixT,
    potential,
    deposit,
    repair,
    wearLimit,
    kgY,
    metabolic,
    alive: c.tipNet > 0 && metabolic > 0,
  };
}
// Integrate growth of the mineral column whether or not its living tip
// survives. Never credit a resurrected crown after first failure.
export function grow(params = {}, step = 0.25, limit = 80) {
  const o = { ...defaults, ...params };
  if (!(
    groups[o.feed] &&
    ['core', 'split'].includes(o.design) &&
    o.radius >= 0.2 &&
    o.radius <= 3 &&
    o.wear >= 0 &&
    o.k > 0 &&
    o.E > 0 &&
    o.keep >= 0 &&
    o.keep <= 100 &&
    o.leak >= 0 &&
    o.leak <= 5 &&
    step > 0 &&
    limit > 0 &&
    limit / step <= 8000
  ))
    throw RangeError('Tower settings');
  const s = feed(o.feed),
    wall = createWall(0);
  // When the tip fails, repeat the heat calculation with bare mineral
  // ducts. The abiotic continuation receives neither fixation nor upkeep.
  const sample = (h, living = true) => {
    const p = inspect(o, h, s, wall, !living);
    return living && !p.alive ? inspect(o, h, s, wall, true) : p;
  };
  const first = sample(0);
  let years = 0,
    live = first.alive,
    liveTop = 0,
    stop = 'study limit';
  const points = [{ ...first, years, live }];
  for (let j = 1; j <= Math.round(limit / step); j++) {
    const half = sample((j - 0.5) * step, live);
    const f = sample(j * step, live && half.alive);
    if (f.safety < 2) {
      stop = 'load';
      break;
    }
    if (!(half.kgY > 0 && f.kgY > 0 && points.at(-1).kgY > 0)) {
      stop = f.deposit > 0 ? 'wear' : 'mixing';
      break;
    }
    years += (half.kgM * step) / half.kgY;
    live = live && half.alive && f.alive;
    if (live) liveTop = f.h;
    points.push({ ...f, years, live });
  }
  return { o, s, points, stop, liveTop, top: points.at(-1) };
}
