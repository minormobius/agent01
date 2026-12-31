// The ground. A 640 m square of Kayenta floodplain: a meandering, seasonal
// river with mudflats inside its bends and cutbanks outside them, conifers along
// the water, and the first dunes of the Navajo sand sea along the eastern edge.
// Heights are precomputed on a 2 m grid so that the mesh, the feet and the
// footprints all agree about where the surface is.

import { clamp, lerp, smooth, noise2, fbm, rng, hash2 } from './math.js';

export const SIZE = 640, HALF = SIZE / 2, CELL = 2, N = SIZE / CELL + 1;
export const DUNE_X = 165;                       // roughly where the erg begins

export const riverX = (z) => 48 * Math.sin(z * 0.0118 + 0.6) + 17 * Math.sin(z * 0.0283 + 2.1) - 42;
const riverD = (z) => 48 * 0.0118 * Math.cos(z * 0.0118 + 0.6) + 17 * 0.0283 * Math.cos(z * 0.0283 + 2.1);
const riverC = (z) => -48 * 0.0118 ** 2 * Math.sin(z * 0.0118 + 0.6) - 17 * 0.0283 ** 2 * Math.sin(z * 0.0283 + 2.1);
export const riverW = (z) => 12.5 + 3.5 * Math.sin(z * 0.021 + 1);

/** Signed distance across the river: negative west of it, positive east. */
export const across = (x, z) => (x - riverX(z)) / Math.sqrt(1 + riverD(z) ** 2);
export const duneness = (x, z) => smooth(DUNE_X - 28, DUNE_X + 60, x + 34 * noise2(z * 0.009 + 3, 0.5) + 9 * noise2(x * 0.03, z * 0.03));

export function heightAt(x, z) {
  const d = across(x, z), w = riverW(z), c = clamp(riverC(z) * 130, -1, 1), a = Math.abs(d);
  // the inside of a bend is a broad mudflat, the outside a cutbank
  const inner = 0.5 + 0.5 * Math.sign(d) * c, bank = lerp(5, 34, inner * inner);
  const plain = 1.35 + 0.75 * fbm(x * 0.013 + 9, z * 0.013, 3) + 0.10 * fbm(x * 0.11, z * 0.11, 2);
  const bed = -2.3 + 0.35 * noise2(x * 0.06, z * 0.06);
  let h = a < w ? lerp(bed, -1.55, smooth(0.35, 1, a / w)) : lerp(-1.55, plain, Math.pow(clamp((a - w) / bank), lerp(0.75, 1.25, inner)));
  if (a > w && a < w + bank) h += 0.06 * fbm(x * 0.4, z * 0.4, 2);
  // overflow channels and low swells away from the river
  const far = smooth(w + bank, w + bank + 60, a); h += far * (0.6 * fbm(x * 0.006 - 4, z * 0.006 + 8, 2));
  // dunes: a long windward slope and a short slip face, marching east
  const u = duneness(x, z);
  if (u > 0) {
    const k = (x * 0.9 + z * 0.35 + 16 * noise2(x * 0.008, z * 0.011)) / 46, f = k - Math.floor(k), ridge = f < 0.74 ? smooth(0, 0.74, f) : 1 - smooth(0.74, 1, f);
    h = lerp(h, 1.6 + (3.2 + 8.2 * smooth(DUNE_X, HALF + 80, x)) * ridge * (0.75 + 0.35 * noise2(z * 0.017, Math.floor(k) * 3.1)) + 2.4 * u, u);
  }
  const west = smooth(-230, -330, x + 20 * noise2(z * 0.012, 4)); h += west * (5 + 2.2 * fbm(x * 0.03, z * 0.03, 3));   // older channel sands, cemented and left proud
  return h;
}

