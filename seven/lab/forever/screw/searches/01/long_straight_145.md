# Closing 168, 169 and 170 from the other side of the disk

Starting at [142 completed stars](long_straight_142.md), one can finish the whole second path while changing only four fourth-disk positions. They are the consecutive vertices **215, 216, 217 and 218**. None belongs to the old stars at 168, 169 or 170. All previously completed stars remain complete. The result has 614 vertices, 1,455 edges, 842 faces and 230 complete stars, with 27 and 28 still unfinished.

## A sharp restricted bound

On the 142 placement suppose the only old vertices allowed to move are 215, 216 and 217. All fifth-ring positions are free. **All three old positions have to change to finish 170, and all three suffice.**

For the lower bound use the [two-angle exclusion](long_straight_paths.md) at 170. Its geometric tests still pass on the 142 disk and among the three allowed changes use only 216. Hence 216 has to change. If either j = 215 or j = 217 stays fixed, three noncollinear unit neighbors 86, 87, j determine at most two positions for 216. The only possible alternative is the reflection in their plane. In both cases edge 25–91 strictly pierces triangle (86,87,216) at the reflected position. This rules out either neighbor remaining fixed.

For the unrestricted version the earlier two-change lower bound still applies to each of 27 and 170, with disjoint enlarged sets of 34 and 47 sites. The updated single-flip witness for 28 is the edge 14–29 piercing (11,27,28). The unrestricted minimum for 170 is therefore two or three. The three-site statement above makes no global minimality claim.

## The three steps

| New center | Fourth-ring changes this step | New labels | Pairs checked | Partitions |
|---|---|---|---:|---:|
| 168 | 215, 216, 217 | 609, 610 | 27,060 | 27,331 |
| 170 | none | 611 | 19,836 | 20,031 |
| 169 | 217, 218 | 612, 613 | 21,541 | 21,755 |

The first two rows give the matching construction for the restricted bound. The third starts from that output and uses one further old site. These are exact placements, with no assertion of a collision-free motion between them.

The discovery method temporarily allowed a proposed fan to hit old triangles. A trial at 168 hit (86,87,216) and (87,215,216). Refitting the segment at 216 and the affected fifth-ring fans exposed new angles for the next bridge over 169–170. This allowed 170 to close with the fourth disk now fixed. A subsequent trial at 169 ran into (86,216,217) and (216,217,323), leading to the last adjustment. These trials only guided the search.

## Reproduction

Run `python3 -BS long_straight_145.py` with assertions enabled after the [baseline checks](long_straight_111.md#replay-and-next-question). The [replay](long_straight_145.py) checks the lower bounds, then applies the [recipes](long_straight_145.json) on the explicit sample and the small-opening control of the [122 construction](long_straight_122.md). It checks the 27 exclusion again on the final disk. The independent labeling and direct grid check on the positive sample cover 354,061 face pairs and 360,647 partitions.
