# The only single extra change for the quartet is 535

2 January 2027 · Necessary conditions for independent audit

[Sharp exchange](long_straight_equal322.md) · [Verifier](long_straight_fifth535.py) · [Quartet theorem](long_straight_far569.md) · [Turn projection](long_straight_next426.md)

Fix either [reference disk](long_straight_gain322.md), any common rigid
alignment, and 0 < k ≤ 10⁻⁶. Let M = {309,426,534,573}. Require an
injective facewise affine unit placement of the fifth disk with
**313,344,568,569 complete**. Other sixth-ring positions are free.

* If at most one of the [183 labels](long_straight_triad569.md) outside
  M changes, then the changes in the 183 are exactly **M ∪ {535}**.
* A more local implication holds in the [142-label set G](long_straight_next426.md).
  Suppose 534 moves and at most one label changes in G minus M.
  Then 535 moves and all other positions in G minus M stay fixed.
  This implication does not require any of 309,426,573 to move.

In either case, on the oriented edge 207–313 from the reference 534,
the new 534 uses **T− with parameter in [−469,−229]/2048**. Only the
negative closing root for 535 on 207,534,314 survives. If 345 is also
complete then the tip 624 on 345–569 satisfies |624−176|² > 3/2.

## Why this tests a net gain

For the [sharp exchange](long_straight_equal322.md), count only the
reference centers C together with 568 and 569, requiring both new
ones. With at most five changes in the 183, the [six-change bound](long_straight_local426.md)
still excludes 426. A strict improvement over 322 or 317 therefore
requires every other member of C, in particular 313,344,345. Keeping
the four changes of M and adding one leaves only the turn above.
Five-change sets omitting members of M are a separate question.

## Proof

In the first statement, if any member of M stays fixed, the total
cost in the 183 is at most four, contradicting the quartet theorem.
Thus all four move and the local implication applies.

For the local implication start with the 46 positions of the
[conditional quartet proof](long_straight_far569.md) including 534.
If the other 45 stay fixed then 207,313,535 force the changed 534
to its reflection. Both semicircles for 624 are then excluded.
Consequently the one extra change must belong to these 45.

Use the [old disk tests](long_straight_fivesets426.py) on each
candidate, ignoring 309,426,573 entirely. A changed point cannot
have four affinely independent fixed neighbors since the four unit
distances determine it. This leaves 15. For three noncollinear fixed
neighbors the change must be reflection through their plane. Exclude
a reflection when a disjoint edge and triangle are forced to intersect,
using only fixed sites and the specified reflected point in each test.
Only 313 and 535 remain.

For 313 reflect through 206,207,415. The unit rays u,v from 207 to the
reflected 313 and fixed 535 have u·v < −1/2. The unit ray w from 207
to 534 would have w·(u+v) = 1, impossible since |u+v| < 1.

For 535 replay the first part of the [pair calculation](long_straight_next426.md)
on G without 309,426,573. Its old tests discard 69 leaves and retain
420 cells. The free fan at 569 discards the T+ part in 6,676 visits.
This leaves 240 consecutive T− cells, all with negative closing sign.
No test here assumes a star at 426. Finally all 19 anchors for the
[345 semicircle exclusion](long_straight_elbow569.md) are in G minus
M and avoid 535, so the additional conclusion follows.

## Replay

    python3 -BSu long_straight_fifth535.py
    python3 -BSu long_straight_fifth535.py --fine

Both disks and both grids give the same counts. The supporting
quartet and semicircle theorems have separate replays. No turn in
the surviving band has been proved feasible. The fixed reflection
used to exclude the quartet no longer applies once 535 moves.
The [joint proof](long_straight_close535.md) now excludes every
point of the surviving band under these hypotheses.
