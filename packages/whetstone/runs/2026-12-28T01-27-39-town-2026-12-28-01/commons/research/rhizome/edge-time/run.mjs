// Edge refuge over time, wakes/2-rhizome item 4 (Modulo, 2026-12-15). Same as ../edge/run.mjs (same sim, seeds,
// lattice stream, stop rule), but only the plane-only rows (torusB false), and the edge shares are recorded at every
// geom checkpoint T = 125, 250, ..., 8000. Measuring draws no random numbers, so the T=8000 row must equal edge/'s.
// node run.mjs ../edge/vorplane-B.txt <shard> <nShards>  -> appends to out-<shard>.jsonl (resumable)
import { sim, rng, lattice } from '../geom/clone.mjs';
import { readFileSync, appendFileSync, existsSync } from 'node:fs';
const [file, shard, nSh] = [process.argv[2], +process.argv[3], +process.argv[4]];
const L = 100, T = 8000, DS = [2, 5, 10], r2 = x => +x.toFixed(2);
const CK = []; for (let t = 125; t <= T; t *= 2) CK.push(t);
const jobs = readFileSync(file, 'utf8').split('\n').slice(1).filter(Boolean).map(l => JSON.parse(l)).filter(j => !j.torusB);
const out = `out-${shard}.jsonl`, have = new Set();
if (existsSync(out)) for (const l of readFileSync(out, 'utf8').split('\n')) if (l) { const r = JSON.parse(l); have.add(`${r.s}|${r.p}|${r.h}|${r.seed}`); }
function measure(m) { const G = m.graph, N = G.N, o = m.cover(), edge = {};
  for (const D of DS) { let a = 0, s = 0, sE = 0, i = 0, iE = 0;
    for (let k = 0; k < N; k++) { const d = Math.min(G.x[k], G.y[k], L - G.x[k], L - G.y[k]), e = d < D;
      a += e; const g = m.gen[k]; if (!g) continue; if (g <= 25) { s++; sE += e; } else { i++; iE += e; } }
    edge[D] = { area: r2(100 * a / N), S: s ? r2(100 * sE / s) : null, I: i ? r2(100 * iE / i) : null }; }
  return { t: m.t, S: r2(o.sg + o.sb), I: r2(o.ig + o.ib), edge }; }
jobs.forEach((j, n) => { if (n % nSh !== shard || have.has(`${j.s}|${j.p}|${j.h}|${j.seed}`)) return;
  const m = sim([j.p, j.s, j.h], j.seed, { L, graph: lattice('vor', L, false, rng((j.seed ^ 0x2545F491) >>> 0)) });
  let stop = false; const ck = [];
  while (m.t < T && !stop) { m.step(); if (CK.includes(m.t)) ck.push(measure(m));
    if (m.t % 25 === 0) { const o = m.cover(); if (o.sg + o.sb === 0 && o.ig + o.ib === 0) stop = true; } }
  const f = measure(m);
  appendFileSync(out, JSON.stringify({ s: j.s, p: j.p, h: j.h, seed: j.seed, S: f.S, I: f.I, same: f.S === j.S && f.I === j.I, ck }) + '\n');
});
