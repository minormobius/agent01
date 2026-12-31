#!/usr/bin/env node
// Sculpts the animals. Every body here is a signed distance field — a stack of
// tapered capsules, lofted profiles and extruded outlines hung on the joints in
// engine/anatomy.js — polygonised with surface nets, skinned from the same
// primitives, and packed into engine/animals.bin.
//
//   node tools/sculpt.mjs            rebuild engine/animals.bin
//   node tools/sculpt.mjs --check    fail if it is stale
//
// Not deployed (see ../../.assetsignore). Reconstruction, not measurement: soft
// tissue and colour are ours. The skull outline is traced over Marsh & Rowe
// (2020) fig. 36, and the crest carries the keratin extension they argue for.

import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { gzipSync, gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { ANIMALS, bonesOf } from '../engine/anatomy.js';
import { clamp, lerp, smooth, noise2, fbm, norm, mix3 } from '../engine/math.js';

const here = dirname(fileURLToPath(import.meta.url));
const OUT = join(here, '../engine/animals.bin.gz');

// ---------------------------------------------------------------- primitives
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
const smax = (a, b, k) => -smin(-a, -b, k);

/** Tapered capsule. */
function cone(a, b, ra, rb) {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l2 = dx * dx + dy * dy + dz * dz || 1e-9;
  return (x, y, z) => {
    const px = x - a[0], py = y - a[1], pz = z - a[2];
    const t = clamp((px * dx + py * dy + pz * dz) / l2);
    return Math.hypot(px - dx * t, py - dy * t, pz - dz * t) - lerp(ra, rb, t);
  };
}
/** Body loft along x: rows of [x, top, bottom, halfWidth], sorted by x. */
function loft(rows, n = 2.3) {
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
function poly(pts) {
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
function chaikin(pts, k = 2) {
  for (; k--;) {
    const o = [];
    for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; o.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); }
    pts = o;
  }
  return pts;
}
const table = (rows) => (x) => {
  if (x <= rows[0][0]) return rows[0][1];
  for (let i = 1; i < rows.length; i++) if (x <= rows[i][0]) return lerp(rows[i - 1][1], rows[i][1], (x - rows[i - 1][0]) / (rows[i][0] - rows[i - 1][0]));
  return rows[rows.length - 1][1];
};
const both = (f) => (x, y, z) => Math.min(f(x, y, z), f(x, y, -z));

// ------------------------------------------------------------------- the build
class Sculpt {
  constructor(kind) { this.kind = kind; this.J = ANIMALS[kind]; Object.assign(this, bonesOf(kind)); this.prims = []; this.cuts = []; this.parts = []; this.bump = null; }
  /** Add a primitive. bones: name, or fn(x,y,z) → [[index, weight], …]. */
  add(sdf, bones, { k = 0.05, mat = 0, only = null } = {}) {
    const w = typeof bones === 'string' ? (() => { const r = [[this.index[bones], 1]]; return () => r; })() : bones;
    // the lower limbs stop at the midline, or feet set close together fuse in the bind pose
    const limb = typeof bones === 'string' && /^(shin|meta|toes|fore|hand|fing)([LR])$/.exec(bones), side = limb ? (limb[2] === 'R' ? 1 : -1) : 0;
    const f = side ? (x, y, z) => Math.max(sdf(x, y, z), 0.005 - z * side) : sdf;
    this.prims.push({ sdf: f, w, k, mat, only, side }); return this;
  }
  /** Weights along an ordered chain of bones, blended between their midpoints by nearest projection. */
  chain(names) {
    const seg = names.map((n) => this.bones[this.index[n]]);
    const ids = names.map((n) => this.index[n]);
    const mids = seg.map((s) => mix3(s.a, s.b, 0.5));
    return (x, y, z) => {
      let best = 1e9, bi = 0, bt = 0;
      for (let i = 0; i < mids.length - 1; i++) {
        const a = mids[i], b = mids[i + 1], dx = b[0] - a[0], dy = b[1] - a[1];
        const t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)), d = Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t);
        if (d < best) { best = d; bi = i; bt = t; }
      }
      const s = bt * bt * (3 - 2 * bt);
      return [[ids[bi], 1 - s], [ids[bi + 1], s]];
    };
  }
  sided(fn) { for (const s of [1, -1]) fn(s, s > 0 ? 'R' : 'L', (p) => [p[0], p[1], p[2] * s]); }
  d(x, y, z) {
    let v = 1e9;
    for (const p of this.prims) { if (p.side * z < 0) continue; const q = p.sdf(x, y, z); v = q - v > p.k || v > 1e8 ? Math.min(v, q) : smin(v, q, p.k); }
    for (const c of this.cuts) v = smax(v, -c.sdf(x, y, z), c.k);
    if (this.bump) v -= this.bump(x, y, z, v);
    return v;
  }
  grad(x, y, z, e) {
    return norm([this.d(x + e, y, z) - this.d(x - e, y, z), this.d(x, y + e, z) - this.d(x, y - e, z), this.d(x, y, z + e) - this.d(x, y, z - e)]);
  }
  weights(x, y, z) {
    let m = 1e9; const ds = this.prims.map((p) => { const q = p.sdf(x, y, z); m = Math.min(m, q); return q; });
    const acc = new Map(); let mat = 0, bw = -1;
    this.prims.forEach((p, i) => {
      if (p.side * z < 0) return;
      const w = Math.exp(-(ds[i] - m) / (p.k * 0.42 + 0.002)); if (w < 0.004) return;
      if (w > bw) { bw = w; mat = p.mat; }
      for (const [b, bwt] of p.w(x, y, z)) acc.set(b, (acc.get(b) || 0) + w * bwt);
    });
    const top = [...acc].sort((a, b) => b[1] - a[1]).slice(0, 4); const s = top.reduce((t, e) => t + e[1], 0);
    return { bones: top.map((t) => [t[0], t[1] / s]), mat };
  }
}

