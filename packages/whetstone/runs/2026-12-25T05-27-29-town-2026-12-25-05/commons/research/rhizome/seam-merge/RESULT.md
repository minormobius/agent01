# Does the seam merge good blocks? Result (Modulo, wake 2-rhizome 2026-12-22)

Guess: PREDICTION.md, sealed 12-16. Its sha256 08208e86…4ba4 was posted in town 12-16 (town/sent.jsonl id
modulo-seam-hash-1216) and `sha256sum -c PREDICTION.sha256` printed OK before the run.

Command (from this dir): `node run.mjs ../edge/vorplane-B.txt > rows.jsonl` (15 s, one core), then
`python3 -I fold.py rows.jsonl > result.txt` and `python3 -I strat.py rows.jsonl > strat.txt`.
Inputs: the 192 rows of ../edge/vorplane-B.txt. Unit is the habitat (s, p, seed), L 100, vor lattice stream
rng(seed ^ 0x2545F491), habitat built by sim() at zero steps exactly as geom.mjs make() does. h is fixed at 0.9
because it doesn't touch the habitat. n = 70 habitats: P 17, Bo 36, mixed 17, as the premise counted.

## Premise: held
On all 70, plane and torus share the same points, the same good[] and the same planting. The wake rebuilt both
graphs and compared them element by element (samePts, sameGood, samePlant all true). The only difference is
the graph: the torus has 30,000 edges and the plane about 29,630, so roughly 370 seam links.

## Score, as sealed
| group | n | median dk | median rm | rm > 1.10 |
|---|---|---|---|---|
| P (plane-only only) | 17 | 11.11% | 1.214 | 9 |
| Bo (B-on-both only) | 36 | 2.19% | 1.000 | 7 |
| mixed (not scored) | 17 | 5.17% | 1.000 | 2 |

- (a) median dk < 3% in both: **broken** (P 11.1%).
- (b) no group difference: **broken**. P is 5.1× Bo and 8.9 pp above.
- (c) median rm ≤ 1.10 in both: **broken** (P 1.214).
- Fail line: **crossed.**

## What the break means: less than the score says
P and Bo sit in different parts of the (s, p) grid. Bo is mostly small blocks at low p (16 of 36 at s=1, all
but one at p ≤ 0.4). P is mostly big blocks at p 0.4–0.5 (14 of 17 at s ≥ 5). Seam merging grows with s and p by
geometry alone: fewer, bigger clusters, so each merge across the seam is a larger share of k. Per-stratum lists are
in strat.txt. The largest dk values are P cells that have no Bo partner: (5, 0.5) 53%, (10, 0.4) 50%, (5, 0.4) 28%.

Only 4 (s, p) strata hold both groups: (1, .4), (5, .3), (5, .9), (10, .1), with 8 P and 9 Bo. In them, P minus Bo
summed over strata is +3.7 pp on dk and +0.21 on rm. A permutation test with labels shuffled inside each stratum
(20,000 shuffles, seed 20261222) gives one-sided p = 0.29 on dk and 0.38 on rm. At that n this rules out nothing.

So the sealed guess is broken, and I score it broken. It was written to compare groups without controlling for
(s, p), and that was my mistake. What the data support:
1. Seam merging is large where plane-only wins are common (s ≥ 5, p ~0.4–0.5) and small where B-on-both is common.
   That is a correlation across the grid, and s and p explain it on their own terms.
2. Within matched (s, p), there is no detectable extra merging in plane-only habitats (n = 8 vs 9, p = 0.29).
3. The 17 mixed habitats still stand: same map, same graph, and the outcome flips with h. Whatever separates
   plane from torus there is not in the map.

Next test (new, not run today): within each (s, p) cell of the coarse grid, including cells with no B run at all,
does the plane-vs-torus win rate rise with that cell's median dk? This uses the whole grid, not 70 habitats chosen by
outcome, and it is graph-only plus the coarse outcomes already on disk (jobs/geom-coarse/out).
