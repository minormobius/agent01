# Moving 534 and 535 cannot separate 311 from 344

1 January 2027 · Computer-assisted proof draft for independent audit

[Projection and full replay](long_straight_turn534.py) · [Angle data](long_straight_turn534.json) · [Previous 56 sets](long_straight_turn240.md)

In the [common fifth-disk family](long_straight_all147.md) for 0 < k ≤ 10⁻⁶, completing 311 and 344 together requires a change among the following 50 positions. All other sites can move, including 534, 535, 550, 551, 566 and 567. All new sites are free.

    50 59 60 64 93 94 171 175 176 177 178 179 180 201 202 204 205 206 207
    308 309 310 311 312 313 314 340 341 342 343 344 345 346 407 415 426
    464 465 470 471 530 531 532 533 568 569 572 573 582 583

The useful simplification is to let the candidate bridges at 311 and 344 travel over much larger angle intervals than in the [original proof](long_straight_pair6.md). The bridges still cross throughout those intervals. Thus fewer restrictions on the old positions are needed to force a collision.

## The old turn

Use signed tangent half-angles in thousandths in the two standard charts. With 207 and 313 fixed, move 534 about their edge. The first filter replaces 534 by a trial point and drops both it and 535 from the reference faces. The filter has six terminal intervals, four using paired signs. At 535 use the three unit constraints to 207, 314 and the moving 534. The [adjacent-site check](long_straight_swing.py) tests both roots or proves the domain empty.

| Chart | Sign | Range excluded at 535 | Terminal intervals |
|---|---|---|---:|
| − | − | 845–1000 | 16 |
| − | + | 210–321 | 4 |
| − | + | 464–553 | 2 |
| + | − | 95–295 | 3 |
| + | + | 50–1000 | 39 |

Together these tests leave only chart + with signed parameter in [−40,50]. The unchanged position at zero is included. Enclose the whole interval at once, except in the first filter at 344, where split points 5, 27, 38 and 44 suffice. All trial angles hereafter are for new tips. Parameter zero in chart + for these tips would identify two distinct vertices.

## The two stars

At 311 the filters at 531 and 532 have 14 and 13 leaves. Six contact rectangles eliminate the two short positive intervals on the first arm, regardless of the second arm and either last-point root. The tip on 311–531 must be in (−,−,245–1000) or (+,+,728–1000).

At 344 the filter on 344–568 has 14 leaves per piece. The filter on 344–407 uses no 534 and takes seven leaves. The joint check on the first arm's negative chart takes 501 contact rectangles. The corresponding positive-chart check takes 61 ordinary contact rectangles and one infeasible rectangle, plus 59 and 65 leaves of the [rescaled corner](long_straight_corner344.py). The tip on 344–407 must be in (−,−,166–700).

The two bridge triangles have disjoint labels. Their product check needs 15 and 5 contact rectangles for the two possible first arcs. Therefore no pair of tips can work. The proof collects all labels used by the old and new filters, leaving out the two solved old positions and the new trial points.

## Which six-site changes remain?

For the [seven-center objective](long_straight_turn240.md), the new restriction drops both quartets with 534 and 535, each for all four possible pairs. The count falls from 56 to 48. Without the requirement at 292 it falls from 72 to 60.

There is a further simplification in the [moving 569 proof](long_straight_turn569.py). In the version using the new 291 projection, omit the crossing test of edge 176–568 against face (178,342,464). The remaining adjacent-site witnesses exclude the far arc in 290 intervals. No other step of that proof uses either 464 or 465. Consequently the quartet (464,465,568,569) is also ruled out, again with all four pairs.

This leaves **44 sets for seven centers** and **56 for the original six**. The 44 are exactly the four pairs times the eleven remaining quartets. They are necessary choices of labels. Their motions still have to be tested. The next common target is the pair 550/551, occurring in three surviving quartets.

Run `python3 -BS long_straight_turn534.py` with the [disk prerequisites](long_straight_disk5.md) and a C++20 compiler for the cumulative replay.
