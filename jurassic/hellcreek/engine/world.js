// The valley as it gets on without you: the year, the weather, the water, some two
// hundred and fifty animals in bands, and, if it is ever asked for, the last day and
// what came after. All three lives share it, and it is what gets saved.
// No DOM and seeded, so the bots and the selftest run it too.
import { clamp, lerp, smooth, rng, TAU } from './maths.js';
import { table, reaches, heightAt, lush, EDGE, W2, L2, FLOOD } from './land.js';
import { HOUR, DAYLONG, SUNSET, SURGES, MOUTH, BORE, bore, pall, seasons } from './sky.js';

export const YEAR = 600, DAY = 120; export { SUNSET };
const Q = {}, MIN = 60, h1 = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

/**
 * Who lives here. bands: how many groups; n: how many in one; near: how far from water
 * they like to be, metres; sense: how far they notice things.
 * Counted bones put Triceratops first and Tyrannosaurus and Edmontosaurus behind it
 * (Horner et al. 2011), and the order follows that. The numbers do not: one tyrannosaur
 * lived on about a hundred square kilometres (Marshall et al. 2021), so most days a
 * valley this size would have had none. Ours always has some.
 */
export const CAST = {
  triceratops: { name: 'Triceratops', bands: 16, n: [1, 4], near: [12, 320], sense: 42 },
  edmontosaurus: { name: 'Edmontosaurus', bands: 7, n: [5, 11], near: [12, 240], sense: 62 },
  tyrannosaurus: { name: 'Tyrannosaurus', bands: 7, n: [1, 2], near: [20, 420], sense: 90 },
  nanotyrannus: { name: 'Nanotyrannus', bands: 7, n: [1, 2], near: [20, 420], sense: 78 },
  ankylosaurus: { name: 'Ankylosaurus', bands: 5, n: [1, 1], near: [15, 300], sense: 26 },
  pachycephalosaurus: { name: 'Pachycephalosaurus', bands: 8, n: [2, 4], near: [30, 380], sense: 58 },
  thescelosaurus: { name: 'Thescelosaurus', bands: 15, n: [2, 4], near: [8, 220], sense: 60 },
  anzu: { name: 'Anzu', bands: 7, n: [1, 2], near: [10, 260], sense: 64 },
  didelphodon: { name: 'Didelphodon', bands: 16, n: [1, 1], near: [5, 90], sense: 34 },
  azhdarchid: { name: 'The giant pterosaur', bands: 4, n: [1, 2], near: [10, 260], sense: 75 },
  croc: { name: 'A crocodilian', bands: 13, n: [1, 2], near: [0, 0], sense: 16 },
  mosasaur: { name: 'A mosasaur', bands: 2, n: [1, 1], near: [0, 0], sense: 45 },
  digger: { name: 'The digger', bands: 26, n: [1, 2], near: [60, 300], sense: 30 },
};
export const KINDS = Object.keys(CAST), SWIMS = { croc: 1, mosasaur: 1 }, LASTS = { croc: 1, digger: 1 };   // who is still there afterwards
const REACH = reaches(), BIG = REACH.filter((q) => q.w > 19 && !q.old && q.x < 1300);

/** Years since the last day → how far the forest has got: 1 the day itself, about 1.5 ferns, 2 to 3 a few trees, 5 woods again. */
export const ageOf = (yr) => (yr <= 0 ? 0 : yr < 3 ? 1.06 + .56 * smooth(.4, 3, yr) : yr < 1000 ? 1.62 + .50 * Math.log10(yr / 3) / Math.log10(1000 / 3) : yr < 1e5 ? 2.12 + 1.9 * (Math.log10(yr) - 3) / 2 : Math.min(5.2, 4.02 + 1.18 * Math.log10(yr / 1e5) / Math.log10(3)));
/** And how big the biggest mammals have got, as a length. Back to what they had been after a hundred thousand years, three times the weight after three hundred thousand (Lyson et al. 2019). */
export const stature = (yr) => 1 + .442 * smooth(1e5, 3e5, yr);

