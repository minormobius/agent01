# Keeping 292 at its old position and closing its star

1 January 2027 · Computer-assisted proof draft for independent audit

[Placements and crossing](long_straight_keep292.py) · [Contacts](long_straight_keep292.json) · [Further changes](long_straight_next292.py) · [Sharp costs](long_straight_optimal.md)

The optimal placement for the six earlier stars reflects 292 and thereby blocks its own star. The **four-change repair** at 311 and 344 admits a different continuation that keeps 292 and 385 fixed. In both rows below every boundary edge carries a new triangle, all original 232 full stars stay complete, and all edges have exact unit length. These results hold for every member of the [common fifth-disk family](long_straight_all147.md).

| Additional full stars | Old positions changed | Vertices | Edges | Faces |
|---|---|---:|---:|---:|
| 292, 311, 344 | 311, 531, 532, 533 | 1,005 | 2,242 | 1,238 |
| 235, 236, 292, 311, 344 | also 552, 553 | 1,007 | 2,248 | 1,242 |

Both costs are sharp. The [96 labels at 311 and 344](long_straight_four311.md) require four changes. The [55 labels at 235 and 236](long_straight_sevenedits.py) require two. These particular sets are disjoint, as can be checked by taking the union of the two 235 and 236 contact scopes in `pair6` and the twelve extra labels in `lower`, then comparing against the printed 96. Even when all bridges are optional the same lower bounds apply.

## Construction

Use the quartet in the [optimal repair](long_straight_optimal.md), adding the optional 552–553 pair with its 235 and 236 fans in the second row. Keep the old 292 and 385 in both. Rebuild the filling of all 385 boundary edges with those anchors. Adjust three bridge tips on chart + using exact signed half-angle tangent parameters.

| Edge | Old opposite | Parameter |
|---|---:|---:|
| 292–385 | 106 | 0.58044324 |
| 292–434 | 107 | −0.01407645 |
| 305–413 | 198 | −0.00560000 |

The positive last root from 292 followed by the first two tips in row order completes the fan. The third adjustment makes room for the last two triangles. Only the three bridge triangles use those tips before this step. The checker verifies 6,175 and 6,195 additional face pairs respectively, with 137 overlapping boxes in each case.

## A new obstruction on these placements

Discard every sixth-ring vertex. For either choice of old coordinates, the full stars **291 and 345 cannot coexist**, even if every old coordinate outside the same 47 printed positions is allowed to change. The calculation uses neither 552 nor 553. The two placements agree exactly on its inputs by the construction formulas.

After the single-tip filters, the right bridge at 291 has an additional arc on (−,−) 443–471 in the [usual thousandths convention](long_straight_pair6.md). The joint test, including both roots of the last vertex, removes this arc and all alternatives outside (−,−) 322–372. It takes 107 contact rectangles and six empty rectangles. At 345 the two exclusions take 613 and 274 contact rectangles, leaving (−,+) 5–52. Over these two remaining arcs the triangles on 291–385 and 345–569 intersect, verified on two rectangles.

## Which two old positions could change next?

Count changes relative to either of the **new placements**. Start with the 47-position condition. Recompute noncoplanarity and reflection tests at the new coordinates, omitting seven earlier reflection witnesses and rechecking the rest. Include the two-root old tests at 244 and 250. No single change suffices. With two changes the only possibilities for 291 and 345 are

    292–385  434–435  532–533  550–551  566–567  568–569  600–601

Requiring 292 as well removes 292–385 by the [reflection obstruction](long_straight_mirror292.md), rechecked on both new disks. Now replay the [three geometric tests at 291 and 345](long_straight_partners569.md) on the repaired coordinates. Each forces at least one change among its own fixed positions. This is independent of the old seven-change enumeration in which the tests were first used.

| Fixed positions | Geometric test | Pairs removed in order |
|---:|---|---|
| 57 | Turn 601 and solve for 600, without using 434, 435, 532 or 533 | 434–435, 532–533, 600–601 |
| 60 | Turn 551 and solve for 550, with 569 fixed | 550–551 |
| 69 | Allow the turn of 569 and solve for 568 as well | 568–569 |

The last two calculations use the new position of 533. The old witness involving edge 205–533 and the one involving face (205,312,533) must be tested again. The 18 jobs over the 569 turn and two bridge coordinates take 128,342 visits, with two infeasible leaves, 846 crossings over the entire remaining 291 arc and 63,332 exclusions of both last roots. None of the three tests uses 552 or 553. The four- and six-change builds use identical formulas for all positions in these tests.

**Only 566 and 567 survive this enumeration** for the three stars 291, 292 and 345 on either of the two given old placements. All new faces can be discarded and rebuilt, and even the other additional stars in the table can be dropped. The restriction does not apply to an arbitrary choice of the original quartet or to refitting more than two old positions. The [full turn test](long_straight_turn566.md) now excludes this final pair too.

Run `python3 -BS long_straight_keep292.py` and `python3 -BS long_straight_next292.py` after the [disk prerequisites](long_straight_disk5.md), with a C++20 compiler. The second checker uses the 47-position condition proved by the first and replays the moving 569 calculation at 44 fractional bits with overflow trapping.
