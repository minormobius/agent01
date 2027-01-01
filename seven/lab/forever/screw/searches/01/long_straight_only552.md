# Which two old vertices must move to close 235 and 236?

1 January 2027 · Computer-assisted proof draft for independent audit

[Standalone replay](long_straight_only552.py) · [Moving bridges](long_straight_turn588.py) · [Contact data](long_straight_turn588.json) · [Integer kernel](long_straight_turn588.cpp) · [Seven-center replay](long_straight_drop567.py)

Fix any [common fifth disk](long_straight_all147.md), 0 < k ≤ 10⁻⁶. Count changes of its 617 labeled old positions after any rigid alignment. Every new vertex is free.

**Theorem.** For an injective unit placement of the abstract fifth disk with full stars at 235 and 236, the minimum number of changed old positions is two. The only pair attaining this minimum is **552 and 553**. The positions they take need not be unique.

The striking feature is where the change has to happen. The two vertices sit on the boundary path 232–552–553–233. Both are neighbors of 110. The intervening edge 588–589 between the two stars being completed is a tempting place to turn the disk. Every turn there fails if the other old positions stay fixed.

## Reduction to the four pairs

The [original crossing](long_straight_pair6.md) forces at least one change among 43 labels. The [two-site construction](long_straight_twomove.py) exhibits 552 and 553 moving, with both stars complete. It also excludes a single change. For any choice of two changes apply the [pinning rules](long_straight_cost6.py). Four fixed noncoplanar neighbors determine a vertex. Three noncollinear ones suffice when reflection would cause a certified crossing. Each such inference records the labels of the neighbors and of the crossing used.

The standalone replay needs only the 235/236 crossing and the old disk. It checks 8,240 noncoplanarity rules and 242 additional reflection rules. The exhaustive search takes 86 nodes and leaves 24 candidate pairs. For twenty, fixing the other 615 old positions forces a reflection at one changed label and at most two choices at the other. The [discrete check](long_straight_pairfour.py) rules them out. Only one of those cases needs a new fan test, namely the positive root at 386 after reflecting 234. The test uses just 235 and 236.

