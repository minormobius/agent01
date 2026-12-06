// four.js — the recipe's pieces as real shapes in four-space, cut by any 3D slice. No DOM.
//
// Coordinates are (x, y, z, w). A slice is a frame E (four orthonormal 4-vectors: E[0..2] span the slice,
// E[3] is the direction you can't see) and `off`, how far along E[3] it sits: the same convention as CAD⁴
// (kata/cad4). With E the identity the slice is w = off.
//
// Every piece is stored as its 4-dimensional boundary, built as (a surface) × (a curve) and cut into
// tetrahedra; the slice is where the linear function h = E[3]·p − off changes sign, found by marching
// tetrahedra, so every cut is exact up to the mesh and works for a tilted slice as well as a level one.
// 2-dimensional pieces (the slots, the knot strands times their circle) are cut by marching triangles,
// which gives curves. Every piece is an honest embedding in ℝ⁴ of the paper's piece (recipe.js transcribes
// the paper; this file only gives the pieces positions):
//
//   the core O     F × base twisted: the fiber F (a disc with holes p, q, y) lies in x, z; the base (a pair
//                  of pants: a disc with holes B and C) lies in y, w. Over a base point b the fiber is moved by
//                  Φ_b, a disc twist round the pair p, q (left of the middle, by half a turn per lap round B)
//                  or the pair q, y (right of it, a full turn per lap round C), at rest near the middle, so the
//                  braid is the paper's: half-twist round B, full twist round C, their inverse round A.
//   knot bars      S¹ × H(K), H(K) a ball minus two parallel strands of a long knot: H(K) spun round a
//                  plane, (a, b, c) → (a, b, ρ cos φ, ρ sin φ) with ρ = r₀ + c. A level slice cuts every
//                  circle of the spin twice, so a bar shows up as two copies.
//   handle bar     S¹ × (Σ₁,₁ × I): a thickened punctured torus (a solid figure eight), spun the same way.
//   cable bar      (cable seam) × I: the mapping torus of a half-turn of a disc with two holes, which is a
//                  solid torus with one tunnel winding twice round it, times an interval of w.
//   caps           T² × D²: points within an ellipse of a torus T² in 3-space, counting w; its boundary
//                  T² × S¹ is what gets cut, so a level slice shows a torus shell that thins out across w.
//
// What is NOT honest, and the page says so: the pieces are placed side by side, not glued. X itself is a
// closed 4-manifold and cannot sit inside ℝ⁴ at all (no more than a sphere fits flat in a plane), so the
// docking shows which seams meet by colour, and the final relaxing onto a round ball is schematic.
import * as R from './recipe.js';
import { sample } from './knot3d.js';

const TAU = 2 * Math.PI;
const ease = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const seg = (t, a, b) => ease((t - a) / (b - a));
const mod = (a) => ((a % TAU) + TAU) % TAU;

// ---- the slice frame ------------------------------------------------------------------------------------
export const ident = () => [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]];
const dot4 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
/** Turn every frame vector by th in the plane of unit 4-vectors a and n (a toward n), then re-orthonormalise
 *  (CAD⁴'s turn()). */
export function turn(E, a, n, th) {
  const c = Math.cos(th) - 1, s = Math.sin(th);
  const out = E.map((v) => { const va = dot4(v, a), vn = dot4(v, n); return v.map((x, i) => x + c * (va * a[i] + vn * n[i]) + s * (va * n[i] - vn * a[i])); });
  for (let i = 0; i < 4; i++) { for (let j = 0; j < i; j++) { const d = dot4(out[i], out[j]); out[i] = out[i].map((x, k) => x - d * out[j][k]); } const l = Math.hypot(...out[i]); out[i] = out[i].map((x) => x / l); }
  return out;
}
/** A 3-vector in slice coordinates, as a 4-vector. */
export const lift = (E, v) => [0, 1, 2, 3].map((i) => v[0] * E[0][i] + v[1] * E[1][i] + v[2] * E[2][i]);

// ---- the core ------------------------------------------------------------------------------------------
export const FK = 0.36;            // fiber scale: the paper's fiber coordinates → x, z
export const YS = 0.9;             // base y → drawn y
export const HOLE = 0.2;           // the fiber holes' radius, fiber units
export const BASE = { B: [-0.5, 0], C: [0.5, 0], r: 0.2 }; // base holes in (y, w); the base disc has radius 1
export const TWIST = { B: { m: [-0.5, 0], turns: 0.5 }, C: { m: [0.5, 0], turns: 1 }, rigid: 0.7, out: 0.95 };
const S0 = (75 * Math.PI) / 180;   // half-width of the sector round each base hole where the braid rests
const lapFrac = (a) => Math.min(1, Math.max(0, (a - S0) / (TAU - 2 * S0)));

