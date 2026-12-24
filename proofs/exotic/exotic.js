// exotic.js — the only copy of the maths behind proofs.mino.mobi/exotic/ (family 381).
// The deck and exotic.selftest.mjs import it. No dependencies.
//
//   ballVolume(n, r)        volume of the n-dimensional ball of radius r
//   sphereSize(m, rho)      m-dimensional "area" of the m-sphere of radius rho
//   stereo(phi)             stereographic projection of the circle from its north pole
//   THETA, bP(k)            groups of homotopy spheres (Kervaire–Milnor) and the Bernoulli formula for bP_{4k}
//   genericDim(k, l, n)     dimension where a k- and an l-dimensional piece meet in general position in n-space
//   KNOTS, khovanov(pd)     Khovanov homology over F2 from a planar-diagram code, by the cube of resolutions
//   jones(pd)               the Jones polynomial by the Kauffman bracket (an independent check on Khovanov)
//   addKink(pd, e, sign)    the same knot with a Reidemeister-I twist on edge e (an invariance check)

// ---- spheres and balls ---------------------------------------------------------------------
/** Volume of the unit n-ball: V0 = 1, V1 = 2, Vn = (2π/n)·V(n−2); times rⁿ. */
export function ballVolume(n, r = 1) {
  let v = n % 2 === 0 ? 1 : 2;
  for (let m = n % 2 === 0 ? 2 : 3; m <= n; m += 2) v *= (2 * Math.PI) / m;
  return v * r ** n;
}
/** The m-sphere of radius ρ bounds the (m+1)-ball: its size is (m+1)·V(m+1)·ρ^m. */
export const sphereSize = (m, rho = 1) => (m + 1) * ballVolume(m + 1) * rho ** m;
/** A slice of S^n at height h is an (n−1)-sphere of radius √(1−h²). */
export const sliceRadius = (h) => Math.sqrt(Math.max(0, 1 - h * h));
/** Stereographic projection of the unit circle from N = (0, 1): the point at angle φ from N lands at cot(φ/2). */
export const stereo = (phi) => Math.cos(phi / 2) / Math.sin(phi / 2);

// ---- exotic spheres in other dimensions ---------------------------------------------------------
// |Θ_n|: oriented smooth homotopy n-spheres up to orientation-preserving diffeomorphism (Kervaire–Milnor 1963
// and later computations). n = 4 is unknown classically; the December 2026 claim says it is not 1.
// n = 1, 2, 3, 5, 6, 12 have only the standard sphere.
export const THETA = { 1: 1, 2: 1, 3: 1, 4: null, 5: 1, 6: 1, 7: 28, 8: 2, 9: 8, 10: 6, 11: 992, 12: 1, 13: 3, 14: 2, 15: 16256, 16: 2, 17: 16, 18: 16, 19: 523264, 20: 24 };

// exact rationals with BigInt
const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
const frac = (n, d = 1n) => { if (d < 0n) { n = -n; d = -d; } const g = gcd(n, d) || 1n; return [n / g, d / g]; };
const fsub = (a, b) => frac(a[0] * b[1] - b[0] * a[1], a[1] * b[1]);
const fmul = (a, b) => frac(a[0] * b[0], a[1] * b[1]);
/** Bernoulli number B_n exactly, by the Akiyama–Tanigawa algorithm (B_1 = +1/2; only even n are used). */
// ---- the Poincaré conjecture, dimension by dimension ---------------------------------------------
// Topological: every closed n-manifold homotopy equivalent to Sⁿ is homeomorphic to it. Smooth: …
// diffeomorphic to it. For n ≠ 4 the smooth answer is read off THETA (true exactly when |Θₙ| = 1);
// in dimensions up to 3 smooth and topological agree (Moise), and n = 4 is the open case.
export function poincare(n) {
  const top = n <= 2 ? { ok: true, by: 'classical (curves and surfaces)' }
    : n === 3 ? { ok: true, by: 'Perelman, 2003' }
    : n === 4 ? { ok: true, by: 'Freedman, 1982' }
    : { ok: true, by: 'Smale, 1961' };
  if (n === 4) return { n, top, smooth: { ok: null, by: 'open; the December 2026 papers claim false' } };
  if (n <= 3) return { n, top, smooth: { ok: true, by: 'same as topological in dimensions ≤ 3' } };
  const t = THETA[n];
  return { n, top, smooth: t === 1 ? { ok: true, by: 'Θ has one element: only the standard sphere' } : { ok: false, by: `${t} smooth ${n}-spheres` } };
}

