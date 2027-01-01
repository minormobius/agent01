# The 235/236 crossing survives moving both 592 and 593

1 January 2027 · Computer-assisted proof draft for independent audit

[Replay](long_straight_turn592.py) · [Angle and contact data](long_straight_turn592.json) · [Previous 32 sets](long_straight_turn551.md)

Fix any [common fifth disk](long_straight_all147.md), 0 < k ≤ 10⁻⁶. An injective unit placement of the abstract fifth disk with complete stars at 235 and 236 must change at least one of these 58 positions, allowing all other positions to vary.

    47 49 53 57 58 60 61 69 77 78 80 81 109 110 111 112 115 116 117 123
    124 125 126 127 128 159 160 161 172 232 233 234 235 236 238 239 240
    241 242 348 361 362 378 386 387 388 391 392 466 467 552 553 556 557
    588 589 590 591

The immediate consequence for **six changes closing the seven centers** is that the pair (592,593) is eliminated for all eight remaining quartets. There are 24 candidate sets of labels, formed by one of (552,553), (588,589), (590,591) and one of the [eight quartets](long_straight_turn551.md). The first pair alone already suffices for [235 and 236 in isolation](long_straight_pairsix.md#a-sharp-repair). For the six centers without 292 the count falls from 44 to 33. All counts concern changes of labeled old positions after any rigid alignment.

## Use the same two constraints in opposite orders

Use the [usual charts](long_straight_pair6.md) in thousandths. Start at the reference position of 593 and rotate about the fixed edge 125–240. Use only triangles avoiding 592 and 593 to filter the trial triangle. For each surviving arc, 592 must be at unit distance from 125, 239 and the new 593. The [adjacent test](long_straight_swing.py) either proves infeasibility or checks both roots against the other faces.

Repeat independently starting at 592, rotating around 125–239 and solving for 593 using 125, 240 and the new 592. Every feasible configuration must pass **both** projections.

| Turn | First filter leaves | Excluded arc by chart, sign, range | Adjacent leaves |
|---|---:|---|---:|
| 593 | 16 | −, −, 599–616 | 2 |
| | | −, −, 683–969 | 8 |
| | | +, −, 20–223 | 10 |
| 592 | 5 | −, −, 0–163 | 2 |
| | | −, +, 0–84 | 1 |
| | | +, −, 6–663 | 23 |

The old positions lie on chart + with signed parameters in [−20,8] for 593 and [−6,16] for 592. Their product overestimates the possible motions. In particular it includes both unchanged positions.

## Force the bridges

At 235 omit all joint witnesses involving 592 or 593. The original filter on 235–588 and the joint test still force chart −, sign −, range 291–422. The joint test takes 16 contact rectangles and four infeasible rectangles.

At 236 discard both old positions in the bridge filters, then use their new enclosures for the joint test. The filters on 236–589 and 236–388 take eleven and nine leaves. On the first arm three arcs remain. For the arc (−,+,511–616) against (−,−,0–1000) on the second arm, split the motion of 592 at 5. The two subintervals take 1,208 and 644 contact rectangles. Against all other second-arm arcs, the whole range of 592 takes 17 contact rectangles and two infeasible rectangles. Finally the first-arm arcs (+,+,0–118) and (+,−,701–755) against every second-arm arc are excluded in 553 contact rectangles and eleven infeasible rectangles.

Only (+,−,755–881) remains on 236–589. The two forced bridges cross throughout their product in 94 rectangles. Each step checks incidences and collects the old labels used, dropping the two solved positions.

Run `python3 -BS long_straight_turn592.py` with the [disk prerequisites](long_straight_disk5.md) and a C++20 compiler. The new two-turn step uses only Python integer intervals. The next pair to test is 590/591, which changes an endpoint of the bridge at 235.