/** How far round the braid the fiber over base point (by, bw) is: { loop: 'B'|'C', t }. Left of the
 *  middle the angle round B counts (from the direction of the middle), right of it the angle round C;
 *  near the middle both are at rest, so the two halves meet continuously. */
export function lapAt(by, bw) {
  if (by < 0) return { loop: 'B', t: lapFrac(mod(Math.atan2(bw, by - BASE.B[0]))) };
  return { loop: 'C', t: lapFrac(mod(Math.atan2(-bw, -(by - BASE.C[0])))) };
}
/** Φ_b: the fiber over base point b, as a map of the resting fiber. A disc twist: rigid rotation inside
 *  radius `rigid` of the pair's midpoint, fading to nothing at `out`, by turns·2π·t counterclockwise. */
export function phi(f, by, bw, lap) {
  const { loop, t } = lap || lapAt(by, bw); if (t === 0) return f;
  const { m, turns } = TWIST[loop], dx = f[0] - m[0], dz = f[1] - m[1], r = Math.hypot(dx, dz);
  if (r >= TWIST.out) return f;
  const a = TAU * turns * t * (r <= TWIST.rigid ? 1 : ease((TWIST.out - r) / (TWIST.out - TWIST.rigid))), c = Math.cos(a), s = Math.sin(a);
  return [m[0] + dx * c - dz * s, m[1] + dx * s + dz * c];
}
/** The holes of the fiber over (by, bw), in fiber units: { p, q, y }. Equal to recipe.js's holesAt. */
export function holesOver(by, bw) { const o = {}; for (const [k, v] of Object.entries(R.HOLES)) o[k] = phi(v, by, bw); return o; }
// a base point may carry its own lap ({ loop, t }) as b[2]: the meshes below do, so a cell never blends the
// fiber turned by the braid with the fiber at rest across a cut (the two are the same set, differently labelled)
const core4 = (f, b) => { const g = phi(f, b[0], b[1], b[2]); return [g[0] * FK, b[0] * YS, g[1] * FK, b[1]]; };

/** Where the level slice w = w0 cuts the base: intervals [y1, y2] with what bounds each end. */
export function baseSlice(w0) {
  if (Math.abs(w0) >= 1) return [];
  const Y = Math.sqrt(1 - w0 * w0), cuts = [[-Y, 'A']];
  for (const k of ['B', 'C']) if (Math.abs(w0) < BASE.r) { const h = Math.sqrt(BASE.r ** 2 - w0 ** 2); cuts.push([BASE[k][0] - h, k], [BASE[k][0] + h, k]); }
  cuts.push([Y, 'A']);
  const out = [];
  for (let i = 0; i + 1 < cuts.length; i += 2) if (cuts[i + 1][0] > cuts[i][0] + 1e-9) out.push({ y1: cuts[i][0], end1: cuts[i][1], y2: cuts[i + 1][0], end2: cuts[i + 1][1] });
  return out;
}

// ---- meshes: surfaces (verts + triangles) and curves --------------------------------------------------
/** Distance from c along unit d to the edge of a convex region: an ellipse (a, b) and half-planes
 *  { x ≤ hi } / { x ≥ lo } on the first coordinate. */
