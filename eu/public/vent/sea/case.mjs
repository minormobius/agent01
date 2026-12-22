// The 1,480-tonne case uses a recalibrated 10× engine response table.
import { simulate, code, names } from '../field/field.mjs';
import library from './responses.mjs';
import { life } from '../descent/builders/crowns/life.mjs';
export { code, names };
export const opts = {
  krill: 2000,
  pressure: 0.25,
  access: 0.75,
  oxygen: 1,
  insulation: 0.25,
  throughput: 0.1,
  resized: true,
};
export const run = (seed = 976, frames = true) => simulate({ ...opts, seed }, frames, library);
export const sum = (a) => a.reduce((a, b) => a + b, 0);
export const mean = (a, k) => sum(a.map((r) => r[k])) / a.length;
// One experiment for the life history, map, census and paired interventions.
// Only the paired controls override the high-yield engine coefficient.
export const reference = Object.freeze({ field: 193, year: 250, site: 'B04', seed: 976 });
export function selection(q) {
  const pick = (id, min, max) => {
    const n = Number(q.get(id));
    return Number.isInteger(n) && n >= min && n <= max ? n : reference[id];
  };
  const site =
    Array.from({ length: 96 }, (_, i) => code(i)).find((id) => id === q.get('site')) ?? reference.site;
  return {
    field: pick('field', 1, 400),
    year: pick('year', 200, 299),
    site,
    seed: [976, 8895, 16814].includes(+q.get('seed')) ? +q.get('seed') : 976,
  };
}
export function context(s) {
  const q = new URLSearchParams({ field: s.field, year: s.year, site: s.site });
  if (s.seed && s.seed !== 976) q.set('seed', s.seed);
  return q;
}
function snapshot(w, day) {
  const bands = w.bands.map((s) => ({
    a: s.a,
    b: s.b,
    r: s.r,
    R: s.R,
    alive: s.carbon > 0,
    parent: s.parent,
    T: s.T,
    born: s.born,
    flow: s.flow,
  }));
  const links = w.links.map((l) => ({
    a: w.bands[l.a].b,
    b: w.bands[l.b].b,
    r: l.r,
    R: l.R,
    brace: true,
    alive: false,
  }));
  return {
    day,
    bands,
    links,
    mm: Math.max(...bands.map((b) => b.b[1])),
    living: bands.filter((b) => b.alive).length,
    forks: w.forks,
    joins: links.length,
    tips: w.bands.filter((s) => s.carbon > 0 && !s.kids.length).length,
    flow: w.q,
    work: w.power,
    fixed: w.fixedC,
    oxygen: w.oxygen,
    credit: w.credit,
    deposited: w.precip - w.dissolved - w.discard - w.bands.reduce((m, b) => m + b.bank, 0),
  };
}
export function replay(v, seed = 976, { record, engine = 10 } = {}) {
  if (v.strain < 0) return null;
  const params = {
    ...library.strains[v.strain],
    engineGain: engine,
    feed: v.feed,
    hot: v.t,
    seed,
    surge: 0,
    days: 1095,
    stride: record ? 1 : 365,
  };
  let frame, watts;
  const outcome = life(params, (w, day) => {
    if (!day) watts = w.available;
    frame = snapshot(w, day);
    if (record) record.push(frame);
  });
  if (outcome.capped) throw Error('Replay exceeded solver bounds');
  return { ...frame, seed, watts, reason: outcome.reason, last: outcome.last, tipLoss: outcome.tipLoss };
}
export const radius = 1444.140093743237;
function rng(x) {
  return () => {
    x = (x + 0x6d2b79f5) | 0;
    let t = Math.imul(x ^ (x >>> 15), 1 | x);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function sky() {
  const rand = rng(976),
    h = Math.floor(rand() * 250);
  return Array.from({ length: 250 }, (_, i) => {
    const v = i === h ? 0 : rand(),
      a = 2 * Math.PI * rand();
    return {
      id: i + 1,
      u: Math.sqrt(v) * Math.cos(a),
      v: Math.sqrt(v) * Math.sin(a),
      km: 2 * radius * Math.asin(Math.sqrt(v)),
    };
  });
}
// An invented spatial realization of 400 otherwise unresolved cells.
// Ten sinuous parallel traces. Map units are km; a terrace is .6 by .2 km.
export function trace(i, x) {
  return (
    (i - 4.5) * 1.38 +
    0.53 * Math.sin(x * 0.29 + 0.87) +
    0.29 * Math.cos(x * 0.67 + 1.05) +
    0.33 * Math.sin(i * 1.84 + x * 0.47) +
    0.2 * Math.cos(1.19 * i + x * 0.71) +
    0.07 * Math.sin(x * 1.54 + 0.9 * i)
  );
}
export function district() {
  const rand = rng(2943),
    rows = [31, 46, 32, 40, 30, 44, 45, 46, 42, 44],
    tiles = [];
  for (const [j, n] of rows.entries()) {
    // Reserve a complete 600 x 200 m footprint at each site. Uneven spacing
    // leaves gaps along each fault. No subdistrict layout enters the yields.
    const gaps = Array.from({ length: n + 1 }, () => Math.pow(rand(), 6) + 0.008);
    const remainder = (31.5 - 0.625 * n) / sum(gaps);
    let x = -15.75 + 0.625 / 2;
    for (let k = 0; k < n; k++) {
      x += gaps[k] * remainder;
      const i = tiles.length;
      tiles.push({ id: i + 1, x, y: trace(j, x) + 0.125 * (rand() - 0.5), seed: 976 + ((i * 37) % 64) * 7919 });
      x += 0.625;
    }
  }
  return tiles;
}