export class World {
  constructor(seed = 7, save = null) {
    this.seed = seed; this.r = rng((seed * 7919 + 13) | 0); this.t = DAY * .22; this.bones = []; this.holes = []; this.nests = []; this.line = { tyrannosaurus: 0, triceratops: 0, digger: 0 }; this.stats = { born: 0, died: 0 }; this.bands = []; this.next = 1; this.turn = 0; this.news = [];
    this.coming = false; this.T = null; this.since = 0; this.seen = 0; this.b = [1e4, 0, 30, 0];
    if (save) this._load(save); else this._settle(); this._clock();
  }
  // ---------------------------------------------------------------- the year
  _clock() {
    const t = this.t, y = this.y = t / YEAR - Math.floor(t / YEAR), Y = this.year = Math.floor(t / YEAR); this.day = t / DAY - Math.floor(t / DAY); this.days = Math.floor(t / DAY); if (this.T != null && !this.since) { const d = HOUR + this.T / DAYLONG; this.day = d - Math.floor(d); } this.night = this.day > SUNSET;
    const big = Y > 0 && !this.coming && h1(Y * 3.3 + this.seed) < .45; this.flood = big ? smooth(.10, .13, y) * smooth(.20, .16, y) : 0; this.water = lerp(table(y), FLOOD, this.flood); this.season4 = seasons(y, this.season4); this.lean = smooth(.66, .82, y) * smooth(1.06, .96, y) + smooth(.06, 0, y) * .6;     // how little there is to eat: winter
    const gust = h1(Math.floor(t / 23) + this.seed * 3), wet = big && y > .06 && y < .17 ? 1 : y < .25 || y > .58 && y < .82 ? .45 : .2; this.rain = this.T != null && this.since < 3 || this.coming ? 0 : gust > 1 - wet * .55 ? clamp(.35 + .65 * h1(Math.floor(t / 23) + 9)) : 0; if (Y === 0 && t < DAY * 1.2) this.rain = 0;
    this.b = this.T != null && !this.since ? bore(this.T, this.b) : this.b; if (this.since) this.b[1] = 0; this.dark = this.T == null ? 0 : this.since ? 1 - smooth(.7, 2.6, this.since) * .985 : pall(this.T); if (this.since > 3) this.dark = 0; this.age = this.T == null ? 0 : this.since ? ageOf(this.since) : this.T < 24 * MIN ? 0 : lerp(1, 1.06, smooth(24 * MIN, 90 * MIN, this.T)); this.big = stature(this.since);
  }
  get season() { const y = this.y; return this.T != null && this.since < 3 ? (this.since ? 'dark' : 'last') : y < .25 ? 'spring' : y < .52 ? 'summer' : y < .76 ? 'autumn' : 'winter'; }
  /** Nobody big is left. */
  get after() { return this.since > 0; }
  /** How high the water stands at x: one level, or a surge with a front to it. The same sum as level() in render.js. */
  at(x) { const b = this.b; if (b[1] < .01) return this.water; const q = (x - b[0]) / b[2]; return this.water + b[1] * (smooth(-1, 1, q) + .16 * Math.exp(-q * q * 2) * b[3]); }

  // ------------------------------------------------------------ the last day
  /** Bring on the last spring. What is left of the year goes by; then one afternoon like any other. */
  spring() { if (this.T != null || this.coming) return false; const Y = Math.floor(this.t / YEAR) + 1, to = Y * YEAR + DAY * .40; this.skip(to - this.t); this.coming = true; this._clock(); return true; }
  /** Seconds of that day for a second of ours: as it was while there is something to see, quicker while there is only waiting. x: where you stand. */
  pace(x, under) { const T = this.T, d = this.b[0] - x; if (T < -75) return 3; if (T < 15) return 1; if (this.b[1] > 1 && d > -160 && d < 620) return 1.6; if (under && T > 20 * MIN) return 26; return T < 11 * MIN ? 9 : T < 34 * MIN ? 6.5 : T < 46 * MIN ? 11 : 22; }
  _last(dt, x, under) {
    if (this.since) { if (this.since < 3) { const a = this.since; this.since += dt * (a < .02 ? .0008 : a < .5 ? .004 : .011) * (under ? 4 : 1); if (a < 3 && this.since >= 3) { this.since = 3; this.news.push('sun'); } } else this.since += dt / YEAR; return; }
    const a = this.T; this.T += dt * this.pace(x, under); for (const [t, n] of [[0, 'contact'], [6 * MIN, 'quake'], [12.6 * MIN, 'bigquake'], [13.4 * MIN, 'glass'], [SURGES[0][0], 'surge'], [24 * MIN, 'fire'], [SURGES[1][0], 'surge2'], [45 * MIN, 'cooling'], [70 * MIN, 'dark']]) if (a < t && this.T >= t) this.news.push(n);
    if (this.T > 100 * MIN) { this.since = .003; this.t = Math.floor(this.t / DAY) * DAY + DAY * (HOUR + this.T / DAYLONG); this.news.push('after'); }
  }
  /** Everyone that did not live through it, all at once: bones where they stood. */
  hush() { for (const b of this.bands) if (!LASTS[b.k]) { if (this.bones.length < 120 && !SWIMS[b.k] && b.k !== 'didelphodon') this.bury({ x: b.x, z: b.z, yaw: b.x, k: b.k, s: 1 }); this.stats.died += b.n; b.n = 0; } else if (b.k === 'digger' && this.r() < .7) b.n = 0; this.bands = this.bands.filter((b) => b.n > 0); this.nests = []; }
  /** Let a long time go by. */
  leap(years) { if (!(this.since >= 3)) return; this.since += years; this.skip(YEAR); this.bones = years > 300 ? [] : this.bones; if (years > 300) { this.holes = this.holes.filter((h) => h.own); this.nests = []; } for (const k of ['digger', 'croc']) { const have = this.bands.filter((b) => b.k === k).length; for (let i = have; i < CAST[k].bands * 1.3; i++) this._new(k); } this._clock(); }

