# Complete fifth rings on a staggered array of straight strips

30 December 2026 · Construction for independent audit · [Exact replay](long_straight5.py) · [Guide integers](long_straight5.json) · [Parent construction](long_straight.md)

**There is a connected subcomplex of the simply connected {3,7} tiling with a proper injective facewise affine unit placement in three-space and R³/108 + O(R²) marked centers of complete radius-five disks within graph distance R of one vertex.** Each disk has 617 vertices, 1,463 edges and 847 triangles. The coefficient counts just two marked lines per enlarged ray. In particular this is four times the leading density of marked centers in the preceding radius-four construction.

The [screw strip E](long_phase.md) is the starting piece of this assembly. Its blocked stars remain. The straight strip also stands alone, with no need for E. We have no rule that completes all successive boundaries of the straight strip.

Run in this directory with Python 3.10+ and assertions enabled.

```
python3 -BS long_cubic.py
python3 -BS long_relay.py
python3 -BS long_relay_two.py
python3 -BS long_straight5.py
```

The first three replays cover the inherited geometry and the seed-to-B0 and B0-to-B0 joins. The last one checks the new strip and the near neighbors in the array.

## The translating strip

Use the [same starting lines and abstract tower](long_straight.md#2-building-the-strip). Only O, P, D and the central strip are fixed by that construction. The new 141 choices per side replace the old 52 and add another 89 positions. They give positions by projection on a unit-edge circle or the chosen sign of the three-sphere intersection as in [the exact formulas](long_straight.md#3-coordinates-and-verification). The two sides are related by reflection and translation. Their common axial translation is the unit vector c.

The replay builds and checks all vertex links and walks both lifted disks. From either rail the distance counts are 1, 7, 21, 56, 147, 385. Every step changes side level by at most one, so no missing face cuts into those disks. The quotient by translation has 288 vertices, 686 edges and 398 faces. Its representative triangles span strictly less than four in height. Offsets 0 through 3 require 554,215 pair checks. The [separation test](long_five.md) passes on grid 30,000, allowing Euclidean perturbations of 1/75,000 per vertex for separation within this strip alone. Unit lengths are exact for the unperturbed construction.

## Which rays to use

Use both parities of the [cubic construction](long_cubic.md#2-three-directions). Write j for distance along the first ray, k along the second, m along the third. Retain second rays at j = 12 + p + 4s with p = 0 or 1 and s a nonnegative integer. On each second ray start third rays at

    k = 12 − 8s + 18t ≥ 12,   t integral.

Each k is even. This just omits some continuations at the original splits. Use the first block of the third ray unchanged and B0 at each later height. Take both complete radius-five disks on that ray at every m ≥ 32. As in [the fourth-ring attachment](long_straight.md#4-attachment-to-the-rays), development along the consecutive complete stars identifies the central part of this strip with the existing chain. On the abstract O line the distance between two vertices is exactly their index difference in absolute value. One can see this by placing their entire connecting path in the abstract tower, or by retraction to the line. For the latter, project successive outer layers to incident parents and project the other rail to the O line at equal indices. Every edge goes to an edge or a point. A vertex on another block of the same chain that occurs in either disk thus belongs to a block at most seven heights away.

Here is the freshness check for the larger disks. Each pair of disks lies within six steps of its O center. A conflict with another enlarged ray or with an old ray face would put another active center at most twelve steps from that O center. At level l = j+k+m project the path to level l−12, choosing active parents wherever possible, as in the fourth-ring argument. The projected distance is at most twelve. If the projected ancestors are distinct, they were distinct five levels earlier, since the O lineage has only single private continuations throughout this range. Active centers are nonadjacent. Five applications of the lower bound 2(d−1)+1 for the new boundary distance with one private child give 3, 5, 9, 17, 33. This contradicts twelve. The common ancestor has only the same continuation. Thus no other chain claims any new vertex. The initial block and E are too far away in level.

## Separation between chains

Use the local orthonormal coordinates of the [straight strip](long_straight.md). For translations in the basis a, b, c the coefficients of a point are λ = 3x/√8, μ = y and ν = z−x/√8. The replay bounds all representatives relative to their chain by

    −4.6 < λ < 3.6,      −5.1 < μ < 4.6.

Relative to a marked O center the disks also have |ν| ≤ 18/√8 by their radius-six bound. Thus on the corresponding side they remain strictly in the positive quadrant of the [parity separation argument](long_cubic.md#separation). The other parity is disjoint. The first ray has |μ| ≤ 1 and the second rays have ν ≤ 1 on this side. The bounds j,k ≥ 12 and m ≥ 32 also place all additions past E by the [N drift inequality](long_cubic.md#5-the-strip-exact-checks-and-growth). The initial third-ray blocks are far below them in ν. All later blocks are already contained in the respective complete translating strips.

For two different third rays on the same side, index differences are (4s,−8s+18t). Reverse the pair if needed to make the first nonzero entry positive. The bounds on λ and μ leave only **(4,−8) and (8,2)**. The second strip is translated in Cartesian coordinates by

    (j√8/3, k, m + j/3)

for such a difference (j,k) and an arbitrary integer height difference m. Only |3m+j| < 12 can matter. The replay checks 16 blocks of 398² pairs, or 2,534,464 comparisons. Just 12 and 2 padded boxes overlap for the two neighbors respectively. Each pair has a strict separating plane, using the usual integer grid of size 10¹⁵. This step makes no claim about a perturbation radius for the whole assembly.

## Growth

For each parity the (j,k) lattice has determinant 72. In the simplex j+k+m ≤ R, the lower cutoffs remove O(R²) lattice points and the leading count is R³/(6·72) per parity. The O centers are at exactly the indicated graph distance by band depth. Distances to the V centers differ by at most one. Two parities and two marked lines give R³/108 + O(R²). Each height adds boundedly many faces and the same positive drift gives properness.

## How the final two gaps moved

The [intermediate checks](long_straight_rim.py) and [inputs](long_straight_rim.json) are optional. Run `python3 -BS long_straight_rim.py`. Star numbers here are vertex types from the one-sided tower, repeated at all integer translates.

Fit A closed 32 of the 34 rim stars and put all 34 edge triangles in place. Its missing stars 37 and 22 close **together** if we keep the first four levels and discard the rest of the fifth. The replay checks this separate 83-face fit and shows its intersections with the earlier triangles at tips 72 and 73 one height back.

There is a stronger obstruction to a local repair. Retain only the indicated lifted faces in the [cut tables](long_straight_stop.json) of fit A and leave every new star vertex free, even without translation symmetry. The [free-edge verifier](long_free.md) uses the one-private-tip variant for 22 and the two-private-tip variant for 37. Each retained face is checked against the actual lift before relabeling. The three or two incident old faces are included. A cube of the listed half-width around each retained position is allowed, conditional on the old faces remaining unit.

| Center | Inner faces | Fifth faces | Half-width | Surviving side boxes | Splits | Terminal tests |
|---|---:|---:|---:|---:|---:|---:|
| 22 | 20 | 1 | 10⁻⁵ | 19 × 4 | 4 | 80 |
| 37 | 18 | 10 | 10⁻⁶ | 37 × 19 | 242 | 945 |

For 22 the **only** required fifth face is (27,46,73) at height −1. For 37 all extra vertices belong to types 72, 73, 119, 120, 121. The verifier covers the circles on the two free edges by rational semicircles, prunes strict piercings, and excludes every surviving product box by distance, piercing or a crossing within the star. See [the arc tests](long_28.md) and [the paired tests](long_free.md). These are conditional exclusions for A. They explain why moving only the missing vertices could not work.

For a control, B leaves six other stars open. In the later fit C only 38 is open. Both choices for its last private vertex pierce an old triangle. Across A, B and C there are 16 such sign exclusions and one impossible chord. The checker also verifies the reversal of the lifted complex. The six omission sets for the three fits and their axial reversals are disjoint. Fit C already gives 615 of 617 vertices and 843 of 847 faces per marked disk.

The successful search spliced the joint repair into A, released the interfering faces and their dependent vertices and refit neighborhoods on both sides of the conflict. After reaching C, forcing 38 first moved the two remaining gaps of a new partial fit to 39 and 40. Releasing their neighbors then gave the complete fit above. All choices needed to reproduce the result are stored as integers. For the next band, the same method can move gaps between distant regions, but there is no guarantee it can continue indefinitely.
