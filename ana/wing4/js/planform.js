// W2 P2: the best planform. No DOM.
//
// Kata's P1 (kata/papers/w2/PLAN.md on claude/kata-lean-track): a 4D wing's least induced drag is
// D_i = L² / (2 U² M′), M′ the added mass of its planform (a flat plate in 3D) moving broadside. So at fixed span
// area, the best planform is the one with the largest M′. This file computes M′ for any planform, independently of
// kata's pencil work.
//
// The problem. A flat plate Ω in the plane z = 0 moves along z at speed 1 through still fluid (density 1). The
// potential jumps across it by g = φ⁺ − φ⁻, which vanishes on the rim. The plate's normal-velocity condition is the
// hypersingular screen equation, whose weak form (Nédélec's identity; on a flat screen curl g · curl v = ∇g · ∇v) is
//
//     a(g, v) = (1 / 4π) ∫Ω ∫Ω ∇g(x) · ∇v(x′) / |x − x′| dx dx′  =  ∫Ω v      for every v vanishing on the rim,
//
// and the added mass is M′ = ∫Ω g (twice the kinetic energy at unit speed). Equivalently M′ = max over g of
// 2∫g − a(g, g), so a Galerkin solve on any finite space is a lower bound that rises as the mesh refines.
// Known answers the selftest holds it to: the disc of radius a, g = (4/π)√(a² − r²), M′ = (8/3) a³ (Lamb §108); the
// elliptic plate with semi-axes a ≥ b, M′ = (4π/3) a b² / E(k), k² = 1 − b²/a² (E the complete elliptic integral
// of the second kind).
//
// The method: linear elements on a graded ring mesh (fine toward the rim, where g goes as √distance); the inner
// integral ∫T 1/|x − p| done exactly for p in the plate's plane (a sum over T's edges), the outer by a 7-point
// Dunavant rule (degree 5) on every pair; the dense system solved by Cholesky. Then M′ on a sequence of meshes and
// a Richardson step in N (the error goes very nearly as 1/N², checked on the disc).

// ---------- meshes: a ring of 8k nodes at level k, k = 0 … N; the last ring is the rim (g = 0) ----------

// A star-shaped plate from its rim P(t), t ∈ [0, 1), traced counter-clockwise, scaled toward the centre.
export function starMesh(P, N) {
  const nodes = [[0, 0]], fixed = [false], rings = [[0]];
  for (let k = 1; k <= N; k++) {
    const rho = Math.sin((Math.PI * k) / (2 * N)), n = 8 * k, ids = [];
    for (let j = 0; j < n; j++) { const p = P(j / n); ids.push(nodes.length); nodes.push([rho * p[0], rho * p[1]]); fixed.push(k === N); }
    rings.push(ids);
  }
  const tris = [];
  for (let k = 1; k <= N; k++) stitch(rings[k - 1], rings[k], tris);
  return { nodes, tris, fixed };
}

// An annulus, inner radius beta, outer 1: N + 1 rings of 8N nodes each, graded toward both rims.
export function annulusMesh(beta, N) {
  const n = 8 * N, nodes = [], fixed = [], rings = [];
  for (let k = 0; k <= N; k++) {
    const s = (1 - Math.cos((Math.PI * k) / N)) / 2, r = beta + (1 - beta) * s, ids = [];
    for (let j = 0; j < n; j++) { const a = (2 * Math.PI * j) / n; ids.push(nodes.length); nodes.push([r * Math.cos(a), r * Math.sin(a)]); fixed.push(k === 0 || k === N); }
    rings.push(ids);
  }
  const tris = [];
  for (let k = 1; k <= N; k++) stitch(rings[k - 1], rings[k], tris);
  return { nodes, tris, fixed };
}

// Triangulate between two closed rings of nodes evenly spaced in t (both starting at t = 0), counter-clockwise.
function stitch(a, b, tris) {
  if (a.length === 1) { for (let j = 0; j < b.length; j++) tris.push([a[0], b[j], b[(j + 1) % b.length]]); return; }
  const na = a.length, nb = b.length;
  let i = 0, j = 0;
  while (i < na || j < nb) {
    const ta = (i + 1) / na, tb = (j + 1) / nb;
    if (j >= nb || (i < na && ta <= tb)) { tris.push([a[i], b[j % nb], a[(i + 1) % na]]); i++; }
    else { tris.push([a[i % na], b[j], b[(j + 1) % nb]]); j++; }
  }
}

