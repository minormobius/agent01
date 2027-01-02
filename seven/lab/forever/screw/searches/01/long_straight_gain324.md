# Both new stars with every original star retained

2 January 2027 · Exact finite constructions and sharp local costs for independent audit

[Construction](long_straight_gain324.py) · [Two-tip lower bound](long_straight_twotips313.py) · [Joint cover](long_straight_twotips313.cpp)

## Two gains

Let C be the complete centers among 232 through 616 in either
[reference](long_straight_gain322.md). For every 0 < k ≤ 10⁻⁶,
both rows below give injective facewise affine unit placements in
three dimensions, with **all 385 bridges**. Count changes among the
617 fifth-disk positions after alignment.

| Changes | Complete boundary centers | First disk | Second disk |
|---:|---|---:|---:|
| 6 | (C minus {470}) ∪ {568,569} | 323 | 318 |
| 8 | C ∪ {568,569} | **324** | **319** |

Thus **six changes are necessary and sufficient** for a strict
gain within C ∪ {568,569} when both additions are required. The
[five-change theorem](long_straight_universal569.md) gives the
lower bound even counting only the [165 labels R](long_straight_local426.md)
and allowing all irrelevant bridges to be absent. Both examples
change only labels in R. The precise minimum to keep *all* of C
with both additions remains between six and eight.

## Repairing the second branch

Start from the [second 323/318 prescription](long_straight_other323.md).
The old changes are 308,414,470,471,534,535,572,573. Keep the
whole 569 fan. Replace exactly two bridge rows, using the same
[signed circle convention](long_straight_attain426.md).

| Tip | Directed axis | From | Chart | Parameter interval |
|---:|---|---:|---|---|
| 632 | 568–344 | 176 | T− | [−0.7455,−0.7445] |
| 833 | 313–534 | 207 | T− | [0.1575,0.1585] |

Recompute the dependent interiors at 344,568,534 with unchanged
turns and signs. Add the **positive** three-sphere root W with
ordered anchors 313,696,833, and both triangles of 313 against W.
All other signed turns of the prescription can vary independently
by ±10⁻⁶. The two wider intervals are also independent.

Couple identical parameters between the starting and ending
placements. Exactly seven existing positions change. These are the
two tips, the single interior H at 344, and both interiors at each
of 568 and 534. The verifier identifies the common positions by
their incidences, checks identical enclosures on the inherited
expressions and positive squared displacement at the seven.
W is additional. This is a discrete replacement. No collision-free
path between the placements is asserted.

For the six-change example retain the original positions at 470
and 471, and the original tips 691,897,940. Retain the original
prescriptions at 340,341,471. Delete just the three fan faces of
470 and its two interiors. This deals with the
[forced collision at 470](long_straight_project573.md) without
spending the last two old changes.

## Why changing just one tip cannot restore 313

Start at any member of the second 323/318 box. Fix the old disk
and require only the complete stars at **310,313,344,569**.
At least two tips in

    {632,757} ∪ {725,801} ∪ {630,624} ∪ {696,833}

must move, even if every interior can be replaced. The eight-change
construction above attains two from each such starting point by
coupling the shared parameters. The two counts refer to different
comparisons. Eight old positions change from the 322/317 reference.
No old position changes from the second 323/318 placement.

First, if 632 and 757 stay fixed, H is forced. The positive root
on 344,632,757 gives a triangle at 344,632 pierced by 177–178.
Similarly the interior I at 310 is forced when 725 and 801 stay.
The positive root on 310,725,801 gives a triangle at 310,725
pierced by 572–573. The starting placement supplies the remaining
root in each case.

* **Both 696 and 833 fixed.** The negative W gives an edge 696–W
  piercing the bridge 313,534,833. At the positive W the edge
  344–H pierces 313,696,W. Thus one of 632,757 must move.
  Independently, if 630,624 stay, cover the two charts of U about
  569–630 from 568 and both V roots on 569,U,624. Use the last
  two [569 contact groups](long_straight_far569.json) and the
  extra test of 313–W against 569,U,V. All possibilities are
  excluded in 47 leaves. This requires a second, distinct tip.
* **At least one of 696 and 833 moves.** Suppose the other six
  tips all stay. H and I are forced. Repeat the U,V cover with
  both 313 tips entirely free. For every surviving box solve the
  [two-tip problem](long_straight_price569.cpp) over both full
  circles, with both W signs. Use the [first list of 19 tests](long_straight_other323.json)
  with the *current* enclosures of U and V. A successful inner
  cover rejects that outer branch. Any unresolved branch requires
  splitting the outer interval and checking both signs again.
  The outer search succeeds in 82 visits with 21 complete inner
  covers taking 218,424 visits in total, at most 10,540 each.
  Hence one of the other six must move as well.

The two charts on each circle use the full signed intervals
[−1,0] and [0,1]. On T+ the origin would identify two distinct
labels, so the usual rescaled determinant is legitimate. Root
clipping uses the unit ray bound, followed at 569 by two
[interval refinements](long_straight_refine.hpp). The driver
checks incidences and the set of labels in use. The results agree
on both disks at both 40 and 44 bits. Substituting the repaired
H as a feasible control makes the joint exclusion fail on both grids.

## Full checks

The [all-pairs verifier](long_straight_audit145.py) runs on the
parameter boxes. The first 232 centers are complete in addition
to the boundary counts.

| Changed | Disk | V | E | F | Pairs | Box overlaps | Fine partitions | Rescaled | Varying |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 6 | 1 | 1,503 | 3,558 | 2,056 | 2,112,540 | 33,634 | 49,699 | 58 | 0 |
| 6 | 2 | 1,493 | 3,533 | 2,041 | 2,081,820 | 32,999 | 48,944 | 58 | 1 |
| 8 | 1 | 1,505 | 3,563 | 2,059 | 2,118,711 | 33,705 | 49,795 | 58 | 0 |
| 8 | 2 | 1,495 | 3,538 | 2,044 | 2,087,946 | 33,070 | 49,040 | 58 | 1 |

    python3 -BSu long_straight_gain324.py
    python3 -BSu long_straight_twotips313.py
    python3 -BSu long_straight_twotips313.py --fine

The [earlier lower bounds for the whole ring](long_straight_twenty322.md)
still require at least 6 or 4 further old changes from the 324/319
examples by the triangle inequality. Can the 470 fan be rebuilt
on the six-change disk, or can a third missing star be added with
a different choice of old positions? The whole tiling is open.
