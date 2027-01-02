# Six changes that omit one or more of the four exchange sites

2 January 2027 · Necessary conditions for independent audit

[Enumeration](long_straight_sixsets569.py) · [Lower bound at five](long_straight_universal569.md) · [Case containing all four](long_straight_twoextra569.md)

Take either [reference fifth disk](long_straight_gain322.md), any
0 < k ≤ 10⁻⁶ and any rigid alignment. Assume an injective facewise
affine unit placement of the fifth disk with **568 and 569 complete**.
Use J ⊂ K ⊂ G ⊂ R as in the five-change result, of sizes 103,137,142,165.
Write E for the old labels in R whose positions change and
M = {309,426,534,573}. All old positions outside R may change.

Suppose |E| = 6 and M is not contained in E. This screen gives
**1,685 candidate sets**, identical on the two references. The
following counts are for these two required stars alone. No condition
on 426 or the completion count is used.

## Enumeration

At least four changes are in J. At least five are in K since equality
at four in K forces M. Apply the [five requirements](long_straight_choices568.py)
for the two stars, together with the three [shorter 569 tests](long_straight_front426.md)
omitting 310,530 or 343,407 or 178,343 respectively. Each requirement
must contain a changed label. Use the 837 old implications from the
two lists of pins and the dot product for 313. A selected source
requires a change somewhere in its associated support.

Split on the first selected label of an unmet requirement or triggered
implication, as in the [earlier enumeration](long_straight_fivesets426.md).
At a leaf with all obligations met, keep the partial set. The 3,669
calls give 6 triples, 19 four-sets, 90 five-sets and 161 six-sets.
Every qualifying E contains one of these leaves. Fill all remaining
slots in every way subject to the J and K counts. Check every
implication newly triggered by a filler. Retain only sets missing a
member of M and remove duplicates.

| Test applied | Sets left |
|---|---:|
| All six labels selected | 70,740 |
| Four independent neighbors in R | 34,643 |
| Forced reflection contacts in R | 6,054 |
| Earlier proofs on G | 2,713 |
| Chain about 202 | 2,133 |
| Shorter 568 test | 1,997 |
| Reflection at 342 | 1,817 |
| Reflection at 313 | 1,685 |

The [localized filters](long_straight_local426.md) use only positions
in R. The only change to their evaluation is to memoize the affine
independence test for each set of neighbors within a single disk.
Among 6,054 sets, 4,343 have just five labels in G. In 3,341 cases
the intersection with G is in the [list of 289](long_straight_fivesets426.json).
The downstream exclusions for those 289 use just G and the two
required stars, as checked in the five-change proof. The sixth
change outside G cannot affect them. This step does **not** apply
a five-change theorem on R to six changes in R.

## Geometric tests

When 534 changes with 207,313,535 fixed it must reflect. Apply
the [old chain](long_straight_fivesets426.cpp) about 202, using
only fixed labels common to every member of each group, the
reflected 534 and the explicit moving sites of that chain.

| Mode | Condition after reflection | Sets excluded | Nodes | Leaves |
|---:|---|---:|---:|---:|
| 1 | 308 fixed | 411 | 72 | 38 |
| 2 | 308 changes, 573 fixed | 151 | 48 | 26 |
| 3 | 308,573 change and 307,314 fixed | 18 | 1,502 | 759 |

In mode 3 solve for 414 from 201,307,308 as well as for 572
from 202,308,573. Leave two exceptional sets pending, one moving
307 and the other moving 314.

Use the shorter 568 proof omitting 343,465 from the same first
fan tests linked above. It removes the 136 sets missing all its
remaining support. Apply the two [old corner arguments](long_straight_twoextra569.md)
under their own fixed-anchor conditions.

* For 180 sets with 342,408 changed and 178,179,341,464 fixed
  the required reflection at 342 gives no root for 408.
* For 132 sets changing 313,534,535 with 206,207,415,314,572
  fixed, reflect 313 through 206,207,415. Turn 534 from 206
  about 207–313 and solve 535 on 207,534,314. Omit every other
  change in the union of these sets. All turns fail in 24 leaves.

A surviving set can share 0, 1, 2 or 3 labels with M. The counts
are 881, 727, 75 and 2 respectively. The last two sets are

    309 344 407 426 568 573
    309 345 426 566 569 573

## Replay

    python3 -BSu long_straight_sixsets569.py --write /tmp/six40.json
    python3 -BSu long_straight_sixsets569.py --fine --write /tmp/six44.json
    cmp /tmp/six40.json /tmp/six44.json

Both grids give the same ordered list. The earlier fan exclusions
and lower bounds are separate inputs. These sets describe necessary
positions of changes. They supply no feasible placement.

The [turn tests](long_straight_sixturns569.md) now remove 707 sets,
including both with three changes in M.