export class World {
  constructor(seed = 1964) {
    this.seed = seed; const H = this.H = new Float32Array(N * N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) H[j * N + i] = heightAt(-HALF + i * CELL, -HALF + j * CELL);
    this.water = -0.2; this._plant();
    this.ground = (x, z) => this.height(x, z);
  }
  height(x, z) {
    const u = (x + HALF) / CELL, v = (z + HALF) / CELL;
    if (u < 0 || v < 0 || u >= N - 1 || v >= N - 1) return heightAt(x, z);
    const i = u | 0, j = v | 0, fu = u - i, fv = v - j, H = this.H, k = j * N + i;
    // the same diagonal the mesh is split along
    return fu + fv < 1 ? H[k] + (H[k + 1] - H[k]) * fu + (H[k + N] - H[k]) * fv
      : H[k + N + 1] + (H[k + N] - H[k + N + 1]) * (1 - fu) + (H[k + 1] - H[k + N + 1]) * (1 - fv);
  }
  depth(x, z) { return Math.max(0, this.water - this.height(x, z)); }
  /** What is underfoot: 'water', 'mud', 'dune' or 'plain'. */
  surface(x, z) {
    const h = this.height(x, z); if (h < this.water - 0.05) return 'water';
    if (duneness(x, z) > 0.55) return 'dune';
    const a = Math.abs(across(x, z)) - riverW(z); return a < 38 && h < 0.75 ? 'mud' : 'plain';
  }
  fromRiver(x, z) { return Math.max(0, Math.abs(across(x, z)) - riverW(z)); }
  _plant() {
    const r = rng(this.seed), trees = [], ferns = [], tails = [], logs = [];
    for (let z = -HALF + 6; z < HALF - 6; z += 7.5) for (let x = -HALF + 6; x < HALF - 6; x += 7.5) {
      const px = x + (r() - 0.5) * 7, pz = z + (r() - 0.5) * 7, a = this.fromRiver(px, pz), h = this.height(px, pz), du = duneness(px, pz);
      const grove = smooth(-0.15, 0.45, fbm(px * 0.017 + 40, pz * 0.017, 3)), near = smooth(26, 42, a) * smooth(150, 70, a);
      if (h > 0.7 && du < 0.25 && r() < 0.62 * grove * near + 0.012) trees.push({ x: px, z: pz, y: h, s: 0.62 + r() * 0.62, a: r() * 6.28, t: r(), r: 0.34 });
      else if (h > 0.6 && du < 0.2 && r() < 0.010) logs.push({ x: px, z: pz, y: h, s: 0.7 + r() * 0.7, a: r() * 6.28, t: r() });
    }
    for (let i = 0; i < 120000; i++) {
      const x = (r() - 0.5) * (SIZE - 8), z = (r() - 0.5) * (SIZE - 8), a = this.fromRiver(x, z), h = this.height(x, z), du = duneness(x, z);
      const patch = smooth(0.02, 0.42, fbm(x * 0.045 - 12, z * 0.045 + 7, 3) + 0.12);
      if (h > 0.75 && du < 0.3 && r() < patch * smooth(170, 40, a) * 0.80 + 0.012) ferns.push({ x, z, y: h, s: 0.5 + r() * 0.8, a: r() * 6.28, t: r() });
      else if (h > -0.55 && h < 0.7 && a < 26 && fbm(x * 0.07 + 3, z * 0.07, 2) > 0.16 && r() < 0.8) for (let q = 0; q < 2; q++) tails.push({ x: x + (r() - .5) * 1.6, z: z + (r() - .5) * 1.6, y: h, s: 0.6 + r() * 0.8, a: r() * 6.28, t: r() });
    }
    for (const t of tails) t.y = this.height(t.x, t.z);
    this.trees = trees; this.ferns = ferns; this.tails = tails; this.logs = logs;
    this.grid = new Map(); for (const t of trees) { const k = (Math.floor(t.x / 16) + 99) * 1000 + Math.floor(t.z / 16) + 99; (this.grid.get(k) || this.grid.set(k, []).get(k)).push(t); }
  }
  /** Trees within reach of a point. */
  treesNear(x, z, R = 3) {
    const out = [], i0 = Math.floor((x - R) / 16), i1 = Math.floor((x + R) / 16), j0 = Math.floor((z - R) / 16), j1 = Math.floor((z + R) / 16);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) for (const t of this.grid.get((i + 99) * 1000 + j + 99) || []) if (Math.hypot(t.x - x, t.z - z) < R + t.r) out.push(t);
    return out;
  }
  /** A random dry, walkable spot matching a test. */
  spot(r, test, tries = 400) {
    for (let i = 0; i < tries; i++) { const x = (r() - 0.5) * (SIZE - 60), z = (r() - 0.5) * (SIZE - 60); if (test(x, z, this.fromRiver(x, z), this.height(x, z))) return [x, z]; }
    return [riverX(0) + 40, 0];
  }
}
export { hash2 };
