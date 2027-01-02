# Four changes buy all the bridges and force a loss at 426

2 January 2027 · Computer-assisted construction and obstruction for independent audit

[First fit](long_straight_attain568.md) · [Construction](long_straight_relay568.py) · [Exact turns](long_straight_relay568.json) · [Projection](long_straight_gate426.cpp) · [Verifier](long_straight_gate426.py) · [Fan tests](long_straight_gate426.json)

## Statements

Use either fifth disk under [322 or 317](long_straight_gain322.md) for
0 < k ≤ 10⁻⁶. Compare old positions after any rigid alignment.

1. Completing 568 and 569 **with all 385 bridges present** costs exactly
   **four** changed fifth-disk positions. There are witnesses changing
   309, 426, 534, 573. They retain 318 of the 322 or 313 of the 317
   completed centers respectively, adding the two new ones.
2. Fix just the following **25** old labels.

       92 93 96 198 199 200 201 202 203 204 205 206 207
       305 306 308 310 311 313 414 530 531 535 542 572

   If 534 changes, **426 cannot be complete**. Even the single bridge
   on 310–426 then requires the distance between 426 and 204 to be less
   than 0.002115. This holds with 309,426,573 free and without requiring
   either new star. Every other old label outside the list may move too.

Thus retaining all previous centers along with 568 and 569 requires a
different choice of four moves or more moves. In particular the winning
four-set from the [screen](long_straight_seven413.md) cannot achieve that
by varying its parameters. This leaves the other four-sets open.

## Fitting the whole ring of bridges

The four-change lower bound already holds with every sixth-ring label
free. For the upper bound keep the reflection of 534 through 207,313,535.
The [first construction](long_straight_attain568.py) put 426 more than
0.028 from 204. By statement 2 the bridge on 310–426 was impossible there.

Instead turn 426 from 204 about 203–310 by T+ at **−0.00030000**.
Take the positive sphere roots at 309 from 203,426,202 and at 573 from
202,309,572. These formulas impose all five affected triangles besides
the two at 534. Now place tip 801 from 203 about 310–426 by T− at
**0.89100000**. The distance from 426 to 204 is exactly
√3 × 0.0003 / √(1 + 0.0003²), about 0.000520.

Delete the interiors of the fans at 310,313,426,534, keeping the bridge
labels. Compact only the remaining interior labels. Refit another 15
bridges and 11 existing centers together with 568 and 569. In the
[recipes](long_straight_relay568.json) B is a bridge turn, S a single
sphere choice, and D a turn followed by a sphere choice, all as in the
[earlier relay](long_straight_relay311.md). In particular the same
tip 630 is used in both new fans. The verifier checks each displacement,
the sixth-disk incidence map, the edge intervals and the full list of
face pairs. The construction formulas give exact unit lengths.

| Starting centers | New centers total | Full stars | Vertices | Edges | Faces | Pairs | Box overlaps | Partitions |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 322 | 320 | 552 | 1499 | 3547 | 2049 | 2098176 | 33544 | 49549 |
| 317 | 315 | 547 | 1489 | 3522 | 2034 | 2067561 | 32913 | 48798 |

Both [full checks](long_straight_audit145.py) use 58 rescalings. The
second includes its one varying normal. Only the loss of 426 among the
four dropped centers is established as necessary here.

## Why 426 cannot be restored by these four moves

The three unchanged noncollinear neighbors 207,313,535 force the other
position of 534 to be the reflection. The verifier tightens it with
three applications of the [unit sphere identity](long_straight_seven413.md).
Use only the induced old faces on the 25 listed labels and the four
exceptional sites in the projection.

Turn 426 from 204 about 203–310 over the entire circle. Let z denote
the signed parameter on either of the two [charts](long_straight_free311.md).
For every interval do the following.

* Test 203,310,426 against fixed faces, including the reflected patch.
* Try both sphere roots for 309 from 203,426,202. Test 202,203,309 and
  203,309,426 against the available faces.
* Try both roots for 573 from 202,309,572. The last two old faces are
  202,309,573 and 202,572,573. Require at least one surviving branch.
* Independently of 573, try the entire circle of bridge tips on 310–426
  starting from 203. A bridge exclusion requires a certified contact on
  every interval. After nine bisections of a half chart an unresolved
  bridge interval keeps the old branch alive.

An impossible sphere distance discards the corresponding pair of roots.
A failed root enclosure leaves a possibility. Split the old turn down
to width 1/4096 whenever a possibility remains. The result on each disk
is 120 discarded old leaves and five retained cells. There are eight
successful bridge exclusions across the branches and 1953 bridge interval
tests. **Every survivor** has the positive 309 root and T+ with
−5/4096 ≤ z < 0. Injectivity excludes z = 0. Since the orbit radius is
√3/2, the distance from 204 is √3 |z| / √(1+z²), giving statement 2's
distance bound.

Finally cover that entire band in one box. Forget 573 and every restriction
on the new tip inferred from the projection. Enclose the positive 309 root
again. Run the [three-angle fan proof](long_straight_free311.md) at 426
using the two independent bridge angles and the first inner angle, with
both signs for the last point. The fan contacts use only labels from
the stated region and the temporary new labels 617 through 620.

The important determinant at the endpoint involves both 204 and 426.
Write u = 310−203 and v = 204−203, using labels for position vectors.
The displacement 426−204 equals

    z ((u−2v) z + 2 u × v) / (1+z²).

For either half of T+ with z nonzero, divide by the positive factor
|z|/(1+z²) in determinants containing both points. Use the corresponding
sign on the bracket. This remains valid arbitrarily near zero and
prevents an apparent extra branch where 426 would coincide with 204.
The new option in the fan checker uses the same cancellation as for
a bridge. The full band closes in 412 product visits. With the original
old positions and no turn constraint the same contacts retain the known
completion at 426 on each disk.

## Replay and open question

    python3 -BSu long_straight_gate426.py --fine

Omit the flag for 40 fractional bits. Both grids give the same counts.
The command reconstructs the dense references, checks the two positive
fits and verifies the new exclusion. The lower bound of four is a separate
input from the [earlier proof](long_straight_seven413.md).

For further growth, a complete 426 now imposes a local implication.
Moving 534 requires moving at least one of the 25 listed labels.
The next question is which can move while retaining the four-change fit
or whether a different four-set can avoid that cost. No conclusion here
rules out an unrelated fifth disk or decides the infinite tiling.
