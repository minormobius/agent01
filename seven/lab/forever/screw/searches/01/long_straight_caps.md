# Six short distances force a collision across an unmarked edge

31 December 2026 · Proof draft for audit · [Exact check](long_straight_caps.py) · [Previous discrete control](long_straight_control.json)

**The radius-three control cannot be placed in space.** There is a contradiction at centers **43 and 13** using only their unsigned chord lists. Changing the angles within their intervals or even removing all interval and determinant requirements cannot repair this assignment.

## Local theorem

Let UV be an edge of the simply connected {3,7} tiling, and A,B its opposite vertices. In the link at U follow the path A,P,Q away from V. In the link at V follow B,R,S away from U. The paths start at **different** common vertices. In an injective unit placement it is impossible that all six distances

    AB, VP, VQ, UR, US, BQ

are at most one. In particular, if the first five are short, BQ and AS must **both** be long, by symmetry. No regularity of repetitions or hypothesis on the number of long chords is needed.

### Proof

Use the common transverse plane of [the edge projection](long_straight_thirteen.md). At each center take the local unit axis pointing toward the other. The azimuths of A,B bound a smaller sector of width φ in (0,ω], where ω = arccos(1/3). Both have axial height 1/2. A point of the unit link is within one of the opposite center exactly when its height is at least 1/2. Thus both two-edge paths are in the closed cap, including the spherical arcs by convexity.

For heights x,y of two consecutive rays in the cap the azimuth increment has magnitude Ω given by

    cos Ω = (1/2 − xy) / √((1−x²)(1−y²)).

It belongs to [ω,π). Indeed cos Ω is nonincreasing in each height since the derivative in x has the sign of x/2 − y, and similarly for y. An arc through the pole is excluded by link simplicity. Neither path can hit either boundary azimuth after its start, since the radial link arcs from the pole to A and B occupy the entire cap radii there.

Consequently the first step enters the larger sector. The second step has magnitude **at least** that of the first, since the middle height is shared and the final height is at least the initial 1/2. A reversal would hit the starting radius. Thus each path runs monotonically into the larger sector, sweeping at least 2ω. This conclusion includes equality and uses no auxiliary signs.

Let β be the remaining angle from Q to B along this sector. The sweep bound implies 0 < β < 2π − 2ω < 3π/2. But BQ ≤ 1 implies the transverse dot product is positive, since the full dot product is at least 1/2 and the axial contribution is strictly less than 1/2. Hence β < π/2. The path from B sweeps at least 2ω > π/2. The intervals therefore overlap, each containing the other's terminal azimuth in its interior.

For completeness, the actual triangles collide. Project the rim **segments** instead of spherical arcs. Each projected path has the same azimuth interval and has a continuous positive radius there. In each common half-plane the fan segments go from (0,0) to (x,r) and from (1,0) to (1−y,s), in axial and radial coordinates. They meet if

    min(r,s) (x/r + y/s) ≥ 1.

Here x,y ≥ 1/2 and r,s ≤ √3/2 by convexity. At Q we have x² + r² = 1, so r ≤ s would imply (1−x)/r = r/(1+x) ≤ 1/√3 ≤ y/s and a collision. Hence r > s there. At S similarly s > r. Equal radii somewhere between now give a collision. It is at positive radius away from the shared boundary azimuths, violating injectivity.

## Replay and scope

Run `python3 -BS long_straight_control.py` for the earlier tests and `python3 -BS long_straight_caps.py` for this additional check. The original assignment remains an example of what those earlier tests allow. In the orientation used by the new check,

    U,V = 43,13       A,P,Q = 44,124,123       B,R,S = 42,12,2.

The verifier finds precisely this one offending edge among 196 internal edges. Over the [complete unsigned catalogue](long_straight_catalogue.md), with the other center labeled 0 at each end and compatible cyclic orders, this test excludes 2,814 of 166,464 ordered pairs at unmarked edges. Restricting to at most eight long chords per star it excludes 1,144 of 23,716. These are raw counts before other compatibility restrictions.

Other discrete assignments survived an exploratory search at the same radius. A general exclusion would require covering all assignments. The new test is independent of any angle discretization.
