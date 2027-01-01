# Thirty possible sets for a four-change repair

1 January 2027 · Necessary conditions for independent audit

[Four-change theorem](long_straight_four429.md) · [Verifier](long_straight_sets429.py) · [76 mirror witnesses and 30 candidates](long_straight_sets429.json) · [One-change controls](long_straight_anytwo429.md)

Fix the fifth disk of either the 314 or 305 sheet in a rigid alignment. If exactly four old labels change in completing 333, 334, 337 and 429, their set must occur in the `left` array. The sixth ring is completely free. The same applies to the four local changes in any six-change solution from 311 or 302 which also completes 383 and 484. These are outer bounds on the candidates. No four-site solution follows.

## Enumeration

The [local theorem](long_straight_four429.md) forces all four changes to be in S and at least three in R. Ignore all positions in the two disjoint side supports L and H throughout, including their two flips on the denser sheets. In this enumeration every position outside S, L and H stays fixed.

| Necessary test | Remaining |
|---|---:|
| Sites with no conclusive four-neighbor pin after erasing up to three other sites in S | 62 sites |
| Four-site subsets meeting the shortened 429 support, at least three in R, passing the simultaneous four-neighbor tests | 24,892 sets |
| The listed mirror witnesses | 105 |
| Two retained-star tests with 558 reversed | 71 |
| The earlier eleven local cases | 58 |
| Hinges with extra sites erased | 36 |
| Three more exclusions, each with either 420 or 509 free | 30 |

A changed site cannot have four fixed, affinely independent unit neighbors. Its distances determine all three coordinates by subtraction. In the first pass only neighboring sites matter, and extending an erased subset to the largest permitted size can only remove constraints. The next pass checks the actual four changes together. The mirror witnesses give additional pins as before. Both inputs give identical sets.

For the two retained-star tests, either 558 alone or just 420 and 558 may have changed within the 46 labels used, with the corresponding reflection anchors fixed. For the local eleven, if three changes within R are one of those eleven and the fourth lies outside R and all seven auxiliary sites (62, 90, 210, 211, 317, 526, 527), **the exclusion of that triple** still applies. This step only reuses the geometric tests after the classification, since the pins that led to the classification may themselves be affected by the fourth change.

## Erasing more contacts

For 522–523 and 558–559 recompute the old [hinge bounds](long_straight_three429.md) while ignoring

    315 325 340 342 408 420 471 509 510 524 525 582 583 612.

The mesh takes 106 and 334 visits respectively. None of these labels occurs in the original 429 free fan used on the negative charts. On the positive chart of 558 restore 420 to its reference position, leaving the other thirteen erased. The retained-star tests again close, with 646 and 854 projection leaves, 287 and 333 outer coupling leaves, then 79,348 restricted leaves at 337. For the exceptional set 420, 509, 558, 559 the old neighbors force the reflection of 420. The [earlier reflected test](long_straight_choices429.py) already omitted 509.

Finally omit 420 and 509 together in the old meshes for the [332 and 334 exclusions](long_straight_cancel429.py). They give the same ranges. Recheck both meshes, the positive-root obstruction and the [direction bound at 333](long_straight_direction333.md) with those two labels erased. The subsequent 429 contact lists and the [five-turn product](long_straight_five333.md) use neither label. This discards six more sets.

Run `python3 -BSu long_straight_sets429.py` here after the earlier proofs. Add `--fine` for 44 fractional bits. The script checks the smaller supports before reusing previous results. The next question is whether one can actually realize any of the 30. The set 334, 429, 558, 560 is particularly useful for testing the search because even with just 558 reflected, any two of the retained stars can be made to coexist with 429.

## Next test

For 334, 429, 558, 560 start with the [alternate 334 coordinates](long_straight_choices429.md) after reflecting 558. Turn 429 from 188 about 187–333, then recover 334 from 187, 429, 186 and 560 from 186, 334, 561. Recompute the old mesh on that reflected input before using any prior range. A pilot search near T+ at −12/4096, with respective root signs − and +, produced the turns that led to the one-change controls. The controls still work on restoring 334, 429 and 560, so they do not require the searched turn.

For the obstruction direction, first test 333, 334, 337 together over the moving old turn. Their failure alone would suffice, even before requiring the new fan at 429. If that fails, keep the two bridge choices incident to 429 in the search and intersect with the full 429 fan. Separate tests that allow these tips to differ between subproblems can miss an obstruction. No sampling failure is used as an exclusion.
