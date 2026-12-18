// PHYSARUM: a street plan grown, not drawn, in the cube a DICE city fills. No DOM, no dependencies.
//
// Tero et al.'s slime-mould rule (Tero, Kobayashi & Nakagaki 2007; Tero et al. 2010, the Tokyo rail network) on a
// candidate lattice: every candidate street is a tube of conductance D/len; the demand pushes a flow Q through the tubes
// (Kirchhoff: L p = b, L the weighted Laplacian), and each tube's D relaxes toward a power of the flux it carries,
// D ← D + dt(|Q|^μ − D). μ > 1 starves the weak tubes faster than the strong grow (trees); μ < 1 keeps loops (meshes).
//
// - **Candidates.** The cubic lattice at spacing `a` (default half the block pitch, 36 m) from W/2 to the far face, the
//   cube grid's own junction centres among its nodes; optionally each lattice square's two face diagonals (two that
//   cross may never both be kept).
// - **Demand.** Every node is a source by the land's homes at it (assign.js `sampleLand`, as the capacity test draws
//   it), and a fixed sample of `sinks` nodes drawn by jobs drains it, one sink at a time, every home sending its share
//   at once; F = mean over sinks of |Q|^μ. This is not the expectation of Tero's random-pair rule: for one sink, the
//   simultaneous flow is |E Q| over homes where pairs drawn one at a time average E |Q| (astra's A11 audit: switching
//   the two changes 73–108 of 450 pieces of the 48 m plans). No land: homes and jobs uniform.
//   One banded Cholesky factorisation per step serves every sink (the lattice's node order makes L banded).
// - **Keeping the road.** Candidates ranked by their final D; the strongest kept until the plan's road (streets centre
//   to centre after dead ends are dropped and only the largest connected piece is kept, exactly the `skRoad` that
//   patterns.js `patternNetwork` reports) reaches the target, then the next strongest that still fit, one by one,
//   until it is met exactly or nothing fits. Straight runs of two-street nodes become one street; bends stay as
//   unlit nodes. `patternNetwork` then lays the tubes and lights as for any pattern.
import { patternNetwork, tidy } from './patterns.js';
import { PITCH } from './lanes.js';
import { rng } from './dice.js';

const sub = (a, b) => a.map((v, k) => v - b[k]), norm = (a) => Math.hypot(...a);

/** The candidate lattice: N nodes a side at off + i·a, axis edges (and, with diag, face diagonals). Node index
 *  (i·N + j)·N + k. Returns { verts, edges, len, N, partner } (partner[e]: the diagonal crossing e, or −1). */
export function candidates(a, size, off, diag = false) {
  const N = Math.floor((size - off) / a + 1e-9) + 1, ix = (i, j, k) => (i * N + j) * N + k, verts = [], edges = [], partner = [];
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (let k = 0; k < N; k++) verts.push([off + i * a, off + j * a, off + k * a]);
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (let k = 0; k < N; k++) {
    if (i + 1 < N) edges.push([ix(i, j, k), ix(i + 1, j, k)]);
    if (j + 1 < N) edges.push([ix(i, j, k), ix(i, j + 1, k)]);
    if (k + 1 < N) edges.push([ix(i, j, k), ix(i, j, k + 1)]);
  }
  edges.forEach(() => partner.push(-1));
  if (diag) {
    // each unit square of each plane: two diagonals, partners of each other
    const sq = (p, q) => { const e1 = edges.length; edges.push(p[0] < p[1] ? p : [p[1], p[0]]); const e2 = edges.length; edges.push(q[0] < q[1] ? q : [q[1], q[0]]); partner.push(e2, e1); };
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (let k = 0; k < N; k++) {
      if (i + 1 < N && j + 1 < N) sq([ix(i, j, k), ix(i + 1, j + 1, k)], [ix(i + 1, j, k), ix(i, j + 1, k)]);
      if (i + 1 < N && k + 1 < N) sq([ix(i, j, k), ix(i + 1, j, k + 1)], [ix(i + 1, j, k), ix(i, j, k + 1)]);
      if (j + 1 < N && k + 1 < N) sq([ix(i, j, k), ix(i, j + 1, k + 1)], [ix(i, j + 1, k), ix(i, j, k + 1)]);
    }
  }
  return { verts, edges, len: edges.map(([i, j]) => norm(sub(verts[i], verts[j]))), N, partner };
}

/** Banded symmetric positive definite solver: A given as diag + off-diagonal (i < j) entries, bandwidth bw.
 *  factor() once, solve(b) many times. */
