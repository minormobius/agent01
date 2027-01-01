// What grows where. Every plant has a fixed place, worked out from its square of
// ground, so a tree you hide behind today is there next year.
//
// The families are the ones found at Cerrejón: legumes and mallows for the big trees,
// palms, gingers and their kin, arums along the banks, climbers, and ferns in the wet
// places (Wing et al. 2009 and the papers on each). How many of each stood in a square
// of forest is ours. So is the older forest under it, seen only on the page: conifers
// with room between them, ferns and small flowering bushes (Carvalho et al. 2021).
//
// Each square keeps its plants as rows of eight numbers, x y z size turn shade born
// dies, which is exactly what the graphics card wants. Ages run 0 dinosaurs, 1 the
// asteroid, 6 Cerrejón; a plant shows between the two it carries.
import { clamp, smooth, fbm, noise2, rng } from './maths.js';
import { heightAt, ground, gapAt, gapIn, W2, L2, HIGH } from './land.js';

export const NEAR = 12, FAR = 48; const Q = {}, key = (i, j) => (i + 4096) * 8192 + j + 4096, pack = (L) => Float32Array.from(L);
/** name: [near to, simple to, far card, trunk radius] */
export const TALL = { giant: [30, 88, 'treeFar', .62], mid: [30, 80, 'treeFar', .17], stilt: [30, 80, 'treeFar', .34], palm: [32, 90, 'palmFar', .17], arau: [34, 95, 'arauFar', .40], lowpalm: [24, 72, null, 0], ginger: [20, 62, null, 0], veil: [26, 170, 'treeFar', 0], bush: [22, 90, null, 0], reed: [60, 60, null, 0], liana: [44, 44, null, 0], log: [70, 70, null, 0] };
const KINDS = Object.keys(TALL), SOLID = KINDS.filter((k) => TALL[k][3]);

