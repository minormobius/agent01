# Moving 292 prevents its own completion if twenty positions stay fixed

31 December 2026 · Computer-assisted proof draft for independent audit

[Checker](long_straight_mirror292.py) · [Exclusion witnesses](long_straight_mirror292.json) · [Joint repair and transfer](long_straight_sixrim.md)

Fix any [common fifth disk](long_straight_all147.md) with 0 < k ≤ 10⁻⁶. An injective unit placement of the abstract fifth disk plus the full star at 292 that agrees with the reference on

    9 10 45 77 105 106 107 130 175 198 244 291 304 305 345 393 413 434 551 566

**must agree at 292**. Nothing else is pinned. In particular 385 can move and all sixth-ring positions are free.

## Proof

The fixed neighbors 106, 107 and 434 of 292 are noncollinear. The three unit spheres force 292 to its original position or the reflection through the plane of those neighbors. Assume the latter. Place 385 at unit distance from 106, the reflected 292 and 291. Use this order in the [two-root formula](long_straight_fiveofsix.py).

* For the positive root the segment 45–77 pierces the face (106,291,385). These five labels are distinct.
* For the negative root the two trial bridges of the star at 292 are on 292–385 and 292–434. The [circle filters](long_straight_gates.py) take 11 and 12 terminal intervals respectively, including 4 and 1 paired sign tests. With the [chart convention](long_straight_pair6.md#why-every-angle-is-accounted-for) the following closed intervals cover all remaining possibilities.

| Other end | Old opposite | Chart | Sign | Parameter |
|---|---|---|---|---|
| 385 | 106 | − | − | [0.103,0.245] |
| 434 | 107 | − | − | [0.167,0.905] |
| 434 | 107 | + | − | [0,0.250] |
| 434 | 107 | + | + | [0,0.086] |

On each product rectangle, a last point must lie at unit distance from the center and the two bridge tips. The [joint checker](long_straight_locks6.py) with [factored volumes](long_straight_528.py) excludes both roots throughout the remaining domains in 176 terminal rectangles. Every crossing witness is checked against abstract edges and faces. The checker collects all labels used by this calculation, the anchor constraints and the positive-root crossing. Removing the two solved positions and the trial vertices gives exactly the twenty labels above.

## Consequences

All twenty agree in the [twelve-site construction](long_straight_sixrim.md). Thus even discarding all 385 bridges and all 136 new fans leaves an old disk on which 292 is impossible. Retuning the angles at the same twelve sites while keeping 292 displaced cannot fix this.

Of the [108 possible changes of six old positions](long_straight_pairsix.md#from-202-to-108-sets-of-six) for the three problematic pairs, sixteen contain 292. None of these sixteen touch the twenty fixed positions. Hence adding the requirement to complete 292 leaves **92 possible sets**. The count of 108 for the original six-star objective still stands. Neither count asserts feasibility.

Run `python3 -BS long_straight_mirror292.py` after the [disk prerequisites](long_straight_disk5.md) with a C++20 compiler for the older six-position enumeration. The new geometric part is `guard(q,g)` and only needs the reference fifth disk. The immediate construction question is whether there is an alternative to reflecting 292, or a change that moves the link at 434 at the same time.
