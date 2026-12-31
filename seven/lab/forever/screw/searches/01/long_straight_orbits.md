# A repeating long-chord pattern on at most four vertex orbits forces nine long chords

31 December 2026 · Computer-assisted proof draft for audit · [Verifier](long_straight_orbits.py) · [Integer certificates](long_straight_orbits.json) · [Signed catalogue](long_straight_signed.md)

**Theorem.** Suppose the simply connected {3,7} tiling has an injective facewise affine placement by equilateral unit triangles in three-dimensional space. At each center record which pairs of neighbors are farther apart than one. If a group of orientation-preserving combinatorial automorphisms preserves this decoration and has at most four vertex orbits, **some center has at least nine long chords**.

The symmetry concerns only the fourteen comparisons at each vertex. Angles, signs, distances and positions can vary from one occurrence to the next. No spatial symmetry is assumed. Four orbits means four orbits under a group action on the tiling. Merely seeing four distinct local lists gives no such action.

A further conclusion holds for **any finite number of vertex orbits** under such a group. If all counts are at most eight then every count equals eight, and every marked edge has a selected triangle at exactly one end in the sense below.

## Replay

Run here with Python 3.10 or later, assertions enabled. The [unsigned](long_straight_catalogue.md) and [signed](long_straight_signed.md) classifications and the [sector theorem](long_straight_thirteen.md) are inputs.

```sh
python3 -BS long_straight_catalogue.py
python3 -BS long_straight_signed.py
python3 -BS long_straight_orbits.py
```

| Orbits | Rooted tables in search | Reduced tables | List assignments | Sign failure | Angle cycle | Path | Cap overlap | Angle mismatch |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | 14 | 1 | 5 | 4 | 1 | 0 | 0 | 0 |
| 2 | 38 | 6 | 172 | 157 | 11 | 1 | 3 | 0 |
| 3 | 122 | 5 | 374 | 365 | 2 | 0 | 7 | 0 |
| 4 | 802 | 25 | 6,644 | 6,592 | 40 | 0 | 11 | 1 |

The columns count the first applicable exclusion. In particular, passing the sign test alone leaves **77 of 7,195** assignments. The checks below eliminate all 77. A second enumeration starting with face arrows, leaving the first crossing edge unspecified and branching from the largest available index, reproduced the same 1,6,5,25 sets of reduced tables.

## 1. The finite reduction

Assume every count is at most eight. The signed catalogue gives 27 classes. At a vertex write a for an unmarked edge. Write c for a marked edge with at least one of the [three sector selections](long_straight_thirteen.md) at that end, and b for any remaining marked edge. Thus a must meet a and c must meet b. The replay checks on the complete lists that every star has at least as many c's as b's, strictly more for counts below eight.

The set of marks at each center is nonempty and proper. Any orientation-preserving stabilizer acts by a cyclic shift of seven neighbors. Since seven is prime the shift must be trivial. An automorphism fixing the center and its neighbors fixes a face pointwise and propagates across the tiling. Thus there are exactly seven directed edge orbits leaving each vertex orbit, which we call its slots. Edge reversal induces an involution T of all slots, possibly with fixed points. Counting c and b over this finite set proves equality at every vertex orbit, and every b meets c. This proves the further conclusion. There are 98 distinct labeled balanced lists L left.

Number the slots at each vertex orbit cyclically. Let R advance one slot at the same vertex. Following an edge and turning one slot traces a face, so (RT)³ is the identity. Fixed points of RT are allowed. The quotient is connected.

The enumeration constructs T in pairs. For multiple orbits the first inter-orbit pair is named 0 and 7. At the first unused slot, try all available partners among the known orbits, including itself, and the first slot of the next unseen orbit. This last choice loses no generality since we can name and rotate the new orbit upon first reaching it. When two arrows of RT are known, the third is forced. This operation only uses already encountered orbits. Reject conflicts and disconnected tables. For reduction, try every starting inter-orbit slot (every slot for one orbit) and both global cyclic orientations. Number each newly reached orbit from the slot where it was reached and take the least resulting table. This only identifies relabelings and simultaneous reversal. The replay distributes the 98 possible lists over each reduced table, requiring aa, bc or cb on every paired slot.

At each center independently enumerate possible sign words. For slot i with opposite slot j at its neighbor, the signs agree since the two shared faces appear in reversed order at the opposite end of the reversed edge. At that neighbor the edges to the preceding and following neighbors of the center are in slots j+1 and j−1 respectively. Match their signs around the seven-cycle, using all signed words of the required neighbor lists. If any center has no surviving word the assignment fails. As in the catalogue, one generic perturbation on a finite neighborhood suffices. We allow words to vary independently between occurrences of an orbit. The remaining tests hold for every surviving word at the slots used.

## 2. Comparing actual angles

Use the fold parameter t = |S|/C = √2 tan(α/2), with value infinity for a flat fold. Its value agrees at both ends because it is determined by the distance between the same opposite pair. An unmarked edge has 0 < t ≤ 1.

