# Exactly one alternative can move 573 and keep 309 fixed

2 January 2027 · Computer-assisted local theorem for independent audit

[Verifier](long_straight_project573.py) · [Cover](long_straight_project573.cpp) · [Crossing rows](long_straight_project573.json) · [Attainment](long_straight_attain426.md)

Fix either [reference](long_straight_gain322.md) at 0 < k ≤ 10⁻⁶.
After a rigid alignment allow at most six old changes in the
[165 positions R](long_straight_local426.md). Require an injective
facewise affine unit placement with 568 and 569 complete. All
sixth-ring positions and the remaining old positions are free.

**If 573 moves but 309 stays fixed, the changes in R are exactly
308,414,534,535,572,573.** Both disks realize this set with 426
also complete. In this case the original face at 470 on bridge
691 must change or disappear. Even if the other bridges are absent,
edge 314–535 passes strictly through that reference triangle. This
conclusion allows a new fan at 470.

## Starting list and short tests

The [previous reduction](long_straight_sixcore569.md) leaves the
family containing {309,426,534,573} and an ordered list of 288
six-sets. Just 18 sets on that list contain 573. All row numbers
below are zero-based on that list. Old positions used in the
reductions lie in R and have identical enclosures on the two disks.

* Row 2 forces reflections of 534 and 307. With those positions
  the [old chain test](long_straight_fivesets426.py) in mode 3
  excludes the other four sites in 1,250 nodes and 633 leaves.
* In row 13 reflect 308 and 314. The edge 202–308 pierces 207,208,314.
* In 7,14,121,140 reflect 314 in 207,208,536. Solve 535 from
  207,314,534. Both signs exclude the free 568 fan in 1,276 and
  1,542 visits. Rows 7 and 14 are additional savings outside the 18.
* In 11 and 61 reflect 314 as before and respectively 308 or 313
  in their three fixed neighbors. Use 206 as the origin at 534
  after 313 moves. The [paired projection](long_straight_keep426.md)
  of 573,572 with 534,535 leaves no cells. In 109,131,133,135
  reflect 314 and omit 405,537,544,603 together. The 135 cells
  keep 534 on T+ in [−3,6]/64, inside the previous free 569 cover.
* In 262 the complete ordered projection for case 15 of the
  [endpoint proof](long_straight_five426.md) is unchanged when
  dropping 572 and 573. None of its 988 cells needs those positions
  for the 568 fan. Use the earlier fan proof.

## Coupled angle covers

Use the two [circle charts](long_straight_angles.hpp), and measure
all remaining bounds in units of 1/2048. The verifier lists the
axes, reference origins and ordered sphere anchors in OPS. Turn
573 from 203, which is distinct by injectivity. This permits the
rescaled displacement test there. Every other turn starts at its
own original position with fixed axis endpoints. At each closing
site take both [sphere signs](long_straight_refine.hpp).

| Row | Nodes | Necessary alternatives | Link exclusions |
|---|---:|---|---:|
| 18 | 54,042 | 534 on T+ in [−192,896] or T− in [−1180,−1109] with negative 535 | 9,721 |
| 84 | 128,090 | 313 on T+ in [−96,160], 535 on T+ in [−320,1120], positive 534 | 0 |
| 128 | 15,448 | 534 on T+ in [−192,480] | 0 |
| 282,284,286,287 | 1,590 | 534 on T+ in [−96,384] with positive 535 or [−96,32] with negative 535 | 0 |

Begin on all closed half charts, including all endpoints. A box
already inside a target may stop as soon as every root sign the
target needs is assigned. Else use metric impossibility, the
[order lemma at 202](long_straight_link426.md) in row 18, or
verified disjoint edge and face crossings. A numbered stage in
the crossing data can include rows using earlier positions. This
allows pairing complementary weak signs across stages with the
same coordinates. Unresolved roots request subdivision in their
dependencies. Any other surviving branch outside the target requests
subdivision of the product. Running out of depth fails verification.
Dropping all targets in 18 is a negative control and leaves the
cover unresolved. The construction establishes actual existence.

## Completing the exclusions

Use the [earlier fans](long_straight_keep426.md) at 569 for 534 on
T+ through [−192,480] and for the first part of row 84 with 535
in [−128,1120]. These arguments require no 572 or 573.

* For row 18 add the T+ bands through 896 in 193,124 fan visits.
  Thus the T− alternative is necessary. Reconstruct the negative
  535 root on that entire interval and bisect until the strict
  piercing of 470,691,w by 314–535 is verified. This takes six
  bands per disk, with w = 1427 or 1409 respectively.
* For 84 add the remaining 48 rectangles in 407,344 visits.
  Row 128 already lies inside the earlier cover.
* For the last group omit the union of all extra sites in the old
  projection. In 282,284,286 restore 535 on each indicated sign
  and test 568 on bands of width eight in 579,982 visits.
  Row 287 changes both 568 and 569. Independently project 569
  on T+ in [−52,2] with positive 568, omitting the four other
  changes. Cross all 54 cells with five bands for 534, using
  cuts −96,0,103,232,360,384. The free 569 tests use no 535 and
  take 2,178,506 visits.

This removes 17 of the 18 and two others. The 269 remaining sets
outside the exchange family include the attained row 18. For a
strict gain there are also [six pairs](long_straight_twoextra569.md)
adjoined to the exchange. Thus at most 275 supports remain for
a gain under the six-change budget. The order of previous lists
and the earlier fan covers are separate inputs.

    python3 -BSu long_straight_project573.py
    python3 -BSu long_straight_project573.py --fine