export class Flora {
  constructor() { this.near = new Map(); this.far = new Map(); this.tick = 0; }
  _seed(i, j, k) { return ((i * 92821) ^ (j * 68917) ^ (k * 1299721)) >>> 0; }
  /** Trees, palms, big leaves and fallen trunks of one 48 m square. */
  tall(i, j) {
    const k = key(i, j); let T = this.far.get(k); if (T) { T.tick = this.tick; return T; }
    const r = rng(this._seed(i, j, 1)), L = {}, step = FAR / 11, x0 = i * FAR, z0 = j * FAR; for (const n of KINDS) L[n] = []; T = { tick: this.tick, x: x0 + FAR / 2, z: z0 + FAR / 2, trees: [], logs: [], edge: false };
    if (Math.abs(T.x) < W2 + 200 && Math.abs(T.z) < L2 + 200) {
      for (let a = 0; a < 11; a++) for (let b = 0; b < 11; b++) {
        const x = x0 + (a + .1 + .8 * r()) * step, z = z0 + (b + .1 + .8 * r()) * step, u = r(), v = r(), w = r(), t = r(), turn = r() * 6.283, late = r(), h = heightAt(x, z, Q), d = Q.river, P = [x, h - .05, z], put = (n, s, born, dies = 99) => L[n].push(...P, s, turn, t, born, dies);
        if (d < 14 && Q.w > 6) T.edge = true; if (d < -6) continue; const swamp = smooth(.45, -.1, h), gap = gapAt(x, z), bank = smooth(1.5, 7, d), wide = Q.w > 5.5; let q = u;
        // the older forest
        if (w < .040 && d > 3 && h > -.1) put('arau', .72 + .5 * v, -3, 1 + .02 * v); else if (w > .84 && d > 1) put('bush', .7 + .8 * v, -3, 1);
        // the banks
        if (d > -5.5 && d < 2 && h > -1.5 && h < .7) { if (noise2(x * .05 + 9, z * .05) > -.15 && u < .8) put('reed', .75 + .5 * v, 2 + 2 * late); if (d < .2) continue; }
        if (wide && d > -.5 && d < 6.5) { if (u < .62) { put('veil', .62 + .75 * v, 1.9 + 2.6 * late); continue; } } else if (d > 1 && d < 4 && u > .90) { put('veil', .4 + .35 * v, 2.5 + 2 * late); continue; }
        if (Q.sea > .25 && h < .6 && d < 40) { if (u < .5) put('lowpalm', .9 + .6 * v, 3 + late); continue; }
        const late2 = 1.6 + 3.2 * late;
        if ((q -= .078 * bank * (1 - .55 * swamp) * (1 - gap)) < 0) { const s = .74 + .42 * v; put('giant', s, late2); for (let n = 0; n < 2; n++) { const A = r() * 6.283, R = 1.6 + 3.2 * r(); L.liana.push(x + Math.cos(A) * R, h - .3, z + Math.sin(A) * R, s * (.85 + .2 * r()), r() * 6.283, r(), 4.6, 99); } } else if ((q -= (.10 * (1 - swamp * .8) + .06 * gap) * bank) < 0) put('mid', (.60 + .55 * v) * (1 - .45 * gap), late2 - .4); else if ((q -= (.015 + .17 * swamp) * bank * (1 - gap)) < 0) put('stilt', .7 + .5 * v, late2); else if ((q -= (.030 + .075 * swamp) * bank) < 0) put('palm', .62 + .5 * v, r() < .3 ? -3 : 1.8 + 2.6 * late); else if ((q -= .085 * (1 - swamp) * bank * (1 - .6 * gap)) < 0) put('lowpalm', .55 + .55 * v, 2 + 2.5 * late); else if ((q -= (.075 + .30 * gap) * (1 - .7 * swamp) * smooth(.5, 3, d)) < 0) put('ginger', .6 + .6 * v, 2.2 + 2.6 * late); else if ((q -= .005 * bank) < 0) { put('log', .5 + .45 * v, 3.5); }
      }
      // the tree that made each opening still lies in it
      const g0 = Math.floor(x0 / 70) - 1, g1 = Math.floor(z0 / 70) - 1; for (let a = g0; a <= g0 + 2; a++) for (let b = g1; b <= g1 + 2; b++) { const g = gapIn(a, b); if (!g || g[0] < x0 || g[0] >= x0 + FAR || g[1] < z0 || g[1] >= z0 + FAR) continue; const h = heightAt(g[0], g[1], Q); if (Q.river > 3) L.log.push(g[0], h, g[1], .8 + .3 * r(), r() * 6.283, r(), 3.5, 99); }
    }
    for (const n of KINDS) T[n] = pack(L[n]); for (const n of SOLID) for (let q = 0; q < L[n].length; q += 8) if (L[n][q + 7] > 6) T.trees.push({ x: L[n][q], z: L[n][q + 2], r: TALL[n][3] * L[n][q + 3] * (n === 'giant' ? 1.25 : 1), n }); for (let q = 0; q < L.log.length; q += 8) { const s = L.log[q + 3], a = L.log[q + 4], c = Math.cos(a), e = -Math.sin(a); for (let m = -4; m <= 4; m++) T.logs.push({ x: L.log[q] + c * m * 1.5 * s, z: L.log[q + 2] + e * m * 1.5 * s, r: .46 * s, n: 'log' }); }
    this.far.set(k, T); return T;
  }
  /** Ground cover of one 12 m square. */
  low(i, j) {
    const k = key(i, j); let T = this.near.get(k); if (T) { T.tick = this.tick; return T; }
    const r = rng(this._seed(i, j, 2)), L = { herb: [], sprig: [], swampfern: [], aroid: [] }, x0 = i * NEAR, z0 = j * NEAR, hc = heightAt(x0 + 6, z0 + 6, Q), river = Q.river, w = Q.w, g = gapAt(x0 + 6, z0 + 6), patch = smooth(-.3, .5, fbm(x0 * .05 - 12, z0 * .05 + 7, 2)), sand = this.sandAt(x0 + 6, z0 + 6, Q);
    if (river > -w * .5 && hc > -1.6) {
      const sow = (n, N, lo, hi, s0, s1, age, sink = .02) => { for (let a = 0; a < N; a++) { const x = x0 + r() * NEAR, z = z0 + r() * NEAR, s = r(), t = r(), q = r() * 6.283, u = r(), h = ground(x, z); if (h > lo && h < hi) L[n].push(x, h - sink, z, s0 + s1 * s * s, q, t, ...age(u)); } };
      sow('herb', Math.round((16 + 30 * patch + 20 * g) * (1 - .8 * sand)), .15, 99, .5, .9, (u) => (u < .42 ? [-3, 1] : u < .72 ? [1.12 + u * .5, 3.6] : [1.2 + u, 99]));
      sow('sprig', Math.round((60 + 110 * patch + 46 * g) * (1 - .85 * sand)), .2, 99, .5, 1.1, (u) => (u < .2 ? [-3, 1] : [2.3 + 2.2 * u, 99]), .01);
      sow('swampfern', hc < .7 ? Math.round(9 * patch + 3) : 0, -.55, .75, .8, .7, (u) => [1.8 + 2 * u, 99]); sow('aroid', Math.round(3 + 7 * patch + (river < 12 ? 7 : 0)), .1, 99, .55, .8, (u) => [2.6 + 2 * u, 99]);
    }
    T = { tick: this.tick, x: x0 + 6, z: z0 + 6 }; for (const n in L) T[n] = pack(L[n]); this.near.set(k, T); return T;
  }
  /** Sand on the inside of the bends, 0 … 1. */
  sandAt(x, z, q) { return q.old ? 0 : q.w < 20 ? 0 : smooth(-10, -2, q.river) * smooth(13, 5, q.river) * smooth(-.1, .6, Math.sin(z * .019 + 1.1) * q.sideSign); }
  /** Trunks within reach of a point: [{x, z, r}]. logs: fallen ones too. */
  treesNear(x, z, R = 3, logs = false, out = []) { out.length = 0; for (let i = Math.floor((x - R - 2) / FAR); i <= Math.floor((x + R + 2) / FAR); i++) for (let j = Math.floor((z - R - 2) / FAR); j <= Math.floor((z + R + 2) / FAR); j++) { const T = this.tall(i, j); for (const A of logs ? [T.trees, T.logs] : [T.trees]) for (const t of A) if (Math.abs(t.x - x) < R + t.r && Math.abs(t.z - z) < R + t.r && Math.hypot(t.x - x, t.z - z) < R + t.r) out.push(t); } return out; }
  /** Copy everything worth drawing from `eye` looking along (fx, fz) into the buffers of `B`. Returns false if squares are still to be grown. */
  gather(eye, fx, fz, half, B, { dens = 1, budget = 1e9, small = 1, age = 6, reach = 330 } = {}) {
    this.tick++; const ex = eye[0], ez = eye[2], t0 = performance.now(), c = Math.cos(Math.min(3, half)); let done = true; for (const n in B) B[n].count = 0; const put = (b, a, o) => { if (b.count < b.cap) { b.data.set(a.subarray(o, o + 8), b.count * 8); b.count++; } };
    const seen = (x, z, pad) => { const dx = x - ex, dz = z - ez, d = Math.hypot(dx, dz); return d < pad || dx * fx + dz * fz > d * c - pad * .9; }, shown = (A, o) => age > A[o + 6] && (age < A[o + 7] + 1.1 || A[o + 7] > 50);
    const R1 = reach * dens, i0 = Math.floor((ex - R1) / FAR), i1 = Math.floor((ex + R1) / FAR), j0 = Math.floor((ez - R1) / FAR), j1 = Math.floor((ez + R1) / FAR), cells = []; for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const x = (i + .5) * FAR, z = (j + .5) * FAR, d = Math.hypot(x - ex, z - ez); if (d > R1 + 34 || !seen(x, z, 46)) continue; cells.push([d, i, j]); } cells.sort((a, b) => a[0] - b[0]);
    for (const [d, i, j] of cells) {
      if (!this.far.has(key(i, j)) && performance.now() - t0 > budget) { done = false; continue; } const T = this.tall(i, j); if (d > 190 * dens && !T.edge && age > 3) continue;
      for (const n of KINDS) { const A = T[n], [a, b, far] = TALL[n], A1 = a * dens, B1 = b * dens; if (!far && d > B1 + 36) continue; for (let o = 0; o < A.length; o += 8) { if (!shown(A, o)) continue; const dx = A[o] - ex, dz = A[o + 2] - ez, q = Math.hypot(dx, dz); if (q > 9 && dx * fx + dz * fz < q * c - (n === 'giant' ? 9 : 5)) continue; if (q < A1) put(B[n], A, o); else if (q < B1) put(B[n + 'Lo'] || B[n], A, o); else if (far) { const F = B[far], m = F.count; put(F, A, o); if (F.count > m && far === 'treeFar') { F.data[m * 8 + 3] *= n === 'giant' ? 1 : n === 'veil' ? .36 : .60; if (n === 'veil') F.data[m * 8 + 1] -= 1.6; } } } }
    }
    const R2 = 40 * dens, s1 = 17 * dens * small, a0 = Math.floor((ex - R2) / NEAR), a1 = Math.floor((ex + R2) / NEAR), b0 = Math.floor((ez - R2) / NEAR), b1 = Math.floor((ez + R2) / NEAR), sq = []; for (let i = a0; i <= a1; i++) for (let j = b0; j <= b1; j++) { const x = (i + .5) * NEAR, z = (j + .5) * NEAR, d = Math.hypot(x - ex, z - ez); if (d < R2 + 8 && seen(x, z, 10)) sq.push([d, i, j]); } sq.sort((a, b) => a[0] - b[0]);
    for (const [d, i, j] of sq) {
      if (!this.near.has(key(i, j)) && performance.now() - t0 > budget) { done = false; continue; } const T = this.low(i, j);
      for (const n of ['herb', 'swampfern', 'aroid', 'sprig']) { const far = n === 'sprig' ? s1 : R2, A = T[n]; if (d > far + 9) continue; for (let o = 0; o < A.length; o += 8) { if (!shown(A, o)) continue; const dx = A[o] - ex, dz = A[o + 2] - ez, q = Math.hypot(dx, dz); if (q > far || dx * fx + dz * fz < q * c - 1.6) continue; const b = B[n === 'herb' && q > 12 * dens ? 'herbLo' : n], m = b.count; put(b, A, o); if (q > far * .7 && b.count > m) b.data[m * 8 + 3] *= 1 - (q - far * .7) / (far * .3); } }
    }
    if (this.near.size > 900) for (const [k, T] of this.near) if (this.tick - T.tick > 400) this.near.delete(k); if (this.far.size > 1400) for (const [k, T] of this.far) if (this.tick - T.tick > 900) this.far.delete(k);
    return done;
  }
}
void clamp; void HIGH;
