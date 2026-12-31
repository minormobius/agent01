# Only center 28 remains

The [145-star construction](long_straight_145.md) now extends over 27 while retaining 29 and every other completed star. There are 615 vertices, 1,458 edges, 844 triangles and 231 complete stars. The only incomplete vertex inside the fifth ring is 28. Its four current faces leave room for two new vertices and three triangles.

## Why the earlier alternatives could be combined

At [138](long_straight_142.md#two-alternative-placements-from-138) one solution at 27 changed six old fourth-ring positions, including 28, 29, 191 and 192. A different solution kept 29 and 191 complete. The two placements differ by more than one unit at both 191 and 192 on the explicit sample.

For discovery, seed the circles at 28, 29, 294 and 295 with the first solution, and retain the second solution's reference positions at 191 and 192. Rebuild from 29, then 191, 192 and 28. Fit the fans at 27 and 29 with the two sides free to move independently until the common 28 is determined. Refit the affected outer positions to preserve the completions at 108, 191, 192 and 193. The resulting [recipe](long_straight_146.json) changes four fourth-ring positions and fourteen fifth-ring positions. It adds label 614.

The [replay](long_straight_146.py) checks 22,410 affected pairs and 22,630 partitions per control. On the explicit sample the independent topology check places every triangle inside the standard radius-five disk. Direct separation covers all 355,746 pairs and 362,350 partitions. The second control has the same sufficiently small positive opening interpretation as [before](long_straight_122.md#reusable-verification). Run `python3 -BS long_straight_146.py` with assertions enabled after the [baseline checks](long_straight_111.md#replay-and-next-question).

## Last gap

Starting in this directory, obtain the explicit sample and then the interval control by iterating `single()` from the replay. To finish with no other changes, add (28,295,615), (28,615,616), (28,296,616). Project 615 to the two-sphere circle about 28 and 295, then test both three-sphere branches for 616 about 28, 296 and 615. A refit may also replace 295, 296 and their neighbors. In particular changing either bridge generally requires rebuilding the adjoining private point 614 or 602.

A numerical trial allowing the bridge angles to change and temporarily dropping 614 and 602 encountered collisions at (8,9,21) and (8,21,22). Trials releasing the adjacent segment and varying 8, 9 and 17 encountered further collisions rebuilding the link of 8. These are leads for search. There is no exhaustion claim at 28. A full fifth ring would still leave the problem of continuation to unbounded depth.