function rayOut(c, d, a, b, lo, hi) {
  const A = (d[0] / a) ** 2 + (d[1] / b) ** 2, B2 = 2 * ((c[0] * d[0]) / (a * a) + (c[1] * d[1]) / (b * b)), C = (c[0] / a) ** 2 + (c[1] / b) ** 2 - 1;
  let t = (-B2 + Math.sqrt(B2 * B2 - 4 * A * C)) / (2 * A);
  if (hi !== undefined && d[0] > 1e-12) t = Math.min(t, (hi - c[0]) / d[0]);
  if (lo !== undefined && d[0] < -1e-12) t = Math.min(t, (lo - c[0]) / d[0]);
  return t;
}
/** A polar chart round a hole: rings from radius r0 out to the region's edge. */
function chart(c, r0, edge, nt, nr) {
  const verts = [], tris = [];
  for (let i = 0; i < nt; i++) { const th = (TAU * i) / nt, d = [Math.cos(th), Math.sin(th)], R1 = edge(c, d); for (let j = 0; j <= nr; j++) { const rr = r0 + ((R1 - r0) * j) / nr; verts.push([c[0] + d[0] * rr, c[1] + d[1] * rr]); } }
  const id = (i, j) => (i % nt) * (nr + 1) + j;
  for (let i = 0; i < nt; i++) for (let j = 0; j < nr; j++) tris.push([id(i, j), id(i + 1, j), id(i + 1, j + 1)], [id(i, j), id(i + 1, j + 1), id(i, j + 1)]);
  return { verts, tris };
}
/** A polar chart of the base round a twist centre, its rays starting at angle a0 and NOT wrapping: the last
 *  ray repeats the first, so the cut where the lap jumps from 1 back to 0 lies between two copies of a ray.
 *  Each vertex carries its lap, from its unwrapped angle round the centre (the angle lapAt measures). */
function baseChart(loop, r0, edge, nt, nr) {
  const c = BASE[loop], a0 = loop === 'B' ? 0 : Math.PI, verts = [], tris = [];
  for (let i = 0; i <= nt; i++) {
    const th = a0 + (TAU * i) / nt, d = [Math.cos(th), Math.sin(th)], R1 = edge(c, d), lap = { loop, t: lapFrac((TAU * i) / nt) };
    for (let j = 0; j <= nr; j++) { const rr = r0 + ((R1 - r0) * j) / nr; verts.push([c[0] + d[0] * rr, c[1] + d[1] * rr, lap]); }
  }
  const id = (i, j) => i * (nr + 1) + j;
  for (let i = 0; i < nt; i++) for (let j = 0; j < nr; j++) tris.push([id(i, j), id(i + 1, j), id(i + 1, j + 1)], [id(i, j), id(i + 1, j + 1), id(i, j + 1)]);
  return { verts, tris };
}
/** A base circle round a twist centre as an open curve from its cut round to its cut again, laps attached. */
const lapCircle = (loop, r, n) => { const c = BASE[loop], a0 = loop === 'B' ? 0 : Math.PI; return { pts: Array.from({ length: n + 1 }, (_, i) => { const th = a0 + (TAU * i) / n; return [c[0] + r * Math.cos(th), c[1] + r * Math.sin(th), { loop, t: lapFrac((TAU * i) / n) }]; }), closed: false }; };
/** The base's outer circle in two arcs, left (B's laps) and right (C's), each ending on y = 0 with its own copy. */
const outerArcs = (n) => ['B', 'C'].map((loop) => ({ pts: Array.from({ length: n + 1 }, (_, i) => { const th = (loop === 'B' ? Math.PI / 2 : -Math.PI / 2) + (Math.PI * i) / n, by = loop === 'B' ? Math.min(0, Math.cos(th)) : Math.max(0, Math.cos(th)), bw = Math.sin(th);
  return [by, bw, { loop, t: lapFrac(mod(loop === 'B' ? Math.atan2(bw, by - BASE.B[0]) : Math.atan2(-bw, -(by - BASE.C[0])))) }]; }), closed: false }));