export function bernoulli(n) {
  const a = [];
  for (let m = 0; m <= n; m++) {
    a[m] = frac(1n, BigInt(m + 1));
    for (let j = m; j >= 1; j--) a[j - 1] = fmul(frac(BigInt(j)), fsub(a[j - 1], a[j]));
  }
  return a[0];
}
/** |bP_{4k}|, the homotopy (4k−1)-spheres that bound parallelizable manifolds: 2^{2k−2}(2^{2k−1}−1)·num(4B_{2k}/k), k ≥ 2. */
export function bP(k) {
  const B = bernoulli(2 * k), x = frac(4n * B[0], BigInt(k) * B[1]);
  const num = x[0] < 0n ? -x[0] : x[0];
  return 2n ** BigInt(2 * k - 2) * (2n ** BigInt(2 * k - 1) - 1n) * num;
}

// ---- general position -----------------------------------------------------------------------------
/** In n-space, a k-dimensional and an l-dimensional piece in general position meet in dimension k + l − n (< 0: not at all). */
export const genericDim = (k, l, n) => k + l - n;

// ---- knots: planar-diagram codes ------------------------------------------------------------------
// X[i, j, k, l] lists the four edge labels at a crossing counterclockwise, starting with the incoming
// under-strand; edges are numbered 1..2n along the orientation. Codes from the Knot Atlas.
export const KNOTS = {
  unknot: { name: 'unknot', pd: [] },
  '3_1': { name: 'trefoil (3₁)', pd: [[1, 4, 2, 5], [3, 6, 4, 1], [5, 2, 6, 3]] },
  '4_1': { name: 'figure-eight (4₁)', pd: [[4, 2, 5, 1], [8, 6, 1, 5], [6, 3, 7, 4], [2, 7, 3, 8]] },
  '5_1': { name: 'cinquefoil (5₁)', pd: [[1, 6, 2, 7], [3, 8, 4, 9], [5, 10, 6, 1], [7, 2, 8, 3], [9, 4, 10, 5]] },
  '5_2': { name: 'three-twist (5₂)', pd: [[1, 4, 2, 5], [3, 8, 4, 9], [5, 10, 6, 1], [9, 6, 10, 7], [7, 2, 8, 3]] },
  '6_1': { name: 'stevedore (6₁)', pd: [[1, 4, 2, 5], [7, 10, 8, 11], [3, 9, 4, 8], [9, 3, 10, 2], [5, 12, 6, 1], [11, 6, 12, 7]] },
};

const next = (e, N) => (e % N) + 1;
/** +1 or −1. Under-strand runs i → k. The over-strand runs l → j (positive) or j → l (negative): whichever is a
 *  step along the orientation; when both are (two edges in all), the one the under-strand doesn't use. */
export function crossingSign([i, j, k, l], N) {
  const pos = next(l, N) === j, neg = next(j, N) === l;
  if (pos && !neg) return 1;
  if (neg && !pos) return -1;
  // degenerate (N = 2): exclude the transition the under-strand takes
  return (l === i && j === k) ? -1 : 1;
}

function circlesOf(pd, state) {
  const N = 2 * pd.length, parent = Array.from({ length: N + 1 }, (_, x) => x);
  const find = (x) => { while (parent[x] !== x) x = parent[x] = parent[parent[x]]; return x; };
  const uni = (a, b) => { parent[find(a)] = find(b); };
  pd.forEach(([i, j, k, l], c) => { if ((state >> c) & 1) { uni(i, l); uni(j, k); } else { uni(i, j); uni(k, l); } });
  const roots = new Map(); // root → circle index, ordered by smallest edge
  const comp = new Int32Array(N + 1);
  for (let e = 1; e <= N; e++) { const r = find(e); if (!roots.has(r)) roots.set(r, roots.size); comp[e] = roots.get(r); }
  return { count: roots.size, comp };
}

