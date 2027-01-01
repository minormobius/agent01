// The modelling clay: distance-field primitives, surface nets, foils and tubes,
// and the packer. Grown from ../../dilophosaurus/tools/sculpt.mjs, with nothing
// in it that knows what animal it is making. Not deployed (../../.assetsignore).

import { clamp, lerp, norm } from '../../dilophosaurus/engine/math.js';

// ---------------------------------------------------------------- primitives
export const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
export const smax = (a, b, k) => -smin(-a, -b, k);

/** Tapered capsule. */
export function cone(a, b, ra, rb) {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l2 = dx * dx + dy * dy + dz * dz || 1e-9;
  return (x, y, z) => {
    const px = x - a[0], py = y - a[1], pz = z - a[2];
    const t = clamp((px * dx + py * dy + pz * dz) / l2);
    return Math.hypot(px - dx * t, py - dy * t, pz - dz * t) - lerp(ra, rb, t);
  };
}
/** Body loft along x: rows of [x, top, bottom, halfWidth], sorted by x. */
export function loft(rows, n = 2.3) {
  const at = (x) => {
    if (x <= rows[0][0]) return rows[0];
    const L = rows.length - 1;
    if (x >= rows[L][0]) return rows[L];
    let i = 1; while (rows[i][0] < x) i++;
    // Catmull–Rom, so the silhouette has no corners
    const p0 = rows[Math.max(0, i - 2)], p1 = rows[i - 1], p2 = rows[i], p3 = rows[Math.min(L, i + 1)];
    const t = (x - p1[0]) / (p2[0] - p1[0]), h = p2[0] - p1[0], o = [x];
    for (let c = 1; c < 4; c++) {
      const m1 = (p2[c] - p0[c]) / (p2[0] - p0[0] || 1) * h, m2 = (p3[c] - p1[c]) / (p3[0] - p1[0] || 1) * h;
      const t2 = t * t, t3 = t2 * t;
      o[c] = (2 * t3 - 3 * t2 + 1) * p1[c] + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * p2[c] + (t3 - t2) * m2;
    }
    return o;
  };
  const x0 = rows[0][0], x1 = rows[rows.length - 1][0];
  const f = (x, y, z) => {
    const r = at(x), hh = Math.max(0.002, (r[1] - r[2]) / 2), hw = Math.max(0.002, r[3]), cy = (r[1] + r[2]) / 2;
    const u = Math.abs(y - cy) / hh, v = Math.abs(z) / hw;
    const q = Math.pow(Math.pow(u, n) + Math.pow(v, n), 1 / n);
    const g = q < 1e-4 ? 1 / Math.min(hh, hw) : Math.hypot(Math.pow(u, n - 1) / hh, Math.pow(v, n - 1) / hw) / Math.pow(q, n - 1);
    const d = (q - 1) / Math.max(g, 1e-6);
    const over = Math.max(x0 - x, x - x1, 0);
    return over > 0 ? Math.hypot(Math.max(d, 0), over) : d;
  };
  f.at = at;
  return f;
}
/** 2-D polygon distance in the xy plane. */
export function poly(pts) {
  const n = pts.length;
  return (x, y) => {
    let d = 1e9, s = 1;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const ex = pts[j][0] - pts[i][0], ey = pts[j][1] - pts[i][1], wx = x - pts[i][0], wy = y - pts[i][1];
      const t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1e-12)), bx = wx - ex * t, by = wy - ey * t;
      d = Math.min(d, bx * bx + by * by);
      const c1 = y >= pts[i][1], c2 = y < pts[j][1], c3 = ex * wy > ey * wx;
      if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
    }
    return s * Math.sqrt(d);
  };
}
/** Round a control polygon off into a smooth closed curve (Chaikin). */
export function chaikin(pts, k = 2) {
  for (; k--;) {
    const o = [];
    for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; o.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); }
    pts = o;
  }
  return pts;
}
export const table = (rows) => (x) => {
  if (x <= rows[0][0]) return rows[0][1];
  for (let i = 1; i < rows.length; i++) if (x <= rows[i][0]) return lerp(rows[i - 1][1], rows[i][1], (x - rows[i - 1][0]) / (rows[i][0] - rows[i - 1][0]));
  return rows[rows.length - 1][1];
};
export const both = (f) => (x, y, z) => Math.min(f(x, y, z), f(x, y, -z));

