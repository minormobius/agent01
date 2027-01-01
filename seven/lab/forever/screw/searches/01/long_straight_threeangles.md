# Three necessary turn intervals and two continuous motions of a four-star patch

1 January 2027 · Computer-assisted proof draft for independent audit

[Checker](long_straight_threeangles.py) · [Contacts and cuts](long_straight_threeangles.json) · [Lower bound](long_straight_eight.md) · [Starting patch](long_straight_fiveofsix.md)

For the [common fifth disks](long_straight_all147.md), 0 < k ≤ 10⁻⁶, only three triples can accompany the pairs 292/385 and 552/553 in a seven-change solution for 235, 236, 291, 311, 344 and 345. **The triple has just one continuous parameter and no remaining choice of sphere roots.** This result concerns the six stars with 292 omitted. All three choices obstruct that seventh star.

Here are both necessary bounds and constructive intervals. The construction keeps four complete stars at 235, 236, 291 and 345. The final two stars at 311 and 344 are still to be fitted. In the construction **either of the last two rows can run independently alongside the first**. Every point of each resulting rectangle gives an injective unit placement. Using two triples together allows ten changes in the old disk, while using just one allows seven.

| Center | Axis in order | First site and anchors | Second site and anchors | Both signs | Necessary | Constructed |
|---|---|---|---|---|---|---|
| 311 | 204, 205 | 531 from 204, 311, 530 | 532 from 205, 311, 533 | + | [−26,47] | [−24,45] |
| 343 | 177, 178 | 407 from 177, 343, 344 | 465 from 178, 343, 464 | + | [−8,154] | [−7,152] |
| 344 | 176, 177 | 568 from 176, 344, 569 | 407 from 177, 344, 343 | − | [−12,4] | [−10,2] |

Each center turns in the positive [circle chart](long_straight_pair6.md) about its axis with its reference position as origin. The values are signed thousandths of the tangent of the half angle. Signs refer to the cross product in the listed anchor order. The necessary bounds apply to a single indicated triple with both pairs allowed. The construction makes no claim that all three triples can run together. The last two share 407.

## Necessity

The [292 reflection](long_straight_mirror292.md) and the negative root at 385 are forced. Leave 552 and 553 free. For each triple, first test the whole circle for the center against unchanged old faces and the reflected pair. For each remaining arc, solve the two three-sphere problems in the table. These equations account for all five old faces touched by that triple. Reject by distance, by a contact on either side, or by testing the surviving combinations of roots against both sets of contacts together. At 343 the joint test also includes edge 343–407 against face (178,464,465). All these contacts involve disjoint labels.

A retained interval permits only the sign pair in the table. Both three-sphere discriminants are strictly positive there. The checker subdivides whenever it cannot certify a rejection or isolate the required root pair. Counts after the initial circle filters are as follows.

| Center | First side excludes | Second side excludes | Jointly excluded | Retained |
|---|---:|---:|---:|---:|
| 311 | 9 | 0 | 0 | 2 |
| 343 | 19 | 18 | 2 | 2 |
| 344 | 12 | 1 | 0 | 5 |

## Moving the bridge out of the way

Start at the [four-star solution](long_straight_fiveofsix.py). On the 311 branch the original bridge (345,569,627) meets (205,311,532) throughout [28,47], certified by 116 closed subintervals. Thus retaining that bridge would lose a substantial part of the motion.

With the old positions still at the four-star solution, rotate 627 on the negative chart about 345–569 using 176 as the old opposite. Increase its parameter continuously from 0.0077967 to 0.011, recomputing 628 by the positive root from 345, 626, 627. Three intervals certify this transition, with the other bridge at 345 unchanged.

Keep the adjusted four stars fixed. Use the signs in the table throughout each constructed interval. They start at the original triple when the turn is zero by uniqueness of the admissible roots at zero. The denominators and square roots in the construction are strictly positive, so the same formulas give continuous motions. Each endpoint changes all three sites. The 629 vertices and 863 triangles are identified in the abstract sixth disk.

| Center | Intervals | Face pairs checked with multiplicity | Overlapping boxes |
|---|---:|---:|---:|
| 311 | 69 | 296,700 | 7,896 |
| 343 | 9 | 38,700 | 683 |
| 344 | 6 | 25,800 | 787 |

For each simultaneous motion the two triples are disjoint and no old face meets both. Each single-motion calculation covers every pair except possibly one face from each of the two moving sets. Check those 5 × 5 pairs on every product box. The 311/343 rectangle takes **621 boxes and 15,525 checks**, the 311/344 rectangle **414 boxes and 10,350 checks**. This verifies the whole rectangles including their boundaries.

Run `python3 -BS long_straight_threeangles.py` after the [disk prerequisites](long_straight_disk5.md). The necessary bounds start from the last three rows identified by the [eight-change theorem](long_straight_eight.md). The continuous construction uses only the earlier four-star witness and the formulas checked here.
