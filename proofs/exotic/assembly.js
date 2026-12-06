// assembly.js — the recipe's moves one and two dimensions down, as geometry. No DOM.
//
// The 4-dimensional recipe (recipe.js) is a core with boundary pieces, capped off. The same moves
// can be drawn literally in lower dimensions, and the paper itself draws its caps with "the torus
// factor suppressed":
//   act 1, a surface: a pair of pants (a sphere with three holes) plus three discs is S².
//   act 2, a 3-space: a solid torus plus a cap glued along a curve winding d times round the long
//          way is S³ when d = 1, S² × S¹ when d = 0, and the lens space L(d, 1) otherwise, with
//          π₁ = ℤ/d. In the 4D recipe each cap is this, times a torus, and π₁ = ℤ/d₀ * … * ℤ/d₃.

const TAU = 2 * Math.PI;
const ease = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const seg = (t, a, b) => ease((t - a) / (b - a));
const unit = (v) => { const L = Math.hypot(...v); return v.map((x) => x / L); };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

// ---- act 1: a pair of pants and three discs make a sphere ---------------------------------------------
export const HOLE_DIRS = [0, 1, 2].map((k) => unit([Math.cos((TAU * k) / 3 + 0.5), 0.35, Math.sin((TAU * k) / 3 + 0.5)]));
export const HOLE_R = 0.62; // angular radius of each hole
/** The strange shape the core starts in: the round sphere squashed, pinched and twisted (a smooth map). */
function strange([x, y, z]) {
  const a = 0.9 * y, c = Math.cos(a), s = Math.sin(a);
  const r = 1 + 0.28 * Math.sin(3 * Math.atan2(z, x)) * (1 - y * y);
  return [r * (c * x - s * z) * 1.25, y * 0.55, r * (s * x + c * z) * 1.25];
}
const lerp = (p, q, u) => p.map((v, k) => v + (q[k] - v) * u);
/** The scene at time t ∈ [0, 1]: caps fly in (0–0.45), the glued whole relaxes to round (0.45–0.85),
 *  seams fade (0.85–1). Returns { pieces: [{ id, tris: [[a, b, c]] }], seams: [{ id, pts }], stage }. */
export function act1(t, N = 22) {
  const fly = seg(t, 0.05, 0.45), relax = seg(t, 0.45, 0.85), fade = seg(t, 0.85, 1);
  const place = (p, piece) => {
    const q = lerp(strange(p), p, relax);
    if (piece < 0) return q;
    const out = (1 - fly) * 1.1; const d = HOLE_DIRS[piece];
    return [q[0] + d[0] * out, q[1] + d[1] * out, q[2] + d[2] * out];
  };
  const owner = (p) => { for (let k = 0; k < 3; k++) if (Math.acos(Math.max(-1, Math.min(1, dot(p, HOLE_DIRS[k])))) < HOLE_R) return k; return -1; };
  const S = (i, j) => { const th = (Math.PI * i) / N, ph = (TAU * j) / (2 * N); return [Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)]; };
  const pieces = new Map([[-1, []], [0, []], [1, []], [2, []]]);
  for (let i = 0; i < N; i++) for (let j = 0; j < 2 * N; j++) {
    const a = S(i, j), b = S(i + 1, j), c = S(i + 1, j + 1), d = S(i, j + 1);
    for (const tri of [[a, b, c], [a, c, d]]) {
      const m = unit(tri.reduce((s, p) => s.map((v, k) => v + p[k]), [0, 0, 0]));
      const k = owner(m); pieces.get(k).push(tri.map((p) => place(p, k)));
    }
  }
  const seams = [];
  for (let k = 0; k < 3; k++) {
    const d = HOLE_DIRS[k], e1 = unit([d[1], -d[0], 0].map((v, i) => v + (i === 2 ? 1e-3 : 0))), e2 = [d[1] * e1[2] - d[2] * e1[1], d[2] * e1[0] - d[0] * e1[2], d[0] * e1[1] - d[1] * e1[0]];
    const ring = (piece) => Array.from({ length: 64 }, (_, i) => { const a = (TAU * i) / 64, p = [0, 1, 2].map((m) => Math.cos(HOLE_R) * d[m] + Math.sin(HOLE_R) * (Math.cos(a) * e1[m] + Math.sin(a) * e2[m])); return place(p, piece); });
    seams.push({ id: k, pts: ring(-1), side: 'core' }, { id: k, pts: ring(k), side: 'cap' });
  }
  const stage = t < 0.05 ? 'the core: a strange surface with three holes' : t < 0.45 ? 'three discs fly in to cap the holes' : t < 0.85 ? 'glued along the circles, the whole thing relaxes' : 'a sphere';
  return { pieces: [...pieces].map(([id, tris]) => ({ id, tris })), seams, fade, stage };
}

