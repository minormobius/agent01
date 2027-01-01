// The river plain as it gets on without you: the clock, the rain, the flood, and the
// animals as some seven hundred small groups that drift about it. Both lives share it
// and it is what gets saved. No DOM and seeded, so the bots and the selftest run it too.
import { clamp, lerp, smooth, rng, TAU } from './maths.js';
import { table, reaches, heightAt, EDGE, W2, L2, LOW, HIGH } from './land.js';

/** Seconds. A day is two minutes and a year is ten. SUNSET: the sun stays up for a little over half of a day all year, as it does near the equator. */
export const YEAR = 600, DAY = 120, SUNSET = .58;
const Q = {}, h1 = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

/**
 * Who lives here. bands: how many groups; n: how many in one; s: sizes, as a share of a
 * full-grown one; at: which water they keep to. Every number is ours: nobody has counted
 * the animals of Cerrejón. Frogs, small fish and how many of anything there were are guesses.
 */
export const CAST = {
  minnow: { name: 'Small fish', bands: 150, n: [7, 11], s: [.7, 1.5], at: 'any', bank: 0 },
  frog: { name: 'Frog', bands: 170, n: [3, 6], s: [.10, .17], at: 'quiet', bank: 1 },
  lungfish: { name: 'Lungfish', bands: 130, n: [1, 2], s: [.34, 1.62], at: 'quiet', bank: 0 },
  bonytongue: { name: 'Bonytongue', bands: 110, n: [1, 3], s: [.30, 1.6], at: 'deep', bank: 0 },
  puentemys: { name: 'Puentemys', bands: 34, n: [1, 2], s: [.45, 1], at: 'any', bank: 0 },
  carbonemys: { name: 'Carbonemys', bands: 24, n: [1, 1], s: [.6, 1], at: 'deep', bank: 0 },
  cerrejonisuchus: { name: 'Cerrejonisuchus', bands: 76, n: [1, 3], s: [.42, 1.06], at: 'any', bank: 1 },
  anthracosuchus: { name: 'Anthracosuchus', bands: 34, n: [1, 1], s: [.45, 1.05], at: 'still', bank: 0 },
  acherontisuchus: { name: 'Acherontisuchus', bands: 36, n: [1, 1], s: [.42, 1.15], at: 'deep', bank: 0 },
  titanoboa: { name: 'Titanoboa', bands: 36, n: [1, 1], s: [3.4, 12.6], at: 'quiet', bank: 0 },
  palaeophiid: { name: 'The other snake', bands: 5, n: [1, 1], s: [6.2, 8.2], at: 'sea', bank: 0 },
};
export const KINDS = Object.keys(CAST);
const REACH = reaches(24), FIT = { any: () => true, deep: (q) => q.w > 20 && !q.old, still: (q) => q.old === 1 || q.w < 20 && q.old !== 2 || q.z > 900, quiet: (q) => q.w < 24, sea: (q) => q.z < -900 && q.w > 20 }, WHERE = {}; for (const k in FIT) WHERE[k] = REACH.filter(FIT[k]);

