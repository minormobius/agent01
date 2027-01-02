# A sharp choice among 313, 344 and 568 around a complete 569

2 January 2027 · Computer-assisted local theorem for independent audit

[Near semicircle](long_straight_elbow569.md) · [Far verifier](long_straight_far569.py) · [Interval proof](long_straight_far569.cpp) · [Tests](long_straight_far569.json)

## What four changes buy

Use either [reference disk](long_straight_gain322.md) at any
0 < k ≤ 10⁻⁶. Count changes after any one common rigid alignment,
even just among the [183 specified old positions](long_straight_triad569.md).
All sixth-ring positions are free. Require a facewise affine injective
unit placement on the fifth disk and the stated complete stars.

**If 569 is complete and at most four old positions change, at most
two of 313,344,568 can be complete. Every pair is possible.** The
same holds replacing 568 by 345. In particular either quartet requires
at least five changes. Existence at five is open.

Here are the controls. Each uses four changes among all 617 old
positions and keeps all 385 bridge triangles. All three complete
310 or 311, and all three complete 534,567,569.

| Fit | 313 | 344 | 568 | 345 |
|---|---|---|---|---|
| [Trade](long_straight_trade534.md) | no | yes | yes | yes |
| [Switch](long_straight_switch313.md) | yes | no | yes | yes |
| [Near bridge](long_straight_elbow569.md) | yes | yes | no | no |

For the proof assume either 568 or 345 complete together with 569.
The [four-change classification](long_straight_fork569.md) forces
exactly M = {309,426,534,573} among the 183. In particular 534
has moved. Its three anchors 207,313,535 are fixed and noncollinear,
so it has to be the reflection in their plane. The argument below
allows **arbitrary positions of 309,426,573**. It also needs no
specified triangle beyond the old disk and the stars under test.

## A smaller sufficient support

For the conditional result fix the following 46 positions at the
reference values except for reflected 534.

    50 59 60 63 64 93 94 171 175 176 177 178 179 180 182
    199 200 202 203 204 205 206 207 306 310 311 312 313
    342 343 344 345 346 407 415 530 531 532 533 534 535
    566 567 568 569 572

Let B be tip 624 on 345–569. If 569 is complete and B is on the
far semicircle from 176, the 46 suffice to force a loss of 313 or
344. To remove the semicircle assumption, also fix 408,465 when
requiring 568, or 49,291,385 when requiring 345. In either case the
[near exclusion](long_straight_elbow569.md) gives |B−176|² > 3/2.
This proves the conditional results on 48 and 49 positions respectively.
It also finishes the reduction from M since all these labels are in
the 183. No bound on the number of other changes is used in the
conditional results.

## Projecting three stars

Use the [circle charts](long_straight_angles.hpp) and
[closing roots](long_straight_refine.hpp). In each chart write
the integer bounds below in **units of 1/128**. For 569 take

* x on 569–568 from 176, giving F = 630,
* y on 569–345 from 176, giving B,
* z on 569–F from 568, giving U.

The last point V has unit distances to 569,U,B. Both signs are
tested. In order around 569 the link is 568,F,U,V,B,345,176.
With y anywhere on T−, a cover by old and internal crossings
leaves only T− for x and −16 ≤ y ≤ 0. More precisely every survivor
lies in one of the following two rows.

| x on T− | z on T+ | z on T− |
|---|---|---|
| [8,39] | [−128,−80] | [80,128] |
| [76,124] | [80,128] | [−128,−80] |

The z columns are alternatives. A box inside a permitted row is
kept without a feasibility claim. The cover always splits coordinates
on their original charts. Roots with unresolved denominators cannot
discard a box.

Two independent old-disk projections give the following necessary
ranges for bridge tips.

| Star | Oriented edge | From | T+ | T− |
|---|---|---|---|---|
| 313 | 313–415 | 206 | empty | [−27,128] |
| 344 | 344–568 | 176 | empty | [1,116] |
| 344 | 344–407 | 177 | [80,128] | [−128,−19] |

For each projection the opposite tip has both full charts and the
last point has both signs. At 344 we reuse the
[projection argument near 177](long_straight_switch313.md#a-projection-test-for-the-near-return-at-344).
The new joint tests use only ordinary crossings.

## The incompatibility

Cut the retained rectangles in x into closed intervals of width one
in the table units. The joint checks give

| x | Impossible | Initial boxes | Successful joint tests |
|---|---|---:|---:|
| [8,39] | 344 | 62 | 781 |
| [76,101] | 313 | 50 | 2,010 |
| [101,124] | 344 | 46 | 630 |

Both tests apply at x = 101. To check each box, keep all fan
crossings at 569 active and try the following for each surviving
root. The local labels 590,591,592,593 denote B,F,U,V respectively.
Labels 617–619 are reserved for the other star.

1. In the middle interval take P = 696 on 313–415. Subdivide the
   projected range for P. Either the segment 313,P meets 569,U,V
   or the segment 569,U meets 313,415,P. These two tests against
   the central triangle suffice after projection.
2. In the two outer intervals cover the entire product of the
   projected tip ranges at 344. Both closing signs are allowed.
   Either the proposed fan fails its own tests or a triangle of
   569 obstructs it. The subdivision tree stores only the enclosures
   and old tests for 344. All tests involving the variable fan
   at 569 run anew for the current box.

An unsuccessful subcover always requires subdividing the 569 box
and reconsidering both signs. Exhausting the outer depth without a
proof fails verification. All edge and face incidences for the tests
are checked by the driver. The signed determinant rules, including
the paired weak signs, are those of the [free fan](long_straight_free311.md).

## Replay and remaining gap

    python3 -BSu long_straight_far569.py
    python3 -BSu long_straight_far569.py --fine
    python3 -BSu long_straight_far569.py --controls

Both grids on both disks give 3,924 and 682 visits for the two
tip projections, with 23 sector exclusions at 344. The initial
569 projection takes 122,764 visits and retains 170 boxes. The
three joint covers add 13,164 visits at 569, 66,193 at 313 and
3,626,366 at 344, with 292,021 distinct nodes at 344. The controls
replay all six positive fits. The near proof and four-change
classification are separate inputs with their own replay commands.

Requiring 568 and 569 already [costs 426](long_straight_gate426.md)
at four changes. Now a second reference center is lost unconditionally.
Counting only the original centers plus 568 and 569, when both new
ones are required this gives an upper bound of **322 or 317**,
with **321 or 316** attained. Closing this one-center gap requires
retaining every other original center, including 310,311,534,572,
or proving a further unavoidable loss. The infinite tiling remains open.
