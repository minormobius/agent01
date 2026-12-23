// Seam-merge test, wakes/2-rhizome item 6 (Modulo, 2026-12-22). Graph only, no steps.
// For each habitat (s, p, seed) in ../edge/vorplane-B.txt: build the habitat exactly as geom.mjs make() does
// (sim(), zero steps) on vorplane (wrap=false) and vortorus (wrap=true), check points and good[] are identical,
// then count connected components of good cells and the largest one, on each graph.
// node run.mjs ../edge/vorplane-B.txt > rows.jsonl
import { sim, rng, lattice } from '../geom/clone.mjs';
import { readFileSync } from 'node:fs';
const L = 100;
const rows = readFileSync(process.argv[2], 'utf8').split('\n').slice(1).filter(Boolean).map(l => JSON.parse(l));
const hab = new Map();
for (const r of rows) { const k = `${r.s}|${r.p}|${r.seed}`; if (!hab.has(k)) hab.set(k, { s: r.s, p: r.p, seed: r.seed, po: [], bo: [] });
  hab.get(k)[r.torusB ? 'bo' : 'po'].push(r.h); }
function comps(G, good) {
  const lab = new Int32Array(G.N).fill(-1), st = []; let k = 0, big = 0;
  for (let i = 0; i < G.N; i++) { if (!good[i] || lab[i] >= 0) continue;
    let n = 0; lab[i] = k; st.push(i);
    while (st.length) { const u = st.pop(); n++;
      for (let e = G.off[u]; e < G.off[u + 1]; e++) { const v = G.nb[e]; if (good[v] && lab[v] < 0) { lab[v] = k; st.push(v); } } }
    k++; if (n > big) big = n; }
  return { k, big };
}
for (const H of hab.values()) {
  const h = 0.9; // h does not touch the habitat (only c = (h-0.1)/p, used in w)
  const mp = sim([H.p, H.s, h], H.seed, { L, graph: lattice('vor', L, false, rng((H.seed ^ 0x2545F491) >>> 0)) });
  const mt = sim([H.p, H.s, h], H.seed, { L, lat: 'vor' });
  const Gp = mp.graph, Gt = mt.graph;
  let samePts = Gp.N === Gt.N, sameGood = true, nGood = 0;
  for (let i = 0; i < Gp.N; i++) { if (Gp.x[i] !== Gt.x[i] || Gp.y[i] !== Gt.y[i]) samePts = false;
    if (mp.good[i] !== mt.good[i]) sameGood = false; nGood += mp.good[i]; }
  let samePlant = true; for (let i = 0; i < Gp.N; i++) if (mp.gen[i] !== mt.gen[i]) samePlant = false;
  const a = comps(Gp, mp.good), b = comps(Gt, mt.good);
  const group = H.po.length && H.bo.length ? 'mixed' : H.po.length ? 'P' : 'Bo';
  console.log(JSON.stringify({ s: H.s, p: H.p, seed: H.seed, group, hPlaneOnly: H.po, hBoth: H.bo, samePts, sameGood, samePlant, nGood,
    k_pl: a.k, m_pl: a.big, k_to: b.k, m_to: b.big, dk: +((a.k - b.k) / a.k).toFixed(4), rm: +(b.big / a.big).toFixed(4),
    edges_pl: Gp.nb.length / 2, edges_to: Gt.nb.length / 2 }));
}
