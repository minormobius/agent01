# Three two-position refits reach 142 of 147 single fans

1 January 2027 · Computer-assisted proof draft for independent audit

[Construction](long_straight_threegains.py) · [Exclusion and lower bounds](long_straight_fiveleft.py) · [Witnesses](long_straight_fiveleft.json) · [Starting 139](long_straight_ninetransfer.md)

For each [common fifth disk](long_straight_all147.md) with 0 < k ≤ 10⁻⁶, one can change **15 of the 617 old positions** and complete **142 single fans together** with **all 385 bridges**. All seven [selected stars](long_straight_nine.md) remain complete. On this placement the five missing singles are **233, 234, 334, 354 and 375**. Each is impossible to add with the existing completed fans fixed, even if all optional bridges are discarded. This is inclusion maximality for a particular assignment. The maximum over different choices is open.

## How the three repairs work

Each step changes two old neighbors on the fifth boundary. Turn the first vertex about the common parent and its other boundary neighbor, then solve for the second vertex at unit distance from the parent, its other neighbor and the turned vertex, in that order. Each affected old triangle is among the three displayed by this path. The checker regenerates all incident bridge tips and affected final points. All other positions carry over.

| Gain | Turn first | Axis | Signed half-angle tangent | Second site | Root | Existing fans refitted | Affected pairs / overlapping boxes |
|---|---:|---|---:|---:|---|---|---:|
| 305 | 542 | 199–305 | −0.19182 | 543 | − | 306 | 18,066 / 194 |
| 241 | 466 | 172–347 | −0.88700 | 467 | − | 347, 348 | 24,088 / 336 |
| 378 | 591 | 115–235 | −0.11947 | 590 | + | 235 | 19,617 / 410 |

The decimals are exact. At 305 the new tip across 305–542 lies between 1.66 and 1.67 from 199. The [earlier near return](long_straight_137joint.md) depended on the old geometry and particular neighboring fans. For 241, the contacts in the exclusion identified face (172,466,467) as a candidate to move. Reflecting 467 alone still fails. Turning the pair succeeds while 345 stays exactly where it was. We also verify the second step applied directly to 139, checking 24,056 pairs including 336 overlapping boxes.

The patch has 1,144 vertices, 2,659 exact unit edges, 1,516 faces and 374 full stars. The missing 724 faces divide into ten at the five single openings and 714 at 238 double openings. The larger [514-star mixed placement](long_straight_all147.md) has a different distribution.

## What must change?

For a completed single, its **triple** means the two new bridge tips and the new vertex between them. Take any row below. With the old fifth disk fixed, retaining the indicated triples alone blocks the target. The other sixth-layer positions are completely free. Entries apply whenever the target remains open along the displayed sequence, using separate certificates for 233 and 234 after the change at 235.

| Target | Retained triples that block it |
|---|---|
| 233 | 235 |
| 234 | 235 |
| 241 | 345 |
| 305 | 291 and 292 |
| 334 | 326, 331, 333 and 337 |
| 354 | 355 |
| 375 | 376 |
| 378 | 232 and 235 |

Consequently, on the 139 placement the **exact cost to add 305 is two old changes** if the triples at 291 and 292 must stay. The cost to add 241 is exactly two if the 345 triple stays. **Adding both costs exactly four** with all three triples retained. Here only the three new coordinates per retained fan are frozen. Old centers are allowed to move. The positive placements keep every previously completed center and all bridges. The lower bounds even allow dropping all other fans and optional bridges.

More generally, require all currently missing singles. Each column below has its own hypothesis. The second counts triples that must change when all old positions stay fixed. The third counts old changes when just the union of the blocking triples above stays fixed. Distances refer to the indicated reference placement, after a common rigid alignment.

| Reference | At least this many triples must change with old disk fixed | At least this many old changes with indicated triples fixed | Number of triples held for that bound |
|---|---:|---:|---:|
| 139 | 6 | 10 | 11 |
| 140 after 305 | 5 | 8 | 9 |
| 141 after 305 and 241 | 4 | 6 | 7 |
| 142 | 4 | 6 | 7 |

For example, on 142 at least one triple must change in each of four disjoint groups, namely {235}, {326,331,333,337}, {355} and {376}. When the old disk is free and those seven triples stay, the cost is at least six old changes. These bounds do not add across stages. In particular the third repair changes the triple at 235.

## Why the exclusions cover continuous choices

For each target the checker takes the old disk and only the listed triples. It checks the two free circles exhaustively with the [signed charts and edge–face tests](long_straight_gates.py). Outside the certified excluded arcs, the two tips A and B, written as rays from the center, require a common final ray of length one at unit distance from both. The [joint checker](long_straight_paths.py) drops boxes with A·B < −1/2 throughout. It encloses both roots on all other boxes, including a possible double root, and verifies a forbidden intersection on every branch. An unresolved box causes failure. The special case at 334 uses the [factored test](long_straight_stuck6.py) near coincidence with 429, with the last three points indexed relative to the end of the array. The coincidence itself violates injectivity.

Each exclusion records the old labels used as circle anchors or in a crossing. With the listed triples fixed, at least one of these labels must change. The [old-position checker](long_straight_cost6.py) adds conditional requirements. Four unchanged noncoplanar neighbors fix a vertex. With three noncollinear neighbors fixed, a change has to be a reflection through their plane. A certified crossing after reflection forces some anchor or crossing label to change as well. At 467 we use a full second exclusion of 241 on the reflected placement. Its unchanged anchors are 172, 348 and 466. The checker includes them in the conditional requirement and removes 467 itself.

The saved data index previously found reflection tests in their original order, with additional witnesses for each reference. Each test is reverified on the actual coordinates. The search branches on the first changed label in an unmet requirement and prunes by disjoint requirements. It exhausts budgets 9, 7, 5 and 5 respectively. The three sharp costs use the same calculation with just the stated triples, exhausting budgets 1, 1 and 3.

Run `python3 -BSu long_straight_fiveleft.py` in this directory for the full proof, or `python3 -BSu long_straight_threegains.py` for the constructions. The results concern these finite placements. The open extension problem allows changing both old positions and triples.