export class World {
  constructor(seed = 7, save = null) {
    this.seed = seed; this.r = rng((seed * 7919 + 13) | 0); this.t = YEAR * .84 + DAY * .06; this.line = { titanoboa: 0, cerrejonisuchus: 0 }; this.graves = []; this.nests = []; this.bands = []; this.next = 1; this.turn = 0; this.news = []; this.y = 0; this._clock();
    if (save) this._load(save); else this._settle(); this._clock();
  }
  // ---------------------------------------------------------------- the year
  /** How high this year's flood comes, metres. */
  crest(Y = this.year) { return HIGH * (.62 + .46 * h1(Y * 3.3 + this.seed * .7)); }
  _clock() {
    const t = this.t, y = this.y = t / YEAR - Math.floor(t / YEAR), Y = this.year = Math.floor(t / YEAR); this.day = t / DAY - Math.floor(t / DAY); this.days = Math.floor(t / DAY); this.night = this.day > SUNSET;
    const w = (table(y) - LOW) / (HIGH - LOW); this.water = lerp(LOW, lerp(this.crest(Y), this.crest(Y - 1), smooth(.10, 0, y)), w); this.full = w; this.rise = y < .30;
    const wet = y < .34 ? .62 : y < .5 ? .48 : y < .8 ? .26 : .16, n = Math.floor(t / 31), g = h1(n * 1.7 + this.seed * 3), day = this.day > .28 && this.day < .8 ? 1 : .55; this.rain = g < wet * day ? .35 + .65 * h1(n + .5) : 0;   // the shell eases it in and out
  }
  get season() { const y = this.y; return y < .28 ? 'rising' : y < .48 ? 'high' : y < .80 ? 'falling' : 'low'; }
  /** The nearest channel point that suits, { x, z, w, bed, old, d }. */
  waterNear(x, z, at = 'any', deep = .3) { let b = null, m = 1e18; for (const q of WHERE[at]) { if (q.bed > this.water - deep) continue; const d = (q.x - x) ** 2 + (q.z - z) ** 2; if (d < m) { m = d; b = q; } } return b ? { ...b, d: Math.sqrt(m) } : { x: 250, z: 0, w: 30, bed: -5, old: 0, d: 1e4 }; }
  /** Dry ground beside a point of water. */
  shore(q, lo = 1, hi = 14, r = this.r) { let best = null, m = 1e9; for (let i = 0; i < 16; i++) { const a = r() * TAU, d = q.w + lo + (hi - lo + q.w * .4) * r(), x = clamp(q.x + Math.cos(a) * d, -W2 + 30, W2 - 30), z = clamp(q.z + Math.sin(a) * d, -L2 + 40, L2 - 40), h = heightAt(x, z, Q) - this.water, e = h < .12 ? 9 - h : h > 1.6 ? h : Math.abs(h - .4) * .5; if (e < m) { m = e; best = { x, z, h }; } } return best; }
  _somewhere(k, r = this.r) { const L = WHERE[CAST[k].at], q = L[(r() * L.length) | 0]; return CAST[k].bank ? this.shore(q, 1, 14, r) : q; }
  _settle() { for (const k of KINDS) for (let i = 0; i < CAST[k].bands; i++) { const s = this._somewhere(k); this.band(k, s.x, s.z); } }
  band(k, x, z, n, o = {}) { const C = CAST[k], r = this.r, b = { id: this.next++, k, x, z, n: n ?? C.n[0] + Math.floor(r() * (C.n[1] - C.n[0] + 1)), gx: x, gz: z, wait: r() * 90, seed: r() * 1e6 | 0, ...o }; this.bands.push(b); return b; }
  // ------------------------------------------------------- groups on the move
  /** Advance time and a slice of the groups. Those near you are led by their own animals (on). */
  tick(dt) {
    const Y = this.year; this.t += dt; this._clock(); if (this.year > Y) this._newYear(); const N = this.bands.length; let n = Math.max(1, Math.ceil(N * dt / 2));
    while (n--) { const b = this.bands[this.turn++ % N]; if (!b) continue; const el = this.t - (b.at ?? this.t); b.at = this.t; if (b.on) continue; const dx = b.gx - b.x, dz = b.gz - b.z, d = Math.hypot(dx, dz), v = .55 * el; if (d > 2) { const q = Math.min(1, v / d); b.x += dx * q; b.z += dz * q; } else if ((b.wait -= el) < 0) this._plan(b); }
  }
  _plan(b) { const C = CAST[b.k], r = this.r, L = WHERE[C.at]; b.wait = 40 + r() * 120; for (let i = 0; i < 8; i++) { const q = L[(r() * L.length) | 0]; if (Math.hypot(q.x - b.x, q.z - b.z) > 220 || q.bed > this.water - .4) continue; const s = C.bank ? this.shore(q) : q; b.gx = s.x; b.gz = s.z; return; } }
  /** The rains bring young ones, and every kind that was nearly gone gets its chance back. */
  _newYear() { const r = this.r; for (const k of KINDS) { const C = CAST[k], L = this.bands.filter((b) => b.k === k); for (const b of L) if (b.n < C.n[1] && r() < .7) b.n++; for (let i = L.length; i < C.bands * .92; i++) { const s = this._somewhere(k); this.band(k, s.x, s.z); } } this.graves = this.graves.slice(-40); this.news.push('year'); }
  lose(id) { const b = this.bands.find((q) => q.id === id); if (b && --b.n <= 0) this.bands = this.bands.filter((q) => q !== b); }
  count(k) { let n = 0; for (const b of this.bands) if (!k || b.k === k) n += b.n; return n; }
  // ------------------------------------------------------------------- saved
  save() { const R = (v) => Math.round(v * 10) / 10; return { v: 1, seed: this.seed, t: R(this.t), line: this.line, graves: this.graves, nests: this.nests, bands: this.bands.map((b) => [KINDS.indexOf(b.k), Math.round(b.x), Math.round(b.z), b.n, b.seed, ...(b.mum ? [b.mum] : [])]) }; }
  _load(s) { this.seed = s.seed; this.t = s.t; this.r = rng((s.seed * 7919 + 13 + Math.floor(s.t)) | 0); this.line = { ...this.line, ...s.line }; this.graves = s.graves || []; this.nests = s.nests || []; for (const [k, x, z, n, seed, mum] of s.bands) this.band(KINDS[k], x, z, n, { seed, ...(mum ? { mum } : {}) }); }
}