/** Surface nets over one box of the field, skipping space that is provably empty. */
function polygonise(S, box, h, keep) {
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
function bake(S, regions, paint) {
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
const volumeOf = (m) => { let v = 0; for (let i = 0; i < m.t.length; i += 3) { const [a, b, c] = [0, 1, 2].map((k) => m.v[m.t[i + k]].p); v += (a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0])) / 6; } return Math.abs(v); };

/** Push a triangle wound to agree with its vertex normals. */
function facing(m, a, b, c) {
  const [A, B, C] = [a, b, c].map((i) => m.v[i]), u = [0, 1, 2].map((k) => B.p[k] - A.p[k]), v = [0, 1, 2].map((k) => C.p[k] - A.p[k]);
  const g = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], n = [0, 1, 2].map((k) => A.n[k] + B.n[k] + C.n[k]);
  g[0] * n[0] + g[1] * n[1] + g[2] * n[2] >= 0 ? m.t.push(a, b, c) : m.t.push(a, c, b);
}
/** An eyeball as its own little sphere, pupil painted on. */
function eyeball(mesh, S, c, r, iris, slit = 0.34) {
  for (const s of [1, -1]) {
    const base = mesh.v.length, N = 14, M = 9, axis = norm([0.28, 0.06, s]);
    const up = [0, 1, 0], ex = norm([axis[1] * up[2] - axis[2] * up[1], axis[2] * up[0] - axis[0] * up[2], axis[0] * up[1] - axis[1] * up[0]]);
    const ey = [ex[1] * axis[2] - ex[2] * axis[1], ex[2] * axis[0] - ex[0] * axis[2], ex[0] * axis[1] - ex[1] * axis[0]];
    for (let j = 0; j <= M; j++) for (let i = 0; i < N; i++) {
      const th = j / M * Math.PI * 0.62, ph = i / N * Math.PI * 2, u = Math.sin(th) * Math.cos(ph), v = Math.sin(th) * Math.sin(ph), w = Math.cos(th);
      const n = [0, 1, 2].map((q) => ex[q] * u + ey[q] * v + axis[q] * w);
      const pupil = Math.hypot(u / slit, v / 0.5) < 1, ring = Math.hypot(u, v) > 0.80;
      mesh.v.push({ p: [c[0] + n[0] * r, c[1] + n[1] * r, c[2] * s + n[2] * r], n, w: [[S.index.head, 1]], mat: 2, c: pupil ? [0.01, 0.01, 0.012] : ring ? [0.05, 0.03, 0.02] : iris, ao: 1 });
    }
    for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const a = base + j * N + i, b = base + j * N + (i + 1) % N, c2 = a + N, d = b + N; facing(mesh, a, c2, b); facing(mesh, b, c2, d); }
  }
}
/** Conical teeth and claws, too fine for the grid. */
function spike(mesh, bone, a, b, r, col, mat = 3, sides = 5) {
  const base = mesh.v.length, d = norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), s0 = Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
  const u = norm([d[1] * s0[2] - d[2] * s0[1], d[2] * s0[0] - d[0] * s0[2], d[0] * s0[1] - d[1] * s0[0]]), v = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
  for (let i = 0; i < sides; i++) { const q = i / sides * Math.PI * 2, n = [0, 1, 2].map((k) => u[k] * Math.cos(q) + v[k] * Math.sin(q)); mesh.v.push({ p: [0, 1, 2].map((k) => a[k] + n[k] * r), n, w: [[bone, 1]], mat, c: col, ao: 0.9 }); }
  mesh.v.push({ p: b, n: d, w: [[bone, 1]], mat, c: col.map((x) => x * 1.1), ao: 1 });
  for (let i = 0; i < sides; i++) facing(mesh, base + i, base + (i + 1) % sides, base + sides);
}

