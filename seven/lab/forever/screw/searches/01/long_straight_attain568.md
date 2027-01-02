# Exactly four old moves for the shared bridge at 568 and 569

2 January 2027 · Computer-assisted construction for independent audit

[Lower bound](long_straight_seven413.md) · [27 candidates](long_straight_choices568.json) · [Construction and checks](long_straight_attain568.py)

For both fifth disks under [322 and 317](long_straight_gain322.md), for every
0 < k ≤ 10⁻⁶, the minimum number of old positions to change to complete **both**
568 and 569 is **four**. This counts all 617 fifth-disk labels after rigid
alignment. Even counting only the 103 labels of J the minimum is four. The
lower bound on J is the two-center theorem linked above. The upper bound
uses just **309, 426, 534, 573**, all in J. This is the second of the 27
candidates. The entire sixth ring is free at the start.

## A turn across the disk

Reflect 534 in the plane through 207,313,535. The two incident triangles stay
unit. This move gets 534 out of the way of the new fans, but its new face
207,313,534 conflicts with the old neighborhood of 202. Move the other three
labels together. Turn 309 about 203–202 from the original 309. Then 426 and
573 are determined up to two choices each. The five affected faces on this
side are 202,203,309 and the two pairs at 426 and 573.

Use the [turn and sphere formulas](long_straight_free311.md), with the
listed order of anchors. T gives the signed chart and exact rational
half-angle parameter. R gives the sign of the cross product term.

| Site | Operation | Anchors | Parameter |
|---:|---|---|---:|
| 309 | T− | 203,202,309 | −0.82270568 |
| 426 | R− | 203,309,310 | |
| 573 | R+ | 202,309,572 | |
| 617 | T− | 345,569,176 | 0.08262974 |
| 618 | T− | 569,568,176 | 0.08084031 |
| 619 | T+ | 569,618,568 | −0.84759782 |
| 620 | R− | 569,619,617 | |
| 621 | T+ | 568,344,176 | 0.00770787 |
| 622 | T+ | 568,621,344 | −0.11190825 |
| 623 | R− | 568,622,618 | |

The new labels here are local. The bridge on 568–569 uses **618** once.
The paths closing the two fans go through 618,619,620,617 at 569 and
621,622,623,618 at 568. Thus nine new faces suffice.

The verifier checks positive lower bounds for all four displacements,
the seven affected old triangles, the sixth-disk incidence map and all edge
enclosures. There are 624 vertices, 1479 edges, 856 triangles and 234 full
stars. The 16 new or altered faces require 13,560 distinct pair checks
against one another and the unchanged faces. On each disk 458 pairs
have overlapping boxes and pass the detailed separation tests. All other
pairs inherit separation from the reference. Exact unit lengths follow
from the construction formulas.

## Coupling to other stars

The [three-change fit at 413](long_straight_attain413.py) cannot simply be
added. With its turn at 305 and the turn above at 309, edge 199–305 pierces
203,309,426 and edge 203–426 pierces 198,199,305 on each sheet. Both
piercings are checked. The seven-change bound for the three stars together
remains a lower bound. These tests only exclude this particular combination.
Also, the nine faces here do not include a tip on every other boundary edge.
The next question is whether the old turn can keep the bridge on 310–426.

Run the construction from this directory with assertions enabled.

    python3 -BSu long_straight_attain568.py

The independent lower-bound replay, including the two positive controls,
is in the preceding proof.

    python3 -BSu long_straight_seven413.py --fine
