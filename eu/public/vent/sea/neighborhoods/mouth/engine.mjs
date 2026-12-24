// One hot plenum under an advancing ring. Lengths in mm, rates in g/s,
// power in W, calcite in mg, carbon in micromoles and pressure in Pa.
import { architecture, forms, stem, forkAt } from './branch.mjs';
import { radial } from './radial.mjs';
import { water, code, names } from '../../../field/field.mjs';
import { exchange, extent, start, rho, mol, L } from '../../../descent/builders/network.mjs';
import library from '../../responses.mjs';
import { flow } from '../plumes.mjs';
const { PI, sqrt, exp, max, min, round, sin } = Math;
const density = 1030,
  cold = 4,
  viscosity = 0.00035;
const initial = 9,
  roof = 1.5,
  day = 86400;
export const bore = 2.5,
  outer = 4.5;
const wallArea = PI * (outer ** 2 - bore ** 2),
  skin = 2 * PI * outer * L,
  patch = skin / 3.5;
export const duration = 2190;
// Freeze other resistors. Re-open just this branch and solve the six-node
// fault. qFree already includes recharge drawdown, silt and neighboring use.
export function spring(sim, i, year) {
  const state = sim.frames[year],
    s = { ...sim.R.sites[i], ...state[i] };
  const clear = state.slice();
  clear[i] = { ...state[i], cover: 0 };
  const free = water(sim.R, clear, sim.o, year).readings[i];
  // Nominal throat velocity 12 mm/s is a geometry assumption, not a measurement.
  const radius = sqrt((1000 * free.q) / (density * PI * 0.012));
  const count = max(4, Math.floor((2 * PI * (radius + outer)) / (2 * outer + 1)));
  return {
    ...s,
    code: code(i),
    name: names[s.strain] || 'Vacant',
    radius,
    count,
    free: free.q,
    cooling: s.loss * s.q0,
    source: 195 * sim.o.heat,
  };
}
// Short orifice / straight circular duct. Invert dp = a V + b V².
// V is volume per second, resistance is viscous plus entrance and exit loss.
function discharge(dp, r, length, K) {
  if (!r || !dp) return 0;
  const m = r * 0.001,
    A = PI * m * m;
  const a = (8 * viscosity * length * 0.001) / (PI * m ** 4),
    b = (0.5 * density * K) / (A * A);
  return (1000 * density * 2 * dp) / (a + sqrt(a * a + 4 * b * dp));
}
export function hydraulics(s, n, h, closure, head, split = false, divide = forkAt, draft = 0) {
  const aperture = s.radius * sqrt(1 - closure);
  let lo = -draft,
    hi = head,
    q,
    bypass,
    each,
    p;
  for (let k = 0; k < 58; k++) {
    p = (lo + hi) / 2;
    bypass = discharge(max(0, p), aperture, roof, 2.6);
    // Two half-area paths double the downstream viscous loss
    // at a fixed parent flow. Allow an extra 0.6 velocity heads for the Y.
    each = n ? discharge(p + draft, bore, split ? h + (h - divide) : h, split ? 2.6 : 2) : 0;
    q = bypass + n * each;
    if (q > s.free * (1 - p / head)) hi = p;
    else lo = p;
  }
  const t = q ? cold + s.source * exp(-s.cooling / q) : cold;
  return { p, q, each, aperture, bypass, t, input: 4 * q * (t - cold), captured: (n * each) / q };
}
export function createWall(strain, material = {}) {
  const wall = start({ ...library.strains[max(0, strain)], engineGain: 10 });
  wall.supply = 1;
  wall.material = material;
  const { p } = wall;
  wall.upkeep =
    1 +
    0.1 * p.valve ** 2 +
    0.08 * p.coat ** 2 +
    0.04 * (p.shift / 16) ** 2 +
    0.03 * ((p.threshold - 30) / 18) ** 2;
  return wall;
}
// A single 3 mm band. The profile reader varies only the inlet to locate
// the point where this band can first support its own skin.
export function wallBand(wall, supply, j, inlet) {
  const { p, upkeep } = wall;
  const { radius = outer, resistance = 1 } = wall.material;
  const { count, split, to, areaBands, coldKg, each, imported, n, dead } = supply;
  const paths = j >= count - split ? 2 : 1,
    jacket = j * L >= initial && (j + 1) * L <= to,
    scale = (jacket ? radius / outer : 1) / sqrt(paths);
  const kg = (coldKg * day * scale) / areaBands;
  const b = {
    A: skin * scale,
    access: coldKg / (areaBands * skin * 1e-6 * 0.094),
    R: outer * scale,
    r: bore / sqrt(paths),
    thermalMultiplier: jacket ? resistance : 1,
    flow: each / paths,
    inlet,
    importC: (imported * scale) / (n * areaBands),
    carbon: dead ? 0 : 6 * patch * scale,
  };
  exchange(wall, b, false);
  // The last heat iteration can raise Q after the pickup fraction
  // was set. Spill any excess to the bath instead of fixing extra C.
  b.work = min(b.work, 0.48 * ((300 * kg) / day + b.importC));
  const fixed = (b.work * day) / 0.48;
  const cost = dead ? 0 : patch * scale * (0.36 + 0.03 * max(0, b.T - 52 - p.shift) + 0.099 * 6) * upkeep;
  return { b, kg, fixed, cost, paths };
}
function evaluate(s, n, h, closure, head, weather, wall, dead = false, tree = null, draft = 0, iter = 0) {
  const { radius = outer, lag = 0, alpha = 0 } = wall.material;
  const f = hydraulics(s, n, h, closure, head, tree?.fork, tree?.forkAt, draft);
  const { p, chem } = wall;
  const count = n ? h / L : 0;
  const speed = flow[weather];
  const access = sqrt(speed / 0.0084);
  // A fixed footprint around each flute limits fresh water. Lengthening
  // the wall divides that supply over a greater area.
  const split = tree?.fork ? (h - (tree.forkAt ?? forkAt)) / L : 0;
  const to = h - lag;
  const insulated = max(0, to - initial) / L;
  const high = tree?.fork ? max(0, to - (tree.forkAt ?? forkAt)) / L : 0;
  const areaBands =
    count + split * (Math.SQRT2 - 1) + (radius / outer - 1) * (insulated + high * (Math.SQRT2 - 1));
  // Supply test. Credit a share of throughflow in the y-z projection
  // reserved from lateral filters. Never add to the previous allowance.
  const gross = 1030 * speed * (tree?.height ?? h) * 2 * (s.radius + 9) * 1e-6;
  const cap = max(p.bath * 0.001 * access, ((wall.material.renew ?? 0) * gross) / Math.max(1, n));
  const coldKg = min(0.094 * access * skin * 1e-6 * areaBands, cap);
  const imported = dead ? 0 : tree?.delivery || 0;
  let used = 0;
  const supply = { count, split, to, areaBands, coldKg, each: f.each, imported, n, dead };
  let inlet = f.t,
    work = 0,
    heat = 0,
    production = 0,
    maintenance = 0,
    stone = 0,
    tip = 0,
    live = 0;
  const bands = [];
  let buoy = 0;
  const withDraft = alpha && n && closure === 1;
  // Equal elevation on every hot path, including daughters. Use the slope
  // of an actual hot axis, and height, not arclength, in the head integral.
  const axis = withDraft ? tree?.axes : null;
  let k = 0;
  for (let j = 0; j < count; j++) {
    const { b, kg, fixed, cost, paths } = wallBand(wall, supply, j, inlet);
    // As in the Atlas, maintenance respiration cannot exceed fixation.
    // Use the local allowance first. Only local draw changes carbonate
    // saturation in this band. Imported substrate is never counted twice.
    const extra = imported ? min(b.importC * day, max(0, fixed - 300 * kg)) : 0;
    used += (extra * paths * n) / day;
    const net = max(0, fixed - extra - min(cost, max(0, fixed - 2 * p.leak * kg)));
    const precip = extent(chem, b.T, kg ? net / kg : 0);
    const retained =
      kg * mol * (precip > 0 ? min(1, 0.23 * p.coat * p.capture) * (1 - p.repair) : 0.16) * precip;
    if (!dead) stone += retained * paths;
    production += fixed * paths;
    maintenance += cost * paths;
    tip = fixed - cost;
    if (tip > 0) live = j + 1;
    bands.push({ inlet, skin: b.T, out: b.out, profit: tip, work: b.work });
    work += b.work * paths;
    heat += b.power * paths;
    if (withDraft) {
      while (axis && axis[k].end <= j * L) k++;
      const dy = axis ? (L * (axis[k].b[1] - axis[k].a[1])) / (axis[k].end - axis[k].start) : L;
      buoy += 1030 * 1.315 * alpha * ((inlet + b.out) / 2 - 4) * dy * 0.001;
    }
    inlet = b.out;
  }
  if (withDraft && Math.abs(buoy - draft) > 1e-4) {
    if (iter >= 32) throw Error('draft did not converge');
    return evaluate(s, n, h, closure, head, weather, wall, dead, tree, buoy, iter + 1);
  }
  const direct = 4 * f.bypass * (f.t - cold),
    exhaust = 4 * f.each * n * (inlet - cold);
  const transfer = heat * n,
    output = n * work;
  const budget = direct + exhaust + transfer;
  if (!(
    Math.abs(budget - f.input) < 1e-6 &&
    output <= transfer + 1e-7 &&
    used <= imported + 1e-7 &&
    output <= 0.48 * (300 * n * coldKg + used) + 1e-7 &&
    Math.abs(f.q - s.free * (1 - f.p / head)) < 1e-7
  ))
    throw Error('Mouth inventory');
  const efficiency = f.input ? transfer / f.input : 0;
  return {
    ...f,
    dead,
    draft,
    head,
    n,
    h: n ? (tree?.height ?? h) : 0,
    tree,
    used,
    imported,
    area: skin * areaBands * n,
    pumping: tree ? used * tree.cost * 0.48 : 0,
    live: live * L,
    closure,
    bands,
    supply,
    tip,
    exit: inlet,
    direct,
    exhaust,
    transfer,
    efficiency,
    work: output,
    carbon: (production - maintenance) * n - (tree && !dead ? tree.area * 0.3 + used * day * tree.cost : 0),
    mineral: stone * n,
    coldKg: n * coldKg,
  };
}
const expense = (mg, area) => ({ mg, umol: (0.16 * mg) / mol + (6 * area) / 3.5 });
// At each construction event, re-solve the throat before accruing material.
// Both strategies start with the same two paid-for seed sectors. A fixed
// geometry yields constant rates, so jump directly to the next affordable event.
export function grow(
  s,
  {
    goal = 1,
    head = 30,
    weather = 'quiet',
    mode = 'collar',
    days = duration,
    form = 'collar',
    genes,
    material = {},
    spread = 0.8,
    efficiency = 0.18,
  } = {},
) {
  if (!(head > 0 && goal >= 0 && goal <= 1 && flow[weather] > 0 && days >= 0))
    throw RangeError('Mouth settings');
  if (
    (material.lag ?? 0) % L ||
    material.lag < 0 ||
    (material.radius ?? outer) < outer ||
    (material.resistance ?? 1) <= 0 ||
    material.alpha < 0 ||
    material.renew < 0 ||
    material.renew > 1 ||
    (material.alpha && form !== 'evolve')
  )
    throw RangeError('Wall study settings');
  const wall = createWall(s.strain, material);
  const { radius = outer, lag = 0 } = material;
  const sleeve = PI * (radius ** 2 - bore ** 2);
  // Mineral ribs bridge adjacent flutes. A one mm deep tie every
  // 12 mm of height, with an extra seam when the last sector joins.
  const gap = 2 * (s.radius + outer) * sin(PI / s.count) - 2 * outer;
  const bridges = (n, h) => (n === s.count ? n : n - 1) * max(0, gap) * 2 * (1 + Math.floor((h - 1) / 12));
  const seed = mode === 'bare' || s.strain < 0 ? 0 : 2;
  let n = seed,
    h = initial,
    closure = 0,
    time = 0,
    carbon = 0,
    stone = 0,
    spent = 0,
    built = 0;
  if (!(
    (Object.hasOwn(forms, form) || form === 'evolve') &&
    spread >= 0 &&
    spread <= 1 &&
    efficiency >= 0 &&
    efficiency <= 1
  ))
    throw RangeError('Canopy settings');
  const build =
    seed && mode === 'collar' && form === 'evolve'
      ? radial(s, genes, flow[weather], efficiency)
      : seed && mode === 'collar' && form !== 'collar'
        ? architecture(s, form, spread, flow[weather], efficiency)
        : () => null;
  const events = [];
  for (;;) {
    const tree = build(h, n);
    const f = evaluate(s, n, h, closure, head, weather, wall, false, tree);
    const frame = { ...f, time, carbonBank: carbon, stoneBank: stone, spent, built };
    events.push(frame);
    if (!n) {
      frame.phase = 'Bare spring';
      break;
    }
    let nextN = n,
      nextH = h,
      nextC = closure,
      price;
    if (n < s.count && mode !== 'pair') {
      nextN++;
      const arc = build(h, nextN, f);
      price = expense(
        h * wallArea * rho + (arc?.mg ?? 0) - (tree?.mg ?? 0),
        2 * PI * outer * h + (arc?.area ?? 0) - (tree?.area ?? 0),
      );
      frame.phase = 'Wrapping the rim';
    } else if (closure < goal && mode === 'collar') {
      nextC = min(goal, round(closure * 40 + 1) / 40);
      price = expense((nextC - closure) * PI * s.radius ** 2 * roof * rho, 0);
      frame.phase = 'Closing the throat';
    } else {
      nextH += L;
      const nextTree = build(nextH, n, f);
      const leafArea = nextTree?.fork ? Math.SQRT2 : 1;
      const extra = (nextTree?.mg || 0) - (tree?.mg || 0);
      const tissue = (nextTree?.area || 0) - (tree?.area || 0);
      // One lift can also thicken one previously paid band behind the tip.
      const here = nextH - lag;
      const addJacket = here > initial && radius > outer;
      const addedScale = nextTree?.fork && here > (nextTree.forkAt ?? forkAt) ? Math.SQRT2 : 1;
      const mass = wallArea + (addJacket ? sleeve - wallArea : 0);
      const newArea = leafArea + (addJacket ? (radius / outer - 1) * addedScale : 0);
      price = expense(n * L * mass * rho + extra, n * skin * newArea + tissue);
      frame.phase =
        extra > 0
          ? 'Building collectors'
          : tree?.fork
            ? 'Extending forks'
            : tree?.flare && h > (tree.stem ?? stem)
              ? 'Spreading the fan'
              : 'Extending the wall';
      if (f.tip <= 0) price = null;
    }
    if (f.carbon < 0) {
      frame.phase = 'Using reserves';
      const loss = time + 1.25 + carbon / -f.carbon;
      if (loss <= days)
        events.push({
          ...evaluate(s, n, h, closure, head, weather, wall, true, tree),
          time: loss,
          carbonBank: 0,
          stoneBank: max(0, stone + (loss - time) * f.mineral),
          spent,
          built,
          phase: 'Mineral skeleton',
        });
      break;
    }
    if (f.carbon === 0 || f.mineral <= 0) {
      frame.phase = 'No construction surplus';
      break;
    }
    if (!price) {
      frame.phase = 'Tip below upkeep';
      break;
    }
    const ties =
      (tree?.flare && h >= (tree.stem ?? stem) ? 0 : bridges(nextN, nextH) - bridges(n, h)) * rho;
    price.mg += ties;
    price.umol += (0.16 * ties) / mol;
    const wait = max(0, (price.mg - stone) / f.mineral, (price.umol - carbon) / f.carbon);
    frame.next = {
      ...price,
      wait,
      stoneWait: (price.mg - stone) / f.mineral,
      carbonWait: (price.umol - carbon) / f.carbon,
    };
    if (time + wait > days) break;
    time += wait;
    carbon = max(0, carbon + wait * f.carbon - price.umol);
    spent += price.umol;
    stone = max(0, stone + wait * f.mineral - price.mg);
    built += price.mg;
    n = nextN;
    h = nextH;
    closure = nextC;
    if (events.length > 4096) throw Error('Construction overflow');
  }
  return events;
}
export function at(events, time) {
  let f = events[0];
  for (const e of events)
    if (e.time <= time) f = e;
    else break;
  return {
    ...f,
    day: time,
    balance: max(0, f.carbonBank + (time - f.time) * f.carbon),
    stock: max(0, f.stoneBank + (time - f.time) * f.mineral),
  };
}
export function availability(m, t) {
  const d = t - cold;
  return 4 * m * (d - 277.15 * Math.log1p(d / 277.15));
}
