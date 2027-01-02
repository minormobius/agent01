# The two ways to keep 567 when completing 569 at minimum cost

2 January 2027 · Computer-assisted classification for independent audit

[New checks](long_straight_fork569.py) · [Two folds at 175](long_straight_quartet569.md) · [Earlier enumeration](long_straight_triad569.md) · [Bridge fit](long_straight_gate426.md) · [Path fit](long_straight_fit569.md)

Use either [reference fifth disk](long_straight_gain322.md), any rigid
alignment, 0 < k ≤ 10⁻⁶ and the [same 183 old labels](long_straight_triad569.md).
Only changes in these labels count. Every other position may vary.
Write

    L = {346,405,567}
    P = L ∪ {566}
    M = {309,426,534,573}.

For an injective facewise affine unit placement of the fifth disk,
the following table lists **all** changed sets at the indicated minimum,
except on the last line where only a lower bound is known.

| Stars required | Cost | Sets |
|---|---:|---|
| 569 | 3 | L |
| 426,569 | 3 | L |
| 567,569 | 4 | P or M |
| 426,567,569 | 4 | P |
| 345,569 | 4 | M |
| 568,569 | 4 | M |
| 345,426,569 | ≥5 | Open |

Each attained minimum is realized even among all 617 old positions
with all 385 bridge faces present. For L use the
[three-move fit](long_straight_relay569.md), for P the
[path fit](long_straight_fit569.md), and for M the
[bridge fit](long_straight_gate426.md). The latter retains **both**
345 and 567 and adds 568 and 569. The loss of 426 on M is compulsory.
In particular the [quartet bound](long_straight_quartet569.md)
continues to hold when the requirement at 567 is removed.

## A screen requiring just 569

Suppose the cost is at most four. Let H consist of G plus the six
anchors in the [turn theorem](long_straight_relay569.md), 148 labels
in total. At least three changes occur in G. Equality there forces L
by the [unique triple theorem](long_straight_solo569.md).

If just three occur in H, they are L. The quartet obstruction rules
out 345, and 568 would require four in G. To apply the 567 bound, we
must still allow an arbitrary fourth change among the 35 labels
outside H in our 183. The four-neighbor and reflection tests leave
25 and then 16 of these possibilities. All 16 are outside the
[155 labels](long_straight_frame567.md) which require four changes
to complete 567 and 569. Thus 567 is also impossible.

Now suppose four change in H. Start with the six obligations for
569 and 801 implications from the [three-run screen](long_straight_triad569.py).
Do not impose any other star or any change count outside G. The
32 partial sets are extended to four inside H, checking all new
triggers. On each disk the counts are

| Stage | Four-sets |
|---|---:|
| At least three in G and all six obligations and implications | 12,642 |
| Four noncoplanar fixed neighbors | 4,005 |
| Forced reflections and strict crossings | 139 |
| Unique triple when only three in G | 137 |

Compare sets directly. The 137 consist of the 131 from the prior
screen and six more. The prior screen is used here as a **list**.
We do not assume its extra hypotheses. The six additions are

* M,
* {534,535,572,573}, excluded by the 569 test for
  [index 25](long_straight_keep426.md),
* {534,572,573} with one of 405,537,544,603. Reflect 534 through
  207,313,535. Omit the four possible extra labels simultaneously.
  The [old pair test](long_straight_seven413.md) on 572,573
  still gives an empty projection in 75 leaves.

## Which parts of the 131-case proof use other stars?

The reused results are individual geometric exclusions, applied
after the four changed labels are specified.

* The seven omitted-site projections in
  [extend](long_straight_triad569.py) use old faces and 569.
  This leaves 36 sets.
* In the next step, indices 0 and 2 use old faces. Indices 3,5,17,24
  use [569](long_straight_keep426.md). Index 12 uses the
  [569 end](long_straight_five426.md) alone. The eight reflected
  triples with an extra site use old faces or 569. The case L plus
  347 fails the reflected old projection. **Set aside** L plus one
  of 535,537,544,603, since the earlier argument invoked 567 here.
  There are 16 other sets left.
* The four chains and nine products use the [569 fan](long_straight_triad569.md).
  The [middle and right runs](long_straight_runs569.md) also fail
  on old faces and 569 alone. The right run uses the old projection
  of index 15 before the 568 test. This leaves P.

Thus at cost at most four, 569 alone requires either M or a set
containing L. With four changes in H, the only possible fourth
labels alongside L are 566 and the four set aside above. This is
a necessary list. We make no assertion that every extra label can
be moved independently.

## Why a remote fourth change cannot restore 345 or 567

Omit 535,537,544,603 simultaneously and repeat the
[turn projection](long_straight_turn567.py). The 61 cells, 597
reverse-axis cells and 83,852 near fan visits are unchanged. Hence
the turn of 567 from the original 567 about 175–566 must be T+ in
[−1444,−1420]/2048 with the positive root at 346. The
[567 exclusion](long_straight_frame567.md) on this interval uses
none of the omitted labels.

Instead measure that same turn from 345 and call the parameter y.
The addition formula in the 567 exclusion gives −0.0005 < y < 0.0076.
The fixed 566 gives −5 < 128x < −4 in the [small-turn proof](long_straight_price569.md).
Its 345 cover therefore applies for every positive y here, since
that cover does not read any omitted site or 405. Zero identifies
567 and 345.

For negative y there is a direct geometric contradiction. Write
A,B,C,U for the unit rays from 175 to 566,345,346,567 respectively.
Then U = B + |y| E/(1+y²), where

    E = −y(A − 2B) − 2 A × B.

Using the positive root at 346, the verifier bounds these four
determinants on the larger interval [−1/128,0].

    det(B,C,E) > 1.490      det(C,A,U) > 0.003
    det(B,C,A) > 0.009      det(B,A,E) > 1.490

For y strictly negative this makes det(B,C,U) and det(B,A,U) positive.
Now expand the alternating linear dependence of four vectors in
three dimensions.

    det(C,A,U) B + det(B,C,U) A = det(B,A,U) C + det(B,C,A) U.

All coefficients are strictly positive. Scaling by a sufficiently
small positive number gives a common interior point of the old faces
175,345,566 and 175,346,567. This contradicts injectivity.

## Finish the classification

On P the [two-fold proof](long_straight_quartet569.md) excludes 345.
For 568 and 569 the [four-site list](long_straight_choices568.py)
is necessary at cost four. No entry contains L. This leaves only
M for either pair 345,569 or 568,569. The [426 gate](long_straight_gate426.md)
excludes 426 on M. Both P and M realize 567,569. These implications
give the table.

    python3 -BSu long_straight_fork569.py
    python3 -BSu long_straight_fork569.py --fine

Both grids agree. The driver checks the new enumeration on both disks,
the set comparisons, the changed projections, the omitted labels,
and the determinant bounds. The linked exclusions and constructions
are inputs. The next question is whether five changed positions can
keep 345 and 426 with 569. This classification is local to the
reference disks and does not rule out the whole tiling.
