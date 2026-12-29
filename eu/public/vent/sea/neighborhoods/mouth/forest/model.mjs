// Whole terrace from one realized fault budget. No resupply from the old ecology.
import data from './sources.mjs';
import { createWall } from '../engine.mjs';
import { defaults as giant, inspect } from '../giants/model.mjs';
import { flow } from '../../plumes.mjs';
import { annual, emptyShoals } from '../../../../field/grazing.mjs';
const { sites, fan } = data,
  { min, max, hypot, exp, abs } = Math;
const sum = (a, f = (x) => x) => a.reduce((t, x) => t + f(x), 0);
const distance = (a, b) => hypot(a.x - b.x, a.z - b.z);
export const hunger = (252 * 4184) / 86400,
  Jkg = (100000000 * 0.8 * 0.48) / 12.011,
  year = 31536000;
export const defaults = {
  group: 1,
  duct: 0,
  bore: 0.025,
  match: false,
  contest: 0,
  roots: true,
  k: 0.65,
  radius: 0.55,
  keep: 23,
  leak: 0,
  wear: 0,
  stop: 0,
  pressure: 0.5,
  access: 0.75,
  oxygen: 1,
  line: 0,
  activity: 2,
};
const paired = { ...defaults, group: 2, bore: 0.006, match: true, stop: 0.8, radius: 0.8, duct: 0.2 };
export const designs = {
  paired,
  singles: { ...paired, group: 1, radius: 0.6, stop: 0.7 },
  race: { ...paired, group: 1, radius: 0.6, stop: 0.7, contest: 0.65 },
  high: { ...paired, stop: 0 },
  clumps: { ...paired, group: 4, radius: 1, bore: 0.009 },
  bare: { ...paired, roots: false },
  original: defaults,
};
export const supply = sum(sites, (a) => a.W);
function establish(group, sites) {
  const left = sites.slice(),
    wood = [];
  // Anchor the manifold on the first remaining spring and join closest neighbours at this node.
  while (left.length) {
    const a = left.shift(),
      members = [a];
    while (members.length < group) {
      const next = left.filter((b) => b.j === a.j).sort((b, c) => distance(a, b) - distance(a, c))[0];
      if (!next) break;
      members.push(next);
      left.splice(left.indexOf(next), 1);
    }
    wood.push({ ...a, n: sum(members, (s) => s.n), members, h: 0, live: true, head: 30 });
  }
  return wood;
}
// A local contest for a fixed share, proportional to previous available head, discounted by distance.
function plumbing(wood, o, sites) {
  const supply = sum(sites, (a) => a.W);
  const links = [];
  for (const a of wood)
    for (const s of a.members) {
      const near = wood
        .filter((b) => b.j === s.j && (a === b || distance(s, b) <= 9))
        .map((b) => ({ b, weight: 1 / (1 + (distance(s, b) / 5) ** 2) }));
      links.push({ a, s, near });
    }
  return () => {
    for (const a of wood) {
      a.q = 0;
      a.W = 0;
      a.lost = 0;
    }
    for (const { a, s, near } of links) {
      const norm = o.contest && sum(near, (v) => v.weight * v.b.head);
      const movable = norm ? o.contest : 0;
      a.q += s.q * (1 - movable);
      const loss = s.W * (1 - movable) * (1 - exp(-o.line * distance(a, s)));
      a.W += s.W * (1 - movable) - loss;
      a.lost += loss;
      if (movable)
        for (const { b, weight } of near) {
          const part = (movable * weight * b.head) / norm;
          b.q += s.q * part;
          const lost = s.W * part * (1 - exp(-o.line * distance(b, s)));
          b.W += s.W * part - lost;
          b.lost += lost;
        }
    }
    if (
      abs(sum(wood, (a) => a.W + a.lost) - supply) > 1e-6 ||
      abs(sum(wood, (a) => a.q) - sum(sites, (a) => a.q)) > 1e-8
    )
      throw Error('Water budget');
  };
}
export function forest(options = {}, end = 10000, dt = 50, outlets = sites) {
  const o = { ...giant, ...defaults, ...options },
    wall = createWall(0);
  if (
    ![1, 2, 4].includes(o.group) ||
    !(
      o.radius > o.bore &&
      o.bore > 0 &&
      dt > 0 &&
      end >= 0 &&
      end <= 30000 &&
      o.contest >= 0 &&
      o.contest < 1 &&
      o.stop >= 0 &&
      o.line >= 0
    )
  )
    throw RangeError('Field parameters');
  const wood = establish(o.group, outlets),
    route = plumbing(wood, o, outlets),
    timeline = [];
  for (const a of wood) {
    const feed = sum(a.members, (s) => s.q);
    a.n = Math.max(1, Math.round(o.duct ? feed / o.duct : a.n));
    const n = o.roots ? a.n : 0;
    const radius = o.match ? max(0.3, min(1.35, o.radius * Math.sqrt(feed / (o.group * 4.273)))) : o.radius;
    a.build = { ...o, radius };
    // Restrict import to fresh water crossing the 15 cm crown in a single pass.
    const window = 2 * radius * 0.15 * 1030 * flow.swift * 300 * 0.18;
    a.fan = { delivery: min(window, n * fan.delivery), area: n * fan.area, cost: fan.cost, mg: n * fan.mg };
  }
  for (let age = 0; age <= end; age += dt) {
    route();
    const trees = [],
      nodes = Array.from({ length: 6 }, () => ({ C: 0, O: 0, gross: 0, W: 0 }));
    for (const a of wood) {
      const { i, j, q, W, h, n, x, y, z, code } = a;
      const row = { i, j, x, y, z, h, code, n, W, q, radius: a.build.radius, C: 0, live: false };
      trees.push(row);
      if (!a.live) continue;
      const p = inspect(a.build, h, { q, W, t: 4 + W / (4 * q), n }, wall, false, a.fan);
      if (!p.alive || p.safety < 2 || p.kgY < 0) {
        a.live = false;
        a.head = 0;
        continue;
      }
      // A colony may spill new precipitate as the riser loses a specified fraction of its temperature excess.
      const rate = o.stop ? min(1, max(0, (((p.topT - 4) * 4 * q) / W - o.stop) / 0.04)) : 1;
      const rise = (rate * p.kgY) / p.kgM;
      const C = p.surplus * 365 - p.carbon * rise;
      const O = max(0, C - p.sink * 365);
      if (!(
        p.used <= a.fan.delivery * 86400 + 1e-5 &&
        p.work <= p.topW + 1e-6 &&
        p.topW <= W + 1e-6 &&
        C > 0
      ))
        throw Error('Crown budget');
      const b = nodes[j];
      b.C += C;
      b.O += O;
      b.gross += (p.work * year) / 0.48;
      b.W += p.topW;
      Object.assign(row, { live: true, C, topT: p.topT, work: p.work });
      a.head = 30 + 1030 * 1.315 * 0.00015 * h * (p.topT - 4);
      a.h += dt * rise;
    }
    const living = trees.filter((t) => t.live),
      tall = living.filter((t) => t.h >= 5);
    const spacing =
      tall.length < 2
        ? []
        : tall
            .map((t) => min(...tall.filter((b) => t !== b).map((b) => distance(b, t))))
            .sort((a, b) => a - b);
    timeline.push({
      age,
      trees,
      nodes,
      lost: sum(wood, (a) => a.lost),
      live: living.length,
      tall: tall.length,
      gap: spacing.length
        ? (spacing[Math.floor(spacing.length / 2)] + spacing[Math.floor((spacing.length - 1) / 2)]) / 2
        : 0,
      peak: max(0, ...living.map((t) => t.h)),
      height: sum(living, (t) => t.h) / (living.length || 1),
      food: sum(nodes, (t) => t.C) * 12.011e-9,
    });
  }
  return timeline;
}
const units = Array.from({ length: 6 }, (_, i) => ({ i, j: i, paths: 1 })),
  state = units.map(() => ({ cover: 1 }));
