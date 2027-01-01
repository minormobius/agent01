# The five-star repair needs both bridge tips at 236

1 January 2027 · Computer-assisted proof draft for independent audit

[Python replay](long_straight_twotips.py) · [Native cover](long_straight_twotips.cpp) · [Data](long_straight_twotips.json) · [Moving 427 and the five-star control](long_straight_arc427.md)

Take the [144-fan placement](long_straight_pivot375.md) at any 0 < k ≤ 10⁻⁶. Fix its old positions except 375, 427 and 579. As before, x is the signed tangent half-angle parameter for 427 about 114–376, measured from 113 on the **negative** chart. Every admissible continuous old motion from the reference stays on this chart, within 0.105 ≤ x ≤ 0.40625. We require the full old disk and an injective placement affine on faces with unit edges. The positions of new vertices are free unless explicitly retained.

**Two changes are necessary and sufficient.** For x ≤ 0.393, completing 233, 236 and 378 requires moving **both** reference tips on 236–589 and 236–388. The same holds if we also require 375 and 376. There is a simultaneous construction for these five centers with 0.3913 < x < 0.3919. Both tips move. This proves the exact minimum over the stated range, without claiming existence at each x.

**One more bridge extends the necessity to the whole negative branch.** Require also a bridge triangle on 232–387, with its tip anywhere. Then both tips at 236 must change throughout the branch. This is a necessary condition for a complete sixth ring in this class. The five-star control itself blocks that extra bridge.

## What is covered

The [earlier projection](long_straight_arc427.md) gave two reductions independent of any fixed sixth-ring points. The tip at 233–386 must be on the negative chart measured from 109, with parameter −t and 0.612 ≤ t ≤ 0.907. The moving triangle (114,376,427) can then cut off large t. The checker replays the projections and computes the reduced domains in the table.

| Tip at 236 held fixed | Require 232–387 | Upper x | Upper t | Intervals in x | Terminal rectangles at 233 | Inner visits at 236 |
|---|---|---:|---:|---:|---:|---:|
| To 589 | No | 0.393 | 0.770 | 117 | 332 | 23,036 |
| To 388 | No | 0.404 | 0.777 | 107 | 433 | 55,387 |
| To 589 | Yes | 0.40625 | 0.778 | 137 | 164 | 11,919 |
| To 388 | Yes | 0.40625 | 0.778 | 137 | 130 | 15,999 |

Counts use the fine grid. In each row the free tip at 236 is allowed its **entire** old-face-filtered circle, with both signs for the last sphere root. Holding a tip is equality of labeled positions in the given alignment.

## How the extra bridge changes the test

First project the complete fan at 378 onto its tip D across 378–479, measured from 112. The new filters discard all new vertices at 236. With 254 terminal rectangles this again leaves D in the negative chart with parameter in [0.888, 1] or the positive chart with parameter in [−1, −0.119].

If the bridge on 232–387 is present, its tip must be in the negative chart measured from 111 with parameter in [0.550, 0.573]. The complement takes eight terminal intervals including three paired tests. Now take the part of the negative arc for D through 0.930. For either final sign at 378 there is an old or internal obstruction, or the edge from 232 to its new tip pierces the triangle formed by 378, its tip toward 387 and its last vertex. The nested test covers all possible tips of 232–387, subdividing the 378 rectangle further whenever the inner check is inconclusive. It uses 167 terminal rectangles. Thus in the last two rows we may start the negative arc for D at 0.930.

## Native verification

The native checker branches on the two angles at 233. A box with dot product strictly below −1/2 throughout is infeasible. Otherwise each feasible sphere sign is handled separately, including the double root. One of the following certificates is required for each sign.

* The 233 fan has a forbidden contact locally.
* For every remaining D the segment from 378 to D pierces the face at 233 containing its tip toward 553 and its last vertex.
* A second interval cover excludes every angle and both feasible signs at 236. It checks contacts within the 236 patch or between the 233 and 236 patches.

The second and third tests can fail to resolve a large box. The checker then subdivides at 233. Inconclusive inner tests and wide root enclosures cannot certify exclusion. The label check in Python explicitly separates local contacts from cross contacts so a local test cannot read a stale position from another fan. The [integer interval library](long_straight_angles.hpp) uses outward rounding. The Python and native checks share only enclosures, angle ranges and contact lists.

## Replay and remaining problem

Run in this directory with assertions enabled and a C++20 compiler named g++.

```sh
python3 -BSu long_straight_twotips.py --fine
```

The run reconstructs the old family and the 144 placement, repeats the moving-circle bounds and then the four covers above at 44 fractional bits with signed overflow traps. It verifies the attaining five-star construction and its two strictly displaced tips. No scratch files enter the proof.

The next obstruction is simultaneous motion on **both** circles at 236. These four covers impose no exclusion when both tips move. The narrow five-star construction remains a useful control for any stronger claim. Any test of the additional 232–387 bridge must also allow the fan at 378 to be rebuilt.
