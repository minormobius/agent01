# Twenty or eighteen changes before the sixth ring can close

2 January 2027 · Computer-assisted lower bounds for independent audit

[Verifier](long_straight_twenty322.py) · [Integer weights](long_straight_twenty322.json) · [Previous accounting](long_straight_double322.md) · [Three-center proof](long_straight_six413.md)

For every 0 < k ≤ 10⁻⁶ compare any injective exact unit sixth disk with a reference fifth disk after any rigid alignment. Count the unequal positions among the 617 old labels. The entire sixth ring can be rebuilt. The following bounds apply to the two families separately.

| Starting sheets | Prior bound | New bound |
|---|---:|---:|
| [311 and 302](long_straight_relay311.md) | 19 and 17 | **20 and 18** |
| [314 and 305](long_straight_refit314.md) | 17 and 15 | **18 and 16** |
| [322 and 317](long_straight_gain322.md) | 13 and 11 | **14 and 12** |

The first row comes from an integer certificate on the original disks. Subtract two for the changes at 439 and 484. Subtract a further four for 330, 410, 509 and 558 on the latest sheets. The triangle inequality for labelled position changes allows both transfers even if a subsequent construction undoes one of those moves.

## Accounting for overlapping obstructions

Let X(i) be one if old label i changes and zero otherwise. Add the following rows to the previous list of inequalities. The left side of each is the sum of X on the indicated region. The last two columns are the weights in the two proofs.

| Key | Region | Required sum | First | Second |
|---|---|---:|---:|---:|
| −430 | [109 labels near 429](long_straight_four429.md) | 4 | 471 | 538 |
| −413 | [80 labels for four stars](long_straight_five413.md) | 5 | 160 | 150 |
| −415 | 42 labels at 413 | 3 | 653 | 684 |
| −417 | 93 labels at 413, 568, 569 | 6 | 179 | 153 |

The first row is inherited. The last two follow from the [three-center proof](long_straight_six413.md). The verifier also allows the 58-label right region as key −416. Neither integer solution gives it positive weight. The smaller 42-label region is valuable because it limits how often one moved point can be charged for several obstructions. The proof uses no assumption of disjointness.

The other rows are the [earlier free fan, substitution, pin and two-change inequalities](long_straight_double322.md). Multiply and sum them all. Write W for the sum of the weighted requirements and C for the maximum resulting coefficient of any X(i). Then W ≤ C ∑ X(i).

| Sheet | Rows | Distinct pins | Two-change unions | W | C | Decisive inequality |
|---|---:|---:|---:|---:|---:|---|
| 311 | 442 | 1359 | 17 | 19281 | 1004 | 19281 > 19 × 1004 |
| 302 | 428 | 1137 | 12 | 17309 | 1002 | 17309 > 17 × 1002 |

No floating-point optimization is needed for replay. The two totals and loads agree on both grids. The 44-bit driver rebuilds both original disks and checks the new local proofs, the free fan exclusions, the support reductions and the integer arithmetic.

    python3 -BSu long_straight_twenty322.py --fine

As with the earlier accounting, the separate geometric case analysis of the [four-change theorem](long_straight_four429.md) is an input. Its linked checks must be included in a full independent audit. The result is a distance bound on these particular fifth disks. It places no ceiling on the permitted number of changes and says nothing against an unrelated construction.
