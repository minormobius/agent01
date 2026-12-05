// DRIVE's geometry (no DOM): what you see is the slice of FLY's native 4D city by the 3D hyperplane through you that
// holds forward, right and up. The city's ground is 3D, so the slice cuts it in a 2D plane; in the city's gnomonic
// chart (local u, v, w, metres from its core: fly.js's buildingAt frame) a hyperplane through the planet's centre is
// exactly a plane. So every building (a box in its district's grid, raised straight up) is cut in a convex polygon,
// raised straight up; every car likewise. Nothing here is approximate except the squares and the city's rim, which are
// spheres (cut by a circle; a square's hole is closed by a tangent line, the rim by a 64-gon).
//
// The plane: through the point p0, spanned by F (forward) and R (right); A = F × R is ana, the direction you can't
// see. In-plane coordinates (x, y) = (p·F, p·R); the plane sits da = p0·A from the core along A.
//
// Where a point lands in the 3D slice: the 4D point is normalize(C + p/R0) (fly.js cityPoint), which in the slice's
// orthonormal basis (F, g, R), g = (C + da·A/R0)/k, k = √(1 + (da/R0)²), is the direction (x/R0, k, y/R0), at radius
// R0 + height. So `world` (and the vertex shader, its twin) is exact.
import { R0, CITY4, cityPoint, ground } from '../../fly/js/fly.js';
import { CAR } from '../../fly/js/traffic.js';

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/** The slicing plane through p0 spanned by F and R (unit, orthogonal). */
export function plane(p0, F, R) {
  const A = cross(F, R), da = dot(p0, A);
  return { p0, F, R, A, da, k: Math.sqrt(1 + (da / R0) ** 2) };
}
export const toPlane = (pl, p) => [dot(p, pl.F), dot(p, pl.R)];
export const fromPlane = (pl, x, y) => [0, 1, 2].map((j) => pl.da * pl.A[j] + x * pl.F[j] + y * pl.R[j]);
/** The 3D slice position (planet centre at the origin; X forward-ish, Y up at the plane's foot, Z right-ish) of the
 *  in-plane point (x, y) at height h above the datum. */
export function world(pl, x, y, h) {
  const a = x / R0, b = pl.k, c = y / R0, l = Math.hypot(a, b, c), r = R0 + h;
  return [(a / l) * r, (b / l) * r, (c / l) * r];
}
/** The slice basis as 4D vectors (F, g, R), for checking `world` against cityPoint, and for the sun. */
export function basis4(t, pl) {
  const to4 = (v) => [0, 1, 2, 3].map((i) => v[0] * t.e[0][i] + v[1] * t.e[1][i] + v[2] * t.e[2][i]);
  const F4 = to4(pl.F), R4 = to4(pl.R), A4 = to4(pl.A), g = t.C.map((x, i) => (x + (pl.da * A4[i]) / R0) / pl.k);
  return { F4, R4, A4, g4: g };
}

// a box { lo, hi } in a frame (rows M, origin s: q = M·(p − s)) cut by the plane: a convex polygon in (x, y), CCW
const EDGES = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
export function boxSection(pl, M, s, lo, hi) {
  const nq = [dot(M[0], pl.A), dot(M[1], pl.A), dot(M[2], pl.A)], c = pl.da - dot(pl.A, s);
  const corner = (i) => [i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]];
  const val = []; for (let i = 0; i < 8; i++) val.push(dot(nq, corner(i)) - c);
  if (Math.min(...val) > 0 || Math.max(...val) < 0) return null;
  const pts = [];
  for (const [i, j] of EDGES) {
    const a = val[i], b = val[j]; if ((a > 0) === (b > 0) && a !== 0 && b !== 0) continue; if (a === b) continue;
    const f = a / (a - b); if (f < 0 || f > 1) continue;
    const qi = corner(i), qj = corner(j), q = [0, 1, 2].map((m) => qi[m] + (qj[m] - qi[m]) * f);
    const p = [0, 1, 2].map((m) => s[m] + M[0][m] * q[0] + M[1][m] * q[1] + M[2][m] * q[2]);
    pts.push(toPlane(pl, p));
  }
  if (pts.length < 3) return null;
  let cx = 0, cy = 0; for (const p of pts) { cx += p[0]; cy += p[1]; } cx /= pts.length; cy /= pts.length;
  pts.sort((p, q) => Math.atan2(p[1] - cy, p[0] - cx) - Math.atan2(q[1] - cy, q[0] - cx));
  const out = []; for (const p of pts) { const l = out[out.length - 1]; if (!l || Math.hypot(l[0] - p[0], l[1] - p[1]) > 1e-6) out.push(p); }
  if (out.length > 2 && Math.hypot(out[0][0] - out[out.length - 1][0], out[0][1] - out[out.length - 1][1]) < 1e-6) out.pop();
  return out.length >= 3 ? out : null;
}
/** Keep the part of a convex polygon where a·x + b·y ≤ c. */
export function clip(poly, a, b, c) {
  const out = [];
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i], q = poly[(i + 1) % poly.length], fp = a * p[0] + b * p[1] - c, fq = a * q[0] + b * q[1] - c;
    if (fp <= 0) out.push(p);
    if ((fp < 0 && fq > 0) || (fp > 0 && fq < 0)) { const f = fp / (fp - fq); out.push([p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]); }
  }
  return out.length >= 3 ? out : null;
}
const area = (poly) => { let a = 0; for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; };

