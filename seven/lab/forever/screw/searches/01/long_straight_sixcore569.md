# Five sites cannot all stay fixed in a six-change completion

2 January 2027 · Computer-assisted local theorem for independent audit

[Verifier](long_straight_sixcore569.py) · [288 alternative sets](long_straight_sixcore569.json) · [Previous 541](long_straight_sixlock569.md) · [Sharp exchange](long_straight_equal322.md)

## What has to move

Fix either [reference fifth disk](long_straight_gain322.md) at any
0 < k ≤ 10⁻⁶, after any common rigid alignment. Require an injective
facewise affine unit placement with complete 568 and 569. Write E
for the changed old positions in the [165-label set R](long_straight_local426.md).
No sixth-ring position is fixed. Assume |E| ≤ 6. Even without a
requirement to gain a center, all three bounds hold simultaneously.

| Changes required | Among these labels |
|---:|---|
| ≥ 1 | **407,408,534,535,569** |
| ≥ 2 | 408,464,465,531,533,534,535,566,567,568,573 |
| ≥ 3 | 314,341,407,408,415,426,464,465,531,533,534,535,566,567,568,569,572,573 |

In particular if the five sites in the first row stay fixed, at
least seven of the other 160 must change. The three rows overlap.

There is a separate conclusion if the count of complete centers in
C ∪ {568,569} strictly exceeds the original **322 or 317**, where C
is the original set of complete centers among 232 through 616.
**All six changes in R must then come from a list of 294 six-sets
using just 47 labels in total.** These are necessary possibilities.
None is established feasible. The list consists of

* [six pairs](long_straight_twoextra569.md) each adjoined to
  M = {309,426,534,573}, and
* the 288 sets linked above. Each keeps 309 and 426 in place.

Only one of the 294 sets reaches outside the [137-label set K](long_straight_keep426.md).
This exception is {314,339,534,535,536,582}. If position 409
outside R also stays fixed, the old reflection filter on R ∪ {409}
excludes that set on both references. Thus with at most six changes
on the **entire fifth disk**, at most 293 sets remain using 46
positions. Under this last budget every change is in K because a
gain already consumes all six changes inside R.

## Reduction

At cost at most five the [sharp bound](long_straight_universal569.md)
is attained by the exchange and precludes a gain. Through six changes,
either E contains M or it belongs to the [previous list of 541](long_straight_sixlock569.md).
The first case needs the extra-pair screen only when a gain is
requested. Here we reduce the second case using just 568 and 569.

Use the following transfer of the four-site proofs. Pick a four-site
pattern. For a group of six-sets containing it, remove the union of
their extra changes from the old contact tests. Check that the fan
to be used needs no removed position. If the new projection fits
inside the earlier covered range with the required signs, the same
free fan proof applies. No feasibility of an old projection cell
is assumed.

Use the [indices from 0 to 26](long_straight_choices568.json) in
the key `remaining`. The exact membership tests are in `group`.
The six groups are disjoint. All old inputs after the initial list
agree across disks on G.

| Index | Pattern | Sets | Projected cells |
|---:|---|---:|---:|
| 3 | 313,415,534,535 | 41 | 312 |
| 5 | 314,534,535,536 | 35 | 199 |
| 12 | 344,407,568,569 | 50 | 703 |
| 15 | 345,566,568,569 | 41 | 988 |
| 24 | 534,535,568,569 | 41 | 180 and 54 |
| 25 | 534,535,572,573 | 44 | 207 |

* For 3, 5 and 25 use the [coupled projections](long_straight_keep426.md).
  In 3 the two angle ranges and positive sign of 534 are unchanged.
  In 5 and 25 the fan at 569 requires only the angle of 534. The
  original cover on T+ in [−6,15]/64 includes all 207 cells of 25,
  up from the original 178, and all 199 cells of 5.
* For 24 project the two old pairs independently after omitting the
  other pair. The [same ranges and signs](long_straight_six413.md)
  allow the old product test at 569. It ignores 535 and reconstructs
  568 with the positive sign.
* For 12 and 15 run the [endpoint verifier](long_straight_five426.cpp)
  in projection mode both with and without these omissions. The
  ordered lists of retained cells agree exactly. Both charts and
  the surviving sign are checked in the projection. Each old fan
  cover uses only the cell angles, the unchanged defining sites for
  the two turns and the fixed sites in the fan rows. In particular
  neither of the two dropped old wings is an input to that fan.
  Identical order also gives identical grouping into angular bands.
  The original [full fan proofs](long_straight_five426.md) are
  separate inputs. The new `--cells-only` mode stops before the fan.

## One more pair of changes

For {208,314,315,534,535,536} reflect 208 through fixed 94,207,537.
Omit 315. The first turn of index 5 about 208–207 must now start
from **94** since the reference 314 need no longer be on the circle.
The old unit triangle 94,207,208 makes this a valid origin. The
25 first bands yield 2,650 products with 250 surviving cells.
The second turn, at 534, is on T+ in [3,24]/64. Through 15/64 the
old 569 cover applies. Test the remaining five bands with cuts
15,18,21,22,23,24 in 156,496 visits. This fan uses none of
208,314,315,535,536.

Consequently 541 − 252 − 1 = 288 sets remain. Their intersections
with M are empty in 166, just 534 in 104, just 573 in three and
534,573 together in 15.

## Checking the counts

For the first table test each row against all 288 sets and M itself.
Each lower bound persists when more labels change. To obtain the
five sites, branch on a label of the first set still missed, remove
all sets hit by that label and repeat to depth five. The displayed
five-set is the unique set of at most five labels meeting every
member of this **candidate family**. Smaller sets might suffice on
the geometrically feasible subfamily. No minimality for placements
is asserted.

    python3 -BSu long_straight_sixcore569.py
    python3 -BSu long_straight_sixcore569.py --fine

Both grids give the same lists. The next local question is whether
the 18 alternatives moving 573 can keep 572 complete. They all
move 572 too. The gain branch containing M has its own six tests.
This finite classification leaves open a repeatable extension of the
whole tiling and any upper bound counting arbitrary new centers.
