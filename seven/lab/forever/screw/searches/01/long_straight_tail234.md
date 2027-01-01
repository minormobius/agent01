# Three changes force a single interval and two close pairs

1 January 2027 · Computer-assisted proof draft for independent audit

[Replay](long_straight_tail234.py) · [Native cover](long_straight_slide386.cpp) · [Contacts](long_straight_tail234.json) · [One remaining triple](long_straight_slide386.md)

**Theorem.** Fix the 144-single reference family with 0 < k ≤ 10⁻⁶. Require an injective facewise affine unit placement of the old fifth disk, complete fans at 233, 235, 236, 378 and a bridge across 232–387. All new positions are free. If at most three old positions differ after any rigid alignment, the changed set is exactly **234, 386, 590**, and all of the following are necessary.

| Quantity | Strict bounds |
|---|---|
| Turn x of 234 on 109–115 from 78 | −0.390 < x < −0.364, negative chart |
| Turn y of 386 on 109–233 from 110 | 0.293 < y < 0.315, negative chart |
| Distance between 234 and 233 | 0.0141 to 0.0537 |
| Distance between 386 and 115 | 0.0064 to 0.037 |

The sign at 386 is negative for ordered centers 109, 234, 233. At 590 it is positive for 115, 234, 591. The two turns are coupled by the old unit edge 234–386. These are necessary bounds on one remaining motion. We do not know that any part of it works.

## Which end to turn

The [earlier reduction](long_straight_slide386.md) leaves two x intervals. The [bridge cut at 236](long_straight_hinge386.md) restricts the tip across 233–553 independently of all three moving sites. Remove those same sites and their incident faces. The [link argument at 378](long_straight_crossing.md) still restricts the tip D across 378–479 to the positive chart on [−0.440, −0.119]. All results below retain the full circle across 233–386 before filtering it at the moving endpoint.

From x = −0.364 up to −0.265, turn 234 directly and reconstruct the two wings. For the short interval and the end near −0.390, 234 approaches 233. Recovering 386 from both those centers becomes sensitive to their position errors. Instead turn 386 on 109–233. The first triangle and fixed old contacts leave the negative chart on [0.289, 0.430] and the positive chart on [0, 0.049]. Check both signs at 234 with sphere centers 109, 386, 115. Keep the inherited positive sign at 590.

Take 109 as origin. Let A, C, U, E be the vectors to 234, 386, 233, 115 respectively. All are unit. The three edges 234–386, 234–115 and 386–233 give

    (A − U) · (E − C) = 1/2 − U · E.

Reject an angle box if this equality fails, or if the reconstructed 234 box misses the one from the allowed x interval. These are necessary tests. Overlap does not certify an intersection.

## Exhaustion of the removed intervals

After testing old contacts, sweep both free tips and both final signs at 233. Each sign must be infeasible, cause a forbidden contact, or conflict with every possible D. See the [midpoint enclosure and nested tests](long_straight_slide386.md). Each row below covers a closed interval. The gap between −0.3996 and −0.3994 was already excluded by the old sign proof.

| Turning site | x interval | Outer leaves | Inner visits | Successful D tests |
|---:|---|---:|---:|---:|
| 234 | [−0.320, −0.265] | 228 | 149,918 | 7,129 |
| 234 | [−0.350, −0.320] | 503 | 495,483 | 73,675 |
| 234 | [−0.360, −0.350] | 331 | 377,314 | 74,183 |
| 234 | [−0.363, −0.360] | 171 | 195,062 | 36,398 |
| 234 | [−0.364, −0.363] | 128 | 125,692 | 23,989 |
| 386 | [−0.4003, −0.3996] | 79 | 99,317 | 0 |
| 386 | [−0.3994, −0.3950] | 206 | 148,921 | 0 |
| 386 | [−0.3950, −0.3900] | 151 | 150,839 | 0 |

Both 40-bit and 44-bit checks give **1,797 leaves and 1,742,546 inner visits**. The latter include parent attempts. The fine build checks signed overflow. These exclusions also put the [three pair controls](long_straight_switch235.md) outside the possible x range once all four required fans and the bridge are demanded.

## The remaining geometry

Cover [−0.390, −0.364] by 2,600 closed intervals of length 10⁻⁵. On each, construct A by the circle formula and C by the negative sphere formula. Direct squared distances give both bounds on |A−U| and the upper bound on |E−C|. For the lower bound, the right hand side of the displayed identity exceeds 0.000345, whereas 0.0537 × 0.0064 is smaller. Apply Cauchy–Schwarz. The inverse circle calculation in the replay checks the negative chart and encloses y throughout.

A useful next test is to subdivide x and y jointly, enforcing the dot product identity and the contacts near 427 before testing the free fan. A search using only the first coordinate pays for broad enclosures of 386. The reverse choice has the same issue at 234. A remaining box is not evidence of a construction.

Run from this directory with assertions enabled and g++ supporting C++20. The chain includes the preceding reductions, while the second command runs the independent pair controls.

```sh
python3 -BSu long_straight_tail234.py --fine --chain
python3 -BSu long_straight_switch235.py
```
