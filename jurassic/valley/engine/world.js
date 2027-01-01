// The valley as it gets on without you: the year, the weather, the water, and about
// a thousand animals in some three hundred bands that drift between grazing and
// water all over it. It is what both lives share, and it is what gets saved: who is
// left, where the bones lie, which burrows and nests were dug and by whom.
// No DOM and seeded, so the bots and the selftest run it too.
import { clamp, lerp, smooth, rng, TAU } from './maths.js';
import { table, reaches, heightAt, lush, EDGE, W2, FLOOD } from './land.js';

export const YEAR = 600, DAY = 120, SUNSET = .62;
const Q = {}, h1 = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

/**
 * Who lives here. bands: how many groups; n: how many in one. The order of
 * abundance follows the 848 skeletons counted by Martinez et al. (2012), with the
 * small animals raised, since small skeletons are lost more often.
 * near: how far from water they like to be, metres.
 */
export const CAST = {
  hyperodapedon: { name: 'Hyperodapedon', bands: 48, n: [5, 11], near: [12, 190], sense: 42 },
  exaeretodon: { name: 'Exaeretodon', bands: 27, n: [3, 6], near: [15, 230], sense: 50 },
  ischigualastia: { name: 'Ischigualastia', bands: 14, n: [2, 4], near: [20, 300], sense: 40 },
  aetosauroides: { name: 'Aetosauroides', bands: 22, n: [1, 2], near: [20, 420], sense: 30 },
  eoraptor: { name: 'Eoraptor', bands: 42, n: [2, 4], near: [15, 420], sense: 60 },
  trialestes: { name: 'Trialestes', bands: 24, n: [1, 1], near: [30, 480], sense: 60 },
  proterochampsa: { name: 'Proterochampsa', bands: 34, n: [1, 2], near: [0, 0], sense: 18 },
  herrerasaurus: { name: 'Herrerasaurus', bands: 32, n: [1, 2], near: [20, 380], sense: 85 },
  saurosuchus: { name: 'Saurosuchus', bands: 15, n: [1, 1], near: [15, 320], sense: 70 },
  chiniquodon: { name: 'Chiniquodon', bands: 56, n: [1, 3], near: [40, 260], sense: 40 },
};
export const KINDS = Object.keys(CAST);
const REACH = reaches();