function banded(n, bw) {
  const A = new Float64Array(n * (bw + 1));          // A[i*(bw+1) + d] = entry (i, i + d)
  const at = (i, d) => i * (bw + 1) + d;
  return {
    clear() { A.fill(0); },
    add(i, j, v) { if (j < i) [i, j] = [j, i]; A[at(i, j - i)] += v; },
    // in place: upper factor R with A = Rᵀ R, R[i][i + d]
    factor() {
      for (let i = 0; i < n; i++) {
        let s = A[at(i, 0)];
        for (let k = Math.max(0, i - bw); k < i; k++) { const r = A[at(k, i - k)]; s -= r * r; }
        if (!(s > 0)) throw new Error(`not positive definite at ${i}`);
        const rii = Math.sqrt(s); A[at(i, 0)] = rii;
        const top = Math.min(n - 1, i + bw);
        for (let j = i + 1; j <= top; j++) {
          let t = A[at(i, j - i)];
          for (let k = Math.max(0, j - bw); k < i; k++) t -= A[at(k, i - k)] * A[at(k, j - k)];
          A[at(i, j - i)] = t / rii;
        }
      }
    },
    solve(b, x) {
      // Rᵀ y = b, then R x = y
      for (let i = 0; i < n; i++) { let s = b[i]; for (let k = Math.max(0, i - bw); k < i; k++) s -= A[at(k, i - k)] * x[k]; x[i] = s / A[at(i, 0)]; }
      for (let i = n - 1; i >= 0; i--) { let s = x[i]; const top = Math.min(n - 1, i + bw); for (let j = i + 1; j <= top; j++) s -= A[at(i, j - i)] * x[j]; x[i] = s / A[at(i, 0)]; }
      return x;
    },
  };
}

/** Tero's rule one step at a time (the browser's GROW watches it): `step()` solves the flows for every sink and moves
 *  each tube's D one dt toward its flux; `setLand(land)` changes the demand mid-growth (new sinks, same tubes). D, F,
 *  sinks and the homes/jobs weights H/J are live. land: { homes(p), jobs(p) } or null (uniform). */
export function grower(cand, { land = null, mu = 1, dt = 0.3, sinks = 64, seed = 1, I0 = 1, floor = 1e-9, noise = 0.05 } = {}) {
  const { verts, edges, len } = cand, n = verts.length, m = edges.length, rnd = rng(seed);
  const G = { mu, it: 0, change: Infinity, H: new Float64Array(n), J: new Float64Array(n), sinks: [], D: null, F: new Float64Array(m) };
  // the sinks: drawn by jobs, fixed until the land changes
  G.setLand = (L) => {
    for (let i = 0; i < n; i++) { G.H[i] = L ? L.homes(verts[i]) : 1; G.J[i] = L ? L.jobs(verts[i]) : 1; }
    const cumJ = []; let sJ = 0; for (let i = 0; i < n; i++) cumJ.push(sJ += G.J[i]);
    G.sinks = []; for (let s = 0; s < sinks; s++) { const x = rnd() * sJ; let lo = 0, hi = n - 1; while (lo < hi) { const md = (lo + hi) >> 1; if (cumJ[md] < x) lo = md + 1; else hi = md; } G.sinks.push(lo); }
  };
  G.setLand(land);
  let bw = 0; for (const [i, j] of edges) bw = Math.max(bw, Math.abs(i - j));
  const S = banded(n, bw), b = new Float64Array(n), p = new Float64Array(n), D = (G.D = Float64Array.from(edges, () => 1 + noise * (rnd() - 0.5))), F = G.F;
  G.step = () => {
    const H = G.H, sH = H.reduce((s, v) => s + v, 0);
    S.clear(); const deg = new Float64Array(n);
    for (let e = 0; e < m; e++) { const [i, j] = edges[e], g = D[e] / len[e]; S.add(i, i, g); S.add(j, j, g); S.add(i, j, -g); deg[i] += g; deg[j] += g; }
    // ground the best-connected node (any leak gives the same potentials up to a constant: Σb = 0)
    let gnd = 0; for (let i = 1; i < n; i++) if (deg[i] > deg[gnd]) gnd = i;
    S.add(gnd, gnd, deg[gnd]); S.factor();
    F.fill(0);
    for (const t of G.sinks) {
      const scale = I0 / (sH - H[t]);
      for (let i = 0; i < n; i++) b[i] = H[i] * scale; b[t] = -I0;
      S.solve(b, p);
      for (let e = 0; e < m; e++) { const [i, j] = edges[e]; F[e] += Math.abs((D[e] / len[e]) * (p[i] - p[j])) ** G.mu; }
    }
    let change = 0;
    for (let e = 0; e < m; e++) { const f = F[e] / sinks, d = Math.max(floor, D[e] + dt * (f - D[e])); change = Math.max(change, Math.abs(d - D[e]) / Math.max(d, 1e-3)); D[e] = d; F[e] = f; }
    G.it++; G.change = change;
    return change;
  };
  return G;
}

