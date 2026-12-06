// recipe.js — the construction of the "knot-bar spheres" X(K₀, K₁), as data. No DOM.
//
// Source: openai/math @ 231fff3d8, preprints/Exotic-four-spheres-detected-by-Khovanov-homology-
// December-4-2026, build/X-geometry.tex (§ "The common boundary pattern and the marked exterior").
// Everything here is transcribed from that section; nothing is verified beyond what the selftest
// checks (the circuits exhaust the slots, each circuit's twist product is −I as the paper states,
// and the braid movies end where the monodromies say).
//
// The recipe, in the paper's words: fill one corner of a four-holed sphere bundle over a pair of
// pants to get O; its boundary is eight Seifert fibered "seams" meeting along eleven tori ("slots");
// attach four "bars" pairing the seams 03, 12, 45, 67; the exposed boundary falls into four torus
// bundles over circuits ("polygons"), each capped by T² × D². Bars 03 and 12 are knot bars: the
// exterior of two parallel strands of a knot K, times a circle.

const TAU = 2 * Math.PI;

// ---- the core O: a four-holed sphere bundle over a pair of pants ------------------------------------
// Fiber F: a disc (outer hole z) with inner holes p, q, y at x = −1, 0, 1 (the paper's figure).
// Base: a pair of pants with loops B, C, A. Monodromy: around B the positive half-twist of p, q;
// around C the positive full twist of q, y; around A the inverse of their product.
export const HOLES = { p: [-1, 0], q: [0, 0], y: [1, 0] };
export const OUTER = [1.9, 1.12]; // the outer boundary z: an ellipse with these half-axes
export const LOOPS = {
  B: { name: 'B', twist: 'half-twist of p and q', steps: [{ pair: ['p', 'q'], turns: 0.5 }] },
  C: { name: 'C', twist: 'full twist of q and y', steps: [{ pair: ['q', 'y'], turns: 1 }] },
  A: { name: 'A', twist: 'the inverse of B then C', steps: [{ pair: ['q', 'y'], turns: -1 }, { pair: ['p', 'q'], turns: -0.5 }] },
};

/** Where the three holes are at time t ∈ [0, 1] of a lap round `loop`: { p: [x, z], q, y }.
 *  Each step turns its pair round their midpoint (counterclockwise for positive turns); steps run
 *  one after another, each in an equal share of the lap. The pair is named by the holes' starting
 *  labels, followed as they move. */
export function holesAt(loop, t) {
  const L = LOOPS[loop], n = L.steps.length;
  const pos = Object.fromEntries(Object.entries(HOLES).map(([k, v]) => [k, v.slice()]));
  for (let s = 0; s < n; s++) {
    const u = Math.max(0, Math.min(1, t * n - s));
    if (u <= 0) break;
    const { pair: [a, b], turns } = L.steps[s];
    const m = [(pos[a][0] + pos[b][0]) / 2, (pos[a][1] + pos[b][1]) / 2], th = TAU * turns * u;
    for (const k of [a, b]) {
      const dx = pos[k][0] - m[0], dz = pos[k][1] - m[1];
      pos[k] = [m[0] + dx * Math.cos(th) - dz * Math.sin(th), m[1] + dx * Math.sin(th) + dz * Math.cos(th)];
    }
  }
  return pos;
}
/** After a full lap, which starting hole sits where each hole started: e.g. B → { p: 'q', q: 'p', y: 'y' }. */
export function permutation(loop) {
  const end = holesAt(loop, 1), out = {};
  for (const [k, v] of Object.entries(end)) for (const [h, w] of Object.entries(HOLES)) if (Math.hypot(v[0] - w[0], v[1] - w[1]) < 1e-9) out[h] = k;
  return out;
}