/** Precompute what slicing needs from a city and its blocks (fly.js cityBlocks): each block's centre and reach,
 *  and each district's border half-spaces (a building stands only 5 m inside its district's Voronoi cell). */
export function prepare(t, blocks) {
  const D = t.D, cells = D.map((A, k) => {
    const hs = [];
    for (let j = 0; j < D.length; j++) {
      if (j === k) continue;
      const m = D[j].s.map((x, i) => x - A.s[i]), sep = Math.hypot(...m), n = m.map((x) => x / sep);
      hs.push({ n, c: (dot(D[j].s, D[j].s) - dot(A.s, A.s)) / (2 * sep) - CITY4.street / 2 });
    }
    return hs;
  });
  const info = blocks.map((b) => {
    const A = D[b.k], g = [0, 1, 2].map((j) => (b.lo[j] + b.hi[j]) / 2), half = [0, 1, 2].map((j) => (b.hi[j] - b.lo[j]) / 2);
    const c = [0, 1, 2].map((j) => A.s[j] + A.R[0][j] * g[0] + A.R[1][j] * g[1] + A.R[2][j] * g[2]);
    return { c, r: Math.hypot(...half) };
  });
  return { t, blocks, cells, info };
}
/** The buildings in the plane: [{ poly (CCW, in-plane), h, style, storeys, ribbon, id }]. */
export function sections(city, pl) {
  const { t, blocks, cells, info } = city, out = [], rim = Math.sqrt(Math.max(0, CITY4.radius ** 2 - pl.da ** 2));
  // the squares the plane cuts: each centre's ball is a circle in the plane
  const holes = [];
  for (const A of t.D) { const d = dot(A.s, pl.A) - pl.da; if (Math.abs(d) < A.sq) holes.push({ x: dot(A.s, pl.F), y: dot(A.s, pl.R), r: Math.sqrt(A.sq * A.sq - d * d) }); }
  const RIM = 64, rimR = rim / Math.cos(Math.PI / RIM);
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i], inf = info[i], d = dot(inf.c, pl.A) - pl.da; if (Math.abs(d) > inf.r) continue;
    const A = t.D[b.k]; let poly = boxSection(pl, A.R, A.s, b.lo, b.hi); if (!poly) continue;
    for (const h of cells[b.k]) { poly = clip(poly, dot(h.n, pl.F), dot(h.n, pl.R), h.c - pl.da * dot(h.n, pl.A)); if (!poly) break; }
    if (!poly) continue;
    if (poly.some((p) => Math.hypot(p[0], p[1]) > rim)) {
      for (let k = 0; k < RIM && poly; k++) { const a = (2 * Math.PI * (k + 0.5)) / RIM; poly = clip(poly, Math.cos(a), Math.sin(a), rimR); }
      if (!poly) continue;
    }
    for (const H of holes) {
      if (!poly.some((p) => Math.hypot(p[0] - H.x, p[1] - H.y) < H.r)) continue;
      let cx = 0, cy = 0; for (const p of poly) { cx += p[0]; cy += p[1]; } cx = cx / poly.length - H.x; cy = cy / poly.length - H.y;
      const l = Math.hypot(cx, cy) || 1; poly = clip(poly, -cx / l, -cy / l, -H.r - (cx * H.x + cy * H.y) / l); if (!poly) break;
    }
    if (!poly) continue;
    if (area(poly) < 0.05) continue;
    out.push({ poly, h: b.h, style: b.style, storeys: b.storeys, ribbon: b.ribbon, front: b.front, built: b.built, id: b.id });
  }
  return out;
}
/** Is the in-plane point (x, y) inside one of these sections? Returns it, or null. */
export function inside(secs, x, y) {
  for (const s of secs) {
    const P = s.poly; let ok = true;
    for (let i = 0; i < P.length && ok; i++) { const p = P[i], q = P[(i + 1) % P.length]; if ((q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]) < -1e-9) ok = false; }
    if (ok) return s;
  }
  return null;
}

