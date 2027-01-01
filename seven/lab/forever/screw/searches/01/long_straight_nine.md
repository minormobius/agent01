# All seven stars together with nine old positions changed

1 January 2027 · Computer-assisted proof draft for independent audit

[Exact replay and rational instructions](long_straight_nine.py) · [The 56-position obstruction](long_straight_cofit.md) · [The two reference repairs](long_straight_keep292.md)

For every [common fifth disk](long_straight_all147.md) with 0 < k ≤ 10⁻⁶, there are injective exact unit extensions **after changing nine of its 617 labeled positions** that complete **235, 236, 291, 292, 311, 344 and 345 together**. Every boundary edge receives its sixth-layer triangle. In particular the earlier [forced reflection blocking 292](long_straight_mirror292.md) can be avoided. There are two choices below, with opposite root signs at 498.

| Required stars | Minimum changes from the original fifth disk | From the corresponding repaired fifth disk |
|---|---:|---:|
| 291, 292, 311, 344, 345 | 6 or 7 | exactly 3 |
| The same plus 235 and 236 | 8 or 9 | exactly 3 |

Both columns apply with or without the 385 bridges required. The bounds count differences of old positions after best rigid alignment. The [original lower bounds](long_straight_squeeze407.md) even omit 292. The [three-change lower bound](long_straight_turn566.md) relative to the repairs needs only 291, 292 and 345. Costs from different references cannot simply be added.

## The displaced triangle

Keep the [four changes](long_straight_optimal.md) at 311, 531, 532 and 533 completing 311 and 344. For the second row also keep the pair at 552 and 553 completing 235 and 236. Start with the bridges from those constructions, before the fan at 292 is filled. The old positions are exactly the references in the last column.

The critical edge in the new fan joins 345 to its final new neighbor. In **both** solutions this edge strictly pierces the original face (130,244,393), as checked by a signed determinant test. Move 393 by changing the short boundary path 244–393–245–498–499, leaving both ends fixed. This hits the [necessary set of 56](long_straight_cofit.md) at 393 alone. The old positions of 291, 292, 345, 385, 566 and 567 all stay put.

Use the [signed circle convention](long_straight_optimal.py) with positive chart at 245 about 130–131, from its old position. Take the positive unit sphere root for 393 about (130,245,244) and the indicated root for 498 about (131,245,499).

| Solution | Signed half-angle tangent at 245 | Root at 498 | Negative chart parameter at 345–569 |
|---|---:|---:|---:|
| A | −0.535125 | + | 0.08996527 |
| B | −0.209 | − | 0.09042072 |

These decimals are exact. The five affected old faces are explicitly checked. The circle gives both distances for 245, and the two three-sphere constructions give the remaining six edges. The root signs refer to the displayed anchor orders.

Replace twelve tips using the integer instructions in [the checker](long_straight_nine.py). Six serve the three new fans, four sit on the displaced path and two sit at 305. The other 373 tips carry over. Complete the fans with the unit roots at 291, 345 and 292, respectively negative, positive and positive in the specified bridge order. All distances are exact by construction. The small squared length intervals in the log are consistency checks.

## Replay

Run `python3 -BSu long_straight_nine.py` from this directory without optimization. After verifying the two initial placements down to the common prefix, the checker confirms the changed labels, all boundary incidences, the prescribed full stars and separation for every face pair involving a moved or added vertex. All other pairs carry over unchanged.

| Stars added | Vertices | Edges | Faces | Full stars | Affected pairs | Overlapping boxes A / B |
|---|---:|---:|---:|---:|---:|---:|
| Five | 1,007 | 2,248 | 1,242 | 237 | 28,290 | 599 / 542 |
| Seven | 1,009 | 2,254 | 1,246 | 239 | 28,382 | 599 / 542 |

The seven-star placement still lacks 994 faces of the sixth disk. It resolves simultaneous compatibility for these stars on a nearby fifth disk. Can we retain the seven while putting back the [other single fans](long_straight_137joint.md)? Can a different choice of just eight old changes attain all seven?