// ------------------------------------------------------------------- the build
/** A lump of clay hung on a skeleton: { bones: [{name, a, b}], index: {name: i} }. */
export class Clay {
  constructor(body) { this.body = body; this.bones = body.bones; this.index = body.index; this.prims = []; this.cuts = []; this.aoScale = 0.05; }
  /** bones: a name, or fn(x,y,z) → [[index, weight], …]. */
  add(sdf, bones, { k = 0.05, mat = 0 } = {}) {
    const w = typeof bones === 'string' ? (() => { const r = [[this.index[bones], 1]]; if (r[0][0] == null) throw new Error('no bone ' + bones); return () => r; })() : bones;
    this.prims.push({ sdf, w, k, mat }); return this;
  }
  cut(sdf, k = 0.02) { this.cuts.push({ sdf, k }); return this; }
  /** Weights along a run of bones, blended between their midpoints. */
  chain(names) {
    const ids = names.map((n) => this.index[n]), mids = ids.map((i) => [0, 1, 2].map((c) => (this.bones[i].a[c] + this.bones[i].b[c]) / 2));
    return (x, y, z) => {
      let best = 1e9, bi = 0, bt = 0;
      for (let i = 0; i < mids.length - 1; i++) {
        const a = mids[i], b = mids[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], t = clamp(((x - a[0]) * dx + (y - a[1]) * dy + (z - a[2]) * dz) / (dx * dx + dy * dy + dz * dz));
        const d = Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t, z - a[2] - dz * t); if (d < best) { best = d; bi = i; bt = t; }
      }
      const s = bt * bt * (3 - 2 * bt); return [[ids[bi], 1 - s], [ids[bi + 1], s]];
    };
  }
  d(x, y, z) {
    let v = 1e9; for (const p of this.prims) { const q = p.sdf(x, y, z); v = q - v > p.k || v > 1e8 ? Math.min(v, q) : smin(v, q, p.k); }
    for (const c of this.cuts) v = smax(v, -c.sdf(x, y, z), c.k); return v;
  }
  grad(x, y, z, e) { return norm([this.d(x + e, y, z) - this.d(x - e, y, z), this.d(x, y + e, z) - this.d(x, y - e, z), this.d(x, y, z + e) - this.d(x, y, z - e)]); }
  weights(x, y, z) {
    let m = 1e9; const ds = this.prims.map((p) => { const q = p.sdf(x, y, z); m = Math.min(m, q); return q; }), acc = new Map(); let mat = 0, bw = -1;
    this.prims.forEach((p, i) => { const w = Math.exp(-(ds[i] - m) / (p.k * 0.42 + 0.002)); if (w < 0.004) return; if (w > bw) { bw = w; mat = p.mat; } for (const [b, q] of p.w(x, y, z)) acc.set(b, (acc.get(b) || 0) + w * q); });
    return { bones: four(acc), mat };
  }
}
const four = (acc) => { const top = [...acc].sort((a, b) => b[1] - a[1]).slice(0, 4), s = top.reduce((t, e) => t + e[1], 0) || 1; return top.map((t) => [t[0], t[1] / s]); };