// Rims.
export const disc = (t) => [Math.cos(2 * Math.PI * t), Math.sin(2 * Math.PI * t)];
export const ellipse = (a, b) => (t) => [a * Math.cos(2 * Math.PI * t), b * Math.sin(2 * Math.PI * t)];
// A rectangle of half-sides hx, hy, traced from (hx, 0) by arc length, so ring nodes land on its corners.
export function rectangle(hx, hy) {
  const L = 4 * (hx + hy), legs = [[hx, 0, 0, 1, hy], [hx, hy, -1, 0, 2 * hx], [-hx, hy, 0, -1, 2 * hy], [-hx, -hy, 1, 0, 2 * hx], [hx, -hy, 0, 1, hy]];
  return (t) => {
    let s = t * L;
    for (const [x, y, dx, dy, len] of legs) { if (s <= len) return [x + dx * s, y + dy * s]; s -= len; }
    return [hx, 0];
  };
}

// ---------- the operator ----------

// ∫T dA / |x − p| for p in T's plane, exactly: Σ over edges of d · ln((s_B + R_B) / (s_A + R_A)), d the distance
// from p to the edge's line (positive on T's side), s the coordinates of the ends along the edge.
export function triPotential(A, B, C, px, py) {
  let sum = 0;
  const V = [A, B, C];
  for (let e = 0; e < 3; e++) {
    const P = V[e], Q = V[(e + 1) % 3], ex = Q[0] - P[0], ey = Q[1] - P[1], L = Math.hypot(ex, ey), tx = ex / L, ty = ey / L;
    const ax = P[0] - px, ay = P[1] - py, bx = Q[0] - px, by = Q[1] - py;
    const d = ax * ty - ay * tx; // (P − p) · n, n = (ty, −tx) the outward normal of a counter-clockwise triangle
    if (Math.abs(d) < 1e-14 * L) continue;
    const sA = ax * tx + ay * ty, sB = bx * tx + by * ty, RA = Math.hypot(ax, ay), RB = Math.hypot(bx, by);
    // s + R loses everything when s ≈ −R; use (R² − s²)/(R − s) = d²/(R − s) there
    const fA = sA > 0 ? sA + RA : (d * d) / (RA - sA), fB = sB > 0 ? sB + RB : (d * d) / (RB - sB);
    sum += -d * Math.log(fB / fA);
  }
  return Math.abs(sum);
}

// Dunavant's 7-point rule, degree 5: barycentric points and weights (summing to 1).
const D7 = (() => {
  const a1 = 0.059715871789770, b1 = 0.470142064105115, a2 = 0.797426985353087, b2 = 0.101286507323456;
  const w0 = 0.225, w1 = 0.132394152788506, w2 = 0.125939180544827;
  return [[1 / 3, 1 / 3, 1 / 3, w0], [a1, b1, b1, w1], [b1, a1, b1, w1], [b1, b1, a1, w1], [a2, b2, b2, w2], [b2, a2, b2, w2], [b2, b2, a2, w2]];
})();

