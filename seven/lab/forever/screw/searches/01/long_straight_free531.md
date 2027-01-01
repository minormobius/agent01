# A seven-change sixth disk must move 566 or 567

1 January 2027 · Computer-assisted proof draft for independent audit

[Thirteen candidates](long_straight_partners569.md) · [Checker](long_straight_free531.py) · [Integer cover](long_straight_free531.cpp)

**Theorem.** For any [common fifth disk](long_straight_all147.md) with 0 < k ≤ 10⁻⁶, suppose an injective unit placement completes 235, 236, 291, 292, 311, 344 and 345. In any rigid alignment in which only seven old labels change, at least one of 566 and 567 changes. This applies in particular to a full sixth disk. If both stay fixed, at least eight old positions must change under these hypotheses.

The [previous table](long_straight_remaining13.json) left one exceptional support avoiding both labels after imposing star 292. Delete the 305,413,542 triple with partner 530–531. There are now 12 possibilities for the six stars without 292, or nine with it. This uses the [seven-change lower bound](long_straight_turn344.md) and the earlier enumeration. None of these remaining possibilities is known to suffice.

## A joint obstruction with 305 completely free

Keeping the following 39 sites fixed prevents completing 311 and 344 simultaneously, even with all other old and new coordinates free subject to unit edges and injectivity.

    50 59 60 64 93 94 171 175 176 177 178 179 180 199 200 204 205
    206 207 306 310 311 312 313 343 344 345 346 407 415 465 532 533
    534 543 566 567 568 569

Use [signed thousandths](long_straight_pair6.md) for the circle parameter. Turn 531 about 204–311. The [old filter](long_straight_turn531.md) gives (−,−) [710,713] and the positive chart [−594,18]. Reconstruct 530 from 204, 310 and 531 in that order. Two tests exclude the negative chart and six tests avoiding 305 and 542 remove [−594,−360]. This takes one and 19 terminal intervals. The positive root fails on the remaining range in four intervals below zero and one above. Keep the negative root and **all of [−360,18]**, including zero.

Use ten bands with cuts −360, −320, …, −40, 0, 18 to enclose the turn. The right bridge filters at 311 and 344 use 531 and omit 530. They leave the following arcs.

| Bridge | Arcs |
|---|---|
| 311–532 | (−,−) [220,730], (+,+) [0,50] |
| 344–407 | (−,−) [0,1000], (+,−) [0,90], (+,+) [638,1000] |

The left filter at 344 and [joint tests](long_straight_pair6.json) there omit both moving sites. They leave only (−,−) [0,285] at 344–407. The ordinary tests take 1,099 and 75 contact rectangles and five distance failures. The [rescaled calculation](long_straight_corner344.py) at the double coincidence gives 59 and 65 boxes.

## Two complementary tests

In both modes the integer checker reconstructs 531 and 530 over each box. It uses the reference coordinate of 531 only as the angular origin. The old turn uses the complete circle formula, including a possible return to its original point. The positive-factor cancellation in [the shared predicate](long_straight_angles.hpp) is confined to new tips, which must differ from the old opposite.

1. Take every chart at 311–531 except the interior of (+,+) [0,630]. Against 344–407 test old contacts and every disjoint edge and triangle between the bridges. The eight products take 7,518 visits and all 3,763 terminal boxes have a contact.
2. Take (+,+) [0,630] at 311–531 against both surviving arcs at 311–532. Test the bridge contacts first and then both roots of the last tip at 311. Four products take 957,164 visits with 471,574 early contacts and 7,010 terminal boxes excluding both roots.

Both grids give identical counts. The two cuts at 630 overlap. Mode 1 excludes its range at 311 alone. Mode 0 needs the other star. This removes the exceptional case even if 552 and 553 are allowed to change.

## Controls and replay

Set 305 to the (−,−) chart at 714 about 198–199 and take the positive roots for 413 and 542. Use signed turns −150 and −300 at 531. Both disks differ at precisely the five indicated sites. On each one the checker constructs separate completions at 311, 344 and 291. Each of the six tests checks all 10,134 affected face pairs. Both 291 controls use (−,−) at 429 on 291–385, beyond the old upper limit of 372. This explains why a proof reusing that projection unchanged would fail.

Run `python3 -BS long_straight_free531.py` with assertions enabled, a C++20 compiler and the [disk prerequisites](long_straight_disk5.md). The driver takes the verified 13-case list as input. For the 44-bit grid with overflow trapping pass `fine=True` to `reduce531`. The obstruction leaves the general placement problem open. In particular there is no upper bound of seven on the number of sites a sixth disk may change.