function joinMeshes(list) { const verts = [], tris = []; for (const m of list) { const o = verts.length; verts.push(...m.verts); for (const t of m.tris) tris.push(t.map((k) => k + o)); } return { verts, tris }; }
const curve = (n, f, closed = true) => ({ pts: Array.from({ length: closed ? n : n + 1 }, (_, i) => f(closed ? (TAU * i) / n : i / n)), closed });
const circleC = (c, r, n) => curve(n, (a) => [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]);
/** A torus surface (u the long way, v the short way), and the outward normal at each vertex. */
function torusMesh(R0, r, nu, nv, axis = 'y', c = [0, 0, 0]) {
  const verts = [], normals = [], tris = [];
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const u = (TAU * i) / nu, v = (TAU * j) / nv, s = R0 + r * Math.cos(v);
    const n = axis === 'y' ? [Math.cos(v) * Math.cos(u), Math.sin(v), Math.cos(v) * Math.sin(u)] : [Math.cos(v) * Math.cos(u), Math.cos(v) * Math.sin(u), Math.sin(v)];
    verts.push(axis === 'y' ? [c[0] + s * Math.cos(u), c[1] + r * Math.sin(v), c[2] + s * Math.sin(u)] : [c[0] + s * Math.cos(u), c[1] + s * Math.sin(u), c[2] + r * Math.sin(v)]); normals.push(n);
  }
  const id = (i, j) => (i % nu) * nv + (j % nv);
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) tris.push([id(i, j), id(i + 1, j), id(i + 1, j + 1)], [id(i, j), id(i + 1, j + 1), id(i, j + 1)]);
  return { verts, normals, tris };
}
function sphereMesh(r, nu, nv) {
  const verts = [[0, r, 0]], tris = [];
  for (let i = 1; i < nv; i++) for (let j = 0; j < nu; j++) { const th = (Math.PI * i) / nv, ph = (TAU * j) / nu; verts.push([r * Math.sin(th) * Math.cos(ph), r * Math.cos(th), r * Math.sin(th) * Math.sin(ph)]); }
  verts.push([0, -r, 0]); const S = verts.length - 1, id = (i, j) => 1 + (i - 1) * nu + (j % nu);
  for (let j = 0; j < nu; j++) { tris.push([0, id(1, j), id(1, j + 1)]); tris.push([S, id(nv - 1, j + 1), id(nv - 1, j)]); }
  for (let i = 1; i < nv - 1; i++) for (let j = 0; j < nu; j++) tris.push([id(i, j), id(i + 1, j), id(i + 1, j + 1)], [id(i, j), id(i + 1, j + 1), id(i, j + 1)]);
  return { verts, tris };
}

// ---- patches: a surface × a curve (cut into tetrahedra), or a curve × a curve (cut into triangles) -----
/** A 3-dimensional patch: every vertex of `mesh` times every point of `crv`, placed by emb(meshVertex,
 *  curvePoint, meshIndex) → 4D. Stored as prisms (a mesh triangle × one step of the curve). */
function patch3(mesh, crv, emb, opts) {
  const nv = mesh.verts.length, nc = crv.pts.length, V = new Float64Array(nv * nc * 4);
  for (let k = 0; k < nc; k++) for (let i = 0; i < nv; i++) V.set(emb(mesh.verts[i], crv.pts[k], i), (k * nv + i) * 4);
  const tris = opts.only ? mesh.tris.filter(opts.only) : mesh.tris, steps = crv.closed ? nc : nc - 1, T = new Int32Array(tris.length * steps * 6);
  let o = 0;
  for (let k = 0; k < steps; k++) { const k0 = k * nv, k1 = ((k + 1) % nc) * nv; for (const [a, b, c] of tris) { T.set([k0 + a, k0 + b, k0 + c, k1 + a, k1 + b, k1 + c], o); o += 6; } }
  return { dim: 3, V, T, ...bounds(V), ...opts };
}
// a prism's nine edges (as pairs of its six corners) and its five faces (as cycles of edges)
const PE = [[0, 1], [1, 2], [2, 0], [3, 4], [4, 5], [5, 3], [0, 3], [1, 4], [2, 5]];
const PF = [[0, 1, 2], [3, 4, 5], [0, 7, 3, 6], [1, 8, 4, 7], [2, 6, 5, 8]];
/** A 2-dimensional patch: curve × curve, cut into triangles. */
function patch2(c1, c2, emb, opts) {
  const n1 = c1.pts.length, n2 = c2.pts.length, V = new Float64Array(n1 * n2 * 4);
  for (let i = 0; i < n1; i++) for (let j = 0; j < n2; j++) V.set(emb(c1.pts[i], c2.pts[j]), (i * n2 + j) * 4);
  const s1 = c1.closed ? n1 : n1 - 1, s2 = c2.closed ? n2 : n2 - 1, T = new Int32Array(s1 * s2 * 6), id = (i, j) => (i % n1) * n2 + (j % n2);
  let o = 0; for (let i = 0; i < s1; i++) for (let j = 0; j < s2; j++) { T.set([id(i, j), id(i + 1, j), id(i + 1, j + 1), id(i, j), id(i + 1, j + 1), id(i, j + 1)], o); o += 6; }
  return { dim: 2, V, T, ...bounds(V), ...opts };
}
function bounds(V) { const lo = [Infinity, Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity, -Infinity]; for (let i = 0; i < V.length; i += 4) for (let k = 0; k < 4; k++) { lo[k] = Math.min(lo[k], V[i + k]); hi[k] = Math.max(hi[k], V[i + k]); } return { lo, hi }; }

