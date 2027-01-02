# The last pair fails by the order of six rays at 202

2 January 2027 · Computer-assisted obstruction for independent audit

[Verifier](long_straight_link426.py) · [Link test](long_straight_next426.cpp) · [Pair reduction](long_straight_supplement426.md) · [Local region](long_straight_local426.md)

Use either [reference fifth disk](long_straight_gain322.md), any rigid
alignment and 0 < k ≤ 10⁻⁶. Write R for the same 165 old labels and
M = {309,426,534,573}. Allow every position outside R to move.
Require an injective facewise affine unit placement of the fifth disk
and complete stars at **426 and 569**. Even 568 is optional here.

**If 534 changes, at least three of the 161 positions in R minus M
must change.** In particular, retaining all four changes in the
[bridge fit](long_straight_gate426.md) costs at least seven positions
in R when restoring 426. The coordinates of all four may be refitted.
The [general six-change bound](long_straight_local426.md) for the three
stars still leaves six-sets that omit part of M.

## Why just one pair remains

With 534 moved, at least two positions in G minus M must move by the
[single-release proof](long_straight_next426.md). Here G is the same
142-label subset of R. With at most two moves outside M in R, both are
there, and one must be among the 25 anchors at 426. Repeat the
[pair reduction](long_straight_supplement426.md), keeping 309,426,573
free throughout. Neither the four-neighbor pin nor the mirror test
may be triggered by one of these three sites. The counts are unchanged
at 3125, 398 and 31, with exactly the same 31 pairs on each disk.

The subsequent thirty exclusions there use changed positions only
at 534 and the two extra sites. The reflections are at those sites,
the turns at 426 and roots at 309,573 allow their reference values,
and the omitted 573 turn origin 203 is forbidden by injectivity.
The only required new fans are 426 and 569, including 569 for the
negative wing at 534 in the 313,415 case. Thus those exclusions still
apply. The remaining pair is 535,572.

## Order lemma

Write the letters below for vectors based at 202. The four faces
with apex 202 and opposite edges AC, PB, CQ, BD occur in the old disk.

    A = 201    B = 309    C = 308    D = 573    P = 203    Q = 572

If the following eight determinants all have the same strict sign,
these four faces cannot be injectively placed. Write [XYZ] for the
determinant with columns X,Y,Z.

    [ABP] [ACP] [BCP] [BDP] [CDP]    [BCQ] [BDQ] [CDQ]

Indeed expand B = aA + cC + pP. Cramer's rule gives a,c > 0.
If p ≤ 0, the positive combination aA + cC is also B + (−p)P.
Scaling by a sufficiently small positive number gives a common point
of the AC and PB faces distinct from their apex. This works even
at p = 0. Hence p > 0.

Similarly expand C in B,D,Q. The B and D coefficients are positive,
and avoiding contact of CQ with BD forces the Q coefficient positive.
Now expand C = bB + dD + qP. The signs with P give b,d > 0.
The ratio [BDQ]/[BDP] is positive, so q is positive too.
Eliminating P gives

    aq A + (cq + p) C = (q + bp) B + dp D.

Both sides are nonzero by independence. Scaling again gives a contact
of AC with BD, a contradiction. This test survives even when the
signs of [ACB] and [BDC] are both unresolved. The lemma uses no
angle or length assumptions and works for reflected configurations.

## Cover for 535,572

1. Omit 534,535,572,573 from the [gate](long_straight_gate426.md).
   The 1610 cells left all use the positive root for 309. On T+ the
   five cells at 426 are impossible by the fan cover in 412 visits.
   This leaves T− [1975,3580]/4096 at 426.
2. Turn 534 from its reference position about 207–313, solving 535
   from 207,534,314. Omit 309,426,572,573 entirely for this projection.
   There are 26 discarded leaves and 5120 retained cells. In units of
   1/2048, T+ [−77,680] fails by the independent 569 cover ignoring
   535 as well, in 61286 visits. The remaining possibilities are
   contained in these closed ranges.

| Chart of 534 | Sign at 535 | Range |
|---|---:|---|
| T+ | + | [680,2048] |
| T− | + | [−2048,−939] or [954,1130] |
| T− | − | [−1168,771] |

3. Split at zero, then use bands of width at most 64/2048 starting
   at each left endpoint. Reconstruct 535 with three sphere refinements.
   For every band use the [reverse turn](long_straight_next426.md)
   from 203 for 573 with both signs of 572. Test the order lemma
   with the actual interval coordinates on each root before the
   ordinary contact list. Bisect the wider of the 426 and 573 turns,
   aborting at depth 32 if unresolved. All 75 bands close.

The 300 initial rectangles give 107754 nodes and 54027 excluded
leaves. The order test succeeds on 5580 root evaluations. This last
count includes internal nodes where a different root required further
subdivision. The reference 426 survives the free fan control and
the earlier reverse check still gives 1390 nodes without the order
test. The 40- and 44-bit replays use the same kernel. The driver
checks equality of all reference intervals used in the common
calculation and runs the pin and mirror screens on both disks.

    python3 -BSu long_straight_link426.py
    python3 -BSu long_straight_link426.py --fine

The earlier single-release and pair reductions are inputs to the
combined statement. The new order lemma and the 535,572 cover can be
checked separately. The next question is whether leaving 534 fixed
can avoid the three external moves when only 426 and 569 are required.