// Integrate all seasons, retaining only the last century of replaceable catch for the displayed budget.
export function graze(timeline, options = {}) {
  const opt = {
    ...defaults,
    ...options,
    krill: 2000,
    release: 0,
    activity: options.activity ?? 2,
    mix: 0.35,
  };
  const stock = emptyShoals(6),
    history = [],
    results = [];
  let prev,
    yearly,
    fedSince = 0;
  stock.fill(opt.krill / 6);

  for (const f of timeline) {
    if (prev) {
      const readings = prev.nodes;
      const profiles = readings.map((a) => [0, a.C, 0, 0, 0, 0, 0, a.O, a.gross, a.W * year]);
      for (let y = prev.age; y < f.age; y++) {
        yearly = annual(opt, y, stock, units, state, profiles, readings).stats;
        const { catchC, krill, endKrill, oxygenForCatch, spentO2, netO2 } = yearly;
        const replacement = max(0, catchC + min(0, (endKrill - krill) * 0.1)) / 100;
        const full = opt.hunt && catchC >= 4 * opt.hunt - 1e-6 ? 1 : 0;
        fedSince = full ? fedSince + 1 : 0;
        history.push({
          full,
          replacement,
          catchKg: catchC / 100,
          o2: oxygenForCatch,
          spent: spentO2,
          netO2,
        });
        if (history.length > 100) history.shift();
      }
    }
    const mean = (k) => sum(history, (r) => r[k]) / (history.length || 1);
    const kg = mean('replacement'),
      watts = (kg * Jkg) / year;
    results.push({
      ...f,
      stock: f.age ? sum(stock) : opt.krill,
      shoals: stock.slice(),
      fedSince,
      full: Math.round(mean('full') * history.length),
      kg,
      watts,
      meals: watts / hunger,
      catchKg: mean('catchKg'),
      oxygen: mean('netO2') * 0.001,
      spent: mean('spent') * 0.001,
      hunt: mean('o2') * 0.001,
    });
    prev = f;
  }
  return results;
}
// Two rounded feeding grounds, 90 x 40 m and 50 x 50 m. Both volumes searched uniformly.
// Effective filtration discounts missed prey and allows overlap of random passes.
export function feed(timeline, o = {}, watts = hunger, depth = 10) {
  const area = 90 * 40 + 50 * 50,
    sweep = 0.1 * 0.25 * 3600 * 4 * 0.5;
  const fraction = 1 - exp((-sweep * 365) / 4 / (area * depth));
  const hunt = (((watts * year) / Jkg) * 100) / 4;
  const pressure = min(o.pressure ?? defaults.pressure, 4 * fraction);
  const demand = graze(timeline, { ...o, pressure, hunt });
  return graze(timeline, o).map((f, i) => {
    const d = demand[i];
    return {
      ...f,
      hunted: d.stock,
      shoal: d.shoals,
      full: d.full,
      fedSince: d.fedSince,
      landed: d.catchKg,
      draw: d.hunt,
      required: (4 * hunt) / 100,
      density: d.stock / (area * depth),
    };
  });
}
export function run(o = {}, end, dt, watts, depth) {
  return feed(forest(o, end, dt), o, watts, depth);
}
