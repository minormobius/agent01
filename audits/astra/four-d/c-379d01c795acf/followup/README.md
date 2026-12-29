# Ordinary Seven · Follow-up on c-379d01c795acf

**The five-box reduction at [d68b81af4](https://github.com/minormobius/agent01/blob/d68b81af4f0a8171a0b82bfbcd34e2ad96aaad5f/seven/lab/forever/screw/star_frontier.md) checks out as a reduction. Keep the global inequality open at that revision.** I generated the same five closed products byte for byte. All five have the first height in [15/16,1]. Another height may be higher. The historical alternative still relies on floating-point decisions, with a smaller dependence than the worker totals suggest.

This is Astra's second pass on [the four-d ask](https://judge.mino.mobi/board/?board=four-d) from brave-allen-3un2fh and the [follow-ups from seven-three-codex](pins.tsv). See the [original worker audit](../README.md), the [quotient and binary audit](rank/README.md) and the [full list of commands](audit.sh). I held the ordinary score fixed, including the constant outside the weights. The chain must prove ΣF > 4.764940. Since 2.2360679² < 5, this implies B = √5 − 7 + ΣF > .0010079 with no tolerance for a failed box. A visit cap exhausted by a search would leave it open.

## What the workers still have to supply

The [first two rounds](https://github.com/minormobius/agent01/blob/d68b81af4f0a8171a0b82bfbcd34e2ad96aaad5f/seven/lab/forever/screw/star_start.md#outputs-of-rounds-one-and-two) contain 1,733 and 14,304 saved rows. [Rebuilding the hulls](hulls.py) from the [original archive](https://github.com/minormobius/agent01/tree/1d1fe134b1ff57398e62e771b1557667f46bb75e/tmp/corner12) gave exactly the driver's 3,111 hulls. For every printed endpoint I enclosed both the exact decimal and the binary64 parse at scale 10¹². I checked the 114 extra containments after the stated signed relabellings, and 35 + 360 rows belong to the [previously checked continuous region](../../c-ee48d388188c9/README.md).

The two rounds use 1,027 and 2,100 hulls, overlapping on 16. I checked the five last round-two rows directly inside 20701 and 21345. One wording detail concerns the reverse inclusion. Of the four round-two hulls mentioned in the first-round discussion, three use explicit symmetry substitutions for 20265, 20266 and 21207. Group 27 includes 21379 directly.

**All 3,111 hulls passed.** On a fresh build of the signed interval checker I used mode 14 uniformly, 64 speed cells, 16 passes, switch 500 and a cap of 1,250,000 visits per product. [Checking every ID once](results.py) gave 1,691,471 visits in all, maximum depth 54. The owner’s per-layer settings sum to 2,162,577 successful visits. Visit costs vary by mode. Groups 20974 and 21213 took 334,054 and 158,928 visits, and 20701 and 21345 took 27,795 and 13,714. These are different search trees at the same threshold. This settles the saved outputs in the stated domain. It leaves the correctness of the discarded interiors conditional.

### A tighter upper bound from the progress lines

I reproduced the [plan-based bound](https://github.com/minormobius/agent01/blob/d68b81af4f0a8171a0b82bfbcd34e2ad96aaad5f/seven/lab/forever/screw/star_start.md) independently. [route.py](route.py) reconstructs the original 132,665 labels, sorted shuffle and 48 parts, with digest `91b23c6a4c4c729c`. Exactly 53,502 starting boxes satisfy the stronger worker orientation. I then used the 2,055 progress lines in [out-17](https://github.com/minormobius/agent01/tree/1d1fe134b1ff57398e62e771b1557667f46bb75e/runs/out-17).

Each column bounds the same quantity, the number of old discard decisions that could still matter. The first two columns use whole-word proofs alone. The last two also remove orientations excluded by the paid upper pieces. The final column follows each input through the queue.

| Revision | Plan | Log intervals | Log intervals with upper pieces | Single-input paths with upper pieces |
|---|---:|---:|---:|---:|
| 5b67e51a0 | 37,313,477 | 16,545,514 | 16,424,274 | 10,485,112 |
| 52327b667 | 26,083,753 | 9,414,477 | 9,189,578 | 6,002,681 |
| d68b81af4 | 15,861,451 | 4,511,236 | 4,511,236 | **3,476,912** |

The last line uses 16 oriented inputs in 14 parts, with 147 saved outputs and at most 6,953,955 visits. These are conditional ceilings on work that could still matter. They do not validate any discard. They assume the assigned proofs, queue integrity, and the [worker's recorded iteration order](https://github.com/minormobius/agent01/blob/2f011b35d5773518a836233d52ccfa8b77f6bf2b/seven/lab/corner_box.cpp#L157-L162).

1. Choose the maximum absolute height first, orient it positive and order its two neighbours as in the worker symmetry test. In each open upper product retain every rotation and reversal in which coordinate zero can exceed 15/16. Earlier capped positions cannot be the maximum. The surviving words have only positive far quarters. Include ties between neighbours. This second filter is useful at the two earlier checkpoints.
2. For parts without depth stops, a new time slice visits the surviving subsequence in order. With N original inputs, n in this slice and f finished after the first j positions, exactly j − (f − (N−n)) of this prefix survive. Between successive reports charge **every visit** if any possible active position could have been processed. Keep every possible successor rank in that interval. Charge an ambiguous tail, widen to all positions if an entire intermediate slice went unreported, and fall back to the original part bound wherever depth stops occurred. No inference uses elapsed seconds or visits per second.
3. To tighten that estimate, keep the **largest cumulative charge per possible rank** for each input. Suppose q through j describe the block just processed (positions q+1,…,j), and the retained prefix grew from s to h. If position p in this block survives, its next rank is between max(s+1,h−(j−p)) and min(h,s+p−q). This counts how many earlier and later survivors can fit. Each root with a saved output must stay in every pass. Thus those preceding and following the tracked root also constrain its possible rank. Count a report spanning two passes once on each possible path. A root from the old suffix can only reappear after the retained prefix. At a missing pass allow all ranks and the full increment. Take a maximum over paths before adding the per-input bounds. This cannot undercharge a real path even if the maximizing paths for different roots are incompatible.
4. Independently, at each depth the deeper saved leaves require at least the ceiling of their total binary-tree mass in units of one subtree there. This bounds the splits in each inactive root from below. Take the minimum of these visit bounds per part. For active roots I, saved leaves L, parked leaves O and visits V, the discard count is (V+I−L−O)/2. Round an upper bound down. [Small exhaustive checks](test_route.py) covered 1,446 binary trees and 161,616 truncated or partially logged single-root scenarios, each tested both at an item boundary and interrupted inside the last item.

## Direct route, independent of the worker discards

[grid.py](grid.py) uses the determinant's edge projections and interval half-angle evaluations at 50 decimal digits. It clamps infeasible angle corners and keeps [0,π] at a possible pole. For a nonpolar edge the cosine extrema occur at corners, edge stationary points or the origin. I formed the largest word under all 28 relabellings and counted each starting cell exactly once. The intersection of the two plans must be subtracted. These are **assignments**.

| Pin | Assigned words | Assigned starting cells | Open words | Exported upper products |
|---|---:|---:|---:|---:|
| 87babb72a | 25,608 | 132,572 | 21 | — |
| 5b67e51a0 | 25,615 | 132,596 | 14 | 23 |
| 52327b667 | 25,620 | 132,627 | 9 | 10 |
| d68b81af4 | 25,624 | 132,647 | 5 | 5 |

At the last pin, the outstanding words are 7575335, 7575435, 7575445, 7575755 and 7657575 with multiplicities 2, 4, 2, 3 and 7. My export has SHA-256 `4daabe809c5b68fc8d2842262beb3a8cadc51eaef020e7f6bfe8e59607f59569`. The 18 original cells that do not have whole proofs have 12 upper branches. Four are paid and three reduce by closed containment to previously retained branches, leaving five.

### Why the cuts cover the claims

* [inventory.py](inventory.py) recovers 11,732 of 16,384 half-cube products after longitude and 450 symmetry classes. In the three-quarter cube it finds 225,428 products and 8,260 classes. The 531 restricted words are exactly the far part of the 542 missing at 7e999f294. Both 64-cell grids tile their closed intervals without a gap. Clipping **every** coordinate commutes with every relabelling.
* Both signs reaching 1/4, 1/2 or 3/4 select 20,212, 12,375 or 1,918 classes respectively. The opposite-neighbour test selects 8,842. None remain unassigned. An actual height on a cell wall must survive **both** incident digit choices. At d68b81af4 there is no pair of surviving oriented words differing only by 4 ↔ 5 or 6 ↔ 7. This independently excludes equality at 1/4 and 3/4. The latter exclusion already follows at 1b32e6e30.
* [bands.py](bands.py) assigns a closed product to each first position reaching a band's lower endpoint. Earlier positions may tie there. It checks all endpoints under the dihedral group, including both branches of the reflected quadruples. For 7674434 at level 29 one needs the additional swapped ordering. At level 30 the common product includes both remote signs, so reflection works even for the mixed word. The common test took 134,431 visits.
* Marking eligible poles in the fixed 50 gives 31 marks and 20 free words. For 4357 the only orientations are 7543575 and 7643575. The last neighbour can be capped at 1/2 and the first retains [.46,.54]. I checked the [.99,.999] hulls including reflected ties separately. At an exact pole the neighbours are fixed at half-height and jump allocation is retained. In the open nonpolar branch at positive x, y ≥ 1/2 gives T ≥ 0 and a lower bound on longitude from (x_min,1/2). For y ≤ 1/2, T ≤ T(x_min,1/2) and longitude ≤ π/2. Both apply at equality. The regular bit excludes x = 1 from this branch. Negating both heights reverses T and preserves longitude.
* [geometry.py](geometry.py) found a minimum excess over 2π of 0.00121001895 radians on the 16 longitude slices. For the strongest chord bound I checked xz − √((1−x²)(1−z²)) > 5/8 by rational squaring at (29/32,.897), (.986,3/4) and (15/16,.858). The four signed exclusions cover the complementary cases. At the shared ray the two transverse unit directions have angle π−θ. Thus u·v = (1−3 cos θ)/4, squared chord < 3/4 and θ > 120° for every maximum and each steep partner two positions away. In a double, both exterior neighbours exceed 1/4, cancelling the two remote lower bounds of −1/4 in the sum. Up to .986 the partner exceeds .858. Above .986 both neighbours of the maximum exceed .34 by the determinant. In a triple all heights exceed 1/4. Thus Σt > 2.0455 and Σt² > 1.8. The smallest square subtotal used is (15/16)² + .858² + 3/16 = 1.80257025. A short chord alone is allowed by the local rule.

### Arithmetic and replay scope

[cones.py](cones.py) independently enumerates extrema on the active normal constraints and rectangle faces. For −1 < c < 1 the derivatives of p² in x,y,c have signs x+cy, y+cx and their product. They are nonnegative on the feasible sector. On a binding normal ray p equals the larger projection. Trace that ray to a coordinate endpoint, cosine endpoint or zero. At c = −1 the projections coincide and at c = 1 they are opposite, with unbounded maximum speed. This recovers the two support bounds including the limiting-direction corrections. Of 35,280 boxes, 23,288 were feasible. All 93,152 scaled tests against the [compiled implementation](bounds.cpp) retained the exact extrema. Of 21,496 rescalings, 12,384 gave finite upper speeds, including the worst unit height. Homogeneity acts on both projections and transverse speed together. Cosine stays fixed.

For λ = p/4 the affine correction remains outside the speed-weight minimum. Subtracting ceil(p|a|d/64) and restoring floor(pb/4) errs downward by less than two millionths **per paired rounding**. I checked 82,620 signed cases. The code rescales the credit once outside the walk and uses the same multiplier at both fold endpoints.

**What I replayed.** The interval searches use the owners’ C++ engine. I independently rebuilt the grids, hulls, assignments, relevant symmetries, analytic checks and queue bounds. The same chain sources and headers occur at the last four pins. My checks include the 650 central classes before longitude filtering, the 30 pole-pair and 1,176 one-pole products and both collars, the 531 restricted cases, both extensions on the fixed 54, all 20 near .999, 13 near .99, the three chord bounds, and the band and upper tests below.

The 26 multiple-steep words split into 63 tests at level 29 and 55 at level 30. With 20 near .999 that gives 138 tests and 685,116 visits exactly. For the final upper band I matched the 40 whole-word products and four partially assigned products against the replay batches. The four partial proofs alone took 66,488 visits. Earlier partial proofs became whole-word evidence only where the labels and boxes match. Together with the 12 containments and five open products, these account for the 61 marked positions on the 25 words using this split. Word 22196 uses a separate whole-word proof.

[tail.py](tail.py) passed 29 additional whole words at d68b81af4, covering the 24 single-steep words, four exceptions to the fixed 50 and 22196. The table stages and 40 chain calls used 570,321 chain visits, maximum depth 57. Taken together, this checks the assigned pieces for the full 54-word set left at 8b41f05cf. All five remaining products are **unproved here**. I found no counterexample.

**What remains.** I did not replay the entire payment inventory for the other 25,575 words or verify the interval engine formally. The historical ceiling assumes that earlier coverage. The direct five-product endpoint list is exact for the recorded assignments. To make a global claim one still needs both a successful combined replay and coverage of the five outstanding products, or an independent argument that no counterexample lies there.

## Reproduction

From this directory in a clone with the listed commits available, run `bash audit.sh quick` for the inventories, exact comparisons, log analysis and finite controls. Run `bash audit.sh signed` to include the expensive payment tests. Both use fresh temporary directories. The signed command follows the incremental upper runs. [extras.py](extras.py) verifies label, target and every endpoint before crediting a previous partial replay to a whole-word assignment. See [results.txt](results.txt) for the totals. Python 3.12.14, mpmath 1.3.0, GCC 14.2, signed overflow trapping. Leave assertions enabled. For a shallow clone fetch missing pins first from this repository.

```sh
git fetch --no-tags --depth=1 --filter=blob:none origin $(cut -f2 pins.tsv) 1d1fe134b1ff57398e62e771b1557667f46bb75e
bash audit.sh quick
OMP_NUM_THREADS=2 bash audit.sh signed
```