/** Cut a patch, translated by Tr (a 4-vector), by the slice (E, off). Returns 3D triangles (dim 3) or
 *  segments (dim 2) in slice coordinates. */
export function cut(P, E, off, Tr = [0, 0, 0, 0]) {
  const n = E[3], c = off - dot4(n, Tr);
  // reject the patch whole when its box lies on one side
  let mn = 0, mx = 0; for (let k = 0; k < 4; k++) { const a = n[k] * P.lo[k], b = n[k] * P.hi[k]; mn += Math.min(a, b); mx += Math.max(a, b); }
  if (mn > c || mx < c) return [];
  const V = P.V, nv = V.length / 4, h = new Float64Array(nv);
  for (let i = 0; i < nv; i++) h[i] = n[0] * V[4 * i] + n[1] * V[4 * i + 1] + n[2] * V[4 * i + 2] + n[3] * V[4 * i + 3] - c;
  const pt = (a, b) => { const s = h[a] / (h[a] - h[b]), q = [0, 1, 2, 3].map((k) => V[4 * a + k] + (V[4 * b + k] - V[4 * a + k]) * s + Tr[k]); return [dot4(E[0], q), dot4(E[1], q), dot4(E[2], q)]; };
  const out = [], T = P.T;
  if (P.dim === 3) {
    // marching prisms: the slice meets a prism in one polygon, whose sides are where it crosses the faces
    const cross = new Array(9), nb = new Array(9);
    for (let t = 0; t < T.length; t += 6) {
      let pos = 0; for (let k = 0; k < 6; k++) if (h[T[t + k]] > 0) pos++;
      if (pos === 0 || pos === 6) continue;
      for (let e = 0; e < 9; e++) { const a = T[t + PE[e][0]], b = T[t + PE[e][1]]; cross[e] = (h[a] > 0) !== (h[b] > 0); nb[e] = null; }
      for (const f of PF) { const c = f.filter((e) => cross[e]); for (let i = 0; i + 1 < c.length; i += 2) { (nb[c[i]] ||= []).push(c[i + 1]); (nb[c[i + 1]] ||= []).push(c[i]); } }
      const seen = new Set();
      for (let e0 = 0; e0 < 9; e0++) {
        if (!cross[e0] || seen.has(e0) || !nb[e0]) continue;
        const cyc = [e0]; seen.add(e0); let prev = -1, cur = e0;
        for (;;) { const nx = nb[cur].find((e) => e !== prev && !seen.has(e)); if (nx === undefined) break; cyc.push(nx); seen.add(nx); prev = cur; cur = nx; }
        if (cyc.length < 3) continue;
        const pts = cyc.map((e) => pt(T[t + PE[e][0]], T[t + PE[e][1]]));
        for (let i = 1; i + 1 < pts.length; i++) out.push([pts[0], pts[i], pts[i + 1]]);
      }
    }
  } else {
    for (let t = 0; t < T.length; t += 3) {
      const v = [T[t], T[t + 1], T[t + 2]], pos = v.filter((i) => h[i] > 0);
      if (pos.length === 0 || pos.length === 3) continue;
      const neg = v.filter((i) => h[i] <= 0), [o1, rest] = pos.length === 1 ? [pos[0], neg] : [neg[0], pos];
      out.push([pt(o1, rest[0]), pt(o1, rest[1])]);
    }
  }
  return out;
}

