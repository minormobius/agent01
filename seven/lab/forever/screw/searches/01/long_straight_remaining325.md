# Nine or eight missing stars force fifteen or thirteen more changes

2 January 2027 · Computer-assisted lower bound for independent audit

[Integer certificates](long_straight_remaining325.json) · [Verifier](long_straight_remaining325.py) · [Latest constructions](long_straight_gain326.md) · [Fixed-coordinate tests](long_straight_lock326.py)

## The part of the disk still forced to change

Use either [326/323 placement](long_straight_gain326.md) for any
0 < k ≤ 10⁻⁶. Compare the 617 fifth-disk positions with any
injective facewise affine unit placement of the fifth disk
after any rigid alignment. Require only these boundary stars
in the latter placement.

* Both disks require 387,413,445,504,524,525,571,596.
* The first disk additionally requires 593.

**At least 15 old labels on the first disk and 13 on the second
must change outside the following set M.**

    308 330 410 414 439 470 471 484 509 534 535 558 572 573

All 14 positions in M are free even if they move again. The entire
sixth ring is free and the other completed stars can be discarded.
The same result holds for each intermediate placement, including
the two original [311/302 disks](long_straight_relay311.md).

The earlier [20/18 argument](long_straight_twenty322.md) gave only
6/4 at this stage by subtracting all 14 changes. The new counts
are simultaneous requirements on the listed missing stars. They
do not add to the earlier 20/18 counts. For a full sixth disk
retaining the present values on M one may count the 14 actual
differences from 311/302 separately, giving at least 29/27
differences from the original disks under that alignment.

## Derivation

Compare first with the 311/302 coordinates. Let X(i) indicate a
changed old label. Use the following integer inequalities.

1. Each [free-fan exclusion](long_straight_free311.md) costs one
   change in its support. Use the [shortened versions](long_straight_double322.md)
   when the listed contacts suffice. A three-neighbor alternative
   can remove a site from the support if the reflected placement
   is also excluded. This is crucial at 525, where label 558 is
   in M. The original and reflected cases use the same neighbors.
2. Use the [cost of three for 413](long_straight_six413.md) in
   the 42-label region L. Only the left part of that result is
   needed. Neither 568 nor 569 is required. The replay also
   exercises the right part as a separate check.
3. Use the same [pin, substitution and cost-two rules](long_straight_double322.md).
   For example, if each possible first change in the support of
   a gap forces another distinct change, their union costs two.
   Four independent fixed neighbors pin a vertex. When every
   four of n neighbors are independent, changing that vertex
   costs at least n−3 changes among the n neighbors. A forbidden
   reflection likewise gives an implication using its anchors
   and contact labels. All such rules are checked on the old
   847 faces.

For each certificate, take the union of all supports actually
used, including the full source set before any substitution,
the changed sites and anchors in the pin table, the contact
labels of each pin and the supports of the conditional alternatives.
For a reflected-site elimination use the resulting support after
the two cases have been combined. The verifier checks this union
is disjoint from M. The geometric calculation may have *tested*
a position in M while eliminating it. No inequality subsequently
assumes it stays there.

Multiply the verified rows by their stored positive integer weights.
Let W be the sum of weighted right sides and C the largest resulting
coefficient of an indicator. The sum proves
W ≤ C times the number of changes outside M.

| Disk | Stars | Labels used | Rows | Distinct pins | Cost-two unions | W | C | Bound |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| First | 9 | 590 | 384 | 902 | 13 | 14,119 | 1,002 | 15 |
| Second | 8 | 593 | 378 | 736 | 9 | 12,181 | 1,003 | 13 |

In particular 14,119 > 14 × 1,002 and 12,181 > 12 × 1,003.
The weights came from minimizing the sum of changes **outside**
M in a linear relaxation. The replay needs no optimizer.

To transfer, the [first two flips](long_straight_refit314.md)
change 439,484. The [next four](long_straight_gain322.md) change
330,410,509,558. The [next eight](long_straight_gain324.md)
change exactly the other labels in M. The later closures and
patch transfers involve no old positions. Thus the comparisons
outside M remain identical, including when the target undoes
some or all of these changes.

## What if we just fill a hole?

On the final disks, freeze all present coordinates. Each of the
**59 and 62** missing stars is individually impossible to add.
The [verifier](long_straight_lock326.py) repeats the
[fixed-angle tests](long_straight_lock323.md), remapping interiors
by bridge. After transferring the fan at 506, use the first disk's
contacts for 507 on both disks. This takes 26 and 25 leaves.

| Disk | Single interiors | Doubles using the two incident tips | Doubles using more tips | Doubles using other interiors | Leaves in those three groups |
|---|---|---:|---:|---:|---|
| First | 233,234 | 34 | 17 | 6 | 725,425,107 |
| Second | 234,240 | 35 | 15 | 10 | 728,400,164 |

The tests pack 40/39 pairwise disjoint requirements on tips and
43/42 on existing sixth-ring positions overall. These separate
counts apply to the respective selected partial extensions while
retaining the fifth disk. They cannot be summed or added to a
bound that allows the fifth disk to change.

## Replay

    python3 -BSu long_straight_remaining325.py --fine
    python3 -BSu long_straight_lock326.py --fine

The first command starts at the old disks and includes the
three-change calculation at 413. The second rebuilds the two final
placements. Omit the flag for 40 bits. Known feasible controls
are 409,463 in the free-fan tests and 428,494,599 in the fixed
tests. A failed numerical search contributes no inequality.

These are finite lower bounds relative to particular old disks.
There is no upper limit on how far a construction may refit.
An unrelated fifth disk need not meet any of these displacement
counts. The next useful target is to refit a region that actually
contributes to this cost, for example the 413 triple, while
maintaining the new gains.
