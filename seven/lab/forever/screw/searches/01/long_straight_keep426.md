# Only two four-site choices remain if 426 must stay complete

2 January 2027 · Computer-assisted reduction for independent audit

[Starting list](long_straight_choices568.json) · [Bridge construction and 426 obstruction](long_straight_gate426.md) · [Verifier](long_straight_keep426.py) · [Two old turns](long_straight_keep426.cpp)

Take either fifth-disk family under [322 or 317](long_straight_gain322.md)
at any 0 < k ≤ 10⁻⁶. The region here is the 135 labels of the
[previous screen](long_straight_seven413.md) together with **305 and
582**. If 426,568,569 are complete and at most four old positions
change in these **137** labels after alignment, the changed set there
is one of

    344 407 568 569
    345 566 568 569

All other labels may move. In particular the new tips and interior points
of the fans are free, including the shared tip on 568–569. The assertion
is necessary. Neither remaining choice has been shown sufficient.

## Starting assumptions

The previous lower bound of four in J already forces every change in
the region to be in J. Apply its four-site screen and number the
27 lists in the JSON key remaining from **0 through 26**. Thus 305
and 582 are fixed. The new proof uses 305 in the 426 exclusion and
allows 582 in the two-turn test. All references to omitting a label
mean deleting tests using it. No reference coordinate is substituted
for a free label in a contact test.

## Short exclusions

| Indices | Argument |
|---|---|
| 0 | Reflect 534 through 207,313,535. Omit 414. Turn 308 about 202–201 and solve 572 from 202,308,573. No old placement survives 27 leaves. |
| 1 | The [25-anchor implication](long_straight_gate426.md) applies because none of its anchors changes. |
| 2 | Reflect 313 through 206,207,415 and 314 through 207,208,536. Turn 534 from **206** about 207–313, then solve 535 from 207,534,314. No old placement survives 19 leaves. |
| 4, 6 | Reflect 314 through 207,208,536. For 535 from 207,314,534 the negative root forces 202–572 through 207,314,535. On the positive root the 568 fan fails in 1276 product visits. Omit 530,531,566,567. |
| 7, 8 | Reflect 342 through 178,179,464. There is no sphere root for 408 from 179,341,342. |
| 9, 16, 18 | Omit the union of all three sets and exclude the 568 fan in 5672 visits. |
| 10 | Omit the changed sites and exclude the 569 fan in 4036 visits. |
| 11, 13 | Reflect 535 through 207,314,534. Repeat the [two-wing test](long_straight_seven413.md) for the turns of 344 and 345 respectively. The old projections retain 28 and 103 cells. The 569 and 568 fans close in 36186 and 24730 visits. |

The single-pair verifier checks the three required triangles explicitly,
even when another incident triangle is omitted. The older applications
use the same three triangles as before.

## One old pair and a free fan

Use the notation (o,j,a,b,k) for turning a about o–j from its original
position and solving b from o,a,k. The [pair projection](long_straight_six413.md)
keeps both signs and retains unresolved roots. The following enclosures
are all on T+ in units of 1/2048. Split at zero and then into bands
of at most the listed width, starting at the low endpoint on each side.

| Indices | Pair | Positive b | Negative b | Width | Fan | Visits |
|---|---|---|---|---:|---:|---:|
| 14 | 176,175,345,569,568 | none | [−96,6] | 16 | 568 | 35154 |
| 17 | 207,313,534,535,314 | [−124,103] | [−124,5] | whole half | 569 | 6676 |
| 19, 21, 23 | 207,313,534,535,314 | [−77,103] | [−77,5] | 8 | 568 | 57634 |
| 20, 22, 26 | 176,344,568,569,345 | [−6,140] | none | 2 | 568 | 405676 |

Omit 566,567 for the first line, 464,465 for the second and
530,531,532,533,566,567 for each of the last two. The second line
needs only 534 and covers the union of both signs in two boxes. In all
other lines reconstruct b in every band for each allowed sign.

**Index 24** couples the two pairs. Project 534,535 while omitting
568,569 and vice versa. The first gives the third line above. Reversing
the second pair to turn 569 about 176–345 and solve 568 from 176,569,344
gives [−52,2] for the positive root alone. The 569 fan is independent of
535. Combine each of the 54 unit bands for 569 with each whole half
of the allowed range for 534. These two groups close in 243708 and
326022 product visits.

## The remaining coupled turns

For indices 3, 5, 25 use the following ordered pairs of turns in the
same notation. The exception is 573, turned from **203**. Hence the
positive chart at zero would identify distinct vertices and the
[scaled determinant](long_straight_gate426.md) applies there.

| Index | First pair | Second pair | First cells | Products | Retained |
|---:|---|---|---:|---:|---:|
| 3 | 206,207,313,415,312 | 207,314,535,534,313 | 19 | 1425 | 312 |
| 5 | 208,207,314,536,537 | 207,313,534,535,314 | 21 | 2226 | 199 |
| 25 | 202,309,573,572,308 | 207,313,534,535,314 | 29 | 5017 | 178 |

The projection covers both charts of the first angle, rejecting cells
by the central triangle and then by both wing choices. Keep every
unresolved interval down to width 1/64. For the second angle its central
triangle has two fixed anchors and can be screened separately. For
each remaining 1/64 cell, form its product with every saved first cell.
Recompute both first roots, then both second roots for every live first
branch. Use all six old triangles against the fixed core, within the
pairs and between them. A failed enclosure keeps the corresponding
possibility. In particular when the first wing cannot be enclosed the
second wing can still be tested against fixed faces because its third
anchor never uses the first wing. Record both possible surviving signs
of the second wing.

* For 5 and 25 the fan at 569 needs only 534 from the four sites. Its
  parameter is in [−6,15] on T+ in units of 1/64. The three bands split
  at 0 and 8 close in 20956 product visits.
* For 3 only T+ survives at both angles. The 313 range is [−3,5], the
  535 range [−4,35] in the same units. The sign at 534 is positive.
  Reconstruct it on all 8 × 39 boxes, using the new 313. Omit 415 and
  535 from the 569 contacts. The 312 fan tests close in 761116 visits.

This accounts for **25 of 27**. Indices 12 and 15 remain. They both
move the endpoints of the shared bridge and one adjacent pair. The
next test can turn first one endpoint, then the other, and solve the
remaining two old positions by sphere intersections.

## Replay

    python3 -BSu long_straight_keep426.py --fine --chain

The chain flag includes the preceding lower bound, enumeration and 426
obstruction. Without it these results are inputs. Omit the fine flag for
40 fractional bits. The two grids agree. The new verifier checks that
both disks have identical intervals on the 137 positions and the same
old and bridge incidence, so one interval calculation covers both.
