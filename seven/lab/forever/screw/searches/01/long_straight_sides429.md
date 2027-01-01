# Sixteen possible supports for a minimum repair at 429

1 January 2027 · Partial classification for independent audit

[Thirty initial sets](long_straight_sets429.md) · [Mirror tests](long_straight_sides429.py) · [Erasure tests](long_straight_erase429.py) · [Construction](long_straight_attain429.md)

Use the hypotheses of the [enumeration](long_straight_sets429.md) throughout. Complete 333, 334, 337 and 429 with exactly four changed old labels from the 314 or 305 fifth disk. The sixth ring is free. The same restriction applies to the four local changes when also requiring 383 and 484 in a six-change repair from 311 or 302. Of the 30 sets, **14 are excluded, one works and 15 remain undecided** by these tests.

## Eight forced reflections

Add either 420 or 509 to each of the following triples.

    337 428 558
    520 521 558
    522 523 558
    558 560 561

The three neighbors of 420 are 219, 325, 326. Those of 509 are 231, 330, 508. Each triple of centers is fixed and noncollinear. Its unit-sphere equations give at most two solutions, so a change must reflect the position in the plane of the centers. This argument for 509 needs 330 fixed. The successful construction moves 330.

Omit both possible reflections in the old angle meshes, including those with [mandatory bridges](long_straight_extra560.md). All four return their previous outer bounds, including signs. For each possible fourth change insert its reflected enclosure and repeat the [moving 337](long_straight_axis337.md) and [other three](long_straight_four429.md) proofs. In the moving 337 case 558 is determined from the moving 337. In the other three it returns to its pre-reflection position. The positive-root 337 and upper 523 tests at 429 use neither 420 nor 509 in their axes, root centers or contact lists, so their earlier covers apply directly.

Selected counts for the recomputed parts at 44 fractional bits follow. Each entry counts outer leaves and inner visits, except the last column which gives the projection and bridge counts.

| Reflected | Lower 523, negative 334 | Erase 520 and 521, negative 334 | Link through 560 | Moving 337 |
|---|---:|---:|---:|---:|
| 420 | 2,539 / 406,610 | 872 / 177,633 | 1,206 / 28,506 | 44,822 / 1,494 |
| 509 | 904 / 81,459 | 607 / 66,411 | 976 / 2,699 | 43,584 / 1,494 |

## Five exclusions by erasure

* Erase all contacts with 520, 521, 560 and 561. The [hinge at 523](long_straight_hinges429.py) still forces T− in [40,180]/1000 and the positive root for 522, in 62 visits. Neither the axis and root data nor the earlier 429 free-fan test uses an erased label. This eliminates 522 and 523 with either 520 and 521 or 560 and 561.
* Reverse 558 through its fixed neighbors 183, 337, 559. Erase all contacts with the union of the three triples (331,410,524), (332,522,525), (352,611,612). All three old fans at 333, 334 and 337 retain their defining faces. Repeat the [coupled test](long_straight_three429.md), allowing the entire second circle at 333. The projections use 448, 755 and 284 leaves respectively. The negative branch at 334 closes against 333 in 86 leaves with 14,662 inner visits. The positive branch closes against the two necessary 337 bridges in 13 leaves. This excludes each triple with 558. Both 40 and 44 fractional bits give the same counts.

The [full turn of 429](long_straight_swing429.md) separately eliminated 334, 429, 558, 560. Subtracting these disjoint lists from the 30 gives the following 16, with the attained set first.

    330 410 509 558
    325 420 517 558
    326 420 510 558
    332 522 523 525
    332 522 524 525
    333 429 522 523
    333 429 523 558
    334 429 560 561
    335 520 558 561
    335 558 560 561
    336 428 521 558
    337 428 558 559
    338 409 558 559
    520 521 558 559
    522 523 558 559
    558 559 560 561

Replay from this directory after the linked proofs, with assertions enabled.

    python3 -BSu long_straight_sides429.py --fine
    python3 -BSu long_straight_erase429.py --fine

These are necessary support tests for the specified families. Finding a second support could help preserve different neighbors in a dense sixth ring.
