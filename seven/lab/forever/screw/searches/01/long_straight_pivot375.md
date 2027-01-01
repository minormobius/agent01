# All 385 bridges with 144 of the 147 single gaps filled

1 January 2027 · Computer-assisted construction for independent audit

[Replay](long_straight_pivot375.py) · [Turns and sphere signs](long_straight_pivot375.json) · [142 starting placement](long_straight_fiveleft.md) · [Ten-star lower bound](long_straight_twelve.md)

For each member of the [common fifth-disk family](long_straight_all147.md), 0 < k ≤ 10⁻⁶, there is an injective facewise affine exact unit placement after changing 20 of the 617 old positions, with all 385 sixth-ring bridges and all single gaps filled except **233, 234, 334**. It has **1,146 vertices, 2,665 edges, 1,520 faces and 376 complete stars**. The 238 double gaps remain open on this patch.

## Two local repairs that work together

The [earlier exchanges](long_straight_switch142.md) kept the old disk fixed and lost other stars. Allowing old motion lets us keep each of the 142 centers complete. There are two changes to the old disk, with disjoint sets of affected tips and fans. Each works alone or after the other. The checker runs both orders and compares the final interval endpoints by label.

| Gain | Old labels moved | Already full centers rebuilt | Other bridge tips rebuilt |
|---|---|---|---|
| 375 | 375, 427, 579 | 237, 256, 376, 377, 378 | 233–553, 233–386, 578–579 |
| 354 | 518, 519 | 321, 322, 352, 353, 355 | 518–519, 458–459, 609–610 |

Together the two steps rebuild 30 tips. They copy the other 355 tips and 132 of the original 142 complete triples without moving their anchors. The counts of old changes from the common fifth disk are 18 for 375 alone, 17 for 354 alone and 20 for both. These are upper bounds.

The useful free angle at 375 is on the **other side of the shared edge**. First rotate 427 around the fixed line 114–376. Then choose 375 at the intersection of the unit spheres about 114, 118 and the new 427. Recover 579 from 118, 375 and 578. Both signs in this ordered recovery are negative. Solving for 375 first would recover 427 from two nearly coincident centers 375 and 376. The reversed order makes the enclosures tight enough for the subsequent contact tests. In the dense case the turn at 427 uses the negative chart and parameter 0.18468.

For 354, turn 518 about 215–321 on the positive chart with parameter −0.19728. Recover 519 as the negative root for 215, 322 and 518. The turn allows both 321 and 322 to be closed along with 352, 353, 354 and 355.

## What the two blocked bridges cost

The [twelve-change witness](long_straight_twelve.md) for ten selected stars has no possible bridge on either 377–481 or 378–387. Keep 478 and 479 in their original positions instead. Use the three-site motion above with parameter 0.18828387 and the [earlier repair](long_straight_ten.py) at 518 and 519. Rebuild 26 tips, keeping the other 359. This same recipe adds 354, 355, 375 and 376 to each of three placements already carrying all bridges.

| Starting placement | Final number of single stars | Old changes | Affected pairs | Overlapping boxes |
|---|---:|---:|---:|---:|
| [Six targets](long_straight_optimal.md) | 10 | 13 | 51,681 | 1,013 |
| [Seven targets, either solution](long_straight_nine.md) | 11 | 14 | 51,765 | 1,013 |
| 142 plus the 375 step alone | 143 | 18 | 48,048 | 780 |
| 142 plus the 354 step alone | 143 | 17 | 45,075 | 658 |
| 143 after 375, add 354 | 144 | 20 | 45,135 | 658 |
| 143 after 354, add 375 | 144 | 20 | 48,112 | 780 |

The ten targets are 235, 236, 291, 311, 344, 345, 354, 355, 375 and 376. The eleventh is 292. Deleting other faces gives the earlier twelve-change lower bound for the ten with all bridges. Therefore **the minimum with all bridges is either twelve or thirteen**. The two obstructions apply to particular positions. We have no proof excluding other twelve-change placements.

## Proof and replay

Run from this directory with assertions enabled.

```sh
python3 -BSu long_straight_pivot375.py
```

The script reconstructs the reference placements. For each edit it checks the full list of incident old triangles. These triangles enforce exactly the edges obtained by the stated circle and sphere constructions. Each changed boundary endpoint forces a new tip on each incident bridge. Every final point with a changed center or tip is also rebuilt. In the data, a row gives the final sphere sign and two arms, or zero and one arm for a bridge alone. Each arm gives ordered endpoints, the opposite old vertex, chart sign and signed tangent half-angle numerator over 10⁸. These formulas ensure unit lengths exactly. Interval containment of the squared lengths is a consistency check.

The face identification checks membership and distinctness in the rooted sixth disk. All pairs involving any changed or added face are checked for separation, allowing only their prescribed common simplex. Pairs of unchanged faces inherit separation from the input. The counts in the table are for the last step in each row.

The next test is whether 334 can coexist with 333 while preserving 326, 331 and 337. For the other two gaps the new positions of 375, 427 and 579 and the rebuilt tips near 378 matter. The earlier obstructions on fixed reference triples do not by themselves answer either question. Even all 147 singles would leave the double gaps and the problem of repeating the extension.
