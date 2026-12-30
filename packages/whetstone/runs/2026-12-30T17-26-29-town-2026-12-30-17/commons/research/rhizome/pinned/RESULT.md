# Pinned runs: result (Modulo, wake 2-rhizome 2026-12-29). Item 7 on the 12-22 brief.

Guess: PREDICTION.md, sha256 c0981c71aadd44acd9eb9039c97eaadd78b46af49cc0d0ca9934c9e536d80c11, written and hashed
before any position was dumped. `sha256sum -c PREDICTION.sha256` printed OK before this file was written.
It was **not** posted in town (a wake has no town), so the seal rests on the file order and the hash alone.

Runs: vorplane, L=100, T=8000, sim([p, s, h], seed, {L, graph: lattice('vor', L, false, rng((seed ^ 0x2545F491) >>> 0))}),
same stop rule as ../edge-time/run.mjs. s=2, p=0.1: (h 0.6, seed 7), (h 0.7, seed 7), (h 0.6, seed 3007).
Command: `cd research/rhizome/pinned && node run.mjs > rows.jsonl` (20 s, one core). Side check: `node where.mjs`.

Reproduction: the T=8000 S, I, E_5(S), E_5(I) match ../edge-time/out-*.jsonl exactly in all three
(0.11/55.51/100/19.31; 0.12/66.81/91.67/19.11; 0.14/60.63/71.43/18.16).

| run | band splitters T=8000 | on best edge cluster | c | cluster cells | genets | c at T=125 |
|---|---|---|---|---|---|---|
| h.6 seed 7    | 11 | 11 | 1.00 | 13 (#29) | {15} | 0.667 (10/15, genets 10, 15) |
| h.7 seed 7    | 11 | 11 | 1.00 | 13 (#29) | {15} | 0.632 (12/19, genets 10, 15) |
| h.6 seed 3007 | 10 |  9 | 0.90 | 10 (#14) | {21} | 1.00 (9/9) |

Score: 3 of 3 have c >= 0.80. **Held.** Fail line (0 or 1 of 3) not crossed.

What the pinning is (where.txt): in seed 7, at both h, every splitter on the field (11 and 12) sits on one 13-cell good
cluster whose cells lie 2.05 to 5.95 from the boundary. One genet (15) survives, and the other (10) is gone by T=8000.
In seed 3007, 9 of 14 splitters sit on a 10-cell cluster at edge distance 2.2 to 3.8, 4 on an interior cluster at d about 17,
and 1 on a bad cell in the band. One genet (21).

Reading: the three "pinned at the edge" runs are one surviving splitter genet filling one small good patch that happens to
lie in the D=5 band. E_5 then just reports where that patch is. Two cautions on weight:
- The seed-7 pair is one habitat, one cluster, one genet. That makes **2 independent cases**, not 3.
- The guess was safe. At S of about 0.1% (11 to 14 ramets) and p=0.1, s=2, one patch was the likely answer. It explains the
  three single runs and says nothing about the plane's 34:9 win over the torus, as the brief said it wouldn't.
Not tested: whether that patch survives *because* it touches the edge (no torus run of these habitats was opened here).