/** Surface nets over one box of the field, skipping space that is provably empty. */
export function polygonise(S, box, h, keep) {
  const [x0, y0, z0, x1, y1, z1] = box, nx = Math.ceil((x1 - x0) / h) + 1, ny = Math.ceil((y1 - y0) / h) + 1, nz = Math.ceil((z1 - z0) / h) + 1;
  const F = new Float32Array(nx * ny * nz).fill(1), id = (i, j, k) => i + nx * (j + ny * k), B = 4;
  for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
    const c = S.d(x0 + (i + B / 2) * h, y0 + (j + B / 2) * h, z0 + (k + B / 2) * h);
    if (Math.abs(c) > h * B * 1.35) { if (c < 0) for (let kk = k; kk < Math.min(nz, k + B); kk++) for (let jj = j; jj < Math.min(ny, j + B); jj++) for (let ii = i; ii < Math.min(nx, i + B); ii++) F[id(ii, jj, kk)] = -1; continue; }
    for (let kk = k; kk < Math.min(nz, k + B); kk++) for (let jj = j; jj < Math.min(ny, j + B); jj++) for (let ii = i; ii < Math.min(nx, i + B); ii++) F[id(ii, jj, kk)] = S.d(x0 + ii * h, y0 + jj * h, z0 + kk * h);
  }
  const V = new Map(), verts = [], tris = [];
  const cell = (i, j, k) => {
    const key = id(i, j, k); if (V.has(key)) return V.get(key);
    let n = 0, sx = 0, sy = 0, sz = 0;
    const c = (a) => F[id(i + (a & 1), j + ((a >> 1) & 1), k + ((a >> 2) & 1))];
    for (let a = 0; a < 8; a++) for (const bit of [1, 2, 4]) if (!(a & bit)) {
      const b = a | bit, fa = c(a), fb = c(b);
      if ((fa < 0) !== (fb < 0)) { const t = fa / (fa - fb); n++; sx += (a & 1) + (bit === 1 ? t : 0); sy += ((a >> 1) & 1) + (bit === 2 ? t : 0); sz += ((a >> 2) & 1) + (bit === 4 ? t : 0); }
    }
    let p = [x0 + (i + sx / n) * h, y0 + (j + sy / n) * h, z0 + (k + sz / n) * h];
    for (let it = 0; it < 2; it++) { const g = S.grad(p[0], p[1], p[2], h * 0.4), d = clamp(S.d(p[0], p[1], p[2]), -h * 0.4, h * 0.4); p = [p[0] - g[0] * d * 0.8, p[1] - g[1] * d * 0.8, p[2] - g[2] * d * 0.8]; }
    V.set(key, verts.length); verts.push(p); return verts.length - 1;
  };
  const quad = (a, b, c, d, flip) => { if (keep) { const m = [0, 1, 2].map((q) => (verts[a][q] + verts[b][q] + verts[c][q] + verts[d][q]) / 4); if (!keep(m)) return; } flip ? tris.push(a, c, b, a, d, c) : tris.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const s = F[id(i, j, k)] < 0;
    if (s !== F[id(i + 1, j, k)] < 0) quad(cell(i, j - 1, k - 1), cell(i, j, k - 1), cell(i, j, k), cell(i, j - 1, k), !s);
    if (s !== F[id(i, j + 1, k)] < 0) quad(cell(i - 1, j, k - 1), cell(i - 1, j, k), cell(i, j, k), cell(i, j, k - 1), !s);
    if (s !== F[id(i, j, k + 1)] < 0) quad(cell(i - 1, j - 1, k), cell(i, j - 1, k), cell(i, j, k), cell(i - 1, j, k), !s);
  }
  return { verts, tris };
}

