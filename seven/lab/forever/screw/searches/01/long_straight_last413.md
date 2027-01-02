# Four stars force five old displacements

2 January 2027 · Computer-assisted theorem for independent audit

[Verifier](long_straight_last413.py) · [Contact rows and subdivision](long_straight_last413.json) · [31 candidate sets](long_straight_sets413.json) · [Four-change construction](long_straight_four413.md)

On either [326/323 reference](long_straight_gain326.md) and for
every 0 < k ≤ 10⁻⁶, take any rigid alignment. Require an injective
facewise affine unit placement of the fifth disk together with
complete stars at **291, 292, 304 and 413**.

* At least **five** of the 122 old positions in the preceding
  region R must move.
* If at most five move in the enlarged 185-label region H,
  exactly five move in R. On both disks the screen leaves the
  same **31 possible sets** on 29 labels, listed in `cases`.
  Feasibility is open for each of these candidates.

H adds to R the labels in the 128 new pin records. All positions
outside the region being counted are free. Both regions avoid the
[fourteen prior edits](long_straight_remaining325.md). No sixth-ring
position is fixed and no completion at 305 is required. The three
other stars are already complete on the references. This describes
the cost of recovering 413 without sacrificing them. A general
fifth disk has no imposed budget.

## Reduce to two pairs of moving sites

By [the four-change proof](long_straight_four413.md), at cost four
in R, requiring 292 with 413 leaves three sets. Requiring 291
eliminates 434,435,550,551. For the two remaining cases the 413
fan and a few other stars suffice even after dropping a whole
pair from the calculation.

| Possible changes | Release outright | Pivot a | Axis o–j | Centers for 413 |
|---|---|---:|---|---|
| 304,413,540,541 | 540,541 | 304 | 198–197 | 198,304,305 |
| 305,413,542,543 | 542,543 | 305 | 198–199 | 198,305,304 |

In all three exclusions one may also release 307,313,544,545,603,604.
Call the remaining 116 labels U. This last release concerns the
three exclusions, not the initial reduction to the three sets.

Use the [one-wing projection](long_straight_six413.cpp) to depth 15
on both circle charts. The executable's `--empty` option selects
this depth and returns all surviving cells. Zero turn is allowed.
The old triangles oja and the two triangles at 413 are necessary
regardless of the other two positions. Check the root signs and
enclose each surviving cell in one of the following **closed**
ranges. Units are 1/32768. At pivot 304 the calculation discards
55 leaves and retains 959 cells. At 305 it discards 206 leaves
and retains 5,566.

| a | Chart | 413 root | Enclosure | Cells | Exclusion |
|---:|---|---|---|---:|---|
| 304 | T+ | − | [−464,512] | 959 | 413 |
| 305 | T+ | + | [−90,216] | 305 | 413 |
| 305 | T− | − | [−23504,−23264] | 186 | 292 |
| 305 | T− | + | [−10720,−5600] | 5,059 | 304 |
| 305 | T− | − | [−13240,−13230] | 10 | 305 approaches 96 |
| 305 | T− | − | [10620,10626] | 6 | 413 approaches 197 |

## Complete freedom on the new tips

The [earlier positive-chart covers](long_straight_block413.md)
at 304 and 305 use no contacts on the respective released pair.
They only need the pivot and the indicated 413 root. Reuse them
on [−454,116] at 304 and on the whole listed T+ range at 305.
For the rest at 304 add five contact rows and cover [−464,−454]
and [116,512] in a total of 89 boxes. The three-angle fan test
closes in 3,421,882 visits, maximum 59,990 per box.

On the first long negative-chart range at 305, split into five
boxes of width 48. The free 292 fan is impossible in 12,718
visits. On the next range, split into forty boxes of width 128.
The 304 tips turn independently about 304–413 from 198 and
304–541 from 197. Both roots for the final interior are excluded
in 27,090 visits in total. Neither argument uses 542 or 543.

## Resolve the two near coincidences

The final sixteen cells are difficult in the old coordinates.
They put a moving point A very close to a **different** old
point K. Both points are at unit distance from O = 198 and J.
In the first case (A,K,J) = (305,96,199). In the second it is
(413,197,304).

Use the old intervals above to enclose both moving sites. The
checker verifies |A−K|² < 3/(1024²+1) on each entire range.
Take the circle chart around OJ with origin K. Its positive
chart has chord squared 3z²/(1+z²), while the negative chart
has chord squared at least 3/2. Hence 0 < |z| < 1/1024. Equality
of the points is forbidden by injectivity.

Write u = J−O and v = K−O. Then

    A − K = |z|/(1+z²) · sign(z) · ((u−2v)z + 2 u × v).

For each sign of z replace A−K by the last two factors in every
oriented volume containing **both** A and K. Subtracting the K
column from the A column shows that this divides the volume by
a strictly positive scalar. Volumes with only one of the labels
keep their original enclosures. This avoids dividing intervals by
a number arbitrarily close to zero.

| A | Sign of z | Piercing edge | Pierced triangle |
|---:|---|---|---|
| 305 | − | 12–96 | 198,199,305 |
| 305 | + | 305–413 | 96,198,199 |
| 413 | − | 197–540 | 198,305,413 |
| 413 | + | 95–197 | 198,304,413 |

Each row has five strictly signed determinants. Thus neither
range permits even the old disk. This finishes the lower bound.

## Equality screen and replay

The three exclusions each imply that at least one label in U
outside the corresponding four must change. Each proof ranges over
the full circles and both root choices, including unchanged values
of the four sites. The implications therefore hold even if only
a subset of those four moves. At budget five in H the lower bound
already consumes all five in R. Use those three requirements,
the previous ones at 413 and 292, and the 86 previous implications
together with 128 further checked pins. Each screen takes 863 calls.

    python3 -BSu long_straight_last413.py --parallel --fine

Omit `--fine` for 40 fractional bits. The command includes the
previous two proofs and both constructive controls. The checks
were run in stages, with the 89 additional fan boxes verified
against the replay inputs. The 40-bit batch used a smaller visit
cap of 60,000. The 44-bit run agreed on every count. Integer
enclosures share code between the two runs. Independent audit
remains desirable.

The next construction test is the five-site set 304,305,413,541,542.
It allows the two pivot angles to vary together. The proved
four-site exclusions move at most one of these pivots at a time.