// ---- the pieces, built once ------------------------------------------------------------------------------
const H0 = R.HOLES, M1 = TWIST.B.m, M2 = TWIST.C.m;
let BUILT = null;
function build() {
  // the base: two polar charts, round B (left half) and round C (right half), meeting along y = 0 where the
  // braid rests, so the cuts agree there
  const base = joinMeshes([baseChart('B', BASE.r, (c, d) => rayOut(c, d, 1, 1, undefined, 0), 20, 4), baseChart('C', BASE.r, (c, d) => rayOut(c, d, 1, 1, 0, undefined), 20, 4)]);
  // the resting fiber: three polar charts, one round each hole, in vertical strips of the ellipse
  const [ea, eb] = R.OUTER, fib = joinMeshes([chart(H0.p, HOLE, (c, d) => rayOut(c, d, ea, eb, undefined, -0.5), 14, 3), chart(H0.q, HOLE, (c, d) => rayOut(c, d, ea, eb, -0.5, 0.5), 14, 3), chart(H0.y, HOLE, (c, d) => rayOut(c, d, ea, eb, 0.5, undefined), 14, 3)]);
  const plug = joinMeshes([chart(H0.q, 0.0001, () => HOLE, 12, 2)]);
  const ctr = (t, mesh) => t.reduce((s, k) => [s[0] + mesh.verts[k][0] / 3, s[1] + mesh.verts[k][1] / 3], [0, 0]);
  const inDisc = (m) => (t) => { const c = ctr(t, fib); return Math.hypot(c[0] - m[0], c[1] - m[1]) < TWIST.rigid; };
  const outer = curve(20, (a) => [ea * Math.cos(a), eb * Math.sin(a)]);
  const hole = (h) => circleC(H0[h], HOLE, 10), discB = circleC(M1, TWIST.rigid, 28), discC = circleC(M2, TWIST.rigid, 28);
  const As = outerArcs(20), Bc = lapCircle('B', BASE.r, 20), Cc = lapCircle('C', BASE.r, 20);
  const wall = (fc) => (b, f) => core4(f, b), end = (f, b) => core4(f, b);
  const core = [
    patch3(base, outer, wall(), { key: 'seam2', alpha: 0.28 }),
    patch3(base, hole('p'), wall(), { key: 'seam0', alpha: 0.9 }),
    patch3(base, hole('q'), wall(), { key: 'seam0', alpha: 0.9 }),
    patch3(base, hole('y'), wall(), { key: 'seam1', alpha: 0.9 }),
    ...As.map((A) => patch3(fib, A, end, { key: 'seam3', alpha: 0.4 })),
    patch3(fib, Bc, end, { key: 'seam4', alpha: 0.4, only: (t) => !inDisc(M1)(t) }),
    patch3(fib, Bc, end, { key: 'seam6', alpha: 0.55, only: inDisc(M1) }),
    patch3(fib, Cc, end, { key: 'seam5', alpha: 0.4, only: (t) => !inDisc(M2)(t) }),
    patch3(fib, Cc, end, { key: 'seam7', alpha: 0.55, only: inDisc(M2) }),
    patch3(plug, Cc, end, { key: 'corner', alpha: 0.95 }),
  ];
  const rim = (fc, bc, slot) => patch2(fc, bc, (f, b) => core4(f, b), { slot });
  const slots = [...As.flatMap((A) => [rim(hole('p'), A, '0,3'), rim(hole('q'), A, '0,3'), rim(hole('y'), A, '1,3'), rim(outer, A, '2,3')]),
    rim(hole('p'), Bc, '0,6'), rim(hole('q'), Bc, '0,6'), rim(hole('y'), Bc, '1,4'), rim(outer, Bc, '2,4'), rim(discB, Bc, '4,6'),
    rim(hole('p'), Cc, '0,5'), rim(hole('y'), Cc, '1,7'), rim(outer, Cc, '2,5'), rim(discC, Cc, '5,7')];
  // spun pieces: S¹ × H, (a, b, c) → (a, b, ρ cos φ, ρ sin φ), ρ = r₀ + c
  const spin = curve(22, (a) => a), spun = (p, phi) => { const rho = BAR_SPIN + p[2]; return [p[0], p[1], rho * Math.cos(phi), rho * Math.sin(phi)]; };
  const knot = (id) => { const L = knotBarLocal(id); return [patch3(L.shell, spin, (p, ph) => spun(p, ph), { alpha: 0.22 }), ...L.strands.map((s) => patch2(curve(s.length - 1, (u) => s[Math.round(u * (s.length - 1))], false), spin, spun, { width: 0.035 }))]; };
  const hb = joinMeshes([torusMesh(0.13, 0.065, 12, 6, 'z', [-0.1, 0, 0]), torusMesh(0.13, 0.065, 12, 6, 'z', [0.1, 0, 0])]);
  const handle = [patch3(hb, spin, spun, { alpha: 0.5 })];
  // the cable seam × I
  const L = cableLocal(), I = curve(6, (u) => -CABLE_WHALF + 2 * CABLE_WHALF * u, false), inI = (p, s) => [p[0], p[1], p[2], s];
  const cable = [patch3(torusMesh(0.22, 0.11, 18, 8, 'z'), I, inI, { alpha: 0.3 }), patch2(curve(L.tunnel.length - 1, (u) => L.tunnel[Math.round(u * (L.tunnel.length - 1))], false), I, inI, { width: 0.05 }), patch2(curve(L.core.length - 1, (u) => L.core[Math.round(u * (L.core.length - 1))], false), I, inI, { width: 0.014, flat: true })];
  // a cap: T² × D², boundary T² × S¹: the torus pushed out along its normal by thick·cos θ and into w by wHalf·sin θ
  const T2 = torusMesh(CAP.R, CAP.r, 14, 6, 'y'), th = curve(8, (a) => a);
  const cap = [patch3(T2, th, (p, a, i) => { const nn = T2.normals[i]; return [p[0] + CAP.thick * Math.cos(a) * nn[0], p[1] + CAP.thick * Math.cos(a) * nn[1], p[2] + CAP.thick * Math.cos(a) * nn[2], CAP.wHalf * Math.sin(a)]; }, { alpha: 0.85 })];
  BUILT = { core, slots, bars: { '03': knot(BARS4[0].knot), '12': knot(BARS4[1].knot), '45': handle, '67': cable }, cap };
  return BUILT;
}
const built = () => BUILT || build();

