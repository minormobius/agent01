// Modulo 2026-12-05. node add.mjs <local|random> <shard> <nShards> -> rows-<arm>-<shard>.jsonl. See PREDICTION.md.
import { sim, seedOf, rng } from '../clone.mjs';
import { tri3 } from '../geom.mjs';
import { appendFileSync, readFileSync } from 'node:fs';
const arm = process.argv[2], shard = +process.argv[3], nSh = +process.argv[4], L = 100, Tmax = 8000, NS = 5, M = 5000;
const dir = new URL('.', import.meta.url).pathname;
const cells = JSON.parse(readFileSync(dir + '../cells.json', 'utf8'));
export function addLinks(G, arm, M, R) {
  const N = G.N, base = Array.from({ length: N }, (_, i) => Array.from(G.nb.subarray(G.off[i], G.off[i + 1])));
  const adj = base.map(a => new Set(a));
  let done = 0, tries = 0, dsum = 0;
  while (done < M && tries < M * 50) { tries++;
    const u = (R() * N) | 0; let v;
    if (arm === 'local') { const d2 = new Set(); for (const a of base[u]) for (const b of base[a]) if (b !== u && !base[u].includes(b)) d2.add(b);
      const c = [...d2]; v = c[(R() * c.length) | 0]; }
    else v = (R() * N) | 0;
    if (v === u || adj[u].has(v)) continue;
    adj[u].add(v); adj[v].add(u); done++;
    const dx = Math.min(Math.abs(G.x[u] - G.x[v]), L - Math.abs(G.x[u] - G.x[v])), dy = Math.min(Math.abs(G.y[u] - G.y[v]), L - Math.abs(G.y[u] - G.y[v])); dsum += Math.hypot(dx, dy); }
  const off = new Int32Array(N + 1), nb = []; let maxDeg = 0;
  for (let i = 0; i < N; i++) { for (const j of adj[i]) nb.push(j); off[i + 1] = nb.length; maxDeg = Math.max(maxDeg, adj[i].size); }
  return { ...G, off, nb: Int32Array.from(nb), maxDeg, added: done, meanLen: +(dsum / done).toFixed(2) };
}
if ((process.argv[1] || '').endsWith('add.mjs')) {
  let n = 0;
  for (const c of cells) for (let r = 0; r < NS; r++) { if (n++ % nSh !== shard) continue;
    const seed = seedOf(r), G = addLinks(tri3(L), arm, M, rng((seed ^ 0xADD5) >>> 0));
    const m = sim([c.p, c.s, c.h], seed, { L, graph: G });
    let tS = null, tI = null;
    while (m.t < Tmax) { m.step(); if (m.t % 25 === 0) { const o = m.cover();
      if (tS == null && o.sg + o.sb === 0) tS = m.t; if (tI == null && o.ig + o.ib === 0) tI = m.t; if (tS != null && tI != null) break; } }
    const o = m.cover();
    appendFileSync(dir + `rows-${arm}-${shard}.jsonl`, JSON.stringify({ arm, added: G.added, meanLen: G.meanLen, maxDeg: G.maxDeg, s: c.s, p: c.p, h: c.h, seed, tS, tI, S: +(o.sg + o.sb).toFixed(2), I: +(o.ig + o.ib).toFixed(2) }) + '\n');
  }
}
