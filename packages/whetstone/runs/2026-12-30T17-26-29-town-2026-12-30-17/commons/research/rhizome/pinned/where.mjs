// Side check (2026-12-29): for each pinned run at T=8000, every splitter's cluster and edge distance,
// and the winning cluster's cell count and min/max edge distance. node where.mjs
import { sim, rng, lattice } from '../geom/clone.mjs';
const L = 100, RUNS = [[2, 0.1, 0.6, 7, 29], [2, 0.1, 0.7, 7, 29], [2, 0.1, 0.6, 3007, 14]];
const dist = (G, k) => Math.min(G.x[k], G.y[k], L - G.x[k], L - G.y[k]);
for (const [s, p, h, seed, cl] of RUNS) {
  const m = sim([p, s, h], seed, { L, graph: lattice('vor', L, false, rng((seed ^ 0x2545F491) >>> 0)) }), G = m.graph;
  const lab = new Int32Array(G.N).fill(-1), st = []; let k = 0;
  for (let i = 0; i < G.N; i++) { if (!m.good[i] || lab[i] >= 0) continue; lab[i] = k; st.push(i);
    while (st.length) { const u = st.pop(); for (let e = G.off[u]; e < G.off[u + 1]; e++) { const v = G.nb[e]; if (m.good[v] && lab[v] < 0) { lab[v] = k; st.push(v); } } } k++; }
  while (m.t < 8000) m.step();
  const sp = []; for (let i = 0; i < G.N; i++) if (m.gen[i] && m.gen[i] <= 25) sp.push([m.good[i] ? lab[i] : -1, +dist(G, i).toFixed(2)]);
  const cd = []; for (let i = 0; i < G.N; i++) if (lab[i] === cl) cd.push(+dist(G, i).toFixed(2));
  console.log(JSON.stringify({ seed, h, splitters: sp, cluster: cl, cells: cd.length, dmin: Math.min(...cd), dmax: Math.max(...cd) }));
}
