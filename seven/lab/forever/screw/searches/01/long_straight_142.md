# Five gaps at an arbitrarily narrow central fold

The [138-star partial disk](long_straight_138.md) admits a simultaneous extension to 142 of the 147 next stars by refitting the fourth and fifth rings. The first three rings stay fixed. At the explicit sample and for the earlier family for all sufficiently small positive openings, the new disk has 609 vertices, 1,442 edges, 834 triangles and 227 complete stars. Eight vertices and 13 faces are still missing.

| Center | New vertices | Fourth-ring positions refitted |
|---|---|---|
| 29 | 602 | 29, 28, 191 |
| 108 | 603, 604 | 108, 107 |
| 230 | 605, 606 | 170, 230, 169 |
| 191 | 607, 608 | 192, 191 |

The fourth row reuses the output of the first. The 28 distinct old labels used in the refits include nine on the fourth ring. All existing stars remain complete. The two residual paths are **27–28** and **168–169–170**, with one vertex missing at 27 and 170 and two at each of 28, 168 and 169.

## Two alternative placements from 138

The same starting disk also admits each of the following extensions separately, keeping every old star complete and refitting incident fifth-ring positions.

* Close 27 by changing 28, 29, 191, 192, 193 and 194 in the fourth ring.
* Close 29 by changing only 191 and 192 in the fourth ring.

These two recipes choose different positions at shared sites. Neither asserts a minimum. In particular the first does not give a 143rd closure after the four joint steps.

## How to reproduce

For discovery, on each available circle take the projection of the previous point as the reference direction. Interleave a uniform angular grid with both signs of offsets logarithmically spaced from about 0.00003 to 1 radian. This found placements missed by the earlier uniform grids. The angular search has no role in the proof.

Run `python3 -BS long_straight_142.py` with assertions enabled after the [baseline checks](long_straight_111.md#replay-and-next-question). The [recipes](long_straight_142.json) use the [circle and sphere convention](long_straight_122.md#reusable-verification). The [replay](long_straight_142.py) performs 39,641 pair checks and 40,040 partition checks on the joint changes for each control. For the two alternatives it checks 23,490 and 11,445 affected pairs respectively. A fresh identification of the joint patch inside the combinatorial fifth disk and a direct grid check at the positive sample cover all 347,361 pairs and 353,880 partitions.

This remains a finite construction. The immediate test is whether neighboring fans can be fitted together near 27 and near the very close pair 48 and 167. A complete fifth disk would still require an additional argument to reach unbounded depth.
