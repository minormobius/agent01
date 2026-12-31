# Eleven gaps force changes at twelve existing fans

31 December 2026 · Computer-assisted proof draft · [Verifier](long_straight_stuck6.py) · [Witnesses](long_straight_stuck6.json) · [136-fan placement](long_straight_compat6.md)

**Fix the common fifth disk at any `0 < k ≤ 10⁻⁶`.** Keep the indicated 136 single fans, each consisting of its two bridge triangles and the two triangles completing its center. Discard every other sixth-ring face. Even then **none** of the remaining eleven single fans can be added, allowing its two tips to range over their full unit circles and either final vertex. To close all 147 on that fifth disk, at least twelve of the 136 fans must change. A change means that at least one of the three new positions of the fan differs, in the coordinates of the fixed fifth disk.

This proves inclusion maximality for this assignment. A larger joint placement using different choices is still possible in principle. Changing the fifth disk can also invalidate these obstructions.

## The exchange conditions

Every line is a necessary change. Where a row lists alternatives, retaining the entire group forbids the target. All sixth-ring positions outside that group are free. Two lines for the same target apply simultaneously.

| Target gap | At least one of these existing fans must change |
|---|---|
| 234 | 233 |
| 234 | 378 |
| 235 | 236 |
| 241 | 345 |
| 247 | 246 |
| 291 | 345 |
| 291 | 305 |
| 311 | 344 |
| 334 | 326, 331, 333 or 337 |
| 338 | 315, 332, 339, 340 or 341 |
| 354 | 355 |
| 366 | 367 |
| 375 | 376 |

After removing the repeated requirement at 345, all twelve groups are disjoint. Even a repair attaining the lower bound must pick one fan from each group. There are only **20** such sets. This count concerns the listed requirements alone. It gives no sufficiency claim. In particular, releasing 345 alone cannot admit 291. The second proof survives even if 345 and 292 are both removed. It uses only the fifth disk and the selected 305 fan.

## Verification

The checker removes all unclaimed bridges and the 304 fan, renumbers the 135 other fans in triples, and verifies the old link at each target. It checks every edge and triangle used as a collision witness. The obstruction group is computed from the owners of all sixth-ring labels in those tests. Every edge or triangle used with only fifth-disk labels already belongs to the fifth disk. The other retained fans play no part in the exclusion.

For each target, [the circle filter](long_straight_gates.py) covers the complement of the retained parameter intervals by edge–triangle intersections. The remaining rectangles use [the two-root test](long_straight_paths.py) including the double root. The two incoming rays are unit vectors A and B from the target. Their dot product below −1/2 forbids a final vertex. In all other covered boxes both roots are tested with interval enclosures. When one orientation is undecided, two crossing tests can cover its two signs including contact. A final unresolved box would stop the proof.

### A near coincidence at 334

Write Z for the last unit ray and V for the ray to 429. B is the tip on 334–429. Then B·Z = B·V = 1/2 and the unit norms give (Z+V)·(Z−V) = 0. Put N = B × (Z+V). When A·N is bounded away from zero,

    Z − V = λ N,     λ = (1/2 − A·V)/(A·N).

Zero would identify two distinct labels. Split by the possible signs of λ. For an oriented volume containing both 429 and the new point, subtract the old column and divide by |λ| before bounding its sign. This leaves ±N, even for intervals arbitrarily close to coincidence. Other volumes use the enclosure of Z from the identity. Where the denominator is uncertain the checker falls back to subdivision or direct separation by a crossing. This reduces the joint check to 556 terminal boxes.

### A continuous obstruction at 311

Only the bridge on 344–407 is needed for the exclusion at 311. Let u and v point from 344 to 407 and 177. For every parameter x from 0.167 through 0.189 the following bridge ray alone prevents completion of 311.

    u/2 − ((v − u/2)(1 − x²) − 2x(u × v))/(1 + x²)

The verifier reruns both filters on 22 closed subintervals of this chart. The remaining rectangle tests use no sixth-ring labels other than the trial fan, so they apply unchanged. The endpoints are certified bounds of the tested interval. Maximality of the interval is unknown.

## Replay and next question

After the [prerequisites](long_straight_disk5.md), run `python3 -BS long_straight_stuck6.py`. This rebuilds the 136-fan placement with all 385 bridges before dropping faces for the exclusions.

The next small coupled test is to refit 345 with either 305, restore both released fans and close 241 and 291. The separate impossibility test is to project every feasible 344 completion onto its 344–407 angle and intersect that projection with the angles allowing 311. The interval above is only a part of that test. Even a complete exclusion on this fifth disk would leave open the infinite problem with the inner disk free.

## A sharp exchange at 241 and 291

[Exchange checker](long_straight_switch6.py) · [Guides](long_straight_switch6.json)

**Two releases are necessary and sufficient to complete 241 and 291** if the released fans can be left open. Necessity follows from the two independent obstructions at 291. For sufficiency, remove 305 and 345, keep the remaining 134 fans unchanged, and construct 241 and 291. All 385 bridge triangles are present, with freedom to reposition the tips of the outgoing and incoming fans. This is a trade of two sites for two sites. It gives another patch of 136 singles.

There is also a placement containing **241, 291 and 305 together**. Release 292, 305 and 345, keep the other 133 fans unchanged, then close 241, 291 and a repositioned 305. The simultaneous presence of 291 and 305 is a useful control. The exclusion at 291 depends on the particular geometry of the previous 305.

Run `python3 -BS long_straight_switch6.py` here. In each exchange, return the released bridge tips to the common seed before applying the stored guides. All retained final vertices are copied with consecutive new labels. The checker reidentifies the faces and checks all pairs involving any released tip, newly projected tip or new final vertex. The unchanged pairs inherit separation from the 136-fan construction. The first exchange checks 17,970 affected pairs with 344 overlapping boxes, the second 23,928 with 425. Both patches have 368 complete stars.

The next gain would be to keep 241, 291, 292 and 305 simultaneously with the same 133 other fans, leaving 345 open. The two exchanges show why testing 292 and 305 separately misses this constraint.