// ---- local shapes of the bars (in their own 3-space) -----------------------------------------------------
/** H(K): the ball's boundary sphere and the two strands of the long knot (the closed knot cut open at its
 *  rightmost point, with both ends run out to the sphere). Local units; ball radius RB. */
export const RB = 0.3;
export function knotBarLocal(id = '3_1') {
  const P0 = sample(id, 180), m = P0.reduce((s, p) => Math.max(s, Math.hypot(p[0], p[1], p[2])), 0), P = P0.map((p) => [(p[0] / m) * 0.2, (p[1] / m) * 0.2, (p[2] / m) * 0.2, 0]);
  const strands = R.parallelStrands(P, 0.03);
  let i0 = 0; P.forEach((p, i) => { if (p[0] > P[i0][0]) i0 = i; });
  const M = P.length, open = (S) => { const L = []; for (let k = 6; k <= M - 6; k++) L.push(S[(i0 + k) % M].slice(0, 3)); const out = (p) => [Math.sqrt(Math.max(0, RB * RB - p[1] * p[1] - p[2] * p[2])) * 0.98, p[1], p[2]]; return [out(L[0]), ...L, out(L[L.length - 1])]; };
  return { shell: sphereMesh(RB, 10, 6), strands: strands.map(open) };
}
/** The cable seam: the tunnel a half-turning pair of holes traces in a solid torus (twice round the long
 *  way, once round the core), and the core itself (the exceptional fiber). */
export function cableLocal() {
  const R0 = 0.22, tunnel = Array.from({ length: 121 }, (_, i) => { const u = (2 * TAU * i) / 120, v = u / 2, s = R0 + 0.055 * Math.cos(v); return [s * Math.cos(u), s * Math.sin(u), 0.055 * Math.sin(v)]; });
  return { tunnel, core: Array.from({ length: 49 }, (_, i) => [R0 * Math.cos((TAU * i) / 48), R0 * Math.sin((TAU * i) / 48), 0]) };
}

// ---- the pieces and where they go ------------------------------------------------------------------------
export const BARS4 = [
  { id: '03', key: 'bar03', kind: 'knot', knot: '3_1', home: [0, 1.32], from: [0.2, 2.6], wFrom: 1.5, seams: [0, 3] },
  { id: '12', key: 'bar12', kind: 'knot', knot: '4_1', home: [0, -1.32], from: [-0.2, -2.6], wFrom: -1.5, seams: [1, 2] },
  { id: '45', key: 'bar45', kind: 'handle', home: [-1.2, 0], from: [-2.6, 0.3], wFrom: 1.5, seams: [4, 5] },
  { id: '67', key: 'bar67', kind: 'cable', home: [1.2, 0], from: [2.6, -0.3], wFrom: -1.5, seams: [6, 7] },
];
export const CAPS4 = [0, 1, 2, 3].map((j) => ({ j, home: [[-1.05, 1.05], [1.05, 1.05], [1.05, -1.05], [-1.05, -1.05]][j], wFrom: j % 2 ? 1.6 : -1.6 }));
export const CAP = { R: 0.17, r: 0.075, thick: 0.06, wHalf: 0.55 }; // T² core radii; D²: thick in space, wHalf in w
export const BAR_SPIN = 0.36, CABLE_WHALF = 0.4;
export const TIMES = { bars: (k) => [0.06 + 0.08 * k, 0.2 + 0.08 * k], caps: (j) => [0.46 + 0.06 * j, 0.58 + 0.06 * j], closed: 0.8, relax: [0.82, 1] };