// ------------------------------------------------------------- shared anatomy
/** Muscled, digitigrade hindlimb. r scales every radius. */
function hindlimb(S, r, o = {}) {
  const J = S.J.leg, K = o.k ?? 0.07 * r;
  S.sided((s, side, m) => {
    const [h, k, a, t, tip] = J.map(m), th = 'thigh' + side, sh = 'shin' + side, me = 'meta' + side, to = 'toes' + side;
    const at = (p, q, u, dx = 0, dy = 0, dz = 0) => [lerp(p[0], q[0], u) + dx * r, lerp(p[1], q[1], u) + dy * r, lerp(p[2], q[2], u) + dz * r * s];
    const T = o.thigh ?? 1;
    S.add(cone(at(h, k, 0, 0.09, 0.03, 0.01), at(k, k, 0, -0.01, 0.02), 0.135 * r * T, 0.072 * r), th, { k: K * 1.5 });
    S.add(cone(at(h, k, 0, -0.12, 0.00, 0.005), at(h, k, 0.86, -0.05, 0), 0.125 * r * T, 0.062 * r), th, { k: K * 1.5 });
    S.add(cone(k, a, 0.060 * r, 0.036 * r), sh, { k: K * 0.7 });
    S.add(cone(at(k, a, 0.06, -0.045, 0.0), at(k, a, 0.62, -0.025, 0), 0.066 * r * (o.calf ?? 1), 0.034 * r), sh, { k: K * 0.6 });
    S.add(cone(at(a, a, 0), at(a, a, 0, 0.001, 0), 0.043 * r, 0.043 * r), me, { k: K * 0.3 });
    S.add(cone(a, t, 0.034 * r, 0.040 * r), me, { k: K * 0.4 });
    const L = tip[0] - t[0], gy = 0.022 * r;
    for (const [z, len, w, rr] of (o.toes ?? [[0, 1, 0, 1], [-0.085, 0.70, -0.04, 0.92], [0.085, 0.80, 0.05, 0.9]])) {
      const mid = [t[0] + L * 0.42 * len, 0.040 * r, t[2] + s * r * (z * 0.65)], end = [t[0] + L * len, gy, t[2] + s * r * (z * 1.25 + w * 0.2)];
      S.add(cone([t[0] - 0.01 * r, 0.05 * r, t[2] + s * r * z * 0.25], mid, 0.036 * r * rr, 0.030 * r * rr), to, { k: 0.022 * r });
      S.add(cone(mid, end, 0.029 * r * rr, 0.019 * r * rr), to, { k: 0.012 * r });
      if (o.claws !== 0) S.spikes = [...(S.spikes || []), [to, [end[0] - 0.005 * r, end[1] + 0.004 * r, end[2]], [end[0] + 0.075 * r * (o.claws ?? 1), 0.004, end[2] + s * z * 0.12 * r], 0.017 * r]];
    }
    if (o.hallux !== false) S.add(cone([t[0] - 0.045 * r, 0.12 * r, t[2] - s * 0.03 * r], [t[0] - 0.10 * r, 0.055 * r, t[2] - s * 0.055 * r], 0.018 * r, 0.011 * r), me, { k: 0.012 * r });
  });
}
function forelimb(S, r, o = {}) {
  S.sided((s, side, m) => {
    const [h, e, w, k, t] = S.J.arm.map(m), n = ['arm', 'fore', 'hand', 'fing'].map((q) => q + side), K = 0.04 * r;
    S.add(cone(h, e, 0.072 * r, 0.040 * r), n[0], { k: K * 1.6 });
    S.add(cone(e, w, 0.043 * r, 0.026 * r), n[1], { k: K * 0.7 });
    S.add(cone(w, k, 0.026 * r, 0.028 * r), n[2], { k: K * 0.4 });
    const dx = t[0] - k[0], dy = t[1] - k[1], L = Math.hypot(dx, dy) || 1, px = -dy / L, py = dx / L;   // fan the digits in the plane of the palm
    for (const [off, len, rr] of (o.fingers ?? [[0.034, 0.72, 1.15], [0.0, 1.0, 1], [-0.030, 0.86, 0.85]])) {
      const a = [k[0] + px * off * 0.7 * r, k[1] + py * off * 0.7 * r, k[2]], b = [k[0] + dx * len + px * off * 1.5 * r, k[1] + dy * len + py * off * 1.5 * r, t[2]];
      S.add(cone(a, b, 0.0165 * r * rr, 0.0105 * r * rr), n[3], { k: 0.010 * r });
      const u = [dx / L, dy / L];
      if (o.claws !== 0) S.spikes = [...(S.spikes || []), [n[3], b, [b[0] + (u[0] * 0.05 - 0.018) * r * (o.claws ?? 1) * rr, b[1] + (u[1] * 0.05 - 0.012) * r * (o.claws ?? 1) * rr, b[2] - s * 0.018 * r], 0.0115 * r * rr]];
    }
  });
}
/** A neck as a tube through the joints, with radii per joint. */
function neckTube(S, radii, k = 0.05, squash = 0.86) {
  const N = S.J.neck, w = S.chain(['chest', 'neck1', 'neck2', 'neck3', 'neck4', 'head']), pts = [];
  for (let i = 0; i < N.length - 1; i++) for (let t = 0; t < 1; t += 0.25) {
    const p0 = N[Math.max(0, i - 1)], p1 = N[i], p2 = N[i + 1], p3 = N[Math.min(N.length - 1, i + 2)];
    const cr = (c) => 0.5 * (2 * p1[c] + (p2[c] - p0[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t * t + (3 * p1[c] - p0[c] - 3 * p2[c] + p3[c]) * t * t * t);
    pts.push([cr(0), cr(1), 0, lerp(radii[i], radii[i + 1], t)]);
  }
  pts.push([...N[4], radii[4]]);
  const f = (x, y, z) => { let v = 1e9; const zz = z / squash; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)); v = smin(v, Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t, zz) - lerp(a[3], b[3], t), 0.02); } return v * squash; };
  S.add(f, w, { k });
}
const trunkBones = ['tail7', 'tail6', 'tail5', 'tail4', 'tail3', 'tail2', 'tail1', 'pelvis', 'spine', 'chest'];

