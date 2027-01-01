# Four fans exclude the entire reference branch at 427

1 January 2027 · Computer-assisted proof draft for independent audit

[Replay](long_straight_fourfans.py) · [Native checker](long_straight_fourfans.cpp) · [Contacts and controls](long_straight_fourfans.json) · [Reference placement](long_straight_pivot375.md) · [Two-tip result](long_straight_twotips.md)

**Theorem.** For every 0 < k ≤ 10⁻⁶, fix the old vertices of the 144-fan placement except 375, 427 and 579. Require an injective facewise affine placement of the whole fifth disk with unit edges. On the negative chart of 427 about 114–376 measured from 113, it is impossible to complete **233, 235, 236 and 378** together with even a single bridge on **232–387**. Every new vertex may move, including both tips at 236 and the tip on 232–387. We require none of the other new faces.

In particular a continuous refit from this reference that keeps the other 614 old vertices fixed cannot reach a full sixth ring, even if all the new work is discarded and rebuilt. The [old circle test](long_straight_arc427.md) separates the possible arcs and places the reference on the negative one. The theorem covers that entire chart, without assuming that every point on the arc is reachable. It leaves the disconnected positive arc and changes to other old positions open.

## A common bridge gives incompatible requirements

Use the [circle coordinates](long_straight_arc427.md) with sign d and signed half-angle tangent y. Let B be the tip of the bridge on 233–553, measured from 110. The old-face filter leaves four closed ranges. The two tests below meet at y = 0.053. The overlap is intentional.

| Chart and range of B | Requirement that fails |
|---|---|
| d = −1, −0.278 ≤ y ≤ 0.053 | Complete 235 and 236, even with just the bridge at B |
| d = −1, 0.053 ≤ y ≤ 0.149 | Complete 233 and 378 with a bridge on 232–387 |
| d = +1, 0 ≤ y ≤ 0.047 or 0.218 ≤ y ≤ 0.649 | Same second requirement |

Each test keeps just one full fan in the native interval cover. The neighbor contributes one bridge whose allowable positions have been bounded by a separate projection. This avoids a simultaneous search over all four fans.

### First test

Project the full 235 fan onto its tip across 235–588, measured from 116. Old contacts leave the negative chart on [−0.422, −0.115] and the positive chart on [−0.016, 0]. For the latter, a two-angle check at 235 gives 86 contact leaves and four infeasible boxes. Thus only the negative arc is needed.

Divide the first row of the table into ten closed subintervals. For each, take all three by four pairs of remaining arcs at 236 after the independent old filters. For each feasible sign of the last point, either the fan meets itself or old faces improperly, it meets the bridge at B improperly, or its faces force a forbidden contact for **every** remaining tip on 235–588. The last test subdivides the 235 arc as needed. The 120 starting rectangles give **7,928 terminal rectangles**. There is no condition on the other tip at 233 in this test.

### Second test

For 378 project onto the tip D across 378–479, measured from 112. Repeat the [independent projection](long_straight_twotips.md) with the upper endpoint in the bridge test extended from 0.930 to **0.970**. This part takes 797 terminal rectangles. It allows every placement of the bridge on 232–387. We retain the negative D chart on [0.970, 1] and the positive chart on [−1, −0.119].

For 233 the other tip A across 233–386, measured from 109, has d = −1 and parameter −t. The [old projection and moving triangle](long_straight_arc427.md) give 0.612 ≤ t ≤ 0.778 on the reference branch. Only this upper cutoff uses the negative branch hypothesis. Its check covers the possible 427 interval [0.105, 0.40625] in 137 pieces.

Pair this range of A with each remaining range of B. Each sign of the final sphere root is either excluded locally or forces a crossing against the triangle on 378–479 for every remaining D. The three starting rectangles give **143 terminal rectangles**. The check includes all disjoint edge and face choices between the new 233 triangles and this bridge, in both directions.

### Verification details

The [integer interval library](long_straight_angles.hpp) encloses both feasible sphere signs, including the double root. A wide root bound, an inconclusive contact or a failed inner cover requires subdivision. Exhausting the allowed outer depth fails the replay. The Python driver checks each contact against the available faces for that test separately. The two native covers have disjoint sets of working labels except for B, which is freshly set from its range each time. Vertices 375, 427 and 579 are omitted from the local contact lists.

## Controls and the remaining question

The earlier five-star construction on the negative chart still passes. It has no 235 or 232–387 bridge requirement.

On the **positive** chart take the parameter −0.05 for 427, then the positive sphere sign for 375 from 114, 118 and 427 and the negative sign for 579 from 118, 375 and 578. There are two exact placements with this same old disk, the same 232–387 bridge and the same fan at 236.

| Further complete fans | t at 233 | y at B | Last sign at 233 |
|---|---:|---:|---|
| 233 and 235 | 0.80524911 | 0.09254178 | − |
| 233 and 378 | 0.89670844 | 0.09347435 | + |

Each has 627 vertices, 1,486 edges and 860 triangles. Each checks 15,309 affected pairs. The first 233 alone excludes 378 given the bridge, by two interval tests against the two possible D arcs. The second 233 alone excludes 235 by 95 contact leaves and one infeasible box after the projection above. These statements allow the missing fan to be chosen again from scratch.

On either old arc the original filter and projection put t between 0.612 and 0.907. With this wider range of A an extra check against old and internal faces alone excludes the positive chart of B in 69 contact leaves and 15 infeasible boxes. The first test still applies to the negative chart of B. For t ≤ 0.778 the second test still applies, since none of its contacts use the three moving vertices.

Thus any success on the disconnected arc must have **0.778 < t ≤ 0.907 and 0.053 < y ≤ 0.149**, with both tips at 233 on their negative charts. It must use a different 233 from both controls. Test compatibility of 235 and 378 jointly there. A failure of this entire three-old-vertex repair would still leave larger changes to the disk unrestricted.

## Replay

Run from this directory with assertions enabled and a C++20 compiler named g++.

```sh
python3 -BSu long_straight_fourfans.py --fine
```

The native covers agree at 40 and 44 fractional bits. The fine build also traps signed overflow. The checker regenerates the starting disk and both controls from repository data.