/** A car's parts cut by the plane: body, cabin, wheels (each a box in the car's frame), in the plane. */
export const CARPARTS = [
  { name: 'wheels', lo: [-1.95, -0.92, -0.92], hi: [1.95, 0.92, 0.92], z: [0.0, 0.32] },
  { name: 'body', lo: [-CAR.length / 2, -CAR.width / 2, -CAR.width / 2], hi: [CAR.length / 2, CAR.width / 2, CAR.width / 2], z: [0.3, 1.0] },
  { name: 'cabin', lo: [-1.35, -0.86, -0.86], hi: [0.85, 0.86, 0.86], z: [1.0, CAR.height] },
];
export function carParts(pl, fr, p) {
  const parts = [];
  for (const part of CARPARTS) { const poly = boxSection(pl, fr, p, part.lo, part.hi); if (poly) parts.push({ part: part.name, poly, z: part.z }); }
  return parts;
}
/** Every car the plane cuts. `own` (a car, its frame and centre) is drawn where the caller says rather than where
 *  the traffic has it: the driven car, whose turn through a crossing is drawn as a curve. */
export function carSections(tr, pl, own = null, near = 3.2) {
  const out = [];
  for (const c of tr.cars) {
    if (own && c === own.car) continue;
    const d = dot(c.p, pl.A) - pl.da; if (Math.abs(d) > near) continue;
    const e = tr.net.edges[c.e], parts = carParts(pl, e.fr, c.p);
    if (parts.length) out.push({ car: c, parts, along: toPlane(pl, e.e) });
  }
  if (own) { const parts = carParts(pl, own.fr, own.p); if (parts.length) out.push({ car: own.car, parts, along: toPlane(pl, own.fr[0]) }); }
  return out;
}
/** The driven car's own frame from the view's: along F, its lane diagonal o = cos ψ R − sin ψ A (frameOf undone). */
export function ownFrame(frame, swing) {
  const [F, R, A] = frame, c = Math.cos(swing), s = Math.sin(swing), o = [0, 1, 2].map((j) => c * R[j] - s * A[j]);
  return [F, o, cross(F, o)];
}