/** Khovanov homology over F2: Map "h,q" → rank. Unreduced; 0-smoothing joins (i,j),(k,l). */
export function khovanov(pd) {
  if (!pd.length) return new Map([['0,1', 1], ['0,-1', 1]]);
  const n = pd.length, N = 2 * n;
  const signs = pd.map((x) => crossingSign(x, N));
  const np = signs.filter((s) => s > 0).length, nm = n - np;
  const S = 1 << n, circ = [];
  for (let v = 0; v < S; v++) circ.push(circlesOf(pd, v));
  const pop = (v) => { let c = 0; while (v) { c += v & 1; v >>= 1; } return c; };
  const qOf = (v, g) => { const c = circ[v].count, ones = pop(g); return ones - (c - ones) + pop(v) + np - 2 * nm; };
  // basis per (r, q): list of [v, g], with an index
  const basis = new Map();
  for (let v = 0; v < S; v++) {
    const r = pop(v), c = circ[v].count;
    for (let g = 0; g < (1 << c); g++) {
      const key = r + ',' + qOf(v, g);
      if (!basis.has(key)) basis.set(key, { list: [], index: new Map() });
      const B = basis.get(key); B.index.set(v * 4096 + g, B.list.length); B.list.push([v, g]);
    }
  }
  // the image of a generator (v, g) under d: a list of target generators (v', g')
  function image(v, g) {
    const out = [];
    for (let c = 0; c < n; c++) {
      if ((v >> c) & 1) continue;
      const w = v | (1 << c), A = circ[v], B = circ[w];
      const [i, j, k, l] = pd[c];
      const src = [...new Set([A.comp[i], A.comp[j], A.comp[k], A.comp[l]])];
      const dst = [...new Set([B.comp[i], B.comp[j], B.comp[k], B.comp[l]])];
      // circles away from the crossing keep their edges: map them by any edge
      const base = (fill) => {
        let h = 0;
        for (let e = 1; e <= N; e++) {
          const a = A.comp[e];
          if (src.includes(a)) continue;
          if ((g >> a) & 1) h |= 1 << B.comp[e];
        }
        return fill(h);
      };
      if (src.length === 2 && dst.length === 1) {          // merge: m(1⊗1)=1, m(1⊗x)=x, m(x⊗x)=0
        const a = (g >> src[0]) & 1, b = (g >> src[1]) & 1;
        if (!a && !b) continue;
        out.push([w, base((h) => (a & b) ? h | (1 << dst[0]) : h)]);
      } else if (src.length === 1 && dst.length === 2) {   // split: Δ(1) = 1⊗x + x⊗1, Δ(x) = x⊗x
        const a = (g >> src[0]) & 1;
        if (a) { out.push([w, base((h) => h | (1 << dst[0]))]); out.push([w, base((h) => h | (1 << dst[1]))]); }
        else out.push([w, base((h) => h)]);
      } else throw new Error('a crossing change must merge or split');
    }
    return out;
  }
  // rank of d: C^{r,q} → C^{r+1,q} over F2 (columns as BigInt bitsets, XOR basis keyed by top bit)
  const rank = new Map();
  for (const [key, B] of basis) {
    const [r, q] = key.split(',').map(Number), T = basis.get((r + 1) + ',' + q);
    if (!T) { rank.set(key, 0); continue; }
    const piv = new Map(); let rk = 0;
    for (const [v, g] of B.list) {
      let vec = 0n;
      for (const [w, h] of image(v, g)) vec ^= 1n << BigInt(T.index.get(w * 4096 + h));
      while (vec) {
        const top = vec.toString(2).length - 1;
        if (piv.has(top)) vec ^= piv.get(top); else { piv.set(top, vec); rk++; break; }
      }
    }
    rank.set(key, rk);
  }
  const kh = new Map();
  for (const [key, B] of basis) {
    const [r, q] = key.split(',').map(Number);
    const dim = B.list.length - rank.get(key) - (rank.get((r - 1) + ',' + q) || 0);
    if (dim) kh.set((r - nm) + ',' + q, dim);
  }
  return kh;
}