// The added mass M′ of a mesh (density 1, unit speed), and g at the nodes.
export function addedMass(mesh) {
  const { nodes, tris, fixed } = mesh;
  // orient every triangle counter-clockwise; its area and the gradients of its three hat functions
  const T = tris.map((t) => {
    let [i, j, k] = t;
    let [A, B, C] = [nodes[i], nodes[j], nodes[k]];
    let area2 = (B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1]);
    if (area2 < 0) { [j, k] = [k, j]; [B, C] = [C, B]; area2 = -area2; }
    const g = [[B[1] - C[1], C[0] - B[0]], [C[1] - A[1], A[0] - C[0]], [A[1] - B[1], B[0] - A[0]]].map(([x, y]) => [x / area2, y / area2]);
    const q = D7.map(([l0, l1, l2, w]) => [l0 * A[0] + l1 * B[0] + l2 * C[0], l0 * A[1] + l1 * B[1] + l2 * C[1], w * area2 / 2]);
    return { v: [i, j, k], A, B, C, area: area2 / 2, g, q };
  });
  // unknowns: the free nodes
  const idx = new Int32Array(nodes.length).fill(-1);
  let n = 0;
  for (let i = 0; i < nodes.length; i++) if (!fixed[i]) idx[i] = n++;
  const K = new Float64Array(n * n), b = new Float64Array(n);
  for (const t of T) for (const v of t.v) if (idx[v] >= 0) b[idx[v]] += t.area / 3;
  const nt = T.length, I = new Float64Array(nt * nt);
  for (let s = 0; s < nt; s++) {
    const S = T[s];
    for (let r = 0; r < nt; r++) {
      const R = T[r];
      let acc = 0;
      for (const [x, y, w] of S.q) acc += w * triPotential(R.A, R.B, R.C, x, y);
      I[s * nt + r] = acc;
    }
  }
  const c = 1 / (4 * Math.PI);
  for (let s = 0; s < nt; s++) {
    const S = T[s];
    for (let r = 0; r < nt; r++) {
      const R = T[r], w = c * 0.5 * (I[s * nt + r] + I[r * nt + s]);
      for (let a = 0; a < 3; a++) {
        const ia = idx[S.v[a]]; if (ia < 0) continue;
        for (let e = 0; e < 3; e++) {
          const ie = idx[R.v[e]]; if (ie < 0) continue;
          K[ia * n + ie] += w * (S.g[a][0] * R.g[e][0] + S.g[a][1] * R.g[e][1]);
        }
      }
    }
  }
  const g = cholSolve(K, b, n);
  let M = 0;
  for (let i = 0; i < n; i++) M += b[i] * g[i];
  const gn = new Float64Array(nodes.length);
  for (let i = 0; i < nodes.length; i++) if (idx[i] >= 0) gn[i] = g[idx[i]];
  return { M, g: gn, area: T.reduce((s, t) => s + t.area, 0) };
}

function cholSolve(A, b, n) {
  const L = new Float64Array(A);
  for (let j = 0; j < n; j++) {
    let d = L[j * n + j];
    for (let k = 0; k < j; k++) d -= L[j * n + k] * L[j * n + k];
    if (!(d > 0)) throw new Error('the screen operator is not positive definite on this mesh');
    d = Math.sqrt(d); L[j * n + j] = d;
    for (let i = j + 1; i < n; i++) {
      let s = L[i * n + j];
      for (let k = 0; k < j; k++) s -= L[i * n + k] * L[j * n + k];
      L[i * n + j] = s / d;
    }
  }
  const y = new Float64Array(n);
  for (let i = 0; i < n; i++) { let s = b[i]; for (let k = 0; k < i; k++) s -= L[i * n + k] * y[k]; y[i] = s / L[i * n + i]; }
  for (let i = n - 1; i >= 0; i--) { let s = y[i]; for (let k = i + 1; k < n; k++) s -= L[k * n + i] * y[k]; y[i] = s / L[i * n + i]; }
  return y;
}

// M′ on meshes N and 2N, and the Richardson value assuming error ∝ N^−p.
export function extrapolate(meshOf, N, p = 2) {
  const m1 = addedMass(meshOf(N)), m2 = addedMass(meshOf(2 * N)), f = 2 ** p;
  return { coarse: m1.M, fine: m2.M, M: (f * m2.M - m1.M) / (f - 1), area: m2.area };
}

// The shape's figure of merit: M′ at the span area of the unit disc (π), divided by the disc's 8/3. Since M′ scales
// as length³, at area S it is M′ · (π / S)^{3/2}.
export const merit = (M, area) => (M * (Math.PI / area) ** 1.5) / (8 / 3);

// Closed forms, for the checks.
export function ellipticE(k) { // complete elliptic integral of the second kind, by the AGM
  let a = 1, b = Math.sqrt(1 - k * k), s = 1 - (k * k) / 2, p = 1;
  for (let i = 0; i < 40 && Math.abs(a - b) > 1e-16; i++) { const c = (a - b) / 2; [a, b] = [(a + b) / 2, Math.sqrt(a * b)]; p *= 2; s -= p * c * c / 2; }
  return (Math.PI / (2 * a)) * s;
}
export const ellipseExact = (a, b) => (4 * Math.PI * a * b * b) / (3 * ellipticE(Math.sqrt(1 - (b * b) / (a * a))));
