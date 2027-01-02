# Seven old changes for three stars

2 January 2027 · Computer-assisted proof for independent audit

[Previous classification](long_straight_six413.md) · [Verifier](long_straight_seven413.py) · [Two-wing projection](long_straight_seven413.cpp) · [One-wing projection](long_straight_six413.cpp) · [Full-disk bound](long_straight_twenty322.md)

For either of the fifth disks under [322 or 317](long_straight_gain322.md), for all 0 < k ≤ 10⁻⁶, compare positions after any rigid alignment. Let H be the 112-label region of the previous classification together with label 470. Let J be H with every label of the five A triples removed.

| Complete stars required | Region counted | Old positions that must change |
|---|---:|---:|
| 568 and 569 | J, 103 labels | **at least 4** |
| 413, 568 and 569 | H, 113 labels | **at least 7** |

All other positions may change. The only geometric requirements are an injective facewise affine unit placement of the fifth disk and the indicated complete stars. There is no requirement to retain any of the sixth-ring positions. These are local lower bounds. No upper bound of seven or of four is assumed for a general solution.

## Why it suffices to eliminate seven triples

The [three-center proof](long_straight_six413.md) already forces six changes among 93 positions. If only six change in H, the extra twenty are fixed. Its screen reduces the changed set to one A triple and one B triple. J omits all ten labels occurring in the A triples. Thus only the B triple changes in J.

For the two-center result alone, the 58-label right region R already requires three changes. If there were only three in J, they would all lie in R. The verifier now runs the right requirements alone using 535 implications supported entirely in J minus 470. The 303 calls leave precisely the same seven B triples. This calculation uses no star at 413.

We show that even allowing arbitrary changes outside J, **none** of the seven triples can be the only changes in J. This proves both assertions. In particular no addition of costs on overlapping regions is needed. The left triple may vary without affecting any of the following exclusions.

## Four short exclusions

Use the old-pair projection, contact tests and free fan covers of the [previous argument](long_straight_six413.md). When a site moves with three noncollinear neighbors fixed, it must be the reflection through their plane. Tighten its enclosure three times by [the sphere identity](long_straight_fiveofsix.py). For point m+e at unit distance from anchor a, the equation is 2(m−a)·e = 1−|m−a|²−|e|². The three rows determine e up to the bounded scalar |e|². Intersect with the existing enclosure at each step.

* **313,534,535.** Reflect 313 through 206,207,415. Turn 535 about 207–314 and try both roots for 534 about 207,535,313. No old placement remains, with 15 terminal exclusions.
* **534,572,573.** Reflect 534 through 207,313,535. Turn 572 about 202–308 and try both roots for 573 about 202,572,309. Again no old placement remains, with 75 terminal exclusions.
* **314,534,535.** Reflect 314 through 207,208,536. Turn 534 about 207–313 and attempt 535 from 207,534,314. After 29 discarded leaves, 247 grid intervals survive inside the positive chart [−77,170] in units of 1/2048. Erase 535. Use the 569 fan in two boxes for the old turn, split at zero. Both close in 7746 product visits in total.
* **343,407,465.** Delete every contact using any of these sites from the 568 list. The free fan exclusion still closes in 5672 product visits.

In the first two cases subdivision can reach width 1/32768. An unresolved old root retains the relevant interval. An empty projection requires every branch to close.

## Three turns with two attached sites

The last three triples each have a central old site a turning about fixed edge oj from its reference position. Site b is a unit sphere root from o,a,k. Site c is a root from j,a,l. This accounts for the five affected triangles oja, oab, okb, jac, jlc. For each central angle the old test includes both signs at both b and c.

| a | o,j | b,k | c,l | Necessary turn | Fan tested | Band width |
|---:|---|---|---|---|---:|---:|
| 313 | 206,207 | 415,312 | 534,535 | [−76,131] | 569 | 16 |
| 344 | 177,176 | 407,343 | 568,569 | [−5,23] | 569 | 4 |
| 345 | 175,176 | 566,567 | 569,568 | [−6,97] | 568 | 16 |

Cover both charts of the entire circle. First test the central triangle against fixed old faces. Discard each sign at b if its two triangles already force a contact. For every branch still possible test both roots at c and all relevant contacts of the corresponding two triangles with fixed faces and with the other changed faces. The [sphere routine](long_straight_refine.hpp) distinguishes an impossible distance from unresolved root coordinates. Only the impossible distance rules out both roots directly.

Subdivide down to 1/2048. All surviving cells lie in the **positive** chart in the indicated ranges, in those units. In every surviving branch the sign at c is **negative**. Now forget b completely. Cover the entire indicated angle range in the stated band widths starting separately at the lower endpoint and at zero, clipping the last band on each side. Reconstruct the negative c root over each band and run the [complete three-angle fan test](long_straight_free311.md) without contacts involving b. Both new bridge tips, the first interior turn and both last roots remain free in the test.

| a | Old leaves discarded | Old cells kept | Bands | Fan product visits |
|---:|---:|---:|---:|---:|
| 313 | 40 | 207 | 14 | 42442 |
| 344 | 40 | 28 | 8 | 36186 |
| 345 | 54 | 103 | 8 | 36978 |

Every band closes. Together the seven exclusions remove all 35 combinations in the six-change screen.

## Replay and next question

Run with assertions enabled. Both 40 and 44 fractional bits give the same counts. The command includes the earlier local screen and the positive controls at 409 and 463. The 44-bit build uses overflow trapping.

    python3 -BSu long_straight_seven413.py --fine

The next construction target is a four-position repair at 568 and 569 with a common bridge. A successful repair would still have to coexist with the [three-position construction at 413](long_straight_attain413.py). This is independent of the problem of extending the whole plane.

## The next four-change screen

[Enumeration](long_straight_choices568.py) · [Pin witnesses, 41 intermediate sets and 27 survivors](long_straight_choices568.json)

Enlarge J by the 32 labels outside J in the additional pin witnesses. If only four of these **135** positions change while completing 568 and 569, all four changes occur in J by the theorem. The following screen leaves **27 possible sets** on each disk.

1. Loop over all 4,421,275 four-element subsets of J. Keep those satisfying the five right requirements of the preceding proof and all its pin implications supported in J, including the test at 313. There are 251. This enumeration includes supersets of each B triple because a fourth movement could undo a geometric exclusion.
2. Check 36 more pins with the additional fixed anchors. This leaves 41. The data lists these intermediate sets for comparison.
3. In every geometric test above, leave **559 and 603** free in addition to the A sites. Neither occurs in any B triple. The verifier removes both labels from the faces used in the projections and checks the fan supports too. This eliminates every B triple joined to either 559 or 603, removing 14 of the 41 sets. The checker verifies the final list under the key remaining.

The 27 survivors comprise 15 pairs of disjoint edges, seven connected four-site sets and five triples with an isolated site, by adjacency in the fifth disk. They are necessary candidates only. A useful next search is the connected set 345,566,568,569. Turn 345 about 175–176, taking both sphere roots for 566 about 175,345,567. Turn 569 about 176–345 and recover 568 from 176,569,344. The two new fans must share a tip on 568–569. A successful sample still needs a full incidence and separation check.

    python3 -BSu long_straight_choices568.py --fine