/** The Jones polynomial V(t) as Map exponent → coefficient, by the Kauffman bracket with A = t^(−1/4). */
export function jones(pd) {
  if (!pd.length) return new Map([[0, 1]]);
  const n = pd.length, N = 2 * n, add = (m, e, c) => { m.set(e, (m.get(e) || 0) + c); if (!m.get(e)) m.delete(e); };
  const bracket = new Map();
  for (let v = 0; v < (1 << n); v++) {
    let b = 0; for (let c = 0; c < n; c++) b += (v >> c) & 1;
    const a = n - b, circles = circlesOf(pd, v).count;
    // A^{a−b} · (−A² − A⁻²)^{circles−1}
    let poly = new Map([[a - b, 1]]);
    for (let t = 0; t < circles - 1; t++) { const nx = new Map(); for (const [e, c] of poly) { add(nx, e + 2, -c); add(nx, e - 2, -c); } poly = nx; }
    for (const [e, c] of poly) add(bracket, e, c);
  }
  const w = pd.reduce((s, x) => s + crossingSign(x, N), 0);
  // (−A³)^{−w}
  const sgn = w % 2 === 0 ? 1 : -1, out = new Map();
  for (const [e, c] of bracket) { const ea = e - 3 * w; if (ea % 4) throw new Error('not a knot'); add(out, -ea / 4, sgn * c); }
  return out;
}
/** Σ (−1)^h q^j · rank: the graded Euler characteristic of Khovanov homology. */
export function eulerChar(kh) {
  const out = new Map();
  for (const [key, r] of kh) { const [h, q] = key.split(',').map(Number); out.set(q, (out.get(q) || 0) + (h % 2 ? -r : r)); }
  for (const [q, c] of out) if (!c) out.delete(q);
  return out;
}
/** (q + q⁻¹)·V(q²): what the Euler characteristic must equal. */
export function jonesHat(V) {
  const out = new Map();
  for (const [e, c] of V) for (const s of [1, -1]) out.set(2 * e + s, (out.get(2 * e + s) || 0) + c);
  for (const [q, c] of out) if (!c) out.delete(q);
  return out;
}
export const determinant = (V) => Math.abs([...V].reduce((s, [e, c]) => s + c * (e % 2 ? -1 : 1), 0));
export const polyString = (V, x = 't') => {
  const terms = [...V].sort((a, b) => a[0] - b[0]).map(([e, c]) => {
    const mag = Math.abs(c), co = mag === 1 && e !== 0 ? '' : String(mag);
    const sup = e === 0 ? '' : e === 1 ? x : `${x}${String(e).replace(/-/g, '⁻').replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d])}`;
    return { neg: c < 0, s: co + sup };
  });
  return terms.map((t, i) => (i ? (t.neg ? ' − ' : ' + ') : (t.neg ? '−' : '')) + t.s).join('') || '0';
};

/** Insert a Reidemeister-I twist on edge e, positive or negative: edges above e shift by 2. */
export function addKink(pd, e, sign) {
  const N = 2 * pd.length;
  // the crossing where e is incoming: under-in (i), or over-in (j for a negative crossing, l for a positive one)
  let at = -1, pos = -1;
  pd.forEach((x, c) => {
    const s = crossingSign(x, N);
    if (x[0] === e) { at = c; pos = 0; }
    else if (s > 0 && x[3] === e) { at = c; pos = 3; }
    else if (s < 0 && x[1] === e) { at = c; pos = 1; }
  });
  if (at < 0) throw new Error('no head for edge ' + e);
  const shift = (x) => (x > e ? x + 2 : x);
  const out = pd.map((x) => x.map(shift));
  out[at][pos] = e + 2;
  // the kink: under-strand enters on e, leaves on e+1, which loops back as the over-strand and leaves on e+2
  out.push(sign > 0 ? [e, e + 2, e + 1, e + 1] : [e, e + 1, e + 1, e + 2]);
  return out;
}

// ---- the knot group and the Alexander polynomial -------------------------------------------------
/** The Wirtinger presentation of a diagram. An arc runs from one undercrossing to the next, so at each
 *  crossing X[i, j, k, l] the over-strand's edges j and l lie on one arc. Each arc gives a generator (a
 *  meridian loop round it); each crossing a relation x_b = x_c^ε x_a x_c^−ε, a the incoming under-arc,
 *  b the outgoing one, c the over-arc. Arcs are numbered 0.. in order along the orientation from edge 1.
 *  Returns { arcs, arcOf (edge 1..2n → arc), rel: [{ a, b, c, eps }] }. */
