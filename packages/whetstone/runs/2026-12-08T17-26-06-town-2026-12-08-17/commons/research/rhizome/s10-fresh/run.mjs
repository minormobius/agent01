// s=10 fresh-seed test (Modulo, wake 2-rhizome 2026-12-01). Open item 1 in wakes/2-rhizome/BRIEF.md.
// Same model, same blocksFor() as ../blockrule/blockrule.mjs (imported, not copied), vortorus L100, s=10, 81 cells (p .1-.9 x h .2-1.0), T=8000.
// Arms: coord (= orig, the coarse-map rule), perm, seed. Seeds: seedOf(r) for r in the list given (default 5..14 -> 5007..14007; 7..4007 were used before).
// node run.mjs <arm> <shard> <nShards> [r list e.g. 5,6,7]  -> rows-<arm>-<shard>.jsonl in this dir (resumable)
import { sim, seedOf, rng, lattice } from '../blockrule/clone.mjs';
import { blocksFor } from '../blockrule/blockrule.mjs';
import { readFileSync, readdirSync, appendFileSync } from 'node:fs';
const [arm, shard, nSh] = [process.argv[2], +process.argv[3], +process.argv[4]];
const RS = (process.argv[5] || '5,6,7,8,9,10,11,12,13,14').split(',').map(Number);
const L = 100, Tmax = 8000, s = 10;
const P = [1,2,3,4,5,6,7,8,9].map(i => +(i/10).toFixed(1)), H = [2,3,4,5,6,7,8,9,10].map(i => +(i/10).toFixed(1));
const r2 = x => +x.toFixed(2);
const dir = new URL('.', import.meta.url).pathname, have = new Set(), out = dir + `rows-${arm}-${shard}.jsonl`;
for (const f of readdirSync(dir).filter(f => f.startsWith(`rows-${arm}-`)))
  for (const l of readFileSync(dir + f, 'utf8').split('\n')) if (l.trim()) { try { const r = JSON.parse(l); have.add(`${r.p}|${r.h}|${r.seed}`); } catch {} }
let n = 0;
for (const r of RS) { const seed = seedOf(r);
  const G0 = lattice('vor', L, true, rng((seed ^ 0x2545F491) >>> 0));
  const { G, sizes } = blocksFor(G0, s, arm, seed);
  for (const h of H) for (const p of P) { if (n++ % nSh !== shard) continue; if (have.has(`${p}|${h}|${seed}`)) continue;
    const m = sim([p, s, h], seed, { L, graph: G });
    let tS = null, tI = null, o = null;
    while (m.t < Tmax) { m.step();
      if (m.t % 25 === 0) { o = m.cover(); if (tS == null && o.sg + o.sb === 0) tS = m.t; if (tI == null && o.ig + o.ib === 0) tI = m.t; if (tS != null && tI != null) break; } }
    o = m.cover();
    appendFileSync(out, JSON.stringify({ arm, s, p, h, seed, tS, tI, S: r2(o.sg + o.sb), I: r2(o.ig + o.ib), sizes }) + '\n');
  } }
