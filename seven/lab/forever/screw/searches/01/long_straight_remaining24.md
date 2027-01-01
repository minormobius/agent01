# Fourteen more exclusions from the interaction of 311 and 344

1 January 2027 · Computer-assisted proof draft for independent audit

[Previous 38 cases](long_straight_mirror314.md) · [Remaining 24](long_straight_remaining24.json) · [Initial table and orders](long_straight_boundary7.json)

For any [common fifth disk](long_straight_all147.md), 0 < k ≤ 10⁻⁶, count changed old labels in a common rigid alignment. The [seven-change lower bound](long_straight_sevenedits.md) concerns completion of the six stars 235, 236, 291, 311, 344, 345. At equality all changes lie in ring five. The following table gives the remaining possibilities. Each row requires 552–553, the triple and one partner pair. For the corresponding five-change problem with only 291, 311, 344 and 345 required, omit 552–553.

| Triple | Partner pairs |
|---|---|
| 305, 413, 542 | 530–531 |
| 311, 531, 532 | 292–385, 434–435, 550–551, 566–567, 568–569, 600–601 |
| 343, 407, 465 | 292–385, 434–435, 550–551, 566–567, 568–569, 600–601 |
| 344, 407, 568 | 292–385, 434–435, 550–551, 566–567, 600–601 |
| 345, 566, 569 | 464–465, 530–531, 532–533, 534–535 |
| 346, 405, 567 | 532–533, 568–569 |

Requiring star 292 as well as the six removes the three entries using 292–385, leaving **21**. There is no claim of feasibility. These restrictions concern a particular reference family and edit budget.

## Common argument

Each checker proves that if a specified set of old coordinates stays fixed then 311 and 344 cannot both have full stars. All other old coordinates can vary and both new fans are free. The sets are computed by taking the union of the old labels used for the unit equations and intersection tests, removing the labels enclosed over their motions. Each checker prints the resulting set. An entry in the table of candidates is removed only if it is disjoint from the fixed set, including 552–553 in the disjointness check.

Use the [bridge charts](long_straight_pair6.md) in thousandths. For a full star choose unit tips on the two boundary edges. At 311 use 531 and 532 as the other endpoints, at 344 use 568 and 407. Test both positions of the last vertex, including possible tangency. One-dimensional filters discard impossible tip arcs, then products of the arcs exclude further ranges by checking the last vertex. In each proof the remaining possibilities have this form.

| Bridge | Chart and parameter ranges |
|---|---|
| 311–531 | (−,−) from L to 1000, or (+,+) from 728 to 1000 |
| 344–407 | (−,−) from 166 to 600, or (+,+) from 638 to 1000 |

Three combinations force the two bridge triangles themselves to intersect. For the remaining combination (−,−) at 311 and (+,+) at 344 use the [whole fan at 311](long_straight_mirror314.cpp). The checker may need different contact tests for the two last roots. For a root that survives the local tests, it verifies that every point of the remaining 344–407 arc causes contact with some triangle of the fan. This removes the need to resolve the two nearly coincident tips at 344 in a separate chart.

## Moving 313, 415 and 534

[Checker](long_straight_turn313.py) · [Witnesses](long_straight_turn313.json)

Turn 313 about 206–207. The first filter leaves four arcs. Reverse the axis to solve 534 from 207, 535 and 313, negating the signed parameter. Both negative-chart arcs fail by distance. On the positive chart only the positive root of 534 needs to be kept. Its parameter at 313 lies in [−37,30]. The argument never needs 415.

Enclose 313 and 534 together for the four bridge filters in twelve bands. The two additional 311–531 arcs (−,+) [800,1000] and (+,−) [725,1000] fail locally. This leaves L = 205 after the short (+,+) ranges are also excluded. The [integer cover](long_straight_mirror314.cpp) takes the following numbers of outer visits. The extra arcs use zero leaves depending on the new bridge at 344, so their rejection applies to either chart there.

| Old turn | Extra arcs | Whole fan | Leaves needing the new bridge |
|---|---:|---:|---:|
| [−37,−20] | 194 | 533 | 40 |
| [−20,0] | 56 | 237 | 15 |
| [0,30] | 6 | 625 | 12 |

The 41 fixed positions exclude all four entries using 313–415–534, taking the counts to 34 and 29.

For positive controls set the signed parameter at 313 to −34. Both roots at 415 give valid disks changing exactly those three old coordinates. On each disk the checker constructs both stars separately and tests all 7,614 affected face pairs for each placement. All four controls pass. Thus this exclusion really concerns joint completion.

## Freeing both triples at 310 and 312

[Checker](long_straight_drop310.py)

Use the earlier [534 projection witnesses](long_straight_turn534.json), deleting tests on 310, 530, 312, 415 or 533. Two new tests on 311–531 use edge 199–305 and triangle (199,305,542). The extra (+,−) arcs [0,36] and [173,584] now fail at 311 alone in 90 visits. Here L = 328. The last product takes 95 visits, with 41 leaves blocked locally and eight needing the 344 bridge.

Only 37 fixed positions are required. This removes all four 310 entries and five of the six 312 entries. The counts are now 25 and 22.

## The remaining triple at 312 with the 568–569 pair

[Checker](long_straight_turn312.py) · [Witnesses](long_straight_turn312.json)

Turn 312 about 205–206. Solving both roots of 415 in four ranges after the circle filter leaves the signed interval [−5,16]. The negative root for 533 gives a piercing by edge 532–533 through triangle (206,207,313). Use the positive root to enclose 533 over the entire interval.

Repeat the [coupled 568 and 569 constraints](long_straight_turn568.py) with these enclosures. After testing 568 over the distant 569 arc in 292 terminal intervals, the three distance tests on their common edge take 24, 1 and 71 rectangles. This leaves 568 in [−14,69]. Round the upper endpoint out to 70. Neither 415 nor any of the other free labels is used as a fixed coordinate.

For the remaining fan tests discard all contacts using the moved triple. The [moving 568 checker](long_straight_turn588.cpp) in mode 3 covers twelve products with 13,558 visits, 20 distance failures, 1,403 early crossings and 5,362 leaves where both final roots are blocked. Again L = 328. The remaining whole-fan check takes 130 visits, of which seven terminal rectangles need the bridge at 344. These 45 fixed positions exclude the last 312 entry.

## Replay and next step

Run `python3 -BS long_straight_turn312.py` with the [disk prerequisites](long_straight_disk5.md), assertions enabled and a C++20 compiler. This starts from the original coordinates and the saved 44-case list, checks the reductions to 42 and 38 and then these three. The [earlier enumeration](long_straight_sevenedits.py) with `--candidates` checks the input list. For the fine integer grid with overflow trapping, pass `fine=True` to each reduction.

The next tests should use the opposite stars 291 and 345 to handle the repeated partners 434–435, 550–551 and 600–601. Every partner eliminated independently of the 311, 343 and 344 triples removes three cases at once.
