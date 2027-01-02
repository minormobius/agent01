# From 103 five-position candidates to 23

2 January 2027 · Computer-assisted reduction for independent audit

[Starting 103](long_straight_release426.md) · [Verifier](long_straight_transfer426.py) · [Remaining indices](long_straight_transfer426.json) · [Index key](long_straight_fivesets426.json)

For either [reference family](long_straight_gain322.md), 0 < k ≤ 10⁻⁶,
allow exactly five changed positions among the 617 old labels after
any rigid alignment. Require an injective unit placement of the fifth
disk with complete stars at 426,568,569. Every other sixth-ring position
is free. Of the remaining 103 sets, 80 more are impossible under these
conditions. Only 23 remain unclassified. No surviving set is a fit yet.

## What can be reused

For each group take the union of all labels that can move. Outside
the explicit turns and forced reflections, delete that union from G
when testing old faces. Remove the corresponding contacts from the
fan. This gives a common necessary condition for the group. Project
the old turns with [one](long_straight_six413.md) or
[two](long_straight_seven413.md) attached sites. Reconstruct every
position needed in the fan by enclosing its angle or solving the
retained sphere branches. Keep omitted sites free throughout.

The verifier checks equality of the old intervals on G and of the
old and bridge incidences across the two references. It also checks
disjointness of the four groups below and membership in the starting
list. Indices always refer to the 289 original five-sets. The visit
counts below are for the [free fan](long_straight_free311.md).

## Old faces alone exclude 22

* Of the remaining sets, 17 move 342,408 and keep 178,179,464,341.
  Reflect 342 across 178,179,464. There is no unit solution for 408
  from 179,341 and the new 342.
* At 25 reflect 308 across 201,202,414 and 314 across 207,208,536.
  The edge 202–308 strictly pierces the face 207,208,314.
* At 43,46,47,48 reflect 313 across 206,207,415 and 314 as above.
  Turn 534 from 206 about 207–313 and solve 535 from 207,534,314.
  This is a valid origin since 206,207,313 still form a unit face.
  All branches fail in 19 terminal exclusions.

## Reflections and the 345 turn exclude 20

Thirteen sets move 314,535 while keeping 207,208,536,534,202,572.
Reflect 314 as above. With the negative root of 535 from 207,314,534,
edge 202–572 pierces face 207,314,535. For the positive root the 568
fan fails in 1276 visits for twelve sets. The exception 93 also moves
345,566,569. Turn 345 about 175–176 with both attached sites. Only
T+ in [−6,97]/2048 and the negative 569 sign survive. The 568 fan
fails on all eight bands in 26744 visits.

For 204,214,215,218 reflect 535 through 207,314,534, and repeat the
345 test (24730 visits). At 248,256 the same reflection and the 568
fan alone suffice (1286). At 209 the 345 test works with no reflection
and both 464,465 free (39230).

## Single old pairs exclude 27

In units of 1/2048 only T+ is needed after projection. Where there are
two ranges they apply to the positive and negative roots in that order.
All tested bands split at zero if crossed. A forgotten root need not
be reconstructed in the fan.

| Indices | Turn, solved site | Adjustment | Ranges | Fan | Visits |
|---|---|---|---|---:|---:|
| 205,220,226,231 | 345,569 | omit 566,567 too | − [−96,6] | 568 | 35154 |
| 216 | 345,569 | also reflect 535 | − [−96,6] | 568 | 23304 |
| 238,253,254,255 | 534,535 | forget 535 | [−124,103], [−124,5] | 569 | 6676 |
| 35,41,235,240,244,260–263,276,279,282 | 534,535 | none | [−77,103], [−77,5] | 568 | 61130 |
| 102,108,118 | 534,535 | reflect 314 | [−77,−43], [−77,170] | 568 | 82034 |
| 264,272,285 | 568,569 | reflect 535 | + [−6,140] | 568 | 307372 |

## Two turns exclude 11

Use the [paired projection](long_straight_keep426.md), deleting the
extra labels before forming its old contacts. For 96,110,111 four-site
case 5 retains 199 cells. Only the angle of 534 is needed for the 569
fan (20956 visits). For 53,61,62,63 case 3 retains 312 cells. The
569 fan needs 313 and the positive 534 root, and all 312 products
close (761116 visits).

For 245,277,280,283 use the two independent projections of four-site
case 24. Enclose the angle of 534 over [−77,0] and [0,103] in the
same units as above. Cross each band with every one of the 54 cells
of 569 in [−52,2], solving for 568 with positive sign. The 569 fan
closes in 243708 and 326022 visits.

    python3 -BSu long_straight_transfer426.py --fine

Both grids agree. Omit the flag for 40 fractional bits. The earlier
results are inputs. The next test is to change which end of the pair
is turned, or to change the angular origin after a forced reflection.
