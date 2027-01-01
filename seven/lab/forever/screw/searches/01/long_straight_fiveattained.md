# Five changes are necessary and sufficient for the four fans and bridge

1 January 2027 · Computer-assisted theorem and construction for independent audit

[Lower bound](long_straight_fivechanges.md) · [Exact construction](long_straight_fiveattained.py) · [Earlier incompatible triples](long_straight_crossing.md) · [Reference](long_straight_pivot375.md)

**Exact minimum.** Compare with any member of the 144-single family, 0 < k ≤ 10⁻⁶. Require the injective facewise affine unit fifth disk, full stars at **233, 235, 236 and 378**, and a bridge across **232–387**. Allow all new positions to be rebuilt. The minimum number of old positions changed, allowing rigid alignment, is **five**. This holds both counting all 617 old labels and counting just the 97 in the [last mask](long_straight_localfour.json), even when every other old position can vary.

The [lower bound](long_straight_fivechanges.md) covers all placements meeting the requirements. The upper bound moves five positions of the mask and leaves all other old positions unchanged. In particular **386, 233 and 234 all stay fixed**. The repair uses two disconnected parts of the old boundary.

## The two moves

Apply the [turn convention](long_straight_fivechanges.md) and the [signed sphere roots](long_straight_localfour.md). The root sign uses the indicated order of the three centers. Subscript zero refers to a reference position.

| Position | Construction |
|---|---|
| 427 | T+(114,376,113,−0.05) |
| 375 | positive root about (114,118,427) |
| 579 | negative root about (118,375,578) |
| 592 | T−(125,239,592₀,0.669864) |
| 593 | positive root about (125,240,592) |

The triple is the [earlier positive-chart choice](long_straight_crossing.md). Its two different choices of three fans each interfered with the missing fourth fan. Refit the separate pair on the 239–240 side. In particular the old edge 125–592 moves out of the way of the new 235 and 236 faces. All five displacements have strictly positive squared length. The eight affected old triangles are listed exhaustively in the replay.

## The simultaneous choice

All entries in the turn columns are exact rational parameters. Each turn gives the second endpoint of the axis, the opposite and the chart with signed parameter. The first endpoint is the center. For a full fan use the negative root about the center, first tip and second tip.

| Center | First turn | Second turn | New labels |
|---|---|---|---|
| 232 | 387, 111, T−(0.55753897) | | 617 |
| 378 | 387, 111, T−(0.45276358) | 479, 112, T+(−0.29919898) | 618–620 |
| 233 | 386, 109, T−(−0.62621295) | 553, 110, T−(−0.04887832) | 621–623 |
| 235 | 588, 116, T−(−0.14537644) | 591, 115, T−(−0.52813333) | 624–626 |
| 236 | 589, 116, T+(−0.88976172) | 388, 117, T−(0.11788211) | 627–629 |

The chart of the 233–553 tip now has **negative parameter**. This escapes the earlier positive lower bound that depended on keeping the old pair fixed.

All unit equalities follow from the equilateral turns and the three-sphere constructions. The checker validates the supporting faces, real roots, identification in the abstract sixth disk and all affected face pairs. With 17 added triangles and eight affected old triangles the test counts 21,275 pairs. Exactly 661 pairs have overlapping coordinate boxes and pass the finer [strict separation checks](long_straight_slit.py) for all partitions of their shared vertices. Unaffected pairs inherit the reference proof. The result has **630 vertices, 1,493 edges, 864 faces and 236 full stars**.

## Reversal controls

Keep the new faces in the table fixed. Restoring the triple makes 376–427 pierce (233,386,621). Restoring the pair makes 125–592 pierce both (236,628,629) and (235,624,626). These strict interval tests isolate the roles of the two changes. Optimality against all possible refits comes from the separate lower bound.

Run from this directory with assertions. The first command reconstructs the family and tests the upper bound and reversals. The second includes the lower-bound chain and requires g++ supporting C++20.

```sh
python3 -BSu long_straight_fiveattained.py
python3 -BSu long_straight_fiveattained.py --fine --chain
```

The local witness does not prescribe the remaining bridge tips or retain the other original full stars. Restoring the bridge across **234–386**, next to the new 233 fan, is a further compatibility test. Neither bound decides the existence of the full tiling.
