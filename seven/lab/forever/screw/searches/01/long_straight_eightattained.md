# Eight changes attain both local lower bounds together

1 January 2027 · Computer-assisted proof draft for audit

[Exact construction](long_straight_eightattained.py) · [Three-change lower bound](long_straight_product523.md) · [Five-change lower bound and construction](long_straight_fiveattained.md)

**Theorem.** Fix any member of the [original 144 family](long_straight_pivot375.md), 0 < k ≤ 10⁻⁶. Count old labels among the 617 fifth-disk vertices that change after rigid alignment. Require the entire fifth disk and the indicated additions, with injectivity, affine faces and exact unit edges throughout. All new positions may be chosen afresh.

| Additional requirements | Minimum changes |
|---|---:|
| Full stars at 326, 333, 334, 337 | **3** |
| Those four stars, full stars at 233, 235, 236, 378 and a bridge across 232–387 | **8** |

The lower bounds hold even when counting only the earlier 91 labels in the first row or their union with the disjoint 97 labels in the second. They follow by adding the two local lower bounds linked above. Here are matching upper bounds. In particular the eight requirements on stars and the one on a bridge cannot by themselves increase the sixth-disk lower bound to nine.

## Place the four stars

Reflect 558 through the plane of 183,337,559. Place 512 by the turn T− about 327–221 from 220 with parameter −0.77. Place 513 at the positive sphere root about 221,328,512 in that order. Only five old triangles use these three labels. The reflection, turn and sphere root enforce all their unit constraints. All three displacements have strictly positive squared length.

Use [the earlier three fans](long_straight_triad334.py) at 333, 334 and 337. For 326 the two new tips are particularly simple. They are the opposite corners of unit rhombi, at **326 + 420 − 219** and **326 + 510 − 220** in position notation. Each row lists both turns as (other axis endpoint, source, chart, signed parameter), then the sphere sign about the center and the tips in column order.

| Center | First | Second | Sign |
|---|---|---|---|
| 333 | 429,187,−,−0.16737284 | 523,188,−,−0.59528531 | + |
| 334 | 560,186,+,−0.86292612 | 429,187,−,−0.15279997 | + |
| 337 | 428,184,+,0.705 | 558,183,−,0.01 | + |
| 326 | 420,219,−,0 | 510,220,−,0 | − |

The parameters are exact rationals. The sphere formulas give the last two triangles of each fan. The verifier also checks three strict intersections with the other choices. Restoring 512 and 513 makes the first 326 spoke pierce 221–327–512. Restoring 558 sends 183–558 through the first 337 bridge. Taking the opposite root at 326 sends the final spoke through 185–520–521.

## Combine the two sides

Apply the [five-move construction](long_straight_fiveattained.py) on 375,427,579 and 592,593. Its extra triangles include the 232–387 bridge. Reapply the three moves above and the four fans. The verifier checks all comparisons touching a moved or new vertex, including comparisons across the two constructions. Unchanged comparisons inherit separation from the original disk.

| Changes | Vertices | Edges | Faces | Full stars | Pairs checked | Overlapping coordinate boxes |
|---:|---:|---:|---:|---:|---:|---:|
| 3 | 629 | 1,491 | 863 | 236 | 17,892 | 470 |
| 8 | 642 | 1,521 | 880 | 240 | 39,399 | 1,131 |

Run `python3 -BSu long_straight_eightattained.py` with assertions enabled. Add `--chain` to include the earlier reductions. These are partial sixth disks. In particular the construction has yet to restore the other bridge tips and fans from the 144 reference. The next test is to recover 327 and 328 at the moving pair, then 329 and 332 where the refit meets the old outer triangles.