// ------------------------------------------------------------------ meshes (interleaved Float32: 12 floats a vertex)
// pos x, y, h | normal (nx, ny in the plane; nz up) | uv (along the wall, height) | material (a, b, c, kind)
export const STRIDE = 12;
export class Mesh {
  constructor(n = 4096) { this.a = new Float32Array(n * STRIDE); this.n = 0; }
  reset() { this.n = 0; return this; }
  v(x, y, h, nx, ny, nz, u, w, m0, m1, m2, m3) {
    if ((this.n + 1) * STRIDE > this.a.length) { const b = new Float32Array(this.a.length * 2); b.set(this.a); this.a = b; }
    const o = this.n * STRIDE, a = this.a; a[o] = x; a[o + 1] = y; a[o + 2] = h; a[o + 3] = nx; a[o + 4] = ny; a[o + 5] = nz; a[o + 6] = u; a[o + 7] = w; a[o + 8] = m0; a[o + 9] = m1; a[o + 10] = m2; a[o + 11] = m3; this.n++;
  }
  /** A convex polygon raised from z0 to z1: walls (normal out, uv = metres along the perimeter, height) and a lid. */
  prism(poly, z0, z1, m, { lid = true, floor = false } = {}) {
    let s = 0;
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i], q = poly[(i + 1) % poly.length], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy); if (l < 1e-6) continue;
      const nx = dy / l, ny = -dx / l;
      this.v(p[0], p[1], z0, nx, ny, 0, s, z0, ...m); this.v(q[0], q[1], z0, nx, ny, 0, s + l, z0, ...m); this.v(q[0], q[1], z1, nx, ny, 0, s + l, z1, ...m);
      this.v(p[0], p[1], z0, nx, ny, 0, s, z0, ...m); this.v(q[0], q[1], z1, nx, ny, 0, s + l, z1, ...m); this.v(p[0], p[1], z1, nx, ny, 0, s, z1, ...m);
      s += l;
    }
    if (lid) for (let i = 1; i + 1 < poly.length; i++) { const a = poly[0], b = poly[i], c = poly[i + 1]; this.v(a[0], a[1], z1, 0, 0, 1, a[0], a[1], ...m); this.v(b[0], b[1], z1, 0, 0, 1, b[0], b[1], ...m); this.v(c[0], c[1], z1, 0, 0, 1, c[0], c[1], ...m); }
    if (floor) for (let i = 1; i + 1 < poly.length; i++) { const a = poly[0], b = poly[i], c = poly[i + 1]; this.v(a[0], a[1], z0, 0, 0, -1, a[0], a[1], ...m); this.v(c[0], c[1], z0, 0, 0, -1, c[0], c[1], ...m); this.v(b[0], b[1], z0, 0, 0, -1, b[0], b[1], ...m); }
  }
}
/** Hash of an integer to [0, 1). */
export const hash1 = (n) => { let h = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
// kinds (material.w): 0 building, 1 car paint, 2 car glass, 3 tyres and trim, 4 lamp, 5 signal housing and poles
export function buildingMesh(secs, mesh = new Mesh(1 << 15)) {
  mesh.reset();
  // the third material slot packs what the paint needs: ribbon windows (bit 0), a shopfront on a high street (bit 1),
  // and the age since it was last built, 0–63 for 0–315 years (bits 2 up)
  for (const s of secs) mesh.prism(s.poly, 0, s.h, [s.style, hash1(s.id), packLook(s), 0]);
  return mesh;
}

export function packLook(s) {
  const age = Math.max(0, Math.min(63, Math.round((2026 - (s.built ?? 2026)) / 5)));
  return (s.ribbon ? 1 : 0) + (s.front ? 2 : 0) + 4 * age;
}

/** The roads' weights for the ground shader: one texel per road line (a district, an axis, the line's two cross
 *  indices), the square root of the busiest grown flux on it, 0–255. Width (2S + 1)², height 3 × districts; the
 *  cut (fly.js's high-street threshold) on the same scale. */
export function roadTexture(t) {
  const g = t.grown, S = 16, W = (2 * S + 1) ** 2, H = 3 * t.D.length, data = new Uint8Array(W * H);
  g.net.edges.forEach((e, i) => {
    if (e.ax < 0 || e.ax > 2 || e.diag) return;
    const n = g.net.nodes[e.from]; if (!n.ijk) return;
    const a1 = (e.ax + 1) % 3, a2 = (e.ax + 2) % 3, i1 = n.ijk[a1] + S, i2 = n.ijk[a2] + S;
    if (i1 < 0 || i2 < 0 || i1 > 2 * S || i2 > 2 * S) return;
    const v = Math.round(255 * Math.sqrt(g.flux[g.roadOf[i]] / g.max)), at = (e.k * 3 + e.ax) * W + i1 * (2 * S + 1) + i2;
    if (v > data[at]) data[at] = v;
  });
  return { data, W, H, S, cut: Math.sqrt(g.cut) };
}
/** The avenues as segments in the city's local frame (fly/js/core4.js). */
export { avenueSegments } from '../../fly/js/core4.js';

/** The ground round (cx, cy) in the plane: a polar grid out to `reach` radians along the slice's sphere, with the
 *  land's height and material from fly.js (the city's plateau is level by construction). Vertices (x, y, height),
 *  material index; indices for triangles. */
export function terrain(wd, t, pl, cx, cy, { rings = 56, around = 128, reach = 1.0, inner = 1.5 } = {}) {
  const b = basis4(t, pl), w0 = world(pl, cx, cy, 0), l0 = Math.hypot(...w0), d0 = w0.map((x) => x / l0);
  let t1 = cross(d0, [0, 0, 1]); if (Math.hypot(...t1) < 0.1) t1 = cross(d0, [1, 0, 0]); { const l = Math.hypot(...t1); t1 = t1.map((x) => x / l); }
  const t2 = cross(d0, t1);
  const nV = 1 + rings * around, pos = new Float32Array(nV * 4);
  const put = (i, d) => {
    // the direction d in the slice → the in-plane chart (x, y) and the 4D point → the land
    const x = (R0 * pl.k * d[0]) / d[1], y = (R0 * pl.k * d[2]) / d[1];
    const P = [0, 1, 2, 3].map((m) => d[0] * b.F4[m] + d[1] * b.g4[m] + d[2] * b.R4[m]);
    const g = ground(wd, P, false), wet = g.land < wd.sea;
    pos[i * 4] = x; pos[i * 4 + 1] = y; pos[i * 4 + 2] = wet ? wd.sea : g.land; pos[i * 4 + 3] = wet ? (g.land < wd.sea - 25 ? 0 : 1) : wd.mat[g.n];
  };
  put(0, d0);
  const ang = [];
  for (let r = 0; r < rings; r++) ang.push(((inner * Math.pow((reach * R0) / inner, r / (rings - 1))) / R0));
  for (let r = 0; r < rings; r++) for (let a = 0; a < around; a++) {
    const th = (2 * Math.PI * a) / around, s = Math.sin(ang[r]), c = Math.cos(ang[r]);
    put(1 + r * around + a, [0, 1, 2].map((m) => c * d0[m] + s * (Math.cos(th) * t1[m] + Math.sin(th) * t2[m])));
  }
  const idx = [];
  for (let a = 0; a < around; a++) idx.push(0, 1 + a, 1 + ((a + 1) % around));
  for (let r = 0; r + 1 < rings; r++) for (let a = 0; a < around; a++) {
    const i0 = 1 + r * around + a, i1 = 1 + r * around + ((a + 1) % around), j0 = i0 + around, j1 = i1 + around;
    idx.push(i0, j0, j1, i0, j1, i1);
  }
  return { pos, idx: new Uint32Array(idx), cx, cy };
}

// ------------------------------------------------------------------ frames: (F, R, A) as rotations, slerped
export function frameOf(e, swing) {
  const F = e.e, o = e.fr[1], t = cross(F, o), c = Math.cos(swing), s = Math.sin(swing);
  const R = [0, 1, 2].map((j) => c * o[j] + s * t[j]);
  return [F, R, cross(F, R)];
}
function toQuat(m) {
  // rows F, R, A are the columns of the rotation from (x, y, z) to the frame
  const [a, b, c] = m, m00 = a[0], m11 = b[1], m22 = c[2], tr = m00 + m11 + m22;
  let w, x, y, z;
  if (tr > 0) { const s = Math.sqrt(tr + 1) * 2; w = s / 4; x = (b[2] - c[1]) / s; y = (c[0] - a[2]) / s; z = (a[1] - b[0]) / s; }
  else if (m00 > m11 && m00 > m22) { const s = Math.sqrt(1 + m00 - m11 - m22) * 2; w = (b[2] - c[1]) / s; x = s / 4; y = (b[0] + a[1]) / s; z = (c[0] + a[2]) / s; }
  else if (m11 > m22) { const s = Math.sqrt(1 + m11 - m00 - m22) * 2; w = (c[0] - a[2]) / s; x = (b[0] + a[1]) / s; y = s / 4; z = (c[1] + b[2]) / s; }
  else { const s = Math.sqrt(1 + m22 - m00 - m11) * 2; w = (a[1] - b[0]) / s; x = (c[0] + a[2]) / s; y = (c[1] + b[2]) / s; z = s / 4; }
  return [w, x, y, z];
}
function fromQuat([w, x, y, z]) {
  return [
    [1 - 2 * (y * y + z * z), 2 * (x * y + w * z), 2 * (x * z - w * y)],
    [2 * (x * y - w * z), 1 - 2 * (x * x + z * z), 2 * (y * z + w * x)],
    [2 * (x * z + w * y), 2 * (y * z - w * x), 1 - 2 * (x * x + y * y)],
  ];
}
/** Slerp between two frames (each [F, R, A], orthonormal and right-handed). */
export function slerpFrame(f0, f1, u) {
  const a = toQuat(f0); let b = toQuat(f1); let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
  if (d < 0) { b = b.map((x) => -x); d = -d; }
  let q;
  if (d > 0.9995) q = a.map((x, i) => x + (b[i] - x) * u);
  else { const th = Math.acos(d), s = Math.sin(th); q = a.map((x, i) => (Math.sin((1 - u) * th) * x + Math.sin(u * th) * b[i]) / s); }
  const l = Math.hypot(...q); return fromQuat(q.map((x) => x / l));
}
/** Where a driven car is and how it faces, with the turn through a crossing drawn as a curve: the centre line,
 *  the car's centre, and the frame, slerped from the road in to the road out over FIL metres either side. */
export const FIL = 7;
export function carView(tr, c, swing) {
  const net = tr.net, e = net.edges[c.e], node = (E) => net.nodes[E.to].p;
  // a sharper turn takes longer: FIL for a right angle, more for a hairpin, never past half a road
  const fil = (E, th) => Math.min(FIL * Math.max(1, th / (Math.PI / 2)), E.len / 2 - 0.1);
  const ang = (a, b) => Math.acos(Math.max(-1, Math.min(1, dot(a.e, b.e))));
  // the turn begins f before the crossing and ends f after it, f the same on both roads
  let inE = null, outE = null, u = 0, th = 0, f = 0;
  const nx = c.next >= 0 ? net.edges[c.next] : null, pv = c.prev >= 0 ? net.edges[c.prev] : null;
  const span = (a, b) => { th = ang(a, b); return (f = Math.min(fil(a, th), fil(b, th))); };
  if (c.s > e.len / 2 && nx && e.len - c.s < span(e, nx)) { inE = e; outE = nx; u = (c.s - (e.len - f)) / (2 * f); }
  else if (pv && pv.to === e.from && c.s < span(pv, e)) { inE = pv; outE = e; u = 0.5 + c.s / (2 * f); }
  if (!inE || dot(inE.e, outE.e) > 0.9999) {
    const a = net.nodes[e.from].p, cl = a.map((x, j) => x + e.e[j] * c.s);
    return { cl, p: cl.map((x, j) => x + e.o[j]), frame: frameOf(e, swing), turning: 0 };
  }
  // a circular fillet tangent to both roads f from the crossing: radius f / tan(θ/2), the car facing along it
  const n = node(inE), A = inE.e, Bv = outE.e, ab = dot(A, Bv);
  const m0 = Bv.map((x, j) => x - A[j] * ab), ml = Math.hypot(...m0), M = m0.map((x) => x / ml);
  const rho = f / Math.tan(th / 2), Pa = n.map((x, j) => x - A[j] * f), Cc = Pa.map((x, j) => x + M[j] * rho), q = th * u;
  const cl = [0, 1, 2].map((j) => Cc[j] - M[j] * rho * Math.cos(q) + A[j] * rho * Math.sin(q));
  const o = [0, 1, 2].map((j) => inE.o[j] * (1 - u) + outE.o[j] * u);
  // the frame slerped from road to road, then turned (the least turn) so forward is the arc's tangent exactly
  const fr = slerpFrame(frameOf(inE, swing), frameOf(outE, swing), u), T = [0, 1, 2].map((j) => A[j] * Math.cos(q) + M[j] * Math.sin(q));
  return { cl, p: cl.map((x, j) => x + o[j]), frame: alignFrame(fr, T), turning: Math.sin(Math.PI * u), radius: rho, angle: th };
}
/** Turn a frame by the least rotation taking its forward to T (unit); the other two follow, so it stays square. */
function alignFrame(fr, T) {
  const F = fr[0], c = dot(F, T); if (c > 1 - 1e-12) return fr;
  const ax = cross(F, T), s = Math.hypot(...ax), k = ax.map((x) => x / s);
  const rot = (v) => { const kv = dot(k, v), x = cross(k, v); return v.map((vi, i) => vi * c + x[i] * s + k[i] * kv * (1 - c)); };
  return [T, rot(fr[1]), rot(fr[2])];
}
/** The 4D point of an in-plane point, for checks: cityPoint of fromPlane. */
export const point4 = (t, pl, x, y) => cityPoint(t, fromPlane(pl, x, y));
