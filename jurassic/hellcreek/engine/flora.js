// What grows where. Every plant has a fixed place, worked out from its square of
// ground, so a tree you hide behind today is there next year.
//
// Nine in ten of the species here were flowering plants: small to middling trees with
// lobed leaves, laurels, magnolias, planes, a few palms. In the wet hollows stood
// swamp conifers, and there were ginkgo, cycads, horsetails and ferns (Johnson 2002).
// How many of each stood in a square of ground is ours, and so is how open it was,
// though something kept it open (Weaver et al. 2025).
//
// Each square keeps its plants as rows of eight numbers, x y z size turn shade born
// dies, which is exactly what the graphics card wants. Ages run 0 Hell Creek, 1 the
// last day, 2 ferns, 5 woods again; a plant shows between the two it carries.
import { smooth, fbm, rng } from './maths.js';
import { heightAt, ground, woodAt, sandy, W2, L2 } from './land.js';

export const NEAR = 12, FAR = 48; const Q = {}, key = (i, j) => (i + 4096) * 8192 + j + 4096, pack = (L) => Float32Array.from(L);
/** name: [near to, simple to, far card, trunk radius] */
export const TALL = { plane: [30, 88, 'treeFar', .42], mid: [30, 80, 'treeFar', .15], cypress: [34, 96, 'cypressFar', .46], ginkgo: [32, 88, 'ginkgoFar', .26], palm: [30, 110, null, .17], cycad: [24, 76, null, 0], thicket: [24, 120, null, 0], bush: [20, 86, null, 0], reed: [56, 56, null, 0], liana: [40, 40, null, 0], log: [70, 70, null, 0] };
const KINDS = Object.keys(TALL), SOLID = KINDS.filter((k) => TALL[k][3]);

/** How shut the roof of leaves is at an age. */
export const shade = (a) => (a < 1 ? 1 : a < 2 ? 1 - smooth(1, 1.12, a) : smooth(3, 5, a) * .85);

