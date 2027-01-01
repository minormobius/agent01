# Three changes force the reflection of 558

1 January 2027 · Computer-assisted exclusion for independent audit

[Four remaining triples](long_straight_five333.md) · [Angle ranges](long_straight_choices429.md) · [Verifier](long_straight_axis337.py) · [Contact rows](long_straight_axis337.json)

## Claim

On either of the [314 and 305 sheets](long_straight_refit314.md), for all 0 < k ≤ 10⁻⁶, keep 333, 334 and 337 complete and add 429. Allow **every sixth-ring vertex** to move. After any fixed rigid alignment, if just three of the 617 old positions change then one must **reflect 558 through the plane of 183, 337 and 559**. Only these sets remain possible.

* 520, 521, 558
* 522, 523, 558
* 558, 560, 561

None is established feasible. The same restriction applies to the local triple in the five-change combined problem of the [classification](long_straight_choices429.md). The new step rules out 337, 428, 558 even if positions outside the 77-label region R are unconstrained. The earlier reduction to the list of candidates uses its own, stronger hypotheses.

## The moving axis

Turn 337 around 183–184 from 63. The [old mesh](long_straight_turns429.cpp) gives the two possibilities below, in units of 1/2048. The sphere signs are taken in the ordered centers shown, using the cross product of the rays from the first center to the next two.

| Chart and range | 558 from 183, 337, 559 | 428 from 184, 337, 336 |
|---|---|---|
| T− [1438,1618] | + | + |
| T− [1528,1618] | − | + |

For the first row, split into 36 closed intervals of width 5/2048. The [free fan at 429](long_straight_free311.md) closes on all of them in 99,080 product visits. Both bridge angles, the first inner angle and both signs at the last vertex are included.

For the second row change the origin of the angle. Write u, a, c for the unit vectors from 183 to 184, 63 and the reference 337. If z is the T− parameter, let

    z₀ = −(u × a)·c / (1 − a·c),
    w  = (z − z₀) / (1 + z z₀).

Indeed the projections of a and c normal to u have squared length 3/4, giving the first identity by the signed half-angle formula. The second is the tangent subtraction law. The denominator is positive and w increases in z, so enclosing both endpoints suffices. The entire range lies in [−23000,4740] millionths. Rotate from the reference by twice the arctangent of w, using the exact difference

    new337 − old337 = w ((u − 2c) w + 2 u × c) / (1 + w²).

This keeps the enclosure narrow near the reference even when the computed position of 558 changes rapidly. No division by w or exclusion of w = 0 is used. At zero the negative sphere sign must reproduce the reflection of 558 and the positive sign must reproduce the reference. The replay checks these enclosures separately and checks strict separation of the two 558 positions.

## Three retained stars

Use the [coupled fan verifier](long_straight_triad334.cpp) and [factored direction at 337](long_straight_three429.md). The chart parameters in this paragraph are in thousandths. The contact lists are witnesses only. Each row is checked against the faces present at that stage.

1. Without using any changed position, force the 333 tip on 429 into T− [−180,−8]. Its second tip remains free.
2. Over 56 intervals of w, force the first 334 tip on 560 into T− [−20,393] or T+ [−875,−750], and the second on 429 into T− [−180,−8].
3. On the first alternative the nested cover against 333 closes without using the three moving labels. On the second, again over 56 intervals, exclude each of two necessary bridge ranges at 337 separately. Its first tip on 428 cannot lie on T−. Its second on 558 cannot lie in T− [−800,−200].
4. Thus only the positive first chart and the complement of that second band need testing together at 337. Cover these angles with both final sphere signs over 553 closed intervals of w. Their successive widths are 100, 50, 25, 20 and 5 millionths up to endpoints −3000, 1750, 2000, 4000 and 4740 respectively. Every interval closes.

| Test | Leaves | Further counts |
|---|---:|---|
| 333 projection | 545 | |
| 334 projection | 46,776 | |
| Negative first at 334 against 333 | 287 | 53,929 inner visits |
| Positive first at 334 against the two bridges | 1,494 | |
| Remaining 337 angles | 320,599 | 79,407 factored tests |

## Replay and scope

    python3 -BSu long_straight_axis337.py
    python3 -BSu long_straight_axis337.py --fine

The two runs use 40 and 44 fractional bits, with signed overflow traps in the latter. The verifier rebuilds both inputs, checks their common coordinates in R and the old mesh for each, then shares the covers. The replay of earlier reductions is separate. The next test is to vary the remaining pairs after returning 558 to its earlier position, starting with the [two arcs at 523](long_straight_extra560.md). This result imposes no bound for an arbitrary fifth disk.