/** Where each piece is at time t: [{ what, key, patches, Tr, docked, seams | slots }]. */
export function placed(t) {
  const B = built(), out = [{ what: 'core', patches: B.core, Tr: [0, 0, 0, 0], docked: true }, { what: 'slots', patches: B.slots, Tr: [0, 0, 0, 0], docked: true }];
  BARS4.forEach((b, k) => { const [a0, a1] = TIMES.bars(k), u = seg(t, a0, a1); if (t < a0) return;
    out.push({ what: 'bar ' + b.id, key: b.key, patches: B.bars[b.id], Tr: [b.from[0] + (b.home[0] - b.from[0]) * u, b.from[1] + (b.home[1] - b.from[1]) * u, 0, b.wFrom * (1 - u)], docked: u >= 1, seams: b.seams }); });
  CAPS4.forEach((c) => { const [a0, a1] = TIMES.caps(c.j), u = seg(t, a0, a1); if (t < a0) return;
    out.push({ what: 'cap ' + c.j, key: 'cap', patches: B.cap, Tr: [c.home[0] * (1 + 1.3 * (1 - u)), c.home[1] * (1 + 1.3 * (1 - u)), 0, c.wFrom * (1 - u)], docked: u >= 1, slots: R.CIRCUITS[c.j].slots.map(([i, j]) => i + ',' + j) }); });
  return out;
}

/** The whole scene in the slice (E, off) at time t: { items, lit: { seam → bar key }, glow: { slot → true },
 *  present: [names], stage, relax }. Items: { kind: 'tris', tris, key, alpha } and { kind: 'segs', segs,
 *  key | slot, width, flat }. */
export function sceneIn(t, E, off) {
  const items = [], lit = {}, glow = {}, present = [];
  for (const pc of placed(t)) {
    let any = false;
    for (const P of pc.patches) {
      const got = cut(P, E, off, pc.Tr); if (!got.length) continue; any = true;
      if (P.dim === 3) items.push({ kind: 'tris', tris: got, key: P.key || pc.key, alpha: P.alpha });
      else items.push({ kind: 'segs', segs: got, key: pc.key, slot: P.slot, width: P.width, flat: P.flat });
    }
    if (any && pc.what !== 'slots') present.push(pc.what);
    if (pc.docked && pc.seams) for (const m of pc.seams) lit[m] = pc.key;
    if (pc.docked && pc.slots) for (const s of pc.slots) glow[s] = true;
  }
  const relax = seg(t, TIMES.relax[0], TIMES.relax[1]);
  const stage = t < 0.06 ? 'the core: a disc with three holes, carried round a pair of pants'
    : t < TIMES.bars(3)[1] ? 'four bars fly in, each onto a pair of seams'
    : t < TIMES.caps(0)[0] ? 'what is left exposed: four circuits of slots'
    : t < TIMES.caps(3)[1] ? 'four caps T² × D² close the circuits'
    : t < TIMES.relax[0] ? 'closed up: a homotopy 4-sphere'
    : 'relaxed onto the round 4-sphere (schematic)';
  return { items, lit, glow, present, stage, relax };
}
/** The level slice w = w0. */
export const scene = (t, w0) => sceneIn(t, ident(), w0);

/** Relaxing, schematically: every drawn point is pulled radially into the slice of a round 4-ball of
 *  radius BALL (half of S⁴; the other half is its mirror, as on slide 2). Not a homeomorphism of X.
 *  `off` is the slice's distance from the ball's centre. */
export const BALL = 1.25;
export const ballRadius = (off) => Math.sqrt(Math.max(0, BALL * BALL - off * off)) * 0.95;
export function squish(p, u, off, Rmax = 1.75) {
  if (u <= 0) return p;
  const s = Math.hypot(p[0], p[1], p[2]) || 1e-9, Rs = ballRadius(off), k = (Rs * Math.tanh(1.6 * s)) / Math.tanh(1.6 * Rmax) / s;
  return p.map((v) => v * (1 + (k - 1) * u));
}
