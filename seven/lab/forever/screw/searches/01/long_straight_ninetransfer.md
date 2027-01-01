# 139 of 147 single fans together, including all seven selected stars

1 January 2027 · Computer-assisted proof draft for independent audit

[Verifier](long_straight_ninetransfer.py) · [Turns and roots](long_straight_ninetransfer.json) · [Nine old changes](long_straight_nine.md)

For every 0 < k ≤ 10⁻⁶, solution A on the nine-change fifth disk admits **139 simultaneous single fans with all 385 bridges**. The complete stars include 235, 236, 291, 292, 311, 344 and 345. The remaining single centers are **233, 234, 241, 305, 334, 354, 375 and 378**. A single center has three old triangles, two bridge triangles and a gap that closes with two triangles through one last vertex.

Relative to the [137-fan assignment](long_straight_137joint.md), this fills 235, 247, 311, 338, 345 and 366, and relinquishes 233, 241, 305 and 378. The fifth disks differ. The gain at 247 comes with a change at 246. The one at 338 is part of a joint refit with 315, 332, 339, 340 and 341. The one at 366 uses a refit with 367 and 370.

## Rebuild

Run `python3 -BSu long_straight_ninetransfer.py`. Start with the old 617 positions of solution A and index every boundary edge as in the 137-fan assignment. Of the 385 tips take 26 from A, construct 40 on the new unit circles and take the other 319 from the previous assignment. The check requires that no tip from the previous assignment uses a changed endpoint.

Use the seven final points from A, generate 20 final roots in the stored anchor orders and copy 112 final points from the previous assignment. Every copied point keeps all three anchors. Each row in the data gives a sphere-root sign followed by two circles. Each circle specifies its endpoints, old opposite vertex, chart sign and signed tangent half-angle numerator over 10⁸.

The checker identifies the faces in the rooted sixth disk and checks all 792,767 pairs involving a changed or added vertex, including 12,227 pairs with overlapping coordinate boxes. Only unchanged old face pairs rely on prefix separation. The resulting patch has **1,141 vertices, 2,650 exact unit edges, 1,510 faces and 371 full stars**.

There are 730 faces missing from a sixth disk. Sixteen belong to the eight single openings and 714 to the other 238 openings. This is a result about simultaneous single fans. The [514-star mixed patch](long_straight_282.py) still has more full stars. The next test is to see which of the eight can be added by changing a small part of the fifth boundary without losing any completed fan.