export class Flora {
  constructor() { this.near = new Map(); this.far = new Map(); this.tick = 0; }
  _seed(i, j, k) { return ((i * 92821) ^ (j * 68917) ^ (k * 1299721)) >>> 0; }
  /** Trees, palms, big leaves and fallen trunks of one 48 m square. */
  tall(i, j) {
    const k = key(i, j); let T = this.far.get(k); if (T) { T.tick = this.tick; return T; }
    const r = rng(this._seed(i, j, 1)), L = {}, step = FAR / 11, x0 = i * FAR, z0 = j * FAR; for (const n of KINDS) L[n] = []; T = { tick: this.tick, x: x0 + FAR / 2, z: z0 + FAR / 2, trees: [], logs: [], edge: false };
    if (Math.abs(T.x) < W2 + 300 && Math.abs(T.z) < L2 + 300) {
      for (let a = 0; a < 11; a++) for (let b = 0; b < 11; b++) {
        const x = x0 + (a + .1 + .8 * r()) * step, z = z0 + (b + .1 + .8 * r()) * step, u = r(), v = r(), w = r(), t = r(), turn = r() * 6.283, late = r(), h = heightAt(x, z, Q), d = Q.river, P = [x, h - .05, z], put = (n, s, born = -3, dies = 1 + .03 * v) => L[n].push(...P, s, turn, t, born, dies);
        if (d < 14 && Q.w > 6) T.edge = true; if (d < -6 || Q.sea > .5) continue; const sand = sandy(x, z, Q), W = woodAt(x, z, Q) * (1 - sand), swamp = Math.max(Q.hollow, smooth(.5, -.1, h)), dry = smooth(.25, .8, h), creek = Q.old === 2;
        if (d > -5 && d < 1.6 && h > -1.3 && h < .55 && !creek) { if (fbm(x * .05 + 9, z * .05, 2) > -.12 && u < .8 && !sand) put('reed', .7 + .5 * v); if (d < .3) continue; }
        if (Q.hollow > .35 && h < .35 && w < .16) put('reed', .6 + .4 * v);
        if (d > .4 && d < (creek ? 4 : 7) && sand < .3 && u < (creek ? .16 : .34) * (.4 + W)) { put('thicket', .55 + .65 * v); continue; }
        let q = u; const ok = smooth(1, 6, d);
        if ((q -= .105 * W * ok * dry * (1 - .5 * swamp)) < 0) { const s = .66 + .46 * v; put('plane', s); if (r() < .22) { const A = r() * 6.283; L.liana.push(x + Math.cos(A) * 1.5, h - .3, z + Math.sin(A) * 1.5, s * .62, r() * 6.283, r(), -3, 1); } }
        else if ((q -= .125 * W * ok * (1 - .6 * swamp)) < 0) put('mid', .55 + .55 * v);
        else if ((q -= (.008 + .23 * swamp) * ok * (.35 + .65 * W)) < 0) put('cypress', .55 + .50 * v);
        else if ((q -= .016 * (.3 + W) * ok * dry) < 0) put('ginkgo', .6 + .5 * v);
        else if ((q -= (.010 + .020 * smooth(60, 10, d)) * ok * dry * (1 - Q.high * .5)) < 0) put('palm', .6 + .55 * v);
        else if ((q -= .022 * ok * dry) < 0) put('cycad', .5 + .5 * v);
        else if ((q -= (.060 + .085 * W * (1 - W) * 4) * ok * dry * (1 - sand)) < 0) put('bush', .6 + .9 * v);
        else if ((q -= .0035 * W * ok) < 0) put('log', .4 + .45 * v);
        // afterwards: fewer kinds, and ferns for a long time before anything casts a shade
        else if (w < .10 * ok * (.25 + .75 * smooth(-.3, .2, fbm(x * .011 + 90, z * .011, 2)))) { const k = late < .34 ? 'mid' : late < .55 ? 'bush' : late < .78 ? 'cypress' : late < .92 ? 'plane' : 'palm'; put(k, (k === 'plane' ? .6 : .55) + .5 * v, (k === 'bush' ? 1.7 : 2.3) + 1.7 * r(), 99); }
      }
    }
    for (const n of KINDS) T[n] = pack(L[n]); for (const n of SOLID) for (let q = 0; q < L[n].length; q += 8) T.trees.push({ x: L[n][q], z: L[n][q + 2], r: TALL[n][3] * L[n][q + 3], n, a: L[n][q + 6], b: L[n][q + 7] }); for (let q = 0; q < L.log.length; q += 8) { const s = L.log[q + 3], a = L.log[q + 4], c = Math.cos(a), e = -Math.sin(a); for (let m = -4; m <= 4; m++) T.logs.push({ x: L.log[q] + c * m * 1.5 * s, z: L.log[q + 2] + e * m * 1.5 * s, r: .46 * s, n: 'log', a: -3, b: 1.6 }); }
    this.far.set(k, T); return T;
  }
  /** Ground cover of one 12 m square. */
  low(i, j) {
    const k = key(i, j); let T = this.near.get(k); if (T) { T.tick = this.tick; return T; }
    const r = rng(this._seed(i, j, 2)), L = { herb: [], sprig: [], swampfern: [], aroid: [] }, x0 = i * NEAR, z0 = j * NEAR, hc = heightAt(x0 + 6, z0 + 6, Q), river = Q.river, w = Q.w, W = woodAt(x0 + 6, z0 + 6, Q), g = 1 - W, patch = smooth(-.3, .5, fbm(x0 * .05 - 12, z0 * .05 + 7, 2)), sand = sandy(x0 + 6, z0 + 6, Q), wet = Math.max(Q.hollow, smooth(14, 2, river));
    if (river > -w * .5 && hc > -1.6 && Q.sea < .5) {
      const sow = (n, N, lo, hi, s0, s1, age, sink = .02) => { for (let a = 0; a < N; a++) { const x = x0 + r() * NEAR, z = z0 + r() * NEAR, s = r(), t = r(), q = r() * 6.283, u = r(), h = ground(x, z); if (h > lo && h < hi) L[n].push(x, h - sink, z, s0 + s1 * s * s, q, t, ...age(u)); } };
      sow('herb', Math.round((26 + 40 * patch * (.4 + g)) * (1 - .9 * sand)), .2, 99, .45, .85, (u) => (u < .75 ? [-3, 1.02] : [1.2 + u, 99])); sow('herb', Math.round(74 * (1 - .9 * sand)), .2, 99, .55, 1.0, (u) => [1.12 + .55 * u, 3.4 + 1.4 * u]);    // after the fire, ferns (Vajda & Bercovici 2014; Tschudy et al. 1984)
      sow('sprig', Math.round((70 + 110 * patch) * (1 - .9 * sand)), .25, 99, .5, 1.1, (u) => (u < .7 ? [-3, 1] : [2.0 + 2.2 * u, 99]), .01);
      sow('swampfern', Math.round(13 * patch * wet + (hc < .7 ? 3 : 0)), -.5, 1.9, .75, .7, (u) => (u < .6 ? [-3, 1.02] : [1.3 + 1.5 * u, 99])); sow('aroid', Math.round(9 * patch * wet), -.1, 2.2, .55, .8, (u) => (u < .8 ? [-3, 1] : [2.6 + 2 * u, 99]));
    }
    T = { tick: this.tick, x: x0 + 6, z: z0 + 6 }; for (const n in L) T[n] = pack(L[n]); this.near.set(k, T); return T;
  }
  /** Trunks within reach of a point: [{x, z, r}]. logs: fallen ones too. */
  treesNear(x, z, R = 3, logs = false, out = [], age = 0) { out.length = 0; for (let i = Math.floor((x - R - 2) / FAR); i <= Math.floor((x + R + 2) / FAR); i++) for (let j = Math.floor((z - R - 2) / FAR); j <= Math.floor((z + R + 2) / FAR); j++) { const T = this.tall(i, j); for (const A of logs ? [T.trees, T.logs] : [T.trees]) for (const t of A) if (age > t.a + .6 && age < t.b + .3 && Math.abs(t.x - x) < R + t.r && Math.abs(t.z - z) < R + t.r && Math.hypot(t.x - x, t.z - z) < R + t.r) out.push(t); } return out; }
  /** Copy everything worth drawing from `eye` looking along (fx, fz) into the buffers of `B`. Returns false if squares are still to be grown. */
  gather(eye, fx, fz, half, B, { dens = 1, budget = 1e9, small = 1, age = 0, reach = 560 } = {}) {
    this.tick++; const ex = eye[0], ez = eye[2], t0 = performance.now(), c = Math.cos(Math.min(3, half)); let done = true; for (const n in B) B[n].count = 0; const put = (b, a, o) => { if (b.count < b.cap) { b.data.set(a.subarray(o, o + 8), b.count * 8); b.count++; } };
    const seen = (x, z, pad) => { const dx = x - ex, dz = z - ez, d = Math.hypot(dx, dz); return d < pad || dx * fx + dz * fz > d * c - pad * .9; }, shown = (A, o) => age > A[o + 6] && (age < A[o + 7] + 1.1 || A[o + 7] > 50);
    const R1 = reach * dens, i0 = Math.floor((ex - R1) / FAR), i1 = Math.floor((ex + R1) / FAR), j0 = Math.floor((ez - R1) / FAR), j1 = Math.floor((ez + R1) / FAR), cells = []; for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const x = (i + .5) * FAR, z = (j + .5) * FAR, d = Math.hypot(x - ex, z - ez); if (d > R1 + 34 || !seen(x, z, 46)) continue; cells.push([d, i, j]); } cells.sort((a, b) => a[0] - b[0]);
    for (const [d, i, j] of cells) {
      if (!this.far.has(key(i, j)) && performance.now() - t0 > budget) { done = false; continue; } const T = this.tall(i, j);
      for (const n of KINDS) { const A = T[n], [a, b, far] = TALL[n], A1 = a * dens, B1 = b * dens; if (!far && d > B1 + 36) continue; for (let o = 0; o < A.length; o += 8) { if (!shown(A, o)) continue; const dx = A[o] - ex, dz = A[o + 2] - ez, q = Math.hypot(dx, dz); if (q > 9 && dx * fx + dz * fz < q * c - (n === 'plane' ? 8 : 5)) continue; if (q < A1) put(B[n], A, o); else if (q < B1) put(B[n + 'Lo'] || B[n], A, o); else if (far) { const F = B[far], m = F.count; put(F, A, o); if (F.count > m && n === 'mid') F.data[m * 8 + 3] *= .62; } } }
    }
    const R2 = 58 * dens, s1 = 17 * dens * small, a0 = Math.floor((ex - R2) / NEAR), a1 = Math.floor((ex + R2) / NEAR), b0 = Math.floor((ez - R2) / NEAR), b1 = Math.floor((ez + R2) / NEAR), sq = []; for (let i = a0; i <= a1; i++) for (let j = b0; j <= b1; j++) { const x = (i + .5) * NEAR, z = (j + .5) * NEAR, d = Math.hypot(x - ex, z - ez); if (d < R2 + 8 && seen(x, z, 10)) sq.push([d, i, j]); } sq.sort((a, b) => a[0] - b[0]);
    for (const [d, i, j] of sq) {
      if (!this.near.has(key(i, j)) && performance.now() - t0 > budget) { done = false; continue; } const T = this.low(i, j);
      for (const n of ['herb', 'swampfern', 'aroid', 'sprig']) { const far = n === 'sprig' ? s1 : R2, A = T[n]; if (d > far + 9) continue; for (let o = 0; o < A.length; o += 8) { if (!shown(A, o)) continue; const dx = A[o] - ex, dz = A[o + 2] - ez, q = Math.hypot(dx, dz); if (q > far || dx * fx + dz * fz < q * c - 1.6) continue; const b = B[n === 'herb' && q > 12 * dens ? 'herbLo' : n], m = b.count; put(b, A, o); if (q > far * .7 && b.count > m) b.data[m * 8 + 3] *= 1 - (q - far * .7) / (far * .3); } }
    }
    if (this.near.size > 900) for (const [k, T] of this.near) if (this.tick - T.tick > 400) this.near.delete(k); if (this.far.size > 1400) for (const [k, T] of this.far) if (this.tick - T.tick > 900) this.far.delete(k);
    return done;
  }
}
