// A repeated migration through the Atlas district. Geometry in km, energy in J,
// krill in one-gram equivalents, C and oxygen in g per node per year.
import { random } from '../../../../../model.mjs';
import catalog from './sources.mjs';
import { district } from '../../../../case.mjs';
import { ration, move, assimilation, carbon, loss, yieldC } from '../../../../../field/grazing.mjs';
import { Jkg, year, hunger } from '../model.mjs';
const { sqrt, max, min, hypot, floor, abs } = Math;
export const day = 86400,
  years = 12,
  area = 6100;
export const settings = {
  home: 193,
  range: 12,
  pack: 1,
  stops: 12,
  local: 0,
  feeding: 0.25,
  rule: 'follow',
  water: 'rolling',
  mouth: 0.35,
  hours: 4,
  power: 100,
  reserve: 40,
  access: 0.75,
  oxygen: 1,
  current: 0.00835339691783396,
  spacing: 1,
};
export { Jkg, hunger };
const oxygenPerC = 1.428 / 0.48,
  gasWet = oxygenPerC * carbon * assimilation;
const diet = ration(2),
  speed = 0.34;
const bySeed = new Map(catalog.map((s) => [s.seed, s]));
export const sites = district();
const sum = (a) => a.reduce((s, v) => s + v, 0);
const dist = (a, b) => hypot(a.x - b.x, a.y - b.y);
export function thickness(water, site, q) {
  if (water === 'rolling' || water === 'together') {
    const phase = water === 'rolling' ? floor(site.x / 1.7 + site.y / 0.97 + 100) : 0;
    return [3, 10, 32, 10][(q + phase) % 4];
  }
  return Number(water);
}
// The same six node grazing law as field/grazing.mjs, interrupted between
// quarters to let visitors spend a shared local allowance. No stock reset.
export function renew(t) {
  const a = move(t.krill, t.caps, 0.35);
  t.mass = 0;
  t.lim = 0;
  for (let j = 0; j < 6; j++) {
    const n = a[j],
      need = (diet.respiration * n) / 4,
      offered = (assimilation * min(t.F[j], n * carbon * 0.05 * 365)) / 4;
    const oxygen = t.G[j] / (4 * oxygenPerC),
      met = min(need, offered, oxygen);
    const build =
      met < need ? 0 : min(offered - met, (oxygen - met) / (1 - yieldC), (n * carbon) / (4 * yieldC));
    const gain = build * yieldC;
    const deaths = n * carbon * (1 - (1 - loss / 4) * (need ? met / need : 0));
    const k = max(0, n + (gain - deaths) / carbon);
    const spare = max(0, (oxygen - met - (build - gain)) * oxygenPerC);
    t.krill[j] = k;
    t.oxygen[j] = spare;
    t.left[j] = min(k * 0.125, spare / gasWet);
    t.lim += t.left[j];
    t.mass += k;
    if (!(t.left[j] >= 0 && met + build <= offered + 1e-6 && met + build - gain <= oxygen + 1e-6))
      throw Error('Node inventory');
  }
  if (t.mass < 1) {
    t.krill.fill(0);
    t.left.fill(0);
    t.lim = t.mass = 0;
  }
}
const initial = new Map();
export function ground(s, o) {
  const key = [s.seed, o.access, o.oxygen].join('/');
  const src = bySeed.get(s.seed);
  const F = src.nodes.map((a) => a[0] * o.access),
    G = src.nodes.map((a) => a[1] * o.oxygen);
  const caps = F.map((f, i) => min(f / diet.food, G[i] / diet.gas));
  const t = {
    ...s,
    F,
    G,
    caps,
    krill: caps.map((k) => (2000 * k) / (sum(caps) || 1)),
    left: [],
    oxygen: [],
  };
  if (!initial.has(key)) {
    for (let j = 0; j < 400; j++) renew(t);
    initial.set(key, t.krill.slice());
  }
  t.krill = initial.get(key).slice();
  return t;
}
function eat(t, g) {
  if (g < 0 || g > t.lim + 1e-6) throw Error('Overdraw');
  const frac = t.lim ? min(1, g / t.lim) : 0;
  for (let j = 0; j < 6; j++) {
    const bite = t.left[j] * frac;
    t.krill[j] -= bite;
    t.left[j] -= bite;
    t.oxygen[j] -= bite * gasWet;
    if (!(t.krill[j] >= -1e-7 && t.oxygen[j] >= -1e-7)) throw Error('Overspent oxygen or prey');
  }
  t.mass -= g;
  t.lim = max(0, t.lim - g);
}
// Solve the across-current component first so every leg arrives at its target.
export function leg(a, b, o, sign = 1) {
  const d = dist(a, b);
  const along = d ? (sign * o.current * (b.x - a.x)) / d : 0;
  const v = along + sqrt(speed ** 2 - o.current ** 2 + along ** 2);
  const km = d * o.spacing,
    seconds = (km * 1000) / v;
  const step = year / 4 / o.stops,
    filter = (max(0, step - seconds) * o.hours) / 24;
  const drag = (cdA, u) => (0.5 * 1030 * cdA * u ** 3) / 0.2;
  const body = 0.08 * max(1, o.mouth / 0.35);
  const transit = seconds * drag(body, speed);
  const mesh = filter * drag(body + 0.3 * o.mouth, o.feeding);
  return {
    km,
    seconds,
    filter,
    transit,
    mesh,
    sweep: 0.5 * o.mouth * o.feeding * filter,
    burn: o.power * step + transit + mesh,
    before: seconds * o.power + transit,
  };
}
function traveller(origin, fuel) {
  return {
    at: origin,
    fuel,
    alive: true,
    km: 0,
    catchKg: 0,
    travel: 0,
    filter: 0,
    used: 0,
    seen: new Set(),
    minimum: fuel,
    loss: null,
  };
}
function circle(grounds) {
  const start = grounds[0],
    pool = grounds.slice(1),
    seq = [start];
  while (pool.length) {
    const a = seq.at(-1);
    const i = pool.reduce((i, b, j) => (dist(a, b) < dist(a, pool[i]) ? j : i), 0);
    seq.push(pool.splice(i, 1)[0]);
  }
  return seq;
}
export function simulate(params = {}, record = true) {
  const o = { ...settings, ...params };
  if (!(
    Number.isInteger(o.home) &&
    sites[o.home - 1] &&
    Number.isInteger(o.range) &&
    o.range >= 1 &&
    o.range <= 400 &&
    Number.isInteger(o.pack) &&
    o.pack > 0 &&
    o.pack <= 32 &&
    Number.isInteger(o.stops) &&
    o.stops >= 1 &&
    o.stops <= 200 &&
    o.feeding > 0 &&
    o.mouth > 0 &&
    o.reserve > 0 &&
    o.power > 0 &&
    o.spacing > 0 &&
    abs(o.current) < speed &&
    o.hours >= 0 &&
    o.hours <= 24 &&
    o.oxygen >= 0 &&
    o.oxygen <= 1 &&
    o.access >= 0 &&
    o.access <= 1 &&
    ['stay', 'loop', 'follow'].includes(o.rule) &&
    thickness(o.water, sites[0], 1) > 0
  ))
    throw RangeError('Migration settings');
  const stops = o.stops,
    step = year / 4 / stops;
  const origin = sites[o.home - 1];
  const grounds = sites
    .slice()
    .sort((a, b) => dist(a, origin) - dist(b, origin))
    .slice(0, o.range)
    .map((s, i) => ({ ...ground(s, o), i }));
  const cap = o.reserve * day * o.power,
    start = cap / 2;
  const fish = Array.from({ length: o.pack }, (_, i) => traveller(grounds[i % grounds.length], start));
  const ring = circle(grounds);
  for (const [i, t] of ring.entries()) t.next = ring[(i + 1) % ring.length];
  const paths = [1, -1].map((sign) => grounds.map((a) => grounds.map((b) => leg(a, b, o, sign))));
  // Move the quarterly grazer update away from the hunter's circuit boundary.
  const reopen = Array.from({ length: stops }, () => []);
  for (const t of grounds) reopen[o.local ? floor(random(976, t.id, 0, 602) * stops) : 0].push(t);
  const log = [];
  let peak = 0,
    removed = 0,
    maxError = 0,
    finalRecovery = 0,
    finalTaken = 0;
  const initialG = sum(grounds.map((t) => sum(t.krill)));
  let recovered = 0;
  for (let q = 0; q < years * 4; q++) {
    for (const t of grounds) {
      t.depth = thickness(o.water, t, q);
    }
    for (let k = 0; k < stops; k++) {
      const tick = q * stops + k,
        legs = paths[q % 2];
      for (const t of tick === 0 ? grounds : reopen[k]) {
        const old = sum(t.krill);
        renew(t);
        recovered += t.mass - old;
        if (q >= 4 * (years - 3)) finalRecovery += t.mass - old;
        peak = max(peak, t.mass / (area * t.depth));
      }
      let view;
      for (let turn = 0; turn < fish.length; turn++) {
        const ix = (turn + tick) % fish.length;
        const f = fish[ix];
        if (!f.alive) continue;
        const from = f.at;
        const candidates = o.rule === 'stay' ? [from] : o.rule === 'loop' ? [from.next] : grounds;
        let target,
          route,
          take,
          best = -Infinity;
        for (const t of candidates) {
          const l = legs[from.i][t.i];
          if (l.seconds >= step || l.before > f.fuel) continue;
          const encounter = t.mass * -Math.expm1(-l.sweep / (area * t.depth));
          const g = min(t.lim, encounter, ((cap - f.fuel + l.burn) * 1000) / Jkg);
          const net = g * Jkg * 0.001 - l.burn;
          // Prefer the shortest swim when several patches can refill the same reserve.
          if (net > best + 0.01 || (abs(net - best) <= 0.01 && l.km < route.km)) {
            best = net;
            target = t;
            route = l;
            take = g;
          }
        }
        if (!target) {
          // An infeasible circuit leg forces the animal to hold here for this interval.
          target = from;
          route = legs[from.i][from.i];
          take = min(
            target.lim,
            target.mass * -Math.expm1(-route.sweep / (area * target.depth)),
            ((cap - f.fuel + route.burn) * 1000) / Jkg,
          );
        }
        const pre = target.mass;
        eat(target, take);
        f.seen.add(target.id);
        f.at = target;
        f.km += route.km;
        f.travel += route.seconds;
        f.filter += route.filter;
        f.catchKg += take * 0.001;
        f.used += route.burn;
        removed += take;
        if (q >= 4 * (years - 3)) finalTaken += take;
        const previous = f.fuel;
        f.fuel += take * 0.001 * Jkg - route.burn;
        f.minimum = min(f.minimum, previous - route.before, f.fuel);
        maxError = max(maxError, abs(start + f.catchKg * Jkg - f.used - f.fuel));
        if (f.fuel > cap + 0.001 || maxError > 0.1) throw Error('Fuel budget');
        if (f.fuel < 0) {
          f.alive = false;
          f.loss = tick + 1;
        }
        if (record && ix === 0)
          view = {
            from: from.id,
            to: target.id,
            q,
            tick,
            depth: target.depth,
            density: pre / (area * target.depth),
            kg: take * 0.001,
            km: route.km,
            hours: route.seconds / 3600,
            days: max(0, f.fuel) / (day * o.power),
            burn: route.burn / Jkg,
            alive: f.alive,
          };
      }
      if (view) {
        view.stocks = Float32Array.from(grounds, (t) => t.mass * 0.001);
        view.allowed = Float32Array.from(grounds, (t) => t.lim * 0.001);
        view.others = fish
          .slice(1)
          .filter((f) => f.alive)
          .map((f) => f.at.id);
        view.remaining = fish.filter((v) => v.alive).length;
        log.push(view);
      }
    }
    if (!fish.some((f) => f.alive)) break;
  }
  const endG = sum(grounds.map((t) => sum(t.krill)));
  if (abs(initialG + recovered - removed - endG) > 0.001) throw Error('District grazer inventory');
  const survivors = fish.filter((f) => f.alive).length,
    paid = fish.filter((f) => f.alive && f.fuel >= start - 0.01).length;
  const first = fish[0];
  return {
    o,
    log,
    finalRecovery,
    finalTaken,
    grounds: grounds.map(({ id, x, y, seed }) => ({ id, x, y, seed })),
    survivors,
    paid,
    peak,
    initialG,
    endG,
    recovered,
    removed,
    km: first.km,
    kg: first.catchKg,
    burn: first.used / Jkg,
    travel: first.travel,
    seen: first.seen.size,
    days: max(0, first.fuel) / (day * o.power),
    low: max(0, first.minimum) / (day * o.power),
    loss: first.loss,
    maxError,
  };
}
// Power excludes modeled travel and filtration drag. Giant uses the ram speed
// and approximate volume rate of the larger Motta et al. whale shark.
export const bodies = {
  cold: { power: hunger, mouth: 0.1, feeding: 0.25, hours: 4 },
  rover: { power: 100, mouth: 0.35, feeding: 0.25, hours: 4 },
  large: { power: 250, mouth: 0.6, feeding: 0.3, hours: 8 },
  giant: { power: 1000, mouth: 0.155, feeding: 1.1, hours: 7.5 },
  wide: { power: 1000, mouth: 0.9, feeding: 0.5, hours: 7.5 },
};
export const examples = {
  circuit: { body: 'giant', range: 96, water: '3.75', stops: 96, rule: 'loop' },
  chase: { body: 'giant', range: 96, water: '3.75', stops: 96 },
  crossing: { body: 'rover', range: 9 },
  seven: { body: 'rover', range: 7 },
  pulse: { body: 'rover', range: 12, water: 'together' },
  shoal: { body: 'rover', range: 48, pack: 6 },
  giant: { body: 'giant', range: 96, water: '3', stops: 96 },
  open: { body: 'giant', range: 96, stops: 96, water: '4' },
  wide: { body: 'wide', range: 96, stops: 96 },
};
