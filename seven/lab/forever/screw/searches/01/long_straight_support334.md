# At the new bounds, sixteen possible triples near 334

1 January 2027 · Computer-assisted proof draft for independent audit

[Verifier](long_straight_support334.py) · [Elimination trees and triples](long_straight_support334.json) · [Eight and six](long_straight_product523.md) · [Other budgets](long_straight_refitfive.md)

Suppose a complete sixth disk attains either lower bound, **eight changes from the original 144** or **six from the second 144**. As before, 0 < k ≤ 10⁻⁶, the comparison follows any rigid alignment and the sixth-ring vertices are free. Exactly three of the [91 positions near 334](long_straight_last334.md) must move. At most **16 triples** are possible there. Each admits a description by one old circle parameter and at most four sphere-sign choices. These are candidate supports. Their feasibility is open.

## Equality fixes additional anchors

At equality the remaining five or three changes must all lie in the corresponding disjoint set. Ignore the entire 144-label union used to filter the original five, the 105-label set for the other three and all differences between the reference positions. This leaves 470 available labels, including the 91. Every available label outside the 91 stays fixed. This last conclusion uses equality in the total budget. It does not follow from a local budget of three alone.

Use the two original [triple obstructions](long_straight_triad334.md) and the versions omitting 520–521, 558–559 or 508–509 and 512–513. Each requires a mark in its dependency set. Apply all four-anchor tests within the available labels and the earlier pin witnesses. Marking 420 or 558 needs another mark in the initial 64. After two marks require a third in the 91. For the 40 previously eliminated pairs, a third mark must hit a label the pair proof used. Use the double-reflection proof for 420 and 558 in the same way.

Branch on an unmet requirement, trying each possible mark up to three. This visits **1,484 states** and leaves **108 triples**. For 79, the [stored trees](long_straight_support334.json) exclude the old placement. A site with three fixed anchors has to reflect if it changes. When a resolved site gives a third anchor for another, take every available sphere sign. Each tree ends at an impossible sphere intersection or a strict edge–face crossing on resolved sites. Every label used belongs to the available set.

## Three free-fan tests remove twelve more

Use the [two-fan checker](long_straight_triad334.cpp) with extra contacts from the [523 product](long_straight_product523.json). Each row below is a new interval cover after deletion of the specified positions. The first column counts labels actually read in the fan check. The final column counts triples eliminated among the 29. The middle columns are terminal counts on both grids.

| Test | Fixed | 333 | 334 | Third center | Negative 334 | Positive 334 | Negative 326 | Removed |
|---|---:|---:|---:|---|---:|---:|---:|---:|
| A | 42 | 217 | 524 | 326 in 790 | 614 | 24 | | 6 |
| B | 46 | 181 | 482 | 337 in 12 then 5,539 | 523 | 28 | | 5 |
| C | 49 | 2,094 | 499 | 326 in 1,478 | 78 | 24 | 193 | 1 |

* A erases 170, 351, 352, 611, 612, 613, 558, 559, 508, 509, 331, 410, 524, 332, 522 and 525.
* B reflects 420 across its three fixed anchors and erases 508, 509, 512, 513, 510, 511, 524, 525, 612 and 613.
* C reflects 420 and erases 558 and 559. The extra negative chart at 326 is tested against 333 as in the [double-reflection case](long_straight_last334.md).

A and B leave the second 333 tip entirely free. All three reproject every fan after the modifications. In particular B and C only apply when 420 must move and all three of its anchors stay fixed.

## The seventeenth triple fails on one bridge

For 335, 560, 561 the anchors 185, 186 and 520 force 335 to reflect. Include the additional fixed vertex numbered 91, which supplies the face (90,91,211). Turn 560 about 334–186 from 187 and recover 561 from the ordered unit spheres about 186, 335, 560. The [old-turn checker](long_straight_last334.cpp) leaves only T+[0.712,0.716], allowing either sign for 561. It uses 58 leaves. Throughout that interval no bridge across 333–429 survives, even ignoring 561. This takes 34 visits.

The old turn is genuine. Take 0.714 and the positive root for 561 after reflecting 335. All three positions change. The control verifies 4,220 affected pairs, including 148 overlapping boxes.

## One angle per surviving triple

The verifier prints the exact recipe for each of the sixteen. Eight consist of one center with two moving neighbors. Rotate the center from its reference position around the edge between its two fixed anchors. Recover each neighbor with at most two sphere choices. The other eight require a reflection of 420 or 558 and a separate adjacent pair. Rotate one member of the pair about its two fixed anchors and recover the other by spheres.

Each sphere recovery has centers u, v, t with both v and t unit from u. Coincidence violates injectivity. If the two rays are antipodal, the only common unit point of v and t is u itself, which fails the third sphere. Otherwise the centers are noncollinear. Thus there are at most **48 one-parameter families** across these supports, counting the two sphere signs even when they agree. This count concerns the three old positions near 334 only. The remaining old repairs and the new fans have their own parameters.

Run `python3 -BSu long_straight_support334.py --fine` with assertions and a C++20 compiler. Add `--chain` to include earlier dependencies. The next test is to recompute the 520 and 523 exclusions with 558 forced to reflect. Some of their original contact rows involve 558.