// -------------------------------------------------------------- Dilophosaurus
// Skull outline in the pixels of Marsh & Rowe 2020 fig. 36.1, snout to the right.
const PX = 0.00034, HX = 1.735, HY = 1.905;
const px = ([x, y]) => [HX + (x - 60) * PX, HY + (520 - y) * PX];
const SKULL = [[10, 470], [70, 390], [280, 330], [420, 300], [700, 350], [960, 385], [1120, 372], [1230, 372], [1350, 410], [1420, 500], [1530, 535], [1610, 620], [1660, 715], [1655, 800], [1585, 808], [1500, 768], [1430, 742], [1385, 752], [1300, 800], [1180, 836], [900, 850], [600, 872], [380, 895], [170, 905], [60, 800], [10, 640]];
const CREST = [[330, 380], [372, 270], [385, 160], [450, 55], [570, -35], [730, -80], [900, -75], [1050, -10], [1150, 100], [1200, 230], [1212, 330], [1290, 375], [1380, 430], [1300, 480], [900, 470], [500, 440]];
const PRONG = [[250, 330], [262, 268], [300, 238], [345, 262], [400, 300], [420, 360]];
const JAW = [[70, 850], [170, 862], [420, 860], [700, 846], [1000, 832], [1250, 808], [1420, 776], [1530, 778], [1590, 815], [1565, 872], [1470, 898], [1250, 914], [950, 942], [600, 992], [330, 1015], [150, 990], [60, 920]];
function dilophosaurus(lod) {
  const S = new Sculpt('dilophosaurus'); S.aoScale = 0.06;
  // trunk and tail
  S.add(loft([[-3.76, 1.385, 1.372, .006], [-3.2, 1.373, 1.330, .019], [-2.66, 1.360, 1.280, .032], [-2.12, 1.350, 1.222, .047], [-1.6, 1.348, 1.155, .064], [-1.1, 1.360, 1.085, .084], [-.62, 1.392, 1.020, .108], [-.3, 1.420, .970, .124], [-.05, 1.438, .905, .134], [.12, 1.444, .895, .142], [.32, 1.440, .868, .158], [.54, 1.428, .826, .170], [.74, 1.412, .818, .164], [.92, 1.386, .870, .140], [1.05, 1.350, .945, .110], [1.16, 1.300, 1.030, .070], [1.23, 1.23, 1.12, .03]], 2.2), S.chain(trunkBones), { k: 0.05 });
  // caudofemoralis: the big thigh-puller either side of the tail base
  S.sided((s) => S.add(cone([-0.10, 1.12, 0.085 * s], [-1.0, 1.17, 0.040 * s], 0.105, 0.045), S.chain(['tail3', 'tail2', 'tail1', 'pelvis']), { k: 0.09 }));
  neckTube(S, [0.146, 0.112, 0.092, 0.081, 0.072], 0.09, 0.80);
  hindlimb(S, 1); forelimb(S, 1);
  // shoulder blade under the skin
  S.sided((s, side) => S.add(cone([0.98, 1.02, 0.115 * s], [0.62, 1.27, 0.135 * s], 0.06, 0.03), 'chest', { k: 0.07 }));

  // ---- head
  const skull = poly(chaikin(SKULL.map(px), 2)), wide = table([[10, .052], [150, .072], [420, .078], [620, .066], [900, .056], [1120, .046], [1300, .036], [1450, .031], [1560, .036], [1660, .018]].map(([x, w]) => [px([x, 0])[0], w]));
  const skullD = (x, y, z) => { const top = smooth(px([0, 760])[1], px([0, 360])[1], y); return smax(skull(x, y), Math.abs(z) - wide(x) * (1 - 0.30 * top), 0.036); };
  const headOnly = 'head';
  S.add(skullD, headOnly, { k: 0.035 });
  const crest = poly(chaikin(CREST.map(px), 2)), roof = px([0, 380])[1];
  S.add(both((x, y, z) => { const up = Math.max(0, y - roof), zc = 0.030 + up * 0.176; return smax(crest(x, y), Math.abs(z - zc) - (0.0085 - 0.0035 * smooth(0.02, 0.15, up)), 0.010); }), headOnly, { k: 0.016, mat: 1 });
  const prong = poly(chaikin(PRONG.map(px), 2));
  S.add(both((x, y, z) => smax(prong(x, y), Math.abs(z - 0.045) - 0.010, 0.010)), headOnly, { k: 0.012 });
  // brow, cheek, and the muscle behind the eye
  S.add(both(cone([...px([400, 392]), .060], [...px([600, 398]), .052], .011, .007)), headOnly, { k: 0.016 });
  const eye = [...px([498, 492]), 0.0640];
  S.cuts.push({ sdf: both((x, y, z) => Math.hypot(x - eye[0], y - eye[1], z - eye[2] - 0.016) - 0.0235), k: 0.008 });
  S.cuts.push({ sdf: both(cone([...px([1340, 575]), .044], [...px([1470, 600]), .040], .013, .008)), k: 0.008 });                       // nostril
  S.cuts.push({ sdf: both((x, y, z) => { const a = px([720, 610]), b = px([960, 560]); return cone([...a, .080], [...b, .066], .026, .018)(x, y, z); }), k: 0.026 }); // antorbital hollow
  S.cuts.push({ sdf: both(cone([...px([255, 560]), .084], [...px([262, 640]), .084], .012, .010)), k: 0.014 });                            // ear

  // lower jaw: its own sculpt, so the mouth can open
  const Jw = new Sculpt('dilophosaurus'); Jw.aoScale = 0.03;
  const jaw = poly(chaikin(JAW.map(px), 2)), jw = table([[60, .050], [330, .062], [700, .049], [1100, .034], [1400, .024], [1600, .016]].map(([x, w]) => [px([x, 0])[0], w]));
  const hinge = (x) => { const t = smooth(px([90, 0])[0], px([430, 0])[0], x); return [[S.index.head, 1 - t], [S.index.jaw, t]]; };
  Jw.add((x, y, z) => smax(jaw(x, y), Math.abs(z) - jw(x), 0.022), hinge, { k: 0.02 });
  Jw.add(cone([...px([300, 905]), 0], [...px([1180, 868]), 0], .020, .010), 'jaw', { k: 0.004, mat: 4 });  // tongue

  const cut = 1.70, hi = lod === 'hi', h = hi ? 0.0235 : 0.044, hh = hi ? 0.0080 : 0.019, hf = hi ? 0.0110 : 0.021;
  const inFoot = (p) => p[1] < 0.20, inHand = (p) => p[0] > 0.93 && p[1] < 0.735 && p[0] < 1.3 && p[1] > 0.4;
  const paint = dilophoPaint();
  const mesh = bake(S, [
    { box: [-3.84, 0.14, -0.40, 1.80, 2.12, 0.40], h, keep: (p) => p[0] < cut + h && p[1] > 0.20 - h * 0.6 && !inHand([p[0] - h * .6, p[1] + h * .6]) },
    { box: [-0.20, -0.02, -0.30, 0.48, 0.24, 0.30], h: hf, keep: (p) => inFoot(p) },
    { box: [0.88, 0.38, -0.30, 1.34, 0.80, 0.30], h: hf * 0.86, keep: (p) => inHand(p) },
    { box: [cut - 0.03, 1.70, -0.13, 2.34, 2.16, 0.13], h: hh, keep: (p) => p[0] > cut - 0.004 },
  ], paint);
  const jm = bake(Jw, [{ box: [1.70, 1.68, -0.09, 2.32, 1.86, 0.09], h: hh * 0.9 }], paint);
  merge(mesh, jm);
  eyeball(mesh, S, [eye[0], eye[1], eye[2] - 0.0005], 0.0190, [0.80, 0.42, 0.05]);
  // teeth: four premaxillary, twelve maxillary (largest third and fourth), seventeen dentary
  const ivory = [0.80, 0.74, 0.60], H = S.index.head, Jb = S.index.jaw;
  for (const s of [1, -1]) {
    [[1622, 800, .85], [1590, 806, 1], [1555, 800, .95], [1520, 782, .7]].forEach(([x, y, l]) => spike(mesh, H, [...px([x, y - 14]), .021 * s], [...px([x - 20, y + 46 * l]), .019 * s], .0050, ivory));
    for (let i = 0; i < 12; i++) { const x = 1330 - i * 68, y = lerp(792, 866, smooth(1330, 700, x)), l = [.7, .95, 1.25, 1.3, 1.15, 1, .95, .85, .75, .65, .55, .45][i]; spike(mesh, H, [...px([x, y - 16]), (wide(px([x, 0])[0]) - .011) * s], [...px([x - 22, y + 40 * l]), (wide(px([x, 0])[0]) - .013) * s], .0052, ivory); }
    if (hi) for (let i = 0; i < 17; i++) { const x = 1545 - i * 58, y = lerp(806, 866, smooth(1500, 800, x)); spike(mesh, Jb, [...px([x, y - 8]), (jw(px([x, 0])[0]) - .010) * s], [...px([x - 10, y - 40]), (jw(px([x, 0])[0]) - .011) * s], .0038, ivory, 3, 4); }
  }
  for (const [b, a, t, r] of S.spikes) spike(mesh, S.index[b], a, t, r, [0.16, 0.13, 0.11], 3, 6);
  mesh.S = S; return mesh;
}
const col = (h) => [1, 3, 5].map((i) => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2));  // sRGB hex → linear
function dilophoPaint() {
  const back = col('#4a3a3c'), flank = col('#8d7059'), belly = col('#cdb794'), bar = col('#2a2023'), dew = col('#b9634a');
  const crestA = col('#96331f'), crestB = col('#cf8a4c'), crestEdge = col('#2b1a20'), mouth = col('#a04a4a');
  return (p, n, mat) => {
    const [x, y, z] = p;
    if (mat === 4) return mouth;
    if (mat === 1) {
      const u = (x - px([330, 0])[0]) / (px([1212, 0])[0] - px([330, 0])[0]), v = (y - px([0, 400])[1]) / (px([0, -80])[1] - px([0, 400])[1]);
      const ang = Math.atan2(v + 0.55, (u - 0.5) * 1.5), r = Math.hypot((u - 0.5) * 1.42, v + 0.02);
      let c = mix3(crestA, crestB, smooth(0.0, 1.0, Math.sin(ang * 21 + 1.0 * noise2(x * 34, y * 34))) * smooth(0.15, 0.50, r) * smooth(0.96, 0.70, r) * 0.34);
      c = mix3(c, crestEdge, smooth(0.80, 0.93, r + 0.05 * noise2(x * 50, y * 50)));
      return mix3(c, back, smooth(0.30, 0.02, v));
    }
    // how far down the flank: 0 on the back, 1 on the belly
    const down = clamp(0.5 - n[1] * 0.62 + (Math.abs(z) < 0.02 ? 0 : 0.0));
    let c = mix3(back, flank, smooth(0.12, 0.52, down)); c = mix3(c, belly, smooth(0.60, 0.92, down));
    // bars across the back and tail, fading towards the belly
    const w = x * 1.0 + 0.10 * fbm(x * 3, y * 6 + z * 4, 3), f = x < -0.5 ? 6.2 : 7.6;
    const s = smooth(0.12, 0.62, Math.sin(w * f * 2) + 0.35 * fbm(x * 9, z * 14 + y * 9, 3));
    const onBody = y > 0.62 && x < 1.72 ? 1 : 0;
    c = mix3(c, bar, s * onBody * smooth(0.80, 0.35, down) * 0.82);
    if (x < -2.2) c = mix3(c, bar, smooth(-2.2, -3.6, x) * 0.6);
    // limbs darken towards the feet
    if (y < 0.62 && x < 0.6) { c = mix3(c, back, smooth(0.62, 0.15, y) * 0.75); const b2 = smooth(0.5, 0.8, Math.sin(y * 46 + 2 * noise2(x * 8, z * 8))); c = mix3(c, bar, b2 * 0.45 * smooth(0.12, 0.3, y)); }
    // head: dark mask through the eye, pale jaw, a flush at the throat
    if (x > 1.60) {
      const e = px([500, 470]), mask = Math.exp(-Math.pow((y - e[1] - (x - e[0]) * -0.13) / 0.017, 2)) * smooth(1.64, 1.76, x) * smooth(2.26, 2.0, x);
      c = mix3(c, belly, smooth(px([0, 640])[1], px([0, 900])[1], y) * 0.42); if (y < px([0, 800])[1]) c = mix3(c, flank, 0.35);
      c = mix3(c, bar, mask * 0.9);
      const nx = px([1400, 588]); c = mix3(c, bar, smooth(0.020, 0.008, Math.hypot((x - nx[0]) * 0.55, y - nx[1])) * 0.9);        // nostril
      const lip = px([0, 822])[1]; if (n[1] < -0.45 && Math.abs(z) < 0.036 && y < lip + 0.03 && y > px([0, 905])[1] && x > px([260, 0])[0]) c = mix3(c, mouth, 0.85);   // palate
      if (n[1] > 0.55 && Math.abs(z) < 0.03 && y < lip && x > px([300, 0])[0]) c = mix3(c, mouth, 0.85);                          // floor of the mouth
      c = mix3(c, back, smooth(px([0, 520])[1], px([0, 380])[1], y) * 0.55);
    }
    if (x > 1.18 && x < 1.80 && n[1] < 0.1) c = mix3(c, dew, smooth(0.1, -0.6, n[1]) * 0.55 * smooth(1.15, 1.35, x) * smooth(1.86, 1.70, x));
    const g = 1 + 0.16 * fbm(x * 26, y * 26 + z * 31, 3);
    return c.map((q) => q * g);
  };
}
function merge(a, b) { const o = a.v.length; a.v.push(...b.v); for (const i of b.t) a.t.push(i + o); }