export class World {
  constructor(seed = 7, save = null) {
    this.seed = seed; this.r = rng((seed * 7919 + 13) | 0); this.t = DAY * 1.06; this.bones = []; this.holes = []; this.nests = []; this.line = { herrerasaurus: 0, chiniquodon: 0 }; this.stats = { born: 0, died: 0 }; this.bands = []; this.next = 1; this.turn = 0; this.news = [];
    if (save) this._load(save); else this._settle(); this._clock();
  }
  // ---------------------------------------------------------------- the year
  _clock() {
    const t = this.t, y = this.y = t / YEAR - Math.floor(t / YEAR), Y = this.year = Math.floor(t / YEAR); this.day = t / DAY - Math.floor(t / DAY); this.days = Math.floor(t / DAY); this.night = this.day > SUNSET;
    this.dry = y < .05 ? 1 - smooth(0, .05, y) : smooth(.34, .80, y); const big = Y > 0 && h1(Y * 3.3 + this.seed) < .42; this.flood = big ? smooth(.05, .075, y) * smooth(.16, .11, y) : 0; this.water = lerp(table(y), FLOOD, this.flood);
    const gust = h1(Math.floor(t / 23) + this.seed * 3), first = y < .11 ? 1 : 0; let rain = first ? .45 + .55 * gust : y < .34 ? (gust > .72 ? (gust - .72) * 3 : 0) : 0; if (Y === 0 && t < DAY * 1.5) rain = 0; this.rain = rain; // the shell eases it in and out
    const ashY = h1(Y * 7.7 + this.seed * 5) < .30 && Y > 0 ? .44 + .2 * h1(Y + .5) : 9, a = (y - ashY) * YEAR; this.ash = a > 0 ? smooth(0, 14, a) * smooth(210, 80, a) : 0; this.ashing = a > 0 && a < 60; this.flow = clamp((this.water + .9) / 1.3);
  }
  get season() { const y = this.y; return y < .12 ? 'rains' : y < .36 ? 'green' : y < .66 ? 'drying' : 'dry'; }
  /** The nearest water that is there today, {x, z, d}. */
  waterNear(x, z, deep = .12) { let b = null, m = 1e18; for (const q of REACH) { if (q.bed > this.water - deep) continue; const d = (q.x - x) ** 2 + (q.z - z) ** 2; if (d < m) { m = d; b = q; } } return b ? { x: b.x, z: b.z, w: b.w, d: Math.sqrt(m) } : { x, z: EDGE.south - 400, w: 200, d: 1e4 }; }
  /** Somewhere dry to stand near a point. */
  spot(x, z, lo, hi, r = this.r) { let best = null, m = -1; for (let i = 0; i < 9; i++) { const a = r() * TAU, d = lo + (hi - lo) * r(), X = clamp(x + Math.cos(a) * d, -W2 + 60, W2 - 60), Z = clamp(z + Math.sin(a) * d, EDGE.north + 120, EDGE.south - 500), h = heightAt(X, Z, Q); if (h < this.water + .28 || Q.wall > .15) continue; const g = lush(X, Z, Q) + r() * .5; if (g > m) { m = g; best = { x: X, z: Z }; } } return best || { x, z }; }
  _settle() {
    const r = this.r; for (const k of KINDS) { const C = CAST[k]; for (let i = 0; i < C.bands; i++) {
      const want = EDGE.north + 300 + (i + r()) / C.bands * (EDGE.south - EDGE.north - 1300); let q = null, m = 1e9; for (let n = 0; n < 40; n++) { const c = REACH[(r() * REACH.length) | 0], d = Math.abs(c.z - want); if (d < m && (k !== 'proterochampsa' || c.bed < -1.5)) { m = d; q = c; } } q = q || REACH[0];
      const s = C.near[1] ? this.spot(q.x, q.z, q.w + C.near[0], q.w + C.near[1], r) : q; this.band(k, s.x, s.z, C.n[0] + Math.floor(r() * (C.n[1] - C.n[0] + 1)));
    } }
  }
  band(k, x, z, n, o = {}) { const b = { id: this.next++, k, x, z, n, kids: n > 2 ? Math.floor(n * .3) : 0, gx: x, gz: z, dry: this.r() * 80, wait: this.r() * 40, ...o }; this.bands.push(b); return b; }
  // ------------------------------------------------------- bands on the move
  /** Advance time and a slice of the bands. Bands near (x, z) are led by their own animals. */
  tick(dt, x = 1e9, z = 0, skip = false) {
    const y0 = this.y; this.t += dt; this._clock(); if (this.y < y0) this._newYear(); const N = this.bands.length, n = skip ? N : Math.max(1, Math.ceil(N * dt / 1.5)); this.acc = this.acc || 0;
    for (let i = 0; i < n; i++) { const b = this.bands[this.turn++ % N]; if (!b) continue; const el = Math.min(this.t - (b.at ?? this.t), skip ? 1e9 : 30); b.at = this.t; if (b.on && !skip) continue; this._drift(b, el); }
  }
  _drift(b, el) {
    b.dry += el * (1 + this.dry * .5); b.wait -= el; const C = CAST[b.k], dx = b.gx - b.x, dz = b.gz - b.z, d = Math.hypot(dx, dz), v = b.k === 'saurosuchus' || b.k === 'herrerasaurus' ? 1.1 : .75;
    if (d > 4) { const q = Math.min(1, v * el / d); b.x += dx * q; b.z += dz * q; } else if (b.wait < 0) this.plan(b); void C;
  }
  /** Where to next: water if it is time, else somewhere green not far from it. */
  plan(b) {
    const C = CAST[b.k], r = this.r; if (b.k === 'proterochampsa') { const w = this.waterNear(b.x, b.z, .35); b.gx = w.x + (r() - .5) * 12; b.gz = w.z + (r() - .5) * 24; b.wait = 30 + r() * 50; b.dry = 0; return 'water'; }
    if (b.dry > 110) { const w = this.waterNear(b.x, b.z), a = Math.atan2(b.z - w.z, b.x - w.x) + (r() - .5) * .8; b.gx = w.x + Math.cos(a) * (w.w + 5); b.gz = w.z + Math.sin(a) * (w.w + 5); b.wait = 22 + r() * 18; b.dry = 0; return 'water'; }
    const w = this.waterNear(b.x, b.z), far = 1 - .35 * this.dry, s = this.spot(w.x, w.z, w.w + C.near[0], (w.w + C.near[1]) * far, r); b.gx = s.x; b.gz = s.z; b.wait = 25 + r() * 45; return 'graze';
  }
  /** The rains: young everywhere, and every band that was nearly gone gets its chance back. */
  _newYear() { const r = this.r; for (const b of this.bands) { const C = CAST[b.k]; if (b.n > 1 && b.n < C.n[1] + 2 && r() < .8) { const k = Math.max(1, Math.round(b.n * .3)); b.n += k; b.kids += k; this.stats.born += k; } if (b.n > C.n[1] + 1 || (b.n > 1 && r() < .12)) { const k = Math.ceil(b.n * (.15 + .25 * r())); b.n -= k; b.kids = Math.min(b.kids, b.n - 1); this.stats.died += k; } } this.bands = this.bands.filter((b) => b.n > 0); for (const k of KINDS) { const have = this.bands.filter((b) => b.k === k).length; for (let i = have; i < CAST[k].bands * .85; i++) { const s = this.spot((r() - .5) * 1600, lerp(EDGE.north + 400, EDGE.south - 1200, r()), 0, 300, r); this.band(k, s.x, s.z, CAST[k].n[0]); } } this.holes = this.holes.filter((h) => h.own || this.year - h.yr < 3); this.news.push('year'); }
  /** Let a stretch of time go by all at once. */
  skip(s) { let n = Math.ceil(s / 20); const d = s / n; while (n--) this.tick(d, 1e9, 0, true); }
  count(k) { let n = 0; for (const b of this.bands) if (!k || b.k === k) n += b.n; return n; }
  /** Bones stay. The oldest plain ones make room; yours never do. */
  bury(o) { this.bones.push({ yr: this.year, ...o }); while (this.bones.length > 160) { const i = this.bones.findIndex((q) => !q.who); this.bones.splice(Math.max(0, i), 1); } }
  // ------------------------------------------------------------------- saved
  save() { const R = (v) => Math.round(v * 10) / 10; return { v: 1, seed: this.seed, t: R(this.t), line: this.line, stats: this.stats, bones: this.bones.map((b) => ({ ...b, x: R(b.x), z: R(b.z), s: +(b.s || 1).toFixed(2), yaw: R(b.yaw || 0) })), holes: this.holes.filter((h) => h.yr != null).map((h) => ({ x: R(h.x), z: R(h.z), yr: h.yr, own: h.own || 0, by: h.by })), nests: this.nests.map((n) => ({ x: R(n.x), z: R(n.z), yr: n.yr, by: n.by })), bands: this.bands.map((b) => [KINDS.indexOf(b.k), Math.round(b.x), Math.round(b.z), b.n, b.kids]) }; }
  _load(s) { this.seed = s.seed; this.t = s.t; this.r = rng((s.seed * 7919 + 13 + Math.floor(s.t)) | 0); this.line = { ...this.line, ...s.line }; this.stats = { ...this.stats, ...s.stats }; this.bones = s.bones || []; this.holes = s.holes || []; this.nests = s.nests || []; for (const [k, x, z, n, kids] of s.bands) this.band(KINDS[k], x, z, n, { kids }); this._clock(); }
}
