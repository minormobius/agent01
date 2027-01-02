# Four changes close 413 with 292 and 305

2 January 2027 · Exact finite construction and computer-assisted bounds for independent audit

[Combined replay](long_straight_four413.py) · [Pins, sets and contacts](long_straight_four413.json) · [Cost-three theorem](long_straight_block413.md) · [Reference disks](long_straight_gain326.md)

Take either 326/323 reference at any 0 < k ≤ 10⁻⁶. After any
rigid alignment, count changed old positions in the previous 77
labels, or in the larger set R defined below. Require an injective
facewise affine unit placement of the fifth disk. Allow the whole
sixth ring to change and impose only the stated complete stars.

| Required boundary stars | Minimum in either region |
|---|---:|
| 413 | 3 |
| 413 and at least one of 292,305 | 4 |
| 413 and both 292,305 | 4 |

For the lower bounds use [the preceding proof](long_straight_block413.md).
For the upper bound of four use the simultaneous construction below.

**At cost four in R**, adding 413 while keeping either 292 or 305
forces one of just three sets of changes in R. The third works for
both stars but always loses 291. Keeping 291 as well forces one of
the first two sets.

    304 413 540 541
    305 413 542 543
    434 435 550 551

The reference disks have all three stars 291,292,305 complete.
R consists of the 77 plus all labels of the 83 ordinary pin
records in the certificate. These 122 labels avoid the fourteen
previous edits. All other old points are free in the bounds.

## Opening 413 from the other side

Leave 413 itself fixed. Turn 434 from its old position about
107–292 on T+ at 0.87890625, then take the negative root for 435
on 107,434,293. Turn 551 about 105–291 on T− at 0.15625 and take
the negative root for 550 on 105,551,290. These two pairs share
no edge. The original neighbors of 413 stay fixed.

Rebuild the sixth ring only at the three required stars. The
413–305 tip, numbered 618 here, is shared. The [exact turn
routine](long_straight_equal322.py) gives each of the eight turns
including the two old ones an independent radius of 10⁻⁶.

| Point | Turn axis and origin, or ordered root centers | Chart and parameter, or root sign |
|---:|---|---|
| 617 | 304–413 from 198 | T+ 0.06952433 |
| 618 | 305–413 from 198 | T+ −0.02569983 |
| 619 | 413–617 from 304 | T+ 0.82198707 |
| 620 | 413,619,618 | − |
| 621 | 305–542 from 199 | T− −0.27715018 |
| 622 | 305,618,621 | + |
| 623 | 292–385 from 106 | T− −0.25007944 |
| 624 | 292–434 from 107 | T− 0.08727398 |
| 625 | 292,623,624 | − |

Both controls have 626 vertices, 1,484 edges, 859 faces, and 235
complete stars. The checker verifies the labelled subcomplex and
checks 15,291 affected face pairs including 380 overlapping boxes.
Every other pair is inherited from the old disk. This witness
discards the rest of the sixth ring. It gives no increase over
326/323 by itself.

## Deriving the three sets

Use the previous three requirements at 413. Each two-wing pivot
proof also supplies a requirement outside the corresponding triple.
Use only the old labels of its projection, fan tests and defining
axes, then remove the three freely parametrized sites. At pivot
305 include the negative-chart test for whichever of 292 or 305
is required. None of the old reference positions of the moving
triple constrains that projection, since the pivot has its full
circle and the other two sites have both root signs.

Add three free 413 exclusions from the certificate. Rows 2,3,4
use 34,024, 50,266 and 67,436 product visits. The old labels of
each contact list and its defining faces give a requirement.
In addition to the ordinary pins, check these implications.

* If 292 moves with 106,107,434 fixed, its reflection is forced.
  Row 1 excludes 413 on that reflection in 8,336 visits, so
  another label in the anchors or test must move.
* If 291 moves with 105,106,551 fixed, reflect it. The two-wing
  projection about 106–107 with pivot 292 and wings 385,434
  is empty after 21 discarded leaves. This forces another change
  outside all four of 291,292,385,434 among the anchors and the
  remaining projection labels.
* If 305 moves with 198,199,542 fixed, the reflected ray from 198
  has dot product below −0.530 with the ray to unchanged 304.
  The unit spheres for 413 then miss, since a common unit neighbor
  of 198,305,304 requires a dot product of at least −1/2.

The 77 already require four changes. At budget four all 45 further
labels in R must therefore be fixed. Branching on the first chosen
member of each pending requirement with 86 implications takes
225 calls for 292 and 222 for 305. Both leave exactly the sets above.

## Why the third set loses 291

Project 551 about 105–291 and allow either root of 550 on
105,551,290. Use R without 434,435, leaving that pair free. After
52 discarded leaves the 160 surviving intervals lie on T+ in
[−3,78] or T− in [283,362], in units of 1/2048. Neither of the
following tests uses 550,434 or 435.

On T+, split at zero. Both 413 fan tests close with 30,002 and
34,174 visits. On T−, divide at 293,303,…,353. Allow the full tip
circles at 291 on 291–385 from 106 and 291–551 from 105, and
both roots for the interior. All eight covers close with respective
visit counts 754,806,790,774,744,720,714,710. In particular no
choice of the free sixth-ring positions can rescue this case.

## Replay

    python3 -BSu long_straight_four413.py --parallel --fine

Remove `--fine` for 40 bits. Both precisions use integer enclosures.
The combined command replays the previous cost-three proof first.
The tests here were run in stages on the final reference boxes.
The remaining two sets share the same structure. Each moves 413,
one of its two outside neighbors and two sites beyond that neighbor.
The immediate next test is a projection keeping just the neighbor
and 413, then trying to exclude a required fan independently of the
last two positions.
