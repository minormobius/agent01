# Five possible seven-change repairs with star 292, all moving 567

1 January 2027 · Computer-assisted proof draft for independent audit

[Previous 12 cases](long_straight_free531.md) · [Checker](long_straight_partners345.py) · [Eight remaining choices](long_straight_remaining8.json)

Fix a [common fifth disk](long_straight_all147.md) with 0 < k ≤ 10⁻⁶. Consider an injective unit placement completing the stars at 235, 236, 291, 311, 344 and 345. In any rigid alignment changing just seven of the old positions, the changes must consist of **552–553, a triple below and one partner pair from the same row**. The four-star version with 291, 311, 344 and 345 and five changes uses the same list without 552–553.

| Triple | Partner pairs | If also completing 292 |
|---|---|---|
| 311, 531, 532 | 292–385 or 566–567 | 566–567 |
| 343, 407, 465 | 292–385 or 566–567 | 566–567 |
| 344, 407, 568 | 292–385 or 566–567 | 566–567 |
| 346, 405, 567 | 532–533 or 568–569 | either |

Thus 345 must stay fixed at equality. Requiring 292 as a seventh star gives the last column by the [guard at 292](long_straight_mirror292.md) as applied in the earlier enumeration. In these five cases **567 and exactly one of 346 and 566 must move**. In particular a full sixth disk leaving 567 fixed needs at least eight changes. There is no claim that any of the five supports suffices.

## Eliminating all four partners of the triple 345, 566, 569

Each test leaves the entire triple free. The contradiction uses only the stars at 311 and 344. It follows from a clash between the bridge on 311–531 and that on 344–407 after projecting the unit and separation constraints on the two full fans. The [chart convention](long_straight_pair6.md) uses thousandths. Old turns include parameter zero in the reference chart.

| Allowed partner motion | 311–531 on (−,−) | 311–531 on (+,+) | 344–407 on (−,−) | Fixed sites |
|---|---|---|---|---:|
| 464–465 and 532–533 together | 328–1000 | 728–1000 | 166–700 | 31 |
| 530–531 | 315–1000 | 709–1000 | 150–700 | 35 |
| 534–535 | 245–1000 | 728–1000 | 166–700 | 49 |

All three sets of fixed sites also omit 552 and 553. The checker prints the sets and applies the disjointness test to the entire support.

**First two rows.** Use the [filters omitting 345](long_straight_skip345.json) at 344 and delete all joint tests using 465, 532 or 533. The joint tests are independent of 530 and 531. With the right filter widened as needed below, they exclude the unwanted products in 496 and 170 contact rectangles plus seven distance failures. The [rescaled corner](long_straight_corner344.py) requires both signs of the small left turn. These take 36 + 6 and 59 + 65 boxes. Only the single-tip filters need repeating when 531 moves.

For the first row remove the contact using 175–345 from the [old 532 filter](long_straight_turn532.py). This opens the positive parameter range through 1000. Reconstruct 533 from 205, 312 and 532. Testing both roots excludes the additional [268,1000] in seven intervals and leaves 532 in [−28,26] after the earlier tests. The four bands at 311 use 171 contact rectangles in total. The bridge clashes take ten and five boxes. The proof never uses either 464 or 465, eliminating two choices at once.

For the second row use the [short turn at 531](long_straight_turn531.md) with 305 fixed. Reconstruct 530 over [−6,0], [0,9] and [9,18]. Recheck all four single-tip filters. The lower end at 344–407 drops to 150, outside the intervals removed by the shared calculation. The two clashes take 16 + 9, 16 + 9 and 26 + 15 boxes respectively.

**Last row.** Reuse the [old 534 constraints](long_straight_turn534.py) only through the bound [−40,50] and restart the bridge filters without 345. The 311 calculation excludes the two small positive arcs in four rectangles. At 344 the left negative chart now starts at 755. Recheck with cuts −40, 5, 27, 38, 44, 50. Augment the contact list with [534 witnesses](long_straight_turn534.json) disjoint from the triple. Over the entire old interval the joint tests use 500 and 129 contact rectangles, two distance failures and 26 + 6 and 59 + 65 rescaled boxes. The clashes take 15 and five boxes.

## Replay

Run `python3 -BS long_straight_partners345.py` with the [disk prerequisites](long_straight_disk5.md), assertions enabled and a C++20 compiler. This reconstructs the geometry from the original inputs, checks the six controls and exclusions of [the previous step](long_straight_free531.md), and checks the reduction from the saved 13-case input to 12, 10, 9 and 8.