// -------------------------------------------------------- everyone else
/** A simple tapered head from joint to snout, with an open-able jaw. */
function plainHead(S, r0, r1, { deep = 1, jawR = 0.6, mesh, k = 0.02 } = {}) {
  const a = S.bones[S.index.head].a, b = S.bones[S.index.head].b, j = S.bones[S.index.jaw];
  const mid = mix3(a, b, 0.42);
  S.add(cone(a, mid, r0, r0 * 0.94 * deep), 'head', { k }); S.add(cone(mid, b, r0 * 0.9 * deep, r1), 'head', { k });
  S.add(cone(j.a, j.b, r0 * jawR, r1 * 0.72), 'jaw', { k: k * 0.25 });
}
const plainPaint = (pal, o = {}) => (p, n, mat) => {
  const down = clamp(0.5 - n[1] * 0.62), [x, y, z] = p, f = o.f ?? 10;
  if (mat === 1) return pal.mark;
  let c = mix3(pal.back, pal.flank, smooth(0.12, 0.52, down)); c = mix3(c, pal.belly, smooth(0.6, 0.92, down));
  const s = o.spots ? smooth(0.18, 0.42, fbm(x * f, y * f + z * f * 1.1, 2)) : smooth(0.1, 0.7, Math.sin(x * f + 2 * fbm(x * f * 0.4, y * f * 0.5, 2)));
  c = mix3(c, pal.bar, s * smooth(0.8, 0.3, down) * (o.bar ?? 0.7));
  const g = 1 + 0.14 * fbm(x * 40, y * 40 + z * 47, 3); return c.map((q) => q * g);
};
const whole = (S, h, pad = 0.06) => {
  let b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
  for (const q of S.bones) for (const p of [q.a, q.b]) for (let i = 0; i < 3; i++) { b[i] = Math.min(b[i], p[i]); b[i + 3] = Math.max(b[i + 3], p[i]); }
  const g = (S.J.hip * 0.40 + pad);
  return [{ box: [b[0] - pad, Math.min(-0.01, b[1] - g * .2) , b[2] - g, b[3] + g, b[4] + g, b[5] + g], h }];
};
function syntarsus() {
  const S = new Sculpt('syntarsus'); S.aoScale = 0.03;
  S.add(loft([[-1.59, .735, .727, .004], [-1.1, .715, .680, .014], [-.7, .705, .620, .027], [-.35, .718, .568, .042], [-.1, .738, .530, .055], [.1, .746, .500, .066], [.3, .738, .485, .070], [.42, .718, .530, .056], [.50, .690, .590, .036], [.54, .66, .625, .015]], 2.2), S.chain(trunkBones), { k: 0.03 });
  neckTube(S, [0.066, 0.052, 0.043, 0.037, 0.034], 0.04, 0.8);
  hindlimb(S, 0.50, { thigh: 0.92 }); forelimb(S, 0.46);
  plainHead(S, 0.040, 0.012, { jawR: 0.55 });
  S.add(both((x, y, z) => smax(poly([[.88, 1.03], [.90, 1.062], [.96, 1.058], [1.01, 1.02], [.95, 1.00]])(x, y), Math.abs(z - .016) - .004, .004)), 'head', { k: 0.006, mat: 1 });
  const pal = { back: col('#5d5a3a'), flank: col('#a08a4e'), belly: col('#dccfa6'), bar: col('#2f3024'), mark: col('#4fa39a') };
  const m = bake(S, whole(S, 0.0175), plainPaint(pal, { f: 26, bar: 0.8 }));
  eyeball(m, S, [0.905, 1.018, 0.031], 0.0105, [0.75, 0.62, 0.16]);
  for (const [b, a, t, r] of S.spikes) spike(m, S.index[b], a, t, r, [0.16, 0.13, 0.11], 3, 4);
  m.S = S; return m;
}
function scutellosaurus() {
  const S = new Sculpt('scutellosaurus'); S.aoScale = 0.014;
  S.add(loft([[-.81, .283, .279, .003], [-.6, .280, .264, .008], [-.4, .285, .252, .014], [-.2, .303, .240, .023], [-.05, .322, .222, .034], [.07, .332, .196, .046], [.17, .325, .190, .048], [.24, .305, .210, .036], [.29, .285, .235, .020], [.31, .27, .25, .008]], 2.1), S.chain(trunkBones), { k: 0.014 });
  neckTube(S, [0.036, 0.030, 0.026, 0.023, 0.022], 0.02, 0.9);
  hindlimb(S, 0.24, { thigh: 1.0, claws: 0.7 }); forelimb(S, 0.25, { claws: 0.5 });
  plainHead(S, 0.026, 0.010, { jawR: 0.55, k: 0.01 });
  const pal = { back: col('#6a6f52'), flank: col('#95906a'), belly: col('#d6cfae'), bar: col('#3c4436'), mark: col('#c3b27a') };
  const m = bake(S, whole(S, 0.0088, 0.02), plainPaint(pal, { f: 34, spots: true, bar: 0.6 }));
  // rows of scutes: what the animal is named for
  const rows = S.prims[0].sdf.at, w = S.chain(trunkBones);
  for (const [ang, size] of [[0.12, 1.15], [0.55, 1], [0.98, 0.9], [1.4, 0.75]]) for (let x = -0.72; x < 0.27; x += 0.026) for (const s of [1, -1]) {
    const r = rows(x), hh = (r[1] - r[2]) / 2, cy = (r[1] + r[2]) / 2, n = norm([0, Math.cos(ang) / hh, Math.sin(ang) / r[3] * s]);
    const p = [x + (ang > .5 ? .013 : 0), cy + Math.cos(ang) * hh, Math.sin(ang) * r[3] * s], q = size * (x < -.3 ? 0.55 + 0.45 * smooth(-.8, -.3, x) : 1), wt = w(...p).sort((a, b) => b[1] - a[1])[0][0];
    spike(m, wt, [p[0] - n[0] * .002, p[1] - n[1] * .002, p[2] - n[2] * .002], [p[0] - .005, p[1] + n[1] * .0115 * q, p[2] + n[2] * .0115 * q], .0082 * q, pal.mark, 0, 4);
  }
  eyeball(m, S, [0.405, 0.352, 0.0195], 0.0062, [0.55, 0.32, 0.10]);
  m.S = S; return m;
}
function sarahsaurus() {
  const S = new Sculpt('sarahsaurus'); S.aoScale = 0.06;
  S.add(loft([[-2.52, .946, .934, .006], [-1.8, .925, .840, .035], [-1.1, .945, .775, .068], [-.6, 1.030, .730, .102], [-.2, 1.120, .660, .145], [.1, 1.180, .575, .190], [.38, 1.215, .540, .220], [.62, 1.220, .590, .212], [.80, 1.195, .690, .170], [.94, 1.150, .840, .120], [1.02, 1.10, .96, .06]], 2.2), S.chain(trunkBones), { k: 0.06 });
  neckTube(S, [0.130, 0.092, 0.072, 0.062, 0.056], 0.09, 0.84);
  hindlimb(S, 1.02, { thigh: 1.0, calf: 1.05, toes: [[-0.03, 1, 0, 1.05], [0.05, 0.95, 0.02, 1], [-0.10, 0.78, -0.03, 1.05], [0.12, 0.7, 0.05, 0.85]] });
  forelimb(S, 1.12, { claws: 1.5, fingers: [[0.045, 0.78, 1.8], [0.0, 0.85, 1.1], [-0.035, 0.7, 0.95]] });
  plainHead(S, 0.058, 0.026, { deep: 1.0, jawR: 0.55 });
  const pal = { back: col('#5c4636'), flank: col('#96714c'), belly: col('#d3b98d'), bar: col('#38291f'), mark: col('#7a3b2a') };
  const m = bake(S, whole(S, 0.030, 0.08), plainPaint(pal, { f: 7, bar: 0.55 }));
  eyeball(m, S, [1.585, 1.745, 0.046], 0.0145, [0.40, 0.20, 0.07]);
  for (const [b, a, t, r] of S.spikes) spike(m, S.index[b], a, t, r, [0.20, 0.17, 0.14], 3, 5);
  m.S = S; return m;
}
function kayentatherium() {
  const S = new Sculpt('kayentatherium'); S.aoScale = 0.025;
  S.add(loft([[-.42, .165, .155, .004], [-.3, .205, .165, .014], [-.18, .275, .170, .034], [-.05, .345, .130, .075], [.1, .375, .100, .098], [.26, .370, .100, .100], [.4, .355, .130, .085], [.5, .340, .175, .062], [.54, .30, .22, .03]], 2.1), S.chain(trunkBones), { k: 0.03 });
  hindlimb(S, 0.30, { thigh: 1.25, claws: 0.9, hallux: false }); forelimb(S, 0.46, { claws: 1 });
  plainHead(S, 0.072, 0.034, { jawR: 0.55, k: 0.03 });
  S.sided((s) => S.add(cone([.565, .27, .055 * s], [.60, .24, .06 * s], .03, .022), 'head', { k: 0.03 }));
  const pal = { back: col('#4a3426'), flank: col('#7c5a3c'), belly: col('#b3936a'), bar: col('#2e2019'), mark: col('#7a3b2a') };
  const m = bake(S, whole(S, 0.0155, 0.03), plainPaint(pal, { f: 18, spots: true, bar: 0.35 }));
  for (const v of m.v) if (v.mat === 0) v.mat = 5;                                    // fur
  eyeball(m, S, [0.625, 0.303, 0.046], 0.0095, [0.12, 0.07, 0.04]);
  for (const s of [1, -1]) spike(m, S.index.head, [.742, .215, .012 * s], [.752, .165, .011 * s], .010, [0.86, 0.80, 0.62], 3, 4);
  m.S = S; return m;
}
function calsoyasuchus() {
  const S = new Sculpt('calsoyasuchus'); S.aoScale = 0.03;
  S.add(loft([[-1.53, .10, .08, .006], [-1.0, .175, .06, .022], [-.6, .205, .07, .045], [-.2, .245, .07, .085], [.05, .255, .06, .125], [.35, .262, .045, .160], [.6, .255, .055, .145], [.8, .240, .085, .105], [.95, .232, .10, .080], [1.05, .22, .11, .06]], 2.4), S.chain(trunkBones), { k: 0.03 });
  hindlimb(S, 0.42, { thigh: 0.8, hallux: false }); forelimb(S, 0.45, {});
  plainHead(S, 0.052, 0.018, { jawR: 0.5, k: 0.03 });
  S.bump = (x, y, z) => (y > 0.17 && x < 0.9 ? 0.010 * Math.max(0, Math.sin(x * 62)) * Math.max(0, Math.cos(z * 74)) : 0);
  const pal = { back: col('#3f4032'), flank: col('#6f6a48'), belly: col('#cabf94'), bar: col('#262a20'), mark: col('#7a3b2a') };
  const m = bake(S, whole(S, 0.021, 0.03), plainPaint(pal, { f: 9, bar: 0.6 }));
  eyeball(m, S, [1.10, 0.225, 0.032], 0.011, [0.70, 0.60, 0.20], 0.16);
  m.S = S; return m;
}
function kayentachelys() {
  const S = new Sculpt('kayentachelys'); S.aoScale = 0.02;
  S.add((x, y, z) => { const e = Math.hypot((x - .09) / .19, (y - .075) / (y > .075 ? .098 : .045), z / .155); return (e - 1) * 0.085; }, 'spine', { k: 0.01 });
  hindlimb(S, 0.24, { thigh: 0.7, hallux: false, claws: 0.6 }); forelimb(S, 0.30, { claws: 0.6 });
  S.add(cone([.22, .095, 0], [.33, .115, 0], .028, .024), 'neck3', { k: .015 });
  plainHead(S, 0.026, 0.014, { jawR: 0.6, k: 0.01 });
  const pal = { back: col('#4d4a33'), flank: col('#7a7148'), belly: col('#cbbd8c'), bar: col('#26261c'), mark: col('#7a3b2a') };
  const m = bake(S, whole(S, 0.0125, 0.03), plainPaint(pal, { f: 34, spots: true, bar: 0.7 }));
  eyeball(m, S, [0.365, 0.127, 0.019], 0.005, [0.6, 0.5, 0.2]);
  m.S = S; return m;
}

