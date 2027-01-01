// The ground as triangles. Squares of 32 × 32 cells, a metre to the cell under
// your feet and coarser with distance, each built once when it is first needed and
// kept for a while. A square is only replaced by its four finer ones when all four
// are ready, so there is never a hole. Water is the same triangles, laid flat.
import { clamp, smooth, fbm } from './maths.js';
import { heightAt, corner, lush, W2 } from './land.js';

export const CELLS = 32, SIDE = CELLS + 3, ROOT = 7, SPAN = 4096;       // level 7 squares are 4096 m across
const Q = {};
export function indices() {
  const o = [], id = (i, j) => j * SIDE + i; for (let j = 0; j < SIDE - 1; j++) for (let i = 0; i < SIDE - 1; i++) { const a = id(i, j), b = id(i, j + 1), c = id(i + 1, j), d = id(i + 1, j + 1); o.push(a, b, c, c, b, d); } return new Uint16Array(o);
}
/** One square, a row at a time, so that it can be built a little per frame. */
function* build(n) {
  const S = n.size / CELLS, H = new Float32Array(SIDE * SIDE), K = new Uint8Array(SIDE * SIDE * 4), G = new Float32Array((CELLS + 3) * (CELLS + 3)), gi = (i, j) => (j + 1) * (CELLS + 3) + i + 1; let lo = 1e9, hi = -1e9;
  const L = new Float32Array((CELLS + 1) * (CELLS + 1)), R = new Float32Array((CELLS + 1) * (CELLS + 1));
  for (let j = -1; j <= CELLS + 1; j++) { for (let i = -1; i <= CELLS + 1; i++) { const x = n.x + i * S, z = n.z + j * S, inside = i >= 0 && j >= 0 && i <= CELLS && j <= CELLS; let h; if (inside) { h = heightAt(x, z, Q); const k = j * (CELLS + 1) + i; L[k] = Q.lake > .3 ? 0 : lush(x, z, Q); R[k] = clamp(Math.max(Q.fan * .8, Q.ramp * .62, Q.wall) + (Math.abs(x) > W2 ? smooth(W2 - 60, W2 + 300, Math.abs(x)) : 0) + (z < -5900 ? smooth(-5900, -6300, z) : 0)); if (n.lev === 0) corner(x, z); } else h = n.lev === 0 ? corner(x, z) : heightAt(x, z); G[gi(i, j)] = h; if (inside) { if (h < lo) lo = h; if (h > hi) hi = h; } } if (j & 1) yield; }
  for (let b = 0; b < SIDE; b++) for (let a = 0; a < SIDE; a++) {
    const i = clamp(a - 1, 0, CELLS), j = clamp(b - 1, 0, CELLS), skirt = a === 0 || b === 0 || a === SIDE - 1 || b === SIDE - 1, k = b * SIDE + a, dx = (G[gi(i - 1, j)] - G[gi(i + 1, j)]) / (2 * S), dz = (G[gi(i, j - 1)] - G[gi(i, j + 1)]) / (2 * S), l = 1 / Math.sqrt(1 + dx * dx + dz * dz), q = j * (CELLS + 1) + i;
    H[k] = G[gi(i, j)] - (skirt ? S * .9 + .05 : 0); K[k * 4] = (dx * l * .5 + .5) * 255; K[k * 4 + 1] = (dz * l * .5 + .5) * 255; K[k * 4 + 2] = L[q] * 255; K[k * 4 + 3] = R[q] * 255;
  }
  n.H = H; n.K = K; n.lo = lo; n.hi = hi;
}
export class Terrain {
  constructor(up) { this.nodes = new Map(); this.up = up; this.queue = []; this.job = null; this.tick = 0; this.list = []; }
  _get(lev, i, j) { const k = lev * 1e8 + (i + 4096) * 8192 + j + 4096; let n = this.nodes.get(k); if (!n) { const size = CELLS << lev; n = { k, lev, i, j, size, x: i * size, z: j * size, ready: false, tick: 0 }; this.nodes.set(k, n); } n.tick = this.tick; return n; }
  /** Choose what to draw from here; anything missing is queued, nearest first. */
  select(eye, K = 1.05) {
    this.tick++; this.list.length = 0; this.queue.length = 0; const far = (n) => Math.hypot(Math.max(n.x - eye[0], 0, eye[0] - n.x - n.size), Math.max(n.z - eye[2], 0, eye[2] - n.z - n.size), Math.max(0, eye[1] - 40));
    const want = (n, d) => { if (!n.ready) this.queue.push([d / n.size - n.lev * .01, n]); return n.ready; };
    const visit = (n) => { const d = far(n); if (n.lev > 0 && d < n.size * K) { const kids = [0, 1, 2, 3].map((q) => this._get(n.lev - 1, n.i * 2 + (q & 1), n.j * 2 + (q >> 1))); let all = true; for (const c of kids) if (!want(c, far(c))) all = false; if (all || !n.ready) { let ok = all; if (all) kids.forEach(visit); if (ok) return; } } if (want(n, d - 1e4)) this.list.push(n); };
    for (let i = -2; i < 2; i++) for (let j = -2; j < 2; j++) visit(this._get(ROOT, i, j)); this.queue.sort((a, b) => a[0] - b[0]); return this.queue.length === 0;
  }
  /** Spend up to `ms` building. Returns true when nothing is waiting. */
  work(ms) {
    const t0 = performance.now(); while (performance.now() - t0 < ms) { if (!this.job) { const q = this.queue.shift(); if (!q) return true; if (q[1].ready) continue; this.job = { n: q[1], it: build(q[1]) }; } if (this.job.it.next().done) { const n = this.job.n; this.job = null; n.ready = true; this.up(n); } }
    return false;
  }
  /** Forget squares nobody has asked for lately. */
  prune(free, keep = 420) { if (this.nodes.size < keep) return; for (const [k, n] of this.nodes) if (this.tick - n.tick > 500 && n.lev < ROOT) { if (n.ready) free(n); this.nodes.delete(k); } }
}
export { fbm };