// ---- act 2: a solid torus and its cap ----------------------------------------------------------------
// the core's boundary is the middle Clifford torus (η = π/4), scaled by SC: centre radius √2·SC, tube SC
export const SC = 0.4;
export const TOR = { R: Math.SQRT2 * SC, r: SC };
export const torusPt = (u, v, R = TOR.R, r = TOR.r) => [(R + r * Math.cos(v)) * Math.cos(u), r * Math.sin(v), (R + r * Math.cos(v)) * Math.sin(u)];
/** The core solid torus's boundary as triangles (u: the long way, v: the short way). */
export function torusTris(nu = 40, nv = 14, R = TOR.R, r = TOR.r) {
  const out = [];
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const P = (a, b) => torusPt((TAU * a) / nu, (TAU * b) / nv, R, r);
    out.push([P(i, j), P(i + 1, j), P(i + 1, j + 1)], [P(i, j), P(i + 1, j + 1), P(i, j + 1)]);
  }
  return out;
}
/** The curve the cap's disc is glued to: d times the long way and once the short way, drawn as far as
 *  `upto` ∈ [0, 1] (the gluing being traced). */
export function capCurve(d, upto = 1, M = 240) {
  const n = Math.max(2, Math.round(M * upto)), out = [];
  for (let i = 0; i <= n; i++) { const s = (upto * i) / n; out.push(torusPt(TAU * d * s, TAU * s, TOR.R, TOR.r * 1.04)); }
  return out;
}
/** What the gluing gives: the space and its fundamental group (π₁ of the solid torus is ℤ, generated by
 *  the long way; the cap kills d × long way + short way, and the short way is already trivial). */
export function lens(d) {
  const name = d === 1 ? 'S³, the 3-sphere' : d === 0 ? 'S² × S¹' : d === 2 ? 'ℝP³' : `the lens space L(${d}, 1)`;
  return { name, pi1: d === 1 ? '1' : d === 0 ? 'ℤ' : `ℤ/${d}`, sphere: d === 1 };
}
/** S³ as nested tori: the Clifford tori {(cos η e^{iα}, sin η e^{iβ})} of the unit 3-sphere, sent to
 *  3-space by stereographic projection from (0, 0, 0, 1). η near 0 hugs the unit circle (the core);
 *  η near π/2 hugs the vertical axis and the point at infinity (the cap's core). Returns the torus's
 *  circles of constant α and of constant β, as polylines in 3-space. */
export function cliffordTorus(eta, nCircles = 10, M = 72) {
  const proj = ([a, b, c, w]) => { const k = SC / (1 - w); return [a * k, c * k, b * k]; }; // y up, scaled like the core
  const P = (al, be) => proj([Math.cos(eta) * Math.cos(al), Math.cos(eta) * Math.sin(al), Math.sin(eta) * Math.cos(be), Math.sin(eta) * Math.sin(be)]);
  const out = [];
  for (let k = 0; k < nCircles; k++) {
    const be = (TAU * (k + 0.5)) / nCircles; out.push({ kind: 'short', pts: Array.from({ length: M }, (_, i) => P((TAU * i) / M, be)) });
    const al = (TAU * k) / nCircles; out.push({ kind: 'long', pts: Array.from({ length: M }, (_, i) => P(al, (TAU * i) / M)) });
  }
  return out;
}
export const stereo4 = ([a, b, c, w]) => { const k = 1 / (1 - w); return [a * k, c * k, b * k]; };
