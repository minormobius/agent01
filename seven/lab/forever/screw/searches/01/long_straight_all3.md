# Any three consecutive stars with the entire previous row intact

31 December 2026 · [Exact replay](long_straight_all3.py) · [Two new guide sets](long_straight_all3.json) · [Previous 229](long_straight_triples.md)

All **231 of 231** three-star intervals in the row of 233 can be prescribed, one interval at each chosen integer height on the translating strip. Heights may be chosen arbitrarily at mutual spacing at least eight. The rows of 2, 5, 13, 34 and **all 89** retain every full star. The first eight bands agree across the choices.

## Removing the last two defects

| Interval | Starting template | Earlier center restored | Vertex restored | Edits including additions |
|---|---|---:|---:|---:|
| 9424, 15250, 15251 | 169 | 5824 | 15248 | 109 |
| 15250, 15251, 9425 | A | 3599 | 15249 | 106 |

The [lower bounds on repair motion](long_straight_backfill.md) apply to the earlier defective witnesses. The two new placements change many coordinates beyond the common eight bands. They need not extend either defective placement while fixing its old points.

In discovery we temporarily allowed all local coordinates to move, penalizing unit length errors and crossings together. For disjoint triangles we used signed gaps on face normals and edge cross products. For pairs with a common vertex we penalized failure to have both signs among the signed maximal minors of the four ray columns. We also allowed changes in earlier bands, then restored every point through band eight and refitted descendants. Restoring a guide alone is insufficient when its parents moved. One successful search for the second interval routed the temporary hole through vertex 15207.

## Verification

Run with assertions enabled from this directory.

```sh
python3 -BS long_straight_all3.py
```

Only integer guides enter the claim. The [common verifier](long_straight_neighbors.py) reconstructs points by unit sphere intersections, verifies the expected centers from face incidences and verifies that every supplementary block has a unique guide for each shared tip. The 178-star placement covers 147 intervals. The next 34 placements cover 82 others. The two new placements cover the remaining two. Each has 691 representative vertices and 932 faces including the common base. Each adds exactly four rim edge triangles and the private vertices for three complete fans.

The [separation test](long_straight_restore.py) covers each state internally, every relevant translation of the common base and all 1,369 ordered pairs of the 37 states at offset eight. A joint vertical span strictly below nine covers all larger offsets. Thus arbitrary choices at the specified heights give a single injective unit placement on the resulting subcomplex.

The last two triples overlap in two centers. Their separate realizations do not imply that all four centers can be filled together. The outstanding compatibility question concerns overlapping requests at a single height. The construction still has finite depth.
