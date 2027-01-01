# Six changes force a neighboring pair at 345

1 January 2027 · Computer-assisted proof draft for independent audit

[Replay](long_straight_turn551.py) · [Angle witnesses](long_straight_turn551.json) · [Previous 44 sets](long_straight_turn534.md)

Fix any [common fifth disk](long_straight_all147.md), 0 < k ≤ 10⁻⁶. Compare labeled positions after any rigid alignment. Suppose the abstract fifth disk and the full stars at **235, 236, 291, 292, 311, 344 and 345** have an injective unit placement changing at most six of the 617 old positions. All new positions are free.

Then exactly six old positions change. Both **566 and 567** must change, or both **568 and 569** must change, possibly all four. Thus holding even one position from each pair fixed forces at least seven changes. This applies in particular to a full sixth disk.

The 32 surviving choices are all combinations of one pair

    552 553       588 589       590 591       592 593

and one quartet

    344 407 568 569       346 405 566 567
    530 531 566 567       532 533 566 567       532 533 568 569
    345 566 567 569       566 567 568 569       345 566 568 569

These are necessary choices of labels. The result gives no existence claim for any of them. The bound of six uses the [five-change exclusion](long_straight_pairsix.md).

## Turning 551

Allow both 550 and 551 to move. Parameterize 551 on the edge 105–291 using its reference as origin, in the [two charts](long_straight_pair6.md) in thousandths. Check its new triangle against the old disk with all faces containing 550 or 551 omitted. The first filter has eight leaves including one paired test. Require the unit constraints from 550 to 105, 290 and the new 551. The [adjacent-site test](long_straight_swing.py) covers both roots, including their coincidence.

| Chart | Sign | Excluded range | Terminal intervals |
|---|---|---|---:|
| − | + | 138–145 | 5 |
| − | + | 179–225 | 3 |
| + | − | 2–51 | 2 |
| + | + | 1–540 | 28 |

Two arcs remain. In both, the filter on the bridge 291–385 leaves only (−,−,322–426), (−,−,443–518) or (+,−,0–49).

* On chart − with positive parameter 145–179, filter the other bridge 291–551 using cuts 145, 153, 162, 166, 170, 174, 176, 177, 179. With the resulting common bounds, test the two bridges and both last-point roots over 145–162 and 162–179. Respectively 212 and 208 contact rectangles exclude a full star at 291.
* On chart + with signed parameter −2 to 1, including the original position, the corresponding joint check excludes everything on 291–385 outside (−,−,322–372) in 370 contact rectangles and seven infeasible rectangles.

This proves the same narrow projection on 291–385 as before, using 45 old labels and requiring none of 530–533, 550, 551, 568 or 569.

## Two independent ways to force a crossing

With 566 and 569 fixed, remove the 551 witnesses from the joint test at 345 and use the wider left bridge filter in the new data. The right filter is the one [omitting 532](long_straight_pairfour.py). In 913 contact rectangles the right tip on 345–569 is confined to chart − with signed parameter −24 to 52. The negative and positive parts cross the forced bridge at 291 in one and three rectangles respectively. This uses 57 old labels and rules out both quartets (530,531,550,551) and (532,533,550,551).

For (550,551,568,569), combine the new projection with the [moving 569 proof](long_straight_turn569.py). Retain 434, drop all 551 witnesses at 345 and recheck the left bridge filter, including the enlarged positive interval to 92. The [integer kernel](long_straight_turn569.cpp) covers 18 products in 121,382 visits, with two infeasible leaves, 695 forced bridge contacts and 60,003 leaves excluding both roots. The 71 required labels avoid this quartet.

The new restrictions remove three quartets for all four pairs. Requiring only the original six centers without 292 leaves 44 choices instead of 56. The next question is whether the forced pair near 345 can move far enough to support both 291 and 345 while keeping 311 and 344.

Run `python3 -BS long_straight_turn551.py` with the [disk prerequisites](long_straight_disk5.md) and a C++20 compiler.
