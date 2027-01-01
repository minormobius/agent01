# The full turn at 311 fails

1 January 2027 · Computer-assisted proof draft for independent audit

[Checker](long_straight_squeeze311.py) · [Contacts and subdivision](long_straight_squeeze311.json) · [Integer cover](long_straight_mirror314.cpp) · [Three old motions](long_straight_threeangles.md)

**Theorem.** In the [seven-change problem with 292 omitted](long_straight_eight.md), the choice 292, 385, 552, 553, 311, 531, 532 is impossible. In particular only the two triples containing 407 remain at this stage. This holds for every member of the common fifth-disk family, 0 < k ≤ 10⁻⁶. It also excludes the corresponding five-change choice for the four stars 291, 311, 344 and 345.

## Use the last vertex twice

By the [turn classification](long_straight_threeangles.md), replayed here for 311, the old turn about 204–205 has signed parameter in [−26,47] in thousandths. Both old wings 531 and 532 must use the positive root. From here the projection uses neither of the other two old pairs. No sixth-ring position is prescribed.

The [circle filters](long_straight_pair6.md) leave the following outer bounds. The signs are the chart and the sign of its half-angle parameter. All ranges in the table are in thousandths.

| Edge | Necessary cover |
|---|---|
| 344–568 | (−,+) 820–905 or (+,−) 0–24 |
| 344–407 | (−,−) 130–1000, (+,−) 0–90 or (+,+) 638–1000 |
| 311–531 | both halves of chart −, (+,−) 630–1000 or (+,+) 0–1000 |
| 311–532 | (−,−) 600–800 or (+,+) 0–80 |

For 344–407 use three old turn intervals. The two filters at 311 use 15 and 23. A necessary condition for 344 to close is that its last vertex, at unit distance from the center and both tips, can be added. For this test discard all contacts using 311, 531 or 532, so the same calculation covers every old turn. On chart + the ordinary exclusions take 2, 57 and 42 terminal rectangles plus [7 and 21 near the double coincidence](long_straight_corner344.py). On (−,−) split off 400–1000 with 103 contact rectangles and one infeasible rectangle. Then 290–400 takes another 387 and one. Thus the **344–407 tip must lie on (−,−) 130–290**. The extra restriction to 290 is what lets the proof reach the upper end of the 311 turn.

Now split the whole old turn into 46 closed intervals with adjacent endpoints. For each, test every product of the four and two remaining 311 tip arcs. For each feasible last root at 311, either the local tests force an intersection or the 311 fan meets the 344–407 bridge throughout its projected arc. Subdivision of the latter arc allows a different contact at different parameters. The test uses the same 311 turn for both tips and the last vertex.

For narrower enclosures of the last ray x, let m be the midpoint of the current box and e = x − m. For each of the three anchor rays a, including zero,

    2 (m − a) · e = 1 − |m − a|² − |e|².

When the three rows are certified independent, invert this system by cross products, evaluate the right hand sides on the current box, and intersect with the previous enclosure. This can only discard points that cannot solve the three equations. The initial sphere formula includes the double root. Boxes too close to a zero denominator are subdivided.

At both 40 and 44 fractional bits the 368 jobs required 123,182 visits, ending at 451 infeasible leaves, 58,495 with both roots blocked locally and 2,829 needing the bridge projection. The second run used signed overflow traps. Reproduce with `python3 -BS long_straight_squeeze311.py` after the [disk prerequisites](long_straight_disk5.md), with g++ and C++20.

This excludes one old support. The [ten-change test](long_straight_last311.md) also moves 343 and is a separate result. To reduce the six-star problem further, project the bridge with 407 itself in motion.
