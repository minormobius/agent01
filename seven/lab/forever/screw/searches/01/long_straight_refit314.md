# Two old changes buy three more stars

1 January 2027 · Computer-assisted construction and local lower bound for audit

[Replay](long_straight_refit314.py) · [Turn data](long_straight_refit314.json) · [Pin witnesses](long_straight_pins429.json) · [Previous sheets](long_straight_relay311.md) · [Bare fifth-disk minimum](long_straight_single311.md)

On **both** previous sheets and for every 0 < k ≤ 10⁻⁶, retain the entire labelled complex, including all 385 bridges and all completed stars. Complete **383, 484 and 485** simultaneously by changing just **two** of the first 617 positions and refitting part of the sixth ring. Two is optimal by the disjoint [free-tip exclusions](long_straight_free311.md) for 383 and 484 alone.

| Before | Sixth-ring completions | Total full stars | Vertices | Unit edges | Faces | Faces short of disk six |
|---|---:|---:|---:|---:|---:|---:|
| 311 | 145 + 169 = **314** | 546 | 1485 | 3513 | 2029 | 211 |
| 302 | 145 + 160 = **305** | 537 | 1467 | 3468 | 2002 | 238 |

## Exact construction

Reflect 439 in the plane of 99, 282, 438 and 484 in the plane of 144, 258, 485. Each plane contains every old neighbor of the site being moved, so all old distances required by edges are preserved. The [refit routine](long_straight_relay311.py) evaluates all bridge turns on the new disk before rebuilding or adding any fan. The B, S and D rows have the same meaning as in the previous replay. Turns use signed hundred-millionths. Every sphere sign is explicit.

* For 484 and 485, turn 663, 664, 831 and 942 and refit 258, 259 and 398. These two new fans share 664.
* The search around 383 repeatedly stalled at 548. Candidate placements there ran into the bridge shared by 289 and 379. Solve for that bridge and both fans too, even though they are separated from 383 in boundary order. On the second sheet extend the refit through 549, 283 and 384. The floating search sampled successive bridges and sphere roots along each path, then tested combinations across paths. Only the final exact rows enter the proof.

The first sheet moves 29 existing labels, including two old vertices, 11 tips, six single and ten double final points. The second moves 36, comprising two old vertices, 13 tips, seven single and fourteen double final points. Both add six vertices. The verifier checks which original positions change, all changed or new pairs, and the rooted incidence structure in the sixth disk. The full audit includes unchanged pairs and the [rescaled fold test](long_straight_audit145.py).

| Sheet | Affected pairs | Overlapping affected boxes | All face pairs | All overlapping boxes | Fine partitions |
|---|---:|---:|---:|---:|---:|
| 314 | 102153 | 801 | 2057406 | 32631 | 48474 |
| 305 | 120231 | 934 | 2003001 | 31919 | 47543 |

## What blocks the analogous repair at 429?

Measure changes from the 311 or 302 input, after any rigid alignment. Allow arbitrary changes outside a specified set R of 77 old labels, including complete freedom to rebuild every new triangle. To have **429, 333, 334 and 337** all complete requires at least **two** changes inside R. If exactly two, the following tests leave only the pairs 522 with 523 and 558 with 559.

1. The original three-angle exclusion at 429 uses just 23 old positions in R. Among subsets of R of size at most two, 1518 meet those positions. For every site moved, each independent four-neighbor pin must lose at least one anchor. Each listed three-neighbor pin forces a reflection if the anchors are unchanged. The reflected point makes an old edge pierce an old face, so at least one other label used by the pin must also change. This leaves 27 subsets.
2. If 558 alone moves among its three anchors and the labels of the triple test, its new location must equal the position *before* the earlier [reflection](long_straight_eightattained.py). Indeed 183, 337 and 559 are the same points throughout the construction. The old and current solutions are distinct, and three noncollinear centers admit at most two solutions. Use the original enclosures to avoid doubling the interval error.
3. At this position [the triple obstruction](long_straight_triad334.md) comes back. The replay drops every contact involving 508, 509, 512 or 513 and allows the entire second circle at 333. It verifies all remaining contact rows on the 46-label support and repeats the joint cover for the case where 420 is also reflected through 219, 325, 326. Both covers succeed. Only the two indicated subsets survive.

The 21-label free-tip support at 383, the 21-label one at 484 and R are pairwise disjoint. Requiring 383, 429 and 484 with 333, 334 and 337 therefore costs **at least four** old changes. For the three targets on their own, three were sufficient. The new sheets change nothing in R, so the local restriction at 429 persists on both.

Run `python3 -BSu long_straight_refit314.py --fine --audit` here with assertions enabled. Omit `--fine` to use 40 instead of 44 binary fractional bits for the exclusion covers. These are partial sixth disks and restrictions on repairs of specified reference families. They neither establish a repeatable extension nor exclude different fifth disks.
