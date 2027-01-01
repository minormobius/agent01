# Moving all four of 566 through 569 cannot repair the crossing

1 January 2027 · Computer-assisted proof draft for independent audit

[Replay](long_straight_turn568.py) · [New contacts](long_straight_turn568.json) · [Shared integer kernel](long_straight_turn588.cpp) · [Previous seven choices](long_straight_only552.md)

On any [common fifth disk](long_straight_all147.md) with 0 < k ≤ 10⁻⁶, the abstract fifth disk and full stars at 311 and 344 cannot have an injective unit placement agreeing with the reference at the following 43 labels.

    26 49 50 53 59 60 61 63 64 93 94 171 175 176 177 178 179 180 181 182
    204 205 206 207 310 311 312 313 342 343 344 345 346 405 407 415
    464 465 530 531 532 533 534

In particular all four of 566, 567, 568 and 569 can move in this exclusion. All sixth-layer vertices are free.

## Six changes for seven centers

The [six-change lower bound](long_straight_pairsix.md) and the [previous reduction](long_straight_only552.md) apply after any rigid alignment. For 235, 236, 291, 292, 311, 344 and 345 to close with six changed old labels, the only remaining choices are 552 and 553 together with one row below.

| Other four labels | Which of 344, 345, 346, 530, 532 moves |
|---|---:|
| 344, 407, 568, 569 | 344 |
| 346, 405, 566, 567 | 346 |
| 530, 531, 566, 567 | 530 |
| 532, 533, 566, 567 | 532 |
| 532, 533, 568, 569 | 532 |
| 345, 566, 568, 569 | 345 |

Without 292 the new restriction also eliminates (292,385,568,569) with 552 and 553. Two additional quartets remain in that problem, (292,385,530,531) and (292,385,532,533). Thus **exactly one of 344, 345, 346, 530 and 532 moves** even for the original six centers at this budget. Holding all five fixed forces at least seven changes. These are necessary choices. No placement for any surviving row is claimed.

## Proof

The [projection at 311](long_straight_drop567.py) needs none of 566 through 569. Its tip on 311–531 must have chart, sign and range (−,−,328–1000) or (+,+,728–1000), using the [two charts in thousandths](long_straight_pair6.md). The challenge is that the opposite fan at 344 has a moving edge.

First rotate old 568 about 176–344 and old 569 about 176–345, using their respective originals as angle origins. Filter the two trial triangles without using any reference face containing 568 or 569. The filters take fourteen and ten leaves. As in the [earlier turn of 569](long_straight_pairsix.md#free-motion-of-568-and-569), requiring 568 to exist eliminates the far portion of the angle at 569 in 290 terminal intervals. This leaves 569 on chart + with signed parameter in [−26,4].

The distance between the two old vertices must be one. Checking its square on product rectangles excludes three more arcs for 568.

| Chart at 568 | Sign | Range | Terminal rectangles |
|---|---|---|---:|
| − | − | 138–235 | 24 |
| − | + | 507–510 | 1 |
| + | − | 14–38 | 71 |

This leaves 568 in [−14,69] on chart +. From here on discard 569 completely. Cover the motion of 568 by cuts −14, 0, 20, 40, 55, 62 and 70. At 344 the two bridge filters give common outer bounds on every piece.

| Edge | Arcs |
|---|---|
| 344–568 | (−,+,800–1000), (+,−,0–26), (+,+,0–26) |
| 344–407 | (−,−,166–1000), (+,−,0–90), (+,+,638–1000) |

On each piece check the simultaneous approach of the first bridge to its old opposite and the second to chart + with positive parameter in [680,740]. The [rescaled calculation](long_straight_corner344.py) covers both signs on the first bridge and both last roots. The radius bound 60 suffices since 26 + max(1000/√2 − 680, 740 − 1000/√2) < 60.

For the remaining boxes allow the first bridge its entire filtered domain. Exclude the second bridge everywhere outside (−,−,166–700), omitting only the corner just checked. The integer kernel bisects the longest of the three intervals for 568 and the two tips. Its 22 initial boxes take 46,920 visits. There are 30 infeasible leaves, 1,741 early contacts and 21,700 leaves excluding both final roots.

The two possible arcs on 311–531 cross the remaining arc on 344–407 in ten and five contact rectangles. These final two triangles have no labels in common and no moving old endpoint.

Run `python3 -BS long_straight_turn568.py` with the [disk prerequisites](long_straight_disk5.md) and a C++20 compiler. A next target is to control 532 on 205–311, since two of the six rows move both 532 and 533.