// ---- the boundary of O: eight seams, eleven slots --------------------------------------------------
export const SEAMS = [
  { id: 0, what: 'over the holes p and q (exchanged, so one seam)', cable: false },
  { id: 1, what: 'over the hole y', cable: false },
  { id: 2, what: 'over the outer hole z', cable: false },
  { id: 3, what: 'over loop A: the mapping torus of the half-turn', cable: false },
  { id: 4, what: 'over loop B, the stationary part of the fiber', cable: false },
  { id: 5, what: 'over loop C, the stationary part of the fiber', cable: false },
  { id: 6, what: 'over loop B, the rotating disc (an order-two exceptional fiber)', cable: true },
  { id: 7, what: 'over loop C, the rotating disc (an order-two exceptional fiber after the corner filling)', cable: true },
];
// a slot is the torus where two seams meet; the paper's leg table gives each seam's three neighbours
export const SLOTS = [[0, 3], [0, 6], [0, 5], [1, 3], [1, 4], [1, 7], [2, 3], [2, 4], [2, 5], [4, 6], [5, 7]];
export const BARS = [
  { seams: [0, 3], kind: 'knot', label: 'K₀' },
  { seams: [1, 2], kind: 'knot', label: 'K₁' },
  { seams: [4, 5], kind: 'handle', label: 'handle bar' },
  { seams: [6, 7], kind: 'cable', label: 'cable bar' },
];
// the four circuits ("polygons"): slots crossed, and the twists k of the bar strips between them
export const CIRCUITS = [
  { j: 0, slots: [[0, 3], [0, 6], [5, 7], [0, 5]], k: [2, 1, 2, 1] },
  { j: 1, slots: [[1, 3], [2, 3]], k: [1, 2, 1, 2] },
  { j: 2, slots: [[1, 4], [1, 7], [4, 6]], k: [1, 1, 1] },
  { j: 3, slots: [[2, 4], [2, 5]], k: [0, 0] },
];
export const T = (k) => [[k, 1], [-1, 0]];
const mul = (a, b) => [[a[0][0] * b[0][0] + a[0][1] * b[1][0], a[0][0] * b[0][1] + a[0][1] * b[1][1]], [a[1][0] * b[0][0] + a[1][1] * b[1][0], a[1][0] * b[0][1] + a[1][1] * b[1][1]]];
/** The product of T(k) round a circuit, signs omitted. The paper: −I for every circuit; with the one
 *  negative match each circuit has, the return map is the identity, so the torus bundle over the
 *  circuit is T² × S¹ and a cap T² × D² fits. */
export const twistProduct = (c) => c.k.map(T).reduce(mul, [[1, 0], [0, 1]]);

// ---- closing up: the fundamental group of X(K₀, K₁) with caps of degrees d₀…d₃ ---------------------
// Proposition (Fillings of the knot bars): for any knots, with filling meridians d_j m_j + ℓ_j,
// π₁ = ℤ/d₀ * ℤ/d₁ * ℤ/d₂ * ℤ/d₃ (ℤ/0 = ℤ, ℤ/1 trivial) and χ = 2. All d_j = 1: a homotopy 4-sphere.
export function closeUp(d) {
  const factors = d.filter((x) => x !== 1).map((x) => (x === 0 ? 'ℤ' : `ℤ/${x}`));
  const trivial = factors.length === 0;
  return { pi1: trivial ? '1' : factors.join(' * '), chi: 2, sphere: trivial };
}

// ---- a knot bar: two parallel strands of a knot ------------------------------------------------------
/** Two strands parallel to a closed curve P (model coordinates), offset ±r along a normal that
 *  turns slowly with the curve (a rotation-minimizing frame, closed up by spreading its defect). */
export function parallelStrands(P, r = 0.07) {
  const M = P.length, Tn = P.map((p, i) => { const a = P[(i - 1 + M) % M], b = P[(i + 1) % M], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d); return d.map((v) => v / L); });
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = (v) => { const L = Math.hypot(...v) || 1; return v.map((x) => x / L); };
  let n = norm(cross(Tn[0], Math.abs(Tn[0][2]) < 0.9 ? [0, 0, 1] : [1, 0, 0]));
  const N = [n];
  for (let i = 1; i <= M; i++) { const t = Tn[i % M]; const d = n[0] * t[0] + n[1] * t[1] + n[2] * t[2]; n = norm([n[0] - d * t[0], n[1] - d * t[1], n[2] - d * t[2]]); if (i < M) N.push(n); }
  // close the frame: the angle between the transported normal and the first one, spread along the curve
  const n0 = N[0], b0 = cross(Tn[0], n0), ang = Math.atan2(n[0] * b0[0] + n[1] * b0[1] + n[2] * b0[2], n[0] * n0[0] + n[1] * n0[1] + n[2] * n0[2]);
  const out = [[], []];
  for (let i = 0; i < M; i++) {
    const a = -ang * i / M, b = cross(Tn[i], N[i]), v = [0, 1, 2].map((k) => N[i][k] * Math.cos(a) + b[k] * Math.sin(a));
    out[0].push([P[i][0] + r * v[0], P[i][1] + r * v[1], P[i][2] + r * v[2], 0]);
    out[1].push([P[i][0] - r * v[0], P[i][1] - r * v[1], P[i][2] - r * v[2], 0]);
  }
  return out;
}
