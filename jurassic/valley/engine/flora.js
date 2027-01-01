// What grows where. Every plant has a fixed place, worked out from its square of
// ground, so a tree you pass today is there next year. Mostly low plants, trees in
// strips along the water, a few big ones out on the flats: herbs did best here, and
// the country was only sparsely wooded (Shipman 2004; Colombi & Parrish 2008).
//
// Each square keeps its plants as rows of eight numbers, x y z size turn tint - -,
// which is exactly what the graphics card wants, so drawing them is copying them.
import { clamp, smooth, fbm, noise2, rng } from './maths.js';
import { heightAt, ground, lush, slopeAt, W2, EDGE } from './land.js';

const NEAR = 16, FAR = 128, Q = {}, key = (i, j) => (i + 4096) * 8192 + j + 4096;
const pack = (L) => Float32Array.from(L);
export const TREES = ['rhex', 'coni'], TALL = ['rhex', 'coni', 'dicro', 'cycad', 'log'];

export class Flora {
  constructor() { this.near = new Map(); this.far = new Map(); this.tick = 0; }
  _seed(i, j, k) { return ((i * 92821) ^ (j * 68917) ^ (k * 1299721)) >>> 0; }
  /** Trees, bushes and fallen trunks of one 128 m square. */
  tall(i, j) {
    const k = key(i, j); let T = this.far.get(k); if (T) { T.tick = this.tick; return T; }
    const r = rng(this._seed(i, j, 1)), L = { rhex: [], coni: [], dicro: [], cycad: [], log: [] }, step = 8.6, n = Math.floor(FAR / step), x0 = i * FAR, z0 = j * FAR; T = { tick: this.tick, x: x0 + FAR / 2, z: z0 + FAR / 2, trees: [] };
    if (Math.abs(T.x) < W2 + 260 && T.z > EDGE.north - 300 && T.z < EDGE.south + 300) for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) {
      const x = x0 + (a + r()) * step, z = z0 + (b + r()) * step, u = r(), v = r(), w = r(), t = r(), turn = r() * 6.283; if (u > .5) continue;             // most spots are bare; do not ask about them
      const h = heightAt(x, z, Q), d = Q.river, grove = smooth(-.12, .42, fbm(x * .0085 + 40, z * .0085, 3)), dry = Math.max(Q.fan, Q.ramp); if (h < .62 || d < 1.5 || Q.wall > .25 || Q.lake > .2) continue;
      const bank = smooth(2, 9, d) * smooth(130, 34, d), flat = smooth(420, 120, d), P = [x, h, z];
      const pc = .20 * bank * grove + .0016, pr = .055 * bank * (1 - grove * .5) + .0042 * (1 - dry) + .0012, pd = .17 * bank + .10 * flat * grove + .022, py = .012 + .022 * flat * (1 - grove), pl = .012 * bank + .0016; let q = u * 2;
      if ((q -= pc) < 0) L.coni.push(...P, .62 + v * .62, turn, t, 0, 0); else if ((q -= pr) < 0) L.rhex.push(...P, .70 + v * .62, turn, t, 0, 0); else if ((q -= pd) < 0) L.dicro.push(...P, (.55 + v * .75) * (1 - .3 * dry), turn, t, 0, 0); else if ((q -= py) < 0) L.cycad.push(...P, .65 + v * .6, turn, t, 0, 0); else if ((q -= pl) < 0) L.log.push(...P, .6 + w * .6, turn, t, 1, 0);
    }
    for (const n2 of TALL) T[n2] = pack(L[n2]); for (const n2 of TREES) for (let q = 0; q < L[n2].length; q += 8) T.trees.push({ x: L[n2][q], z: L[n2][q + 2], r: (n2 === 'rhex' ? .42 : .30) * L[n2][q + 3] });
    this.far.set(k, T); return T;
  }
  /** Ground cover of one 16 m square. */
  low(i, j) {
    const k = key(i, j); let T = this.near.get(k); if (T) { T.tick = this.tick; return T; }
    const r = rng(this._seed(i, j, 2)), L = { herb: [], sprig: [], tail: [], stone: [] }, x0 = i * NEAR, z0 = j * NEAR, hc = heightAt(x0 + 8, z0 + 8, Q), g = lush(x0 + 8, z0 + 8, Q), river = Q.river, stony = Math.max(Q.fan * .9, Q.ramp * .75, Q.wall), lake = Q.lake;
    if (hc < 60 && lake < .9) {
      const patch = smooth(-.25, .45, fbm(x0 * .031 - 12, z0 * .031 + 7, 2)), nh = Math.round(NEAR * NEAR * (.045 + .52 * g * (.25 + .75 * patch)) * (1 - .6 * stony)), ns = Math.round(NEAR * NEAR * (.5 + 2.1 * g) * (1 - .5 * stony));
      for (let a = 0; a < nh; a++) { const x = x0 + r() * NEAR, z = z0 + r() * NEAR, s = r(), t = r(), q = r() * 6.283, h = ground(x, z); if (h > .72 - .25 * s) L.herb.push(x, h - .015, z, (.42 + s * s * .85) * (.75 + .5 * g), q, t, 0, 0); }
      for (let a = 0; a < ns; a++) { const x = x0 + r() * NEAR, z = z0 + r() * NEAR, s = r(), t = r(), q = r() * 6.283, h = ground(x, z); if (h > .5) L.sprig.push(x, h - .005, z, .5 + s * .9, q, t, 0, 0); }
      if (river < 26 && Q.old !== 2) for (let a = 0; a < 26; a++) { const x = x0 + r() * NEAR, z = z0 + r() * NEAR, s = r(), t = r(), q = r() * 6.283; if (noise2(x * .06 + 3, z * .06) < .08) continue; const h = ground(x, z); if (h > -.5 && h < .95) L.tail.push(x, h - .02, z, .6 + s * .8, q, t, 0, 0); }
      const no = Math.round(3 + 34 * stony + 7 * (1 - g)); for (let a = 0; a < no; a++) { const x = x0 + r() * NEAR, z = z0 + r() * NEAR, s = r(), t = r(), q = r() * 6.283, h = ground(x, z); if (h > .2) L.stone.push(x, h, z, (.05 + .16 * s * s * s) * (1 + stony * 1.6), q, t, 0, 0); }
    }
    T = { tick: this.tick, x: x0 + 8, z: z0 + 8 }; for (const n2 in L) T[n2] = pack(L[n2]); this.near.set(k, T); return T;
  }
  /** Trunks within reach of a point: [{x, z, r}]. */
  treesNear(x, z, R = 3) { const out = []; for (let i = Math.floor((x - R) / FAR); i <= Math.floor((x + R) / FAR); i++) for (let j = Math.floor((z - R) / FAR); j <= Math.floor((z + R) / FAR); j++) for (const t of this.tall(i, j).trees) if (Math.abs(t.x - x) < R + t.r && Math.hypot(t.x - x, t.z - z) < R + t.r) out.push(t); return out; }
  /** Copy everything worth drawing from `eye` looking along (fx, fz) into the buffers of `B` ({name: {data, cap, count}}). Returns false if squares are still to be grown. */
  gather(eye, fx, fz, half, B, dens = 1, budget = 1e9, small = 1) {
    this.tick++; const ex = eye[0], ez = eye[2], t0 = performance.now(), c = Math.cos(Math.min(3, half)), put = (b, a, o) => { if (b.count < b.cap) { b.data.set(a.subarray(o, o + 8), b.count * 8); b.count++; } }; let done = true; for (const n in B) B[n].count = 0;
    const seen = (x, z, pad) => { const dx = x - ex, dz = z - ez, d = Math.hypot(dx, dz); return d < pad || dx * fx + dz * fz > d * c - pad * .9; };
    const R1 = 1500 * dens, i0 = Math.floor((ex - R1) / FAR), i1 = Math.floor((ex + R1) / FAR), j0 = Math.floor((ez - R1) / FAR), j1 = Math.floor((ez + R1) / FAR), hi = 52 * dens, mid = 140 * dens, bush = 270 * dens, cells = [];
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const x = (i + .5) * FAR, z = (j + .5) * FAR, d = Math.hypot(x - ex, z - ez); if (d > R1 + 90 || !seen(x, z, 120)) continue; cells.push([d, i, j]); } cells.sort((a, b) => a[0] - b[0]);
    for (const [d, i, j] of cells) {
      if (!this.far.has(key(i, j)) && performance.now() - t0 > budget) { done = false; continue; } const T = this.tall(i, j);
      for (const n of TREES) { const A = T[n]; for (let o = 0; o < A.length; o += 8) { const dx = A[o] - ex, dz = A[o + 2] - ez, q = Math.hypot(dx, dz); if (q > hi && dx * fx + dz * fz < q * c - 14) continue; put(B[q < hi ? n : q < mid ? n + 'Lo' : n + 'Far'], A, o); } }
      if (d < bush + 95) for (const n of ['dicro', 'cycad', 'log']) { const A = T[n]; for (let o = 0; o < A.length; o += 8) { const dx = A[o] - ex, dz = A[o + 2] - ez, q = Math.hypot(dx, dz); if (q > bush || dx * fx + dz * fz < q * c - 5) continue; put(n === 'log' ? B.coniLo : B[q < hi * .55 ? n : n + 'Lo'], A, o); } }
    }
    const R2 = 62 * dens, f1 = 15 * dens * small, s1 = 15 * dens * small, a0 = Math.floor((ex - R2) / NEAR), a1 = Math.floor((ex + R2) / NEAR), b0 = Math.floor((ez - R2) / NEAR), b1 = Math.floor((ez + R2) / NEAR), sq = []; for (let i = a0; i <= a1; i++) for (let j = b0; j <= b1; j++) { const x = (i + .5) * NEAR, z = (j + .5) * NEAR, d = Math.hypot(x - ex, z - ez); if (d < R2 + 11 && seen(x, z, 13)) sq.push([d, i, j]); } sq.sort((a, b) => a[0] - b[0]);
    for (const [d, i, j] of sq) {
      if (!this.near.has(key(i, j)) && performance.now() - t0 > budget) { done = false; continue; } const T = this.low(i, j), edge = R2 * .7;
      const A = T.herb; for (let o = 0; o < A.length; o += 8) { const dx = A[o] - ex, dz = A[o + 2] - ez, q = Math.hypot(dx, dz); if (q > R2 || dx * fx + dz * fz < q * c - 2) continue; const b = B[q < f1 ? 'herb' : 'herbLo'], k = b.count; put(b, A, o); if (q > edge && b.count > k) b.data[k * 8 + 3] *= 1 - (q - edge) / (R2 - edge); }
      if (d < s1 + 12) { const S = T.sprig; for (let o = 0; o < S.length; o += 8) { const dx = S[o] - ex, dz = S[o + 2] - ez, q = Math.hypot(dx, dz); if (q > s1 || dx * fx + dz * fz < q * c - 1) continue; const b = B.sprig, k = b.count; put(b, S, o); if (q > s1 * .6 && b.count > k) b.data[k * 8 + 3] *= 1 - (q - s1 * .6) / (s1 * .4); } }
      for (const n of ['tail', 'stone']) { const S = T[n]; for (let o = 0; o < S.length; o += 8) { const q = Math.hypot(S[o] - ex, S[o + 2] - ez); if (q < R2 && (n === 'tail' || q < 34 * dens)) put(B[n], S, o); } }
    }
    if (this.near.size > 900) for (const [k, T] of this.near) if (this.tick - T.tick > 400) this.near.delete(k); if (this.far.size > 1400) for (const [k, T] of this.far) if (this.tick - T.tick > 900) this.far.delete(k);
    return done;
  }
}
export { clamp, slopeAt };