/** Polygonise a Sculpt over its regions and attach normals, weights, colour and occlusion. */
export function bake(S, regions, paint) {
  const out = { v: [], t: [] };
  for (const r of regions) {
    const m = polygonise(S, r.box, r.h, r.keep), used = new Map();
    for (const i of m.tris) { if (!used.has(i)) used.set(i, null); }
    for (const i of used.keys()) {
      const p = m.verts[i], n = S.grad(p[0], p[1], p[2], r.h * 0.5), w = S.weights(p[0], p[1], p[2]);
      let ao = 0; const sc = S.aoScale || 0.05;
      for (let q = 1; q <= 5; q++) { const s = sc * q * 0.9; ao += Math.max(0, s - S.d(p[0] + n[0] * s, p[1] + n[1] * s, p[2] + n[2] * s)) / s; }
      used.set(i, out.v.length);
      out.v.push({ p, n, w: w.bones, mat: w.mat, c: paint(p, n, w.mat), ao: clamp(1 - ao / 5 * 0.95) });
    }
    for (const i of m.tris) out.t.push(used.get(i));
  }
  return out;
}
/** Push a triangle wound to agree with its vertex normals. */
export function facing(m, a, b, c) {
  const [A, B, C] = [a, b, c].map((i) => m.v[i]), u = [0, 1, 2].map((k) => B.p[k] - A.p[k]), v = [0, 1, 2].map((k) => C.p[k] - A.p[k]);
  const g = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], n = [0, 1, 2].map((k) => A.n[k] + B.n[k] + C.n[k]);
  g[0] * n[0] + g[1] * n[1] + g[2] * n[2] >= 0 ? m.t.push(a, b, c) : m.t.push(a, c, b);
}
/** Conical teeth and claws, too fine for the grid. */
export function spike(mesh, bone, a, b, r, col, mat = 3, sides = 5) {
  const base = mesh.v.length, d = norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), s0 = Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
  const u = norm([d[1] * s0[2] - d[2] * s0[1], d[2] * s0[0] - d[0] * s0[2], d[0] * s0[1] - d[1] * s0[0]]), v = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
  for (let i = 0; i < sides; i++) { const q = i / sides * Math.PI * 2, n = [0, 1, 2].map((k) => u[k] * Math.cos(q) + v[k] * Math.sin(q)); mesh.v.push({ p: [0, 1, 2].map((k) => a[k] + n[k] * r), n, w: [[bone, 1]], mat, c: col, ao: 0.9 }); }
  mesh.v.push({ p: b, n: d, w: [[bone, 1]], mat, c: col.map((x) => x * 1.1), ao: 1 });
  for (let i = 0; i < sides; i++) facing(mesh, base + i, base + (i + 1) % sides, base + sides);
}


// ---------------------------------------------------------- explicit surfaces
/** Smooth normals for the vertices added since `from`. */
function shade(m, from, t0) {
  for (let i = from; i < m.v.length; i++) m.v[i].n = [0, 0, 0];
  for (let i = t0; i < m.t.length; i += 3) { const [a, b, c] = [m.v[m.t[i]], m.v[m.t[i + 1]], m.v[m.t[i + 2]]], u = [0, 1, 2].map((k) => b.p[k] - a.p[k]), v = [0, 1, 2].map((k) => c.p[k] - a.p[k]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; for (const q of [a, b, c]) for (let k = 0; k < 3; k++) q.n[k] += n[k]; }
  for (let i = from; i < m.v.length; i++) m.v[i].n = norm(m.v[i].n);
}
const PROFILE = [0, 0.05, 0.18, 0.40, 0.68, 1], thick = (x) => 5 * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1036 * x ** 4);
/** A fin, a fluke or a wing: rows of [leading point, trailing point, thickness], lofted through an aerofoil.
 *  up: the direction that is "thick". w: fn(point, span 0–1, chord 0–1) → weights or a bone name. */