/** Grow conductances on the candidates to the end (up to `iters` steps, or until no tube moves by 10⁻⁵). Returns
 *  { D, F, iters, change, sinks }. */
export function grow(cand, { iters = 300, ...opts } = {}) {
  const G = grower(cand, opts);
  while (G.it < iters) { G.step(); if (G.it > 21 && G.change < 1e-5) break; }
  return { D: G.D, F: G.F, iters: G.it, change: G.change, sinks: G.sinks };
}

/** Road of a set of candidate edges as patternNetwork will count it: dead ends dropped, the largest piece kept. */
function planOf(cand, keep) { const sk = tidy({ verts: cand.verts, edges: keep.map((e) => cand.edges[e]) }); return { sk, road: sk.edges.reduce((s, [i, j]) => s + norm(sub(sk.verts[i], sk.verts[j])), 0) }; }

/** Keep the strongest candidates until the plan's road is `target` (see the header). Returns { sk, road, kept }. */
export function selectRoad(cand, D, target) {
  const order = [...D.keys()].sort((x, y) => D[y] - D[x]), keep = [], inSet = new Uint8Array(D.length);
  // a diagonal whose crossing partner ranks higher never enters
  const ranked = []; for (const e of order) { if (cand.partner[e] >= 0 && inSet[cand.partner[e]]) continue; inSet[e] = 1; ranked.push(e); }
  // the longest prefix whose plan fits (bisection: the plan's road is nearly monotone in the prefix)
  let lo = 0, hi = ranked.length;
  while (lo < hi) { const md = (lo + hi + 1) >> 1; if (planOf(cand, ranked.slice(0, md)).road <= target + 1e-6) lo = md; else hi = md - 1; }
  keep.push(...ranked.slice(0, lo));
  let best = planOf(cand, keep);
  // then one by one, the next strongest that still fit
  for (let r = lo; r < ranked.length && best.road < target - 1e-6; r++) {
    const t = planOf(cand, [...keep, ranked[r]]);
    if (t.road <= target + 1e-6) { keep.push(ranked[r]); best = t; }
  }
  return { ...best, kept: keep.length, prefix: lo };
}

/** Straight runs of two-street nodes become one street (length kept). */
export function mergeStraight(sk) {
  let verts = sk.verts, edges = sk.edges.map((e) => e.slice());
  for (let changed = true; changed;) {
    changed = false;
    const inc = verts.map(() => []); edges.forEach(([i, j], k) => { inc[i].push(k); inc[j].push(k); });
    for (let v = 0; v < verts.length; v++) {
      if (inc[v].length !== 2) continue;
      const [e1, e2] = inc[v], a = edges[e1][0] === v ? edges[e1][1] : edges[e1][0], c = edges[e2][0] === v ? edges[e2][1] : edges[e2][0];
      const u = sub(verts[a], verts[v]), w = sub(verts[c], verts[v]);
      if (a === c || (u[0] * w[0] + u[1] * w[1] + u[2] * w[2]) / (norm(u) * norm(w)) > -1 + 1e-9) continue;
      if (edges.some(([i, j]) => (i === a && j === c) || (i === c && j === a))) continue;
      edges[e1] = [a, c]; edges[e2] = null; edges = edges.filter(Boolean); changed = true; break;
    }
  }
  return tidy({ verts, edges });     // drops the now isolated nodes
}

/** A Physarum city in the cube a grid of K blocks a side fills, on the grid's road (or `road` m). land: as sampleLand
 *  returns, or null for uniform demand. a: candidate spacing (default P/2); diag: offer face diagonals. */
export function physarumCity({ K = 4, B = 60, n = 4, mu = 1, a, diag = false, land = null, seed = 1, iters = 300, dt = 0.3, sinks = 64, road, junction = 'lights' } = {}) {
  const W = n * PITCH, P = B + W, S = K * P + W, target = road ?? 3 * K * (K + 1) ** 2 * P, spacing = a ?? P / 2;
  const cand = candidates(spacing, S, W / 2, diag), g = grow(cand, { land, mu, iters, dt, sinks, seed });
  const sel = selectRoad(cand, g.D, target), sk = { kind: 'physarum', ...mergeStraight(sel.sk) };
  const net = patternNetwork(sk, { n, junction });
  Object.assign(net, { K, B, P, S, target, road: net.skRoad, skeleton: sk, phys: { mu, spacing, diag, iters: g.iters, change: g.change, kept: sel.kept, candidates: cand.edges.length, uniform: !land } });
  return net;
}