| Remaining pair | Result |
|---|---|
| 552, 553 | [Explicit construction](long_straight_pairsix.md#a-sharp-repair) |
| 588, 589 | Excluded below with both bridges moving |
| 590, 591 | [The surviving root at 590 forces a crossing](long_straight_turn590.md) |
| 592, 593 | [Two projections of the old turn force a crossing](long_straight_turn592.md) |

## The two moving bridges

The exclusion for 588 and 589 works with just the following 44 fixed labels. All other old positions may vary.

    58 69 70 77 78 80 81 109 110 111 112 115 116 117 123 124 125 126
    127 128 159 160 161 232 233 234 235 236 237 238 239 240 362 378
    386 387 388 391 552 553 590 591 592 593

Let h and k' be the signed half-angle parameters in thousandths for 588 around 116–235 and 589 around 116–236 respectively. Each uses the original position as zero on chart +. First test each old triangle against reference faces avoiding both moving labels. The two filters take seven and eleven leaves respectively. At every retained angle solve for the neighboring old position using the [two-root formula](long_straight_turn590.md#why-the-neighboring-root-matters). Take x from 116 to the other fixed center, and y from 116 to the current moving vertex. This order determines the sign.

| Turning site | Solved site | Intervals excluded for both roots, by chart, sign, range | Leaves | Root excluded on the surviving chart |
|---|---|---|---|---|
| 588 | 589 | (−,+,388–391), (+,+,777–850), (+,+,2–702) | 1, 6, 36 | negative |
| 589 | 588 | (−,−,230–649), (+,+,48–90), (+,−,45–774) | 7, 2, 38 | positive |

The one-root checks cover the full original positive-chart intervals containing zero. Both old parameters must be on chart + in [−45,2]. The 589 position uses the positive root given 588. The 588 position uses the negative root given 589.

For each star, divide the motion of its own old vertex into intervals of width at most 5, retaining the full range of the other old vertex. Filter both possible new bridges as in the [original crossing proof](long_straight_pair6.md). This gives the following outer bounds on the two moving bridges.

| Edge | Candidate arcs by chart, sign, range |
|---|---|
| 235–588 | (−,−,285–485), (+,−,0–16), (+,+,495–780) |
| 236–589 | (−,+,465–640), (+,−,545–910), (+,+,0–110) |

The kernel now follows a single old turn, solving the other old position at every box. It switches which position it solves when passing between the two centers.

1. At 236, exclude the first and third arcs and the part 545–715 of the middle one, against every candidate arc on 236–388. On the remainder also exclude k' from −45 to −10 in three pieces with cuts at −20 and −12. This gives **k' in [−10,2]** and only (+,−,715–910) on 236–589.
2. With k' in this range, if h is in [−45,−12], interval evaluation gives squared distance between 588 and 589 at least **1.000570**. The two sites must be a unit apart. Therefore h lies in [−12,2].
3. At 235, now using h, exclude the two positive-chart arcs against every candidate arc on 235–591. This leaves (−,−,285–485) on 235–588.
4. Over this same h range, every product of the two surviving bridge arcs forces closed contact between triangles with disjoint labels.

The first and third steps allow infeasibility by the dot product, an early contact using only old vertices and the two trial tips, or a contact for each of the two final roots. A double root is included. The last step uses only the six edge against triangle tests between the two bridges.

| Grid | Task | Initial boxes | Visits | Infeasible | Early contact | Both last roots |
|---|---|---:|---:|---:|---:|---:|
| 2⁻⁴⁰ | 236 | 45 | 236,779 | 24 | 7,632 | 110,756 |
| | 235 | 12 | 184,942 | 95 | 17,634 | 74,748 |
| | Crossing | 2 | 7,532 | 0 | 3,767 | 0 |
| 2⁻⁴⁴ | 236 | 45 | 236,971 | 24 | 7,632 | 110,852 |
| | 235 | 12 | 184,948 | 95 | 17,637 | 74,748 |
| | Crossing | 2 | 7,532 | 0 | 3,767 | 0 |

Both grids use the same integer interval method. The fine grid includes signed overflow traps. Independent mathematical audit remains open.

## Consequences for six old changes

The new 44-label restriction also avoids all [eight surviving quartets](long_straight_turn551.md). Consequently 16 possible sets of six old changes at the seven centers fall to eight. One more falls by a separate argument.

In the [check at 311 and 344](long_straight_drop567.py), drop every use of 567 from the joint rows at 311 in the proof already omitting 345, 566 and 569. Four contact rectangles exclude the two short arcs on 311–531. Keep the full arcs (−,−,328–1000) and (+,+,728–1000). The existing [projection at 344](long_straight_pairsix.py) onto 344–407 avoids all four old labels. Each of the two wider arcs crosses that projection in three rectangles. The resulting restriction uses 33 fixed labels, none of 345, 552, 553, 566, 567 or 569.

Thus for **235, 236, 291, 292, 311, 344 and 345** complete, a six-change repair must change **552 and 553** plus one of just seven quartets.

    344 407 568 569       346 405 566 567
    530 531 566 567       532 533 566 567       532 533 568 569
    566 567 568 569       345 566 568 569

Dropping 292 adds three possibilities, combining 292 and 385 with one of (530,531), (532,533), (568,569) alongside 552 and 553. The earlier [lower bound of six](long_straight_pairsix.md) still applies. These are necessary choices of labels. No feasibility claim is made for them. The scope is the stated fifth-disk family and change budget. A different disk or a larger refit could avoid these restrictions.

## Replay

Use the [disk prerequisites](long_straight_disk5.md) and a C++20 compiler. The standalone pair check and the cumulative seven-center check are separate entry points.

    python3 -BS long_straight_only552.py
    python3 -BS long_straight_drop567.py

To repeat just the new kernel control at higher precision, with the disk reconstructed from source, run

    python3 -BS -c 'from long_straight_turn588 import *; force588(*together(*complete(*repair(*start()))), fine=True)'

The next common test is the turn of 568 and 569 against the 311/344 crossing. It appears in four of the seven quartets.
