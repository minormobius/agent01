# Closing the four centers together requires a nearly returning tip

31 December 2026 · Computer-assisted proof draft for independent audit

[Joint verification](long_straight_137joint.py) · [Necessary angle bounds](long_straight_force305.py) · [Crossing tests](long_straight_force305.json)

For every `0 < k ≤ 10⁻⁶` the [common fifth disk](long_straight_all147.md) admits **137 simultaneous single fans and all 385 bridges**. This includes all four centers 241, 291, 292 and 305. There are 1,139 vertices, 2,644 unit edges, 1,506 faces and 369 complete stars. The ten unfilled singles are 234, 235, 247, 311, 334, 338, 345, 354, 366 and 375. The [514-star patch](long_straight_282.py) remains the larger mixed construction. It uses other placements.

## Which exchange gained a site?

The [136-fan obstruction](long_straight_stuck6.md) rules out adding a single center with the existing fans frozen. Start instead from the first two-for-two exchange in that proof. Keep 241 and 291, move 292 and put 305 back. In terms of the original assignment, 133 of the 136 fans remain unchanged. We release 292, 305 and 345 and install four fans. Only 345 among those three is now open.

One numerical screen sampled 1,200 choices apiece at 291, 292 and 305 against the fifth disk. Each pair of centers admitted compatible samples. No triple passed. Looking at the intervals that resisted exclusion suggested testing the almost reversed fold at 305–542 directly. This succeeded. The finite sample is only a discovery observation. The proof uses the saved instructions for a positive placement and independent interval bounds for necessity.

The two new bridge rays at 292 turn about edges to 385 and 434, with signed tangent half-angles 617/1000 and −3/1000 from the old opposite vertices 106 and 107. Use the positive sphere root in that order. For 305, project the two stored integer guides onto the circles about the edges to 413 and 542, then use the negative sphere root. The [checker](long_straight_137joint.py) verifies rooted incidences, rechecks all 12,012 affected face pairs including 199 overlapping boxes, and inherits the unchanged pairs from the first exchange. The distance from tip 894 to old vertex 199 lies strictly between **0.00054 and 0.00061**.

## How much freedom at 305?

Fix only the fifth disk and the new fans at 291 and 292. Even 241 can be discarded. Every injective completion of 305 has the following form. Measure both rays from 305. For each edge let u point to the other endpoint and v to the old opposite vertex. Write

    R(u,v,x) = u/2 + ((v − u/2)(1 − x²) − 2x(u × v))/(1 + x²).

The bridge ray A on 305–413 must equal R with old opposite 198 and **0.142 < x ≤ 0.153**. The bridge ray B on 305–542 must equal R with old opposite 199 and **0 < x < 0.001**. The final unit ray C satisfies (A × B)·C < 0. These bounds are necessary. Feasibility of the whole parameter rectangle is not asserted.

In particular the 542 tip in any such placement lies within **√3/1000** of 199. Indeed the circle has radius √3/2 and the chord to the old opposite has length √3 x/√(1+x²). Zero would identify distinct vertices.

The [angle verifier](long_straight_force305.py) retains 617 old vertices plus the two ordered triples of new vertices at 291 and 292. It validates the old link, every test edge and every test face. The first two independent circle filters cover the rejected arcs in 11 and 9 terminal intervals, including one paired crossing argument apiece. A further filter on the second edge excludes [0.001, 0.002]. At this point drop the two retained fans. The remaining tests use only the old disk and the proposed 305 fan.

The [joint angle checker](long_straight_paths.py) covers every remaining chart combination except the almost reversed second tip in 915 rectangles. It excludes the other first-tip angles in another 131 rectangles. It checks both sphere roots on the last rectangle, accepting only a certified negative orientation or a forbidden crossing. Each coverage test includes the endpoints and permits the double root. This establishes the stated bounds over continuous angles independently of the sampled grid.

## Replay

After the [fifth-disk prerequisites](long_straight_disk5.md), run `python3 -BS long_straight_force305.py` in this directory for both proofs. Use `python3 -BS long_straight_137joint.py` for the positive construction alone.

The next question is whether other nearly returning tips permit a gain among the ten remaining singles. This is a finite extension step. A full sixth disk also needs the 238 double fans, and a construction of the whole tiling needs an extension argument across arbitrarily many rings.
