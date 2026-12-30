// Pinned runs, wakes/2-rhizome item 7 (Modulo, 2026-12-29). Same sim/graph/stop rule as ../edge-time/run.mjs.
// node run.mjs  -> one JSON line per run on stdout (also dumps band splitter positions at T=125 and 8000)
import { sim, rng, lattice } from '../geom/clone.mjs';
const L = 100, T = 8000, D = 5, r2 = x => +x.toFixed(2);
const RUNS = [[2, 0.1, 0.6, 7], [2, 0.1, 0.7, 7], [2, 0.1, 0.6, 3007]];
function comps(G, good) { const lab = new Int32Array(G.N).fill(-1), st = [], size = []; let k = 0;
  for (let i = 0; i < G.N; i++) { if (!good[i] || lab[i] >= 0) continue; let n = 0; lab[i] = k; st.push(i);
    while (st.length) { const u = st.pop(); n++;
      for (let e = G.off[u]; e < G.off[u + 1]; e++) { const v = G.nb[e]; if (good[v] && lab[v] < 0) { lab[v] = k; st.push(v); } } }
    size.push(n); k++; } return { lab, size }; }
const dist = (G, k) => Math.min(G.x[k], G.y[k], L - G.x[k], L - G.y[k]);
function snap(m, C, touch) { const G = m.graph, N = G.N; let band = 0, sAll = 0, aB = 0, iAll = 0, iB = 0; const on = new Map(), pos = [], genets = new Set();
  for (let k = 0; k < N; k++) { const e = dist(G, k) < D; aB += e; const g = m.gen[k]; if (!g) continue;
    if (g > 25) { iAll++; iB += e; continue; } sAll++; if (!e) continue; band++; genets.add(g);
    const c = m.good[k] ? C.lab[k] : -1; pos.push([r2(G.x[k]), r2(G.y[k]), g, c]);
    if (c >= 0 && touch.has(c)) on.set(c, (on.get(c) || 0) + 1); }
  let best = -1, bn = 0; for (const [c, n] of on) if (n > bn) { bn = n; best = c; }
  return { t: m.t, S: r2(100 * sAll / N), I: r2(100 * iAll / N), E5S: sAll ? r2(100 * band / sAll) : null, E5I: iAll ? r2(100 * iB / iAll) : null,
    area: r2(100 * aB / N), nSplit: sAll, nBand: band, genets: [...genets].sort((a, b) => a - b), cluster: best, clusterCells: best >= 0 ? C.size[best] : 0,
    onBest: bn, c: band ? +(bn / band).toFixed(3) : null, onGood: pos.filter(p => p[3] >= 0).length, pos }; }
for (const [s, p, h, seed] of RUNS) {
  const m = sim([p, s, h], seed, { L, graph: lattice('vor', L, false, rng((seed ^ 0x2545F491) >>> 0)) });
  const G = m.graph, C = comps(G, m.good), touch = new Set();
  for (let k = 0; k < G.N; k++) if (m.good[k] && dist(G, k) < D) touch.add(C.lab[k]);
  let stop = false, a = null;
  while (m.t < T && !stop) { m.step(); if (m.t === 125) a = snap(m, C, touch);
    if (m.t % 25 === 0) { const o = m.cover(); if (o.sg + o.sb === 0 && o.ig + o.ib === 0) stop = true; } }
  const f = snap(m, C, touch);
  console.log(JSON.stringify({ s, p, h, seed, N: G.N, nClusters: C.size.length, nTouch: touch.size, T125: a, T8000: f }));
}