export function foil(m, body, rows, { up = [0, 1, 0], w, mat = 0, paint, cols = PROFILE, steps = 1, flat = false }) {
  const from = m.v.length, t0 = m.t.length, R = [];
  for (let i = 0; i < rows.length - 1; i++) for (let s = 0; s < steps; s++) { const t = s / steps, p = [rows[Math.max(0, i - 1)], rows[i], rows[i + 1], rows[Math.min(rows.length - 1, i + 2)]], cr = (f) => 0.5 * (2 * f(p[1]) + (f(p[2]) - f(p[0])) * t + (2 * f(p[0]) - 5 * f(p[1]) + 4 * f(p[2]) - f(p[3])) * t * t + (3 * f(p[1]) - f(p[0]) - 3 * f(p[2]) + f(p[3])) * t * t * t); R.push([[0, 1, 2].map((k) => cr((q) => q[0][k])), [0, 1, 2].map((k) => cr((q) => q[1][k])), cr((q) => q[2])]); }
  R.push(rows[rows.length - 1]);
  const C = cols.length, loop = 2 * C - 2;
  R.forEach(([L, T, th], r) => { const s = r / (R.length - 1); for (let j = 0; j < loop; j++) { const top = j < C, c = top ? cols[j] : cols[loop - j], h = flat ? th * 0.5 : th * thick(c), p = [0, 1, 2].map((k) => L[k] + (T[k] - L[k]) * c + up[k] * (top ? h : -h));
    const ww = typeof w === 'string' ? w : w(p, s, c), W = typeof ww === 'string' ? [[body.index[ww], 1]] : ww; m.v.push({ p, n: [0, 1, 0], w: W, mat, c: paint(p, [up[0] * (top ? 1 : -1), up[1] * (top ? 1 : -1), up[2] * (top ? 1 : -1)], mat, s, c), ao: 1 }); } });
  for (let r = 0; r < R.length - 1; r++) for (let j = 0; j < loop; j++) { const a = from + r * loop + j, b = from + r * loop + (j + 1) % loop, c = a + loop, d = b + loop; m.t.push(a, b, c, b, d, c); }
  for (const r of [0, R.length - 1]) { const q = from + r * loop; for (let j = 1; j < loop - 1; j++) r ? m.t.push(q, q + j, q + j + 1) : m.t.push(q, q + j + 1, q + j); }
  fix(m, from, t0); shade(m, from, t0);
}
/** A single skin, seen from both sides: the wing membrane. Same rows as a foil, no thickness. */
export function sheet(m, body, rows, { w, mat = 6, paint, cols }) {
  const from = m.v.length, t0 = m.t.length, C = cols.length;
  rows.forEach(([L, T], r) => { const s = r / (rows.length - 1); for (const c of cols) { const p = [0, 1, 2].map((k) => L[k] + (T[k] - L[k]) * c); m.v.push({ p, n: [0, 1, 0], w: w(p, s, c), mat, c: paint(p, [0, 1, 0], mat, s, c), ao: 1 }); } });
  for (let r = 0; r < rows.length - 1; r++) for (let j = 0; j < C - 1; j++) { const a = from + r * C + j; m.t.push(a, a + 1, a + C, a + 1, a + C + 1, a + C); }
  shade(m, from, t0); if (m.v[from].n[1] < 0) { for (let i = t0; i < m.t.length; i += 3) { const q = m.t[i + 1]; m.t[i + 1] = m.t[i + 2]; m.t[i + 2] = q; } shade(m, from, t0); }
}
/** A round limb or finger through points, one radius each. */
export function tube(m, body, pts, rad, { w, mat = 0, paint, sides = 7, squash = 1 }) {
  const from = m.v.length, t0 = m.t.length;
  pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], d = norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), s0 = Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], u = norm([d[1] * s0[2] - d[2] * s0[1], d[2] * s0[0] - d[0] * s0[2], d[0] * s0[1] - d[1] * s0[0]]), v = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
    for (let j = 0; j < sides; j++) { const q = j / sides * Math.PI * 2, n = [0, 1, 2].map((k) => u[k] * Math.cos(q) + v[k] * Math.sin(q) * squash), e = [0, 1, 2].map((k) => p[k] + n[k] * rad[i]), ww = typeof w === 'string' ? w : w(e, i / (pts.length - 1)); m.v.push({ p: e, n, w: typeof ww === 'string' ? [[body.index[ww], 1]] : ww, mat, c: paint(e, n, mat, i / (pts.length - 1), 0), ao: 1 }); } });
  for (let r = 0; r < pts.length - 1; r++) for (let j = 0; j < sides; j++) { const a = from + r * sides + j, b = from + r * sides + (j + 1) % sides, c = a + sides, d = b + sides; m.t.push(a, b, c, b, d, c); }
  for (const r of [0, pts.length - 1]) { const q = from + r * sides; for (let j = 1; j < sides - 1; j++) r ? m.t.push(q, q + j, q + j + 1) : m.t.push(q, q + j + 1, q + j); }
  fix(m, from, t0); shade(m, from, t0);
}
/** Turn a closed shell right side out. */
function fix(m, from, t0) { let v = 0; const o = m.v[from].p; for (let i = t0; i < m.t.length; i += 3) { const [a, b, c] = [0, 1, 2].map((k) => m.v[m.t[i + k]].p.map((x, q) => x - o[q])); v += a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]); } if (v < 0) for (let i = t0; i < m.t.length; i += 3) { const q = m.t[i + 1]; m.t[i + 1] = m.t[i + 2]; m.t[i + 2] = q; } }
/** A pair of eyes: a little dome each side with the pupil painted on. look: which way the right one faces. */
export function eyes(m, bone, c, r, { iris, look = [0.3, 0.05, 1], pupil = 0.45, ring = 0.82, white = null }) {
  for (const s of [1, -1]) { const base = m.v.length, N = 12, M = 7, ax = norm([look[0], look[1], look[2] * s]), ex = norm([-ax[2], 0, ax[0]]), ey = [ax[1] * ex[2] - ax[2] * ex[1], ax[2] * ex[0] - ax[0] * ex[2], ax[0] * ex[1] - ax[1] * ex[0]];
    for (let j = 0; j <= M; j++) for (let i = 0; i < N; i++) { const th = j / M * Math.PI * 0.6, ph = i / N * Math.PI * 2, u = Math.sin(th) * Math.cos(ph), v = Math.sin(th) * Math.sin(ph), q = Math.cos(th), n = [0, 1, 2].map((k) => ex[k] * u + ey[k] * v + ax[k] * q), e = Math.hypot(u, v); m.v.push({ p: [c[0] + n[0] * r, c[1] + n[1] * r, c[2] * s + n[2] * r], n, w: [[bone, 1]], mat: 2, c: e < pupil ? [.006, .006, .008] : e > ring ? (white || [.03, .025, .02]) : iris, ao: 1 }); }
    for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const a = base + j * N + i, b = base + j * N + (i + 1) % N; facing(m, a, a + N, b); facing(m, b, a + N, b + N); } }
}
export const join2 = (a, b) => { const o = a.v.length; for (const v of b.v) a.v.push(v); for (const i of b.t) a.t.push(i + o); return a; };
export const hex = (h) => [1, 3, 5].map((i) => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2));

