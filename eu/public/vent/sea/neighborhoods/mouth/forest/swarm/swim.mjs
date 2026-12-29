// Conservative vertical mass transport in 1 m cells, and repeated passes by one hunter.
import { area, leg, settings, bodies, day, years, sites, Jkg } from '../migration/model.mjs';
import { catalog, defaults, warm, grow, remove, field, onset } from './web.mjs';
const { min, max, abs, exp, log1p, sqrt, hypot, ceil } = Math;
export const count = 24,
  crown = 5;
export const controls = {
  ...defaults,
  event: 'none',
  mixing: 0.003,
  lift: 0,
  swim: 0.012,
  scent: 3,
  school: 1.2,
  crowd: 2.5,
  fear: 1.5,
  thermal: 1,
  current: settings.current,
  step: 450,
  home: 193,
  aim: 'track',
  body: 'giant',
  range: 96,
};
const array = () => new Float64Array(count);
const sources = new Map(catalog.map((t) => [t.seed, t]));
export function route(o) {
  const first = sites[o.home - 1];
  const dist = (a, b) => hypot(a.x - b.x, a.y - b.y);
  const remaining = sites
    .slice()
    .sort((a, b) => dist(a, first) - dist(b, first))
    .slice(1, o.range);
  const order = [first];
  while (remaining.length) {
    const last = order.at(-1);
    const best = remaining.reduce((a, b, i) => (dist(b, last) < dist(remaining[a], last) ? i : a), 0);
    order.push(...remaining.splice(best, 1));
  }
  return order;
}
// Integrate a tridiagonal backward Euler step. Each face transfers between
// the two adjacent cells only. There is no flux across either end.
function exchange(a, u, d, dt, tmp) {
  for (let i = 0; i < count; i++) {
    const up = i < count - 1 ? u[i] * dt : 0,
      down = i ? d[i - 1] * dt : 0;
    const from = i ? u[i - 1] * dt : 0;
    const factor = 1 / (1 + up + down - (i ? from * tmp[i - 1] : 0));
    tmp[i] = i < count - 1 ? d[i] * dt * factor : 0;
    a[i] = (a[i] + (i ? from * a[i - 1] : 0)) * factor;
  }
  for (let i = count - 2; i >= 0; i--) a[i] += tmp[i] * a[i + 1];
}
export function water(t, o, scale = 1) {
  const cue = array(),
    heat = array(),
    up = array(),
    down = array();
  const sigma = o.mixing,
    tau = 6 / o.current;
  // Steady Green function of a point release with dilution and vertical drift.
  const drift = 0.001,
    root = sqrt(drift * drift + (4 * sigma) / tau);
  const rate = (t.C.reduce((a, b) => a + b, 0) * 4 * scale * o.access) / (day * 365);
  for (let i = 0; i < count; i++) {
    const z = i - crown;
    const response = exp((drift * z - root * abs(z)) / (2 * sigma)) / (area * root);
    cue[i] = 1000 * rate * response;
    // Conservative temperature proxy: even the full bed heat is spread over the footprint.
    heat[i] = (t.source.input * response) / (1030 * 4000);
    // Across the full footprint the return flow balances plume rise.
    up[i] = sigma + o.lift * exp(-abs(z) / 5);
    down[i] = sigma;
  }
  return { cue, heat, up, down };
}
const kernel = Array.from({ length: count }, (_, i) =>
  Float64Array.from({ length: count }, (_, j) => exp(-abs(i - j) / 1.5)),
);
function density(m) {
  let k = 0,
    s = 0,
    v = 0;
  for (let i = 0; i < count; i++) {
    s += m[i];
    v += m[i] * m[i];
    if (m[i] > m[k]) k = i;
  }
  return { peak: m[k] / area, at: k, thickness: v ? (s * s) / v : 0, mass: s };
}
export function visit(t, inventory, env, o, leg, need = Infinity, record = false) {
  const { cue, heat, up, down } = env;
  const m = array().fill(inventory.live / count),
    score = array(),
    u = array(),
    d = array(),
    tmp = array(),
    preference = array();
  for (let i = 0; i < count; i++)
    preference[i] = o.scent * log1p(cue[i] / 0.1) - (o.thermal * heat[i]) / 0.05;
  const risk = array();
  let focus = crown,
    net = 0,
    possible = 0;
  const frames = [];
  const cap = min(inventory.allowed, need);
  function capture(hour, take = 0, feeding = false) {
    if (record)
      frames.push({
        hour,
        take,
        feeding,
        net,
        focus,
        values: Array.from(m, (v) => v / area),
        ...density(m),
      });
  }
  function move(dt, alarm) {
    for (let i = 0; i < count; i++) {
      const rho = m[i] / area;
      risk[i] = risk[i] * exp(-dt / 900) + (alarm ? kernel[focus][i] * (1 - exp(-dt / 900)) : 0);
      score[i] = preference[i] + (o.school * rho) / (rho + 6) - (o.crowd * rho) / 32 - o.fear * risk[i];
    }
    for (let i = 0; i < count - 1; i++) {
      const diff = score[i + 1] - score[i];
      const velocity = (o.swim * diff) / (1 + abs(diff));
      u[i] = up[i] + max(0, velocity);
      d[i] = down[i] + max(0, -velocity);
    }
    exchange(m, u, d, dt, tmp);
  }
  capture(-6);
  const settling = ceil((6 * 3600) / o.step);
  for (let j = 0; j < settling; j++) {
    move(21600 / settling, false);
    capture(-6 + ((j + 1) * 6) / settling);
  }
  const before = density(m);
  const sub = ceil(450 / o.step),
    passes = ceil(leg.filter / 450) * sub;
  const clear = -Math.expm1(-leg.sweep / (passes * area));
  for (let j = 0; j < passes; j++) {
    if (o.aim === 'track' && j % sub === 0) {
      const target = density(m).at;
      focus += min(1, max(-1, target - focus));
    }
    const alarm = net < cap;
    const opportunity = m[focus] * clear;
    possible += opportunity;
    const bite = min(opportunity, max(0, cap - net));
    net += bite;
    m[focus] -= bite;
    move(leg.filter / passes, alarm);
    capture(((j + 1) * leg.filter) / (passes * 3600), bite, alarm);
  }
  const after = density(m);
  if (!(
    abs(inventory.live - after.mass - net) < 1e-5 &&
    net <= inventory.allowed + 1e-6 &&
    after.mass >= 0
  ))
    throw Error('Swarm balance');
  return { frames, net, possible, before, after, env: record ? env : null };
}
export function setup(overrides = {}) {
  const o = { ...settings, ...controls, ...overrides };
  if (
    !bodies[o.body] ||
    !sites[o.home - 1] ||
    !(o.mixing > 0 && o.current > 0 && o.step > 0 && o.range >= 2 && o.range <= 400)
  )
    throw RangeError('Swarm settings');
  Object.assign(o, bodies[o.body]);
  if (o.event !== 'none') o.shock = o.event;
  o.stops = o.range;
  return o;
}
export function traverse(overrides = {}, detail = 0) {
  const o = setup(overrides);
  const order = route(o);
  const grounds = order.map((p) => {
    const t = warm(sources.get(p.seed), o, false);
    return { p, t, env: water(t, o) };
  });
  const full = o.power * o.reserve * day,
    start = full / 2;
  let fuel = start,
    required = 0,
    eaten = 0,
    distance = 0,
    lowest = start,
    loss = null,
    shot = null;
  const log = [];
  for (let q = 0; q < years * 4; q++) {
    for (let k = 0; k < grounds.length; k++) {
      const index = q * grounds.length + k,
        here = grounds[(k + 1) % grounds.length];
      const l = leg(grounds[k].p, here.p, o, q % 2 ? -1 : 1);
      if (l.before > fuel || l.seconds >= yearlyStep(o)) {
        loss = index;
        break;
      }
      const hit = o.event !== 'none' && q >= onset && q < onset + o.length;
      const b = grow(here.t, hit);
      const need = ((full - fuel + l.burn) * 1000) / Jkg;
      const v = visit(
        here.t,
        b,
        hit ? water(here.t, o, 1 - o.drop) : here.env,
        o,
        l,
        need,
        index === detail,
      );
      remove(here.t, v.net);
      lowest = min(lowest, fuel - l.before);
      fuel += v.net * 0.001 * Jkg - l.burn;
      distance += l.km;
      eaten += v.net * 0.001;
      required += l.burn / Jkg;
      lowest = min(lowest, fuel);
      if (!(fuel <= full + 0.001 && abs(start + (eaten - required) * Jkg - fuel) < 0.1))
        throw Error('Fuel balance');
      const row = {
        id: here.p.id,
        seed: here.p.seed,
        hit,
        live: b.live,
        allowed: b.allowed,
        limit: need,
        sweep: l.sweep,
        filter: l.filter,
        depth: v.before.thickness,
        peak: v.before.peak,
        kg: v.net * 0.001,
        need: l.burn / Jkg,
        days: max(0, fuel) / (o.power * day),
      };
      log.push(row);
      if (index === detail) shot = { ...v, ...row, b };
      if (fuel < 0) {
        loss = index;
        break;
      }
    }
    if (loss !== null) break;
  }
  const avg = (k) => log.reduce((a, b) => a + b[k], 0) / (log.length || 1);
  return {
    o,
    log,
    shot,
    depth: avg('depth'),
    peak: avg('peak'),
    eaten,
    required,
    distance,
    loss,
    days: max(0, fuel) / (o.power * day),
    lowest: max(0, lowest) / (o.power * day),
    paid: loss === null && fuel >= start - 0.01,
    elapsed: log.length / (4 * order.length),
  };
}
function yearlyStep(o) {
  return (day * 365) / 4 / o.stops;
}

export function replay(o, row) {
  const t = field(sources.get(row.seed), o);
  return visit(t, row, water(t, o, row.hit ? 1 - o.drop : 1), o, row, row.limit, true);
}