The certificates use the [signed verifier's 128-corner equations](long_straight_signed.md), including both signs of the closure scalar. For a comparison tᵢ > tⱼ, assume the contrary and append the 32 lifts of

    |Sⱼ| Cᵢ − |Sᵢ| Cⱼ ≥ 0.

This also tests equality at infinity. Each leaf has a nonpositive sum of coefficients at every corner with either strict negativity at the all-second corner or a strictly positive inequality used with positive multiplier. For the two uniform estimates below every corner is strictly negative, so both interval ends can be included.

**Angle cycle.** When RT fixes slot j, the three outgoing edges around the actual triangular face all have the same slot j in the quotient. At each corner the other face edge is in the preceding slot. A fixed strict ordering of those two angles would give a strict three-cycle. The five comparison records and their relabelings suffice for the cases in the table.

**Path.** One remaining assignment has, in orbit zero, list 03 04 05 14 15 16 24 35 with signs + + − + + + − up to reflection. First exclude t₃ ≥ 3 by restricting that marked fold to the closed segment from (1,3) to (0,1). In this table T pairs slot 4 with slot 3 of the same orbit, so every t₄ is also below 3. On the segment from (1,1) to (1,3) for slot 4, exclude

    16(t₁ − t₅) + 1 ≥ 0.

Both slots 1 and 5 have C = 1. The appended 32 lifts therefore use exactly this expression. Slot 5 meets slot 1 of the next center in the same orbit. Following slot 5 gives an increase greater than 1/16 at every step, impossible in (0,1] even for sixteen steps.

**Angle mismatch.** For the final four-orbit case the two ends of one marked edge have incompatible bounds. The first record excludes t > 2 on its specified slot, the second excludes t ≤ 2 on the paired slot. Each restriction takes the appropriate half of the initial marked segment split at (1,2h). The lower endpoint is open and the upper endpoint closed. The verifier checks both lists and all remaining sign words before applying these records.

## 3. A collision test on unmarked edges

This argument also applies outside the finite-orbit search.

At an unmarked edge UV let A,B be the opposite points. At either center use the unit axis pointing toward the other and project transversely into the same plane. The two azimuths of A,B are separated by a smaller angle φ with 0 < φ ≤ ω = arccos(1/3). Both points have axial height 1/2.

Consider a consecutive path of rim edges starting at one of A,B, going away from the other center in the link. Suppose all its vertices are within one of the other center, so their axial heights are at least 1/2. The minor arcs lie in this cap. None passes through its pole, by link simplicity. No projection of a rim edge on this path can run through zero, since normalization would give the pole. The azimuth increments have magnitudes in [ω,π), by the formula for adjacent unit rays of heights x,y,

    cos Ω = (1/2 − xy) / √((1−x²)(1−y²)) ≤ 1/3.

The inequality follows by monotonicity on [1/2,1) in each variable. The path cannot visit the azimuth of either A or B after starting. Within the cap the two radial arcs to the pole already occupy those azimuths. In particular the first edge must head into the larger sector, even when φ = ω.

Suppose the increments all have the same direction. The path then sweeps a single interval from one end of the larger sector. The replay recognizes two ways to guarantee length at least π.

* Three increments suffice since 3ω > π.
* For two increments, require the determinant sign between first and last rays about the pole to oppose the direction of the increments, allowing zero. Their sum is then at least π and less than 2π.

The signs are forced by the signed catalogue's determinant clauses with the surviving fold word fixed. The individual increments are nonzero and strictly less than π by the pole argument. The two-step comparison is only weak at the original placement, which suffices.

**Two such paths starting at opposite ends of the larger sector, one at each center, are impossible.** Their intervals overlap strictly since the sector length is 2π−φ. Within that overlap the two rim polylines have positive continuous radial functions r,s. Each direction meets each polyline exactly once, by strict monotonicity along the projected segments. Write x,y for the interpolated axial heights measured from the respective centers. In the corresponding radial half-plane the two fans contain segments from (0,0) to (x,r) and from (1,0) to (1−y,s). They meet if

    min(r,s) (x/r + y/s) ≥ 1.

At equal radii this holds because x,y ≥ 1/2. At the terminal vertex of the first path, if r ≤ s then

    (1−x)/r = r/(1+x) ≤ 1/√3 ≤ y/s,

since x²+r² = 1 and the second radius is at most √3/2. This again gives an intersection. Thus avoidance forces r > s there, and s > r at the other path's terminal vertex. Both terminals lie in the overlap. Continuity now forces equal radii. The common direction is interior to the larger sector, away from A,B, so the collision cannot be an allowed shared point. The two stars have no other common vertices except U,V.

For the implementation, take the same traversal direction d at both ends in consistently oriented links. The first rim vertices are then opposite common vertices. The function `long_arc` checks the cap and direction hypotheses, and the replay requires them for every possible sign word at each end.

## Scope

The result forces at least five vertex orbits for a repeating comparison pattern with at most eight long chords everywhere. A pattern with nine or more somewhere, an unrestricted number of orbits, or no symmetry at all remains possible under this test. The next target is the same cap and shared-angle tests on unrestricted neighborhoods, where the finite balance count cannot be assumed.

## Control without symmetry

The [radius-three data](long_straight_control.json) give a discrete assignment on 85 centers. Run `python3 -BS long_straight_control.py` to [check it](long_straight_control.py). Two centers have six long chords, five have seven, and 78 have eight. All 196 internal edges agree on signs and on the interval of t, with intervals (0,1], (1,2], (2,4], (4,∞] including flat at infinity. At consecutive equal signs the three-step chord is long precisely for a product above four. We check the necessary bin-index sum of at least three for long and at most three for short, numbering intervals from zero. We also check both the marked-edge sector prohibition and the unmarked cap prohibition with a common traversal direction.

This is a control for those particular tests. A signed list has an isolated example, but that example need not have the supplied intervals. The control checks neither simultaneous local angle realizability nor any full set of coordinates. The next experiment is to use the integer frame inequalities to eliminate infeasible angle combinations, propagate the surviving bounds on shared edges, and test for intersections between neighboring stars. In particular, look for forced comparisons around faces without assuming any slot symmetry.