export function wirtinger(pd) {
  const n = pd.length, N = 2 * n;
  if (!n) return { arcs: 1, arcOf: [0], rel: [] };
  const parent = Array.from({ length: N + 1 }, (_, x) => x);
  const find = (x) => { while (parent[x] !== x) x = parent[x] = parent[parent[x]]; return x; };
  for (const [, j, , l] of pd) parent[find(j)] = find(l);
  const id = new Map(), arcOf = [0];
  for (let e = 1; e <= N; e++) { const r = find(e); if (!id.has(r)) id.set(r, id.size); arcOf[e] = id.get(r); }
  const rel = pd.map((x) => ({ a: arcOf[x[0]], b: arcOf[x[2]], c: arcOf[x[1]], eps: crossingSign(x, N) }));
  return { arcs: id.size, arcOf, rel };
}

// polynomials in t as coefficient arrays, lowest degree first
const ptrim = (p) => { let k = p.length; while (k > 1 && p[k - 1] === 0) k--; return p.slice(0, k); };
const padd = (p, q, s = 1) => { const r = []; for (let i = 0; i < Math.max(p.length, q.length); i++) r.push((p[i] || 0) + s * (q[i] || 0)); return ptrim(r); };
const pmul = (p, q) => { const r = new Array(p.length + q.length - 1).fill(0); p.forEach((a, i) => q.forEach((b, j) => { r[i + j] += a * b; })); return ptrim(r); };
const pzero = (p) => p.length === 1 && p[0] === 0;
function pdiv(p, q) { // exact division (Bareiss guarantees it)
  p = ptrim(p); q = ptrim(q); if (pzero(p)) return [0];
  const r = p.slice(), out = new Array(Math.max(1, p.length - q.length + 1)).fill(0), lq = q[q.length - 1];
  for (let d = r.length - q.length; d >= 0; d--) { const c = r[d + q.length - 1] / lq; out[d] = c; for (let k = 0; k < q.length; k++) r[d + k] -= c * q[k]; }
  return ptrim(out.map((c) => Math.round(c)));
}
/** det of a square matrix of polynomials, fraction-free (Bareiss). */
function pdet(M) {
  const m = M.length; if (!m) return [1];
  M = M.map((r) => r.slice()); let prev = [1], sign = 1;
  for (let k = 0; k < m; k++) {
    let p = k; while (p < m && pzero(M[p][k])) p++;
    if (p === m) return [0];
    if (p !== k) { [M[p], M[k]] = [M[k], M[p]]; sign = -sign; }
    for (let i = k + 1; i < m; i++) for (let j = k + 1; j < m; j++) M[i][j] = pdiv(padd(pmul(M[i][j], M[k][k]), pmul(M[i][k], M[k][j]), -1), prev);
    prev = M[k][k];
  }
  return M[m - 1][m - 1].map((c) => sign * c);
}

/** The Alexander polynomial Δ(t) by Fox calculus on the Wirtinger presentation: the Jacobian of the
 *  relations, abelianised (every generator ↦ t), with one row and one column struck out. Coefficients
 *  lowest degree first, normalised so the lowest is the first entry and Δ(1) = +1. */
export function alexander(pd) {
  const { arcs, rel } = wirtinger(pd);
  if (!rel.length) return [1];
  const J = rel.map(() => Array.from({ length: arcs }, () => [0]));
  // r = c a c⁻¹ b⁻¹ (ε = +1): ∂c = 1 − t, ∂a = t, ∂b = −1;  r = c⁻¹ a c b⁻¹, times t (ε = −1): ∂c = t − 1, ∂a = 1, ∂b = −t
  rel.forEach(({ a, b, c, eps }, r) => {
    const row = J[r], add = (g, p) => { row[g] = padd(row[g], p); };
    if (eps > 0) { add(c, [1, -1]); add(a, [0, 1]); add(b, [-1]); } else { add(c, [-1, 1]); add(a, [1]); add(b, [0, -1]); }
  });
  let p = pdet(J.slice(0, -1).map((row) => row.slice(0, -1)));
  let lo = 0; while (lo < p.length - 1 && p[lo] === 0) lo++;
  p = p.slice(lo);
  if (p.reduce((s, c) => s + c, 0) < 0) p = p.map((c) => -c);
  return p.map((c) => c + 0);
}
/** Δ written symmetrically, Δ(t) = Δ(t⁻¹): a Map exponent → coefficient, exponents centred on 0. */
export const alexanderSym = (D) => new Map(D.map((c, i) => [i - (D.length - 1) / 2, c]).filter(([, c]) => c));