  /** The nearest water that is there today, {x, z, d}. */
  waterNear(x, z, deep = .12) { let b = null, m = 1e18; for (const q of REACH) { if (q.bed > this.water - deep) continue; const d = (q.x - x) ** 2 + (q.z - z) ** 2; if (d < m) { m = d; b = q; } } return b ? { x: b.x, z: b.z, w: b.w, d: Math.sqrt(m) } : { x: EDGE.east + 100, z, w: 200, d: 1e4 }; }
  /** Somewhere dry to stand near a point. */
  spot(x, z, lo, hi, r = this.r) { let best = null, m = -1; for (let i = 0; i < 9; i++) { const a = r() * TAU, d = lo + (hi - lo) * r(), X = clamp(x + Math.cos(a) * d, EDGE.west + 60, EDGE.east - 130), Z = clamp(z + Math.sin(a) * d, EDGE.north + 80, EDGE.south - 80), h = heightAt(X, Z, Q); if (h < this.water + .30 || Q.sea > .2 || Q.river < 2) continue; const g = lush(X, Z, Q) + r() * .5; if (g > m) { m = g; best = { x: X, z: Z }; } } return best || { x, z }; }
  _new(k, i = this.r() * 1, N = 1) {
    const C = CAST[k], r = this.r, want = lerp(EDGE.west + 120, EDGE.east - 220, (i + r()) / N), from = k === 'mosasaur' ? BIG : k === 'croc' ? REACH.filter((c) => c.bed < -1.9) : REACH; let q = null, m = 1e9; for (let n = 0; n < 40; n++) { const c = from[(r() * from.length) | 0], d = Math.abs(c.x - want); if (d < m) { m = d; q = c; } }
    const s = C.near[1] ? this.spot(q.x, q.z, q.w + C.near[0], q.w + C.near[1], r) : q; return this.band(k, s.x, s.z, C.n[0] + Math.floor(r() * (C.n[1] - C.n[0] + 1)));
  }
  _settle() { for (const k of KINDS) for (let i = 0; i < CAST[k].bands; i++) this._new(k, i, CAST[k].bands); }
  band(k, x, z, n, o = {}) { const b = { id: this.next++, k, x, z, n, kids: n > 2 ? Math.floor(n * .3) : 0, gx: x, gz: z, dry: this.r() * 80, wait: this.r() * 40, ...o }; this.bands.push(b); return b; }
  // ------------------------------------------------------- bands on the move
  /** Advance time and a slice of the bands. Bands near (x, z) are led by their own animals. */
  tick(dt, x = 1e9, z = 0, skip = false, under = false) {
    const y0 = this.y; if (this.coming && this.T == null) { this.t += dt; if (this.t / DAY % 1 >= HOUR - 260 / DAYLONG) { this.T = -260; this.coming = false; this.news.push('light'); } } else if (this.T == null || this.since) this.t += dt; if (this.T != null) this._last(dt, x, under); this._clock(); if (this.y < y0) this._newYear(); const N = this.bands.length, n = skip ? N : Math.max(1, Math.ceil(N * dt / 1.5));
    for (let i = 0; i < n; i++) { const b = this.bands[this.turn++ % N]; if (!b) continue; const el = Math.min(this.t - (b.at ?? this.t), skip ? 1e9 : 30); b.at = this.t; if (b.on && !skip) continue; this._drift(b, el); }
  }
  _drift(b, el) {
    b.dry += el; b.wait -= el; const dx = b.gx - b.x, dz = b.gz - b.z, d = Math.hypot(dx, dz), v = b.k === 'mosasaur' ? 2 : b.k === 'tyrannosaurus' || b.k === 'nanotyrannus' ? 1.3 : b.k === 'digger' ? .3 : .8;
    if (d > 4) { const q = Math.min(1, v * el / d); b.x += dx * q; b.z += dz * q; } else if (b.wait < 0) this.plan(b);
  }
  /** Where to next: water if it is time, else somewhere green not far from it. */
  plan(b) {
    const C = CAST[b.k], r = this.r; if (b.k === 'mosasaur') { let q = null, m = 1e9; for (let i = 0; i < 12; i++) { const c = BIG[(r() * BIG.length) | 0], d = Math.abs(c.x - b.x); if (d < m && d > 60) { m = d; q = c; } } if (q) { b.gx = q.x; b.gz = q.z; } b.wait = 12 + r() * 30; return 'water'; }
    if (b.k === 'croc') { const w = this.waterNear(b.x, b.z, .6); b.gx = w.x + (r() - .5) * 24; b.gz = w.z + (r() - .5) * 12; b.wait = 30 + r() * 50; b.dry = 0; return 'water'; }
    if (b.k !== 'digger' && b.dry > 110) { const w = this.waterNear(b.x, b.z), a = Math.atan2(b.z - w.z, b.x - w.x) + (r() - .5) * .8; b.gx = w.x + Math.cos(a) * (w.w + 5); b.gz = w.z + Math.sin(a) * (w.w + 5); b.wait = 22 + r() * 18; b.dry = 0; return 'water'; }
    const w = this.waterNear(b.x, b.z), s = this.spot(w.x, w.z, w.w + C.near[0], w.w + C.near[1], r); b.gx = s.x; b.gz = s.z; b.wait = 25 + r() * 45; return 'graze';
  }
  /** Spring: young everywhere, and every kind that was nearly gone gets its chance back. */
  _newYear() {
    const r = this.r; for (const b of this.bands) { const C = CAST[b.k]; if (b.n > 1 && b.n < C.n[1] + 2 && r() < .8) { const k = Math.max(1, Math.round(b.n * .3)); b.n += k; b.kids += k; this.stats.born += k; } if (b.n > C.n[1] + 1 || (b.n > 1 && r() < .12)) { const k = Math.ceil(b.n * (.15 + .25 * r())); b.n -= k; b.kids = Math.min(b.kids, b.n - 1); this.stats.died += k; } } this.bands = this.bands.filter((b) => b.n > 0);
    for (const k of KINDS) { if (this.T != null && !LASTS[k]) continue; const have = this.bands.filter((b) => b.k === k).length; for (let i = have; i < CAST[k].bands * .85; i++) this._new(k); } this.holes = this.holes.filter((h) => h.own || this.year - h.yr < 3); this.news.push('year');
  }
  /** Let a stretch of time go by all at once. */
  skip(s) { if (s <= 0) return; let n = Math.ceil(s / 20); const d = s / n; while (n--) this.tick(d, 1e9, 0, true); }
  count(k) { let n = 0; for (const b of this.bands) if (!k || b.k === k) n += b.n; return n; }
  /** Bones stay. The oldest plain ones make room; yours never do. */
  bury(o) { this.bones.push({ yr: this.year, ...o }); while (this.bones.length > 160) { const i = this.bones.findIndex((q) => !q.who); this.bones.splice(Math.max(0, i), 1); } }
  // ------------------------------------------------------------------- saved
  save() { const R = (v) => Math.round(v * 10) / 10; return { v: 1, seed: this.seed, t: R(this.t), T: this.T == null ? null : R(this.T), since: this.since, coming: this.coming, line: this.line, stats: this.stats, bones: this.bones.map((b) => ({ ...b, x: R(b.x), z: R(b.z), s: +(b.s || 1).toFixed(2), yaw: R(b.yaw || 0) })), holes: this.holes.filter((h) => h.yr != null).map((h) => ({ x: R(h.x), z: R(h.z), yr: h.yr, own: h.own || 0, by: h.by })), nests: this.nests.map((n) => ({ x: R(n.x), z: R(n.z), yr: n.yr, by: n.by, k: n.k })), bands: this.bands.map((b) => [KINDS.indexOf(b.k), Math.round(b.x), Math.round(b.z), b.n, b.kids]) }; }
  _load(s) { this.seed = s.seed; this.t = s.t; this.T = s.T ?? null; this.since = s.since || 0; this.coming = !!s.coming; this.r = rng((s.seed * 7919 + 13 + Math.floor(s.t)) | 0); this.line = { ...this.line, ...s.line }; this.stats = { ...this.stats, ...s.stats }; this.bones = s.bones || []; this.holes = s.holes || []; this.nests = s.nests || []; for (const [k, x, z, n, kids] of s.bands) this.band(KINDS[k], x, z, n, { kids }); this._clock(); }
}
export { L2, W2, MOUTH, BORE };