// -------------------------------------------------------------------- packing
const oct8 = (x) => Math.max(-127, Math.min(127, Math.round(x * 127)));
export function pack(meshes) {
  const head = {}, chunks = []; let off = 0;
  const put = (buf) => { const o = off; chunks.push(buf); off += buf.length; const pad = (4 - (off % 4)) % 4; if (pad) { chunks.push(Buffer.alloc(pad)); off += pad; } return o; };
  for (const [name, m] of Object.entries(meshes)) {
    let R = 0; for (const v of m.v) for (const q of v.p) R = Math.max(R, Math.abs(q));
    const V = Buffer.alloc(m.v.length * 24);
    m.v.forEach((v, i) => {
      const o = i * 24; for (let c = 0; c < 3; c++) V.writeInt16LE(Math.round(v.p[c] / R * 32767), o + c * 2);
      for (let c = 0; c < 3; c++) V.writeInt8(oct8(v.n[c]), o + 8 + c); V.writeInt8(v.mat, o + 11);
      let left = 255; const w = v.w.map(([b, x]) => [b, Math.round(x * 255)]); w.forEach((e) => { left -= e[1]; }); w[0][1] += left;
      for (let c = 0; c < 4; c++) { V.writeUInt8(w[c] ? w[c][0] : 0, o + 12 + c); V.writeUInt8(w[c] ? clamp(w[c][1], 0, 255) : 0, o + 16 + c); }
      for (let c = 0; c < 3; c++) V.writeUInt8(Math.round(clamp(Math.pow(v.c[c], 1 / 2.2)) * 255), o + 20 + c); V.writeUInt8(Math.round(v.ao * 255), o + 23);
    });
    const big = m.v.length > 65535, T = Buffer.alloc(m.t.length * (big ? 4 : 2)); m.t.forEach((x, i) => (big ? T.writeUInt32LE(x, i * 4) : T.writeUInt16LE(x, i * 2)));
    head[name] = { R, verts: m.v.length, tris: m.t.length / 3, big, v: put(V), i: put(T) };
  }
  const j = Buffer.from(JSON.stringify(head)), n = Buffer.alloc(8 + Math.ceil(j.length / 4) * 4); n.write('CLAY', 0); n.writeUInt32LE(n.length - 8, 4); j.copy(n, 8); n.fill(32, 8 + j.length);
  return Buffer.concat([n, ...chunks]);
}