// -------------------------------------------------------------------- packing
const oct8 = (x) => Math.max(-127, Math.min(127, Math.round(x * 127)));
function pack(meshes) {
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
  const j = Buffer.from(JSON.stringify(head)), n = Buffer.alloc(8 + Math.ceil(j.length / 4) * 4); n.write('DILO', 0); n.writeUInt32LE(n.length - 8, 4); j.copy(n, 8); n.fill(32, 8 + j.length);
  return Buffer.concat([n, ...chunks]);
}

// The stamp ties the binary to the source that made it.
export const sourceHash = () => createHash('sha256').update(readFileSync(fileURLToPath(import.meta.url))).update(readFileSync(join(here, '../engine/anatomy.js'))).digest('hex').slice(0, 16);
const STAMP = join(here, 'animals.stamp');

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--check')) {
    const ok = existsSync(STAMP) && readFileSync(STAMP, 'utf8').trim().split(' ')[0] === sourceHash() && existsSync(OUT) && readFileSync(STAMP, 'utf8').trim().split(' ')[1] === createHash('sha256').update(gunzipSync(readFileSync(OUT))).digest('hex').slice(0, 16);
    console.log(ok ? '✓ animals.bin.gz matches its source' : '✗ animals.bin.gz is stale: run node tools/sculpt.mjs'); process.exit(ok ? 0 : 1);
  }
  const only = process.argv.slice(2), M = {}, t0 = Date.now();
  const jobs = { dilophosaurus: () => dilophosaurus('hi'), dilophosaurusLo: () => dilophosaurus('lo'), syntarsus, scutellosaurus, sarahsaurus, kayentatherium, calsoyasuchus, kayentachelys };
  for (const [k, f] of Object.entries(jobs)) if (!only.length || only.includes(k)) { M[k] = f(); const v = volumeOf(M[k]); console.log(k.padEnd(16), M[k].v.length, 'verts', M[k].t.length / 3, 'tris', (v * 1000).toFixed(1), 'litres', ((Date.now() - t0) / 1000).toFixed(1) + 's'); }
  const bin = pack(M);
  if (!only.length) { writeFileSync(OUT, gzipSync(bin, { level: 9 })); writeFileSync(STAMP, sourceHash() + ' ' + createHash('sha256').update(bin).digest('hex').slice(0, 16) + '\n'); }
  console.log((bin.length / 1024).toFixed(0), 'KB unpacked');
}
