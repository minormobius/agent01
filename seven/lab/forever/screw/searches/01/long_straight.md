# Complete fourth rings at cubic growth

30 December 2026 · Computer-assisted proof draft for audit · [Replay](long_straight.py) · [Exact construction data](long_straight4.json) · [Starting rays](long_cubic.md)

**Result.** A connected subcomplex of the simply connected {3,7} tiling has a proper injective facewise affine unit placement in three-space with Θ(R³) centers having complete radius-four disks through graph distance R. One explicit selection has R³/432 + O(R²) such marked centers. Both straight lines of each new strip have complete fourth rings.

The change that allowed this was to space the third rays farther apart. Each continuing ray then admits a full band on each side, in place of the [two extra stars per two heights beyond ring two](long_relay_n.md) on the denser array. This branches off the first cubic construction. All remaining gaps in its underlying strip E are still present. A solution for the full plane would have to escape those obstructions as well as the polynomial growth rate.

Replay in this directory with Python 3.10+ and assertions enabled. The first two commands check the inherited starts, including the change from the first block to B0.

    python3 -BS long_cubic.py
    python3 -BS long_relay.py
    python3 -BS long_straight.py

## 1. One side suffices

Use the [local orthonormal coordinates](long_relay.md#exact-geometry) with a = (√8/3,0,1/3), b = (0,1,0) and c = (0,0,1). Here D denotes the tip **B** of the earlier construction. The two central lines have positions O and V translated by integer multiples of c. Write + for adding c. Use

    O = (0,0,0)                    V = (−1/√2,−1/2,−1/2)
    P = (−1/√2,1/2,−1/2)          D = (0,1,0).

The two central faces are O V V+ and O V+ O+. On the positive side of the plane y = 0 begin with O O+ P+, O P+ D, O D P. These five faces form precisely the B0 block. All base edge identities hold by substitution. The positive side has boundary … P D P+ D+ … with P incident to three old triangles and D to two.

Given any extension on this side with every vertex off O strictly in y > 0, reflect it by (x,y,z) ↦ (x,−y,z) and translate by V. This puts its initial line on the V line and its remaining vertices strictly in y < −1/2. The two sides and the flat central strip therefore meet only along their prescribed lines. This reduces the whole search to one boundary.

## 2. Building the strip

On each successive boundary put a fresh apex over every edge. At an old vertex with d incident faces add 4−d private vertices between the incoming and outgoing apices and cone that path from the old vertex. This adds two edge faces and 5−d faces in between, completing the seven. An apex now has three incoming faces and each private vertex two. The code orders each new period by the private vertices of each parent followed by its outgoing apex. Only the last edge of the period crosses an index seam. The first private path uses the last apex translated back one step.

This also constructs the abstract infinite tiling if continued combinatorially on both sides. Each step attaches a triangulated band homeomorphic to a line times an interval. The exhaustion is locally finite since each vertex is finished on the next step. Its union is a simply connected triangular surface with all links seven-cycles. Developing regular hyperbolic triangles with angles 2π/7 identifies this with the {3,7} plane. Indeed there is no cone defect and the metric is complete, since in a fixed finite shape of closed star the inner triangle has uniform positive distance to the exterior of the union of the stars of its vertices. A Cauchy tail thus stays within a finite closed patch. The complete simply connected development is an isometry.

The side populations through level four are 1, 2, 5, 13 and 34. Both sides with the central faces give 110 vertex, 262 edge and 152 triangle orbits. The code checks all links and counts the disks from both lines in the lifted strip. Each contains 1 + 7 + 21 + 56 + 147 = 232 vertices, 546 edges and 315 triangles. Levels change by at most one along an edge, so omitted faces cannot truncate these disks.

## 3. Coordinates and verification

The 52 choices after O,P,D are listed in construction order, first the new apices, then the private vertices of each parent. For two unit constraints project the guide (integer triple divided by 10⁹) onto the perpendicular bisector through the edge midpoint and normalize the displacement to radius √3/2. For three use the indicated sign of the unit sphere intersection in the listed parent order. See [choose](../../check.py). Both signs satisfy all three equalities by the circumcenter and normal formula. The checker requires all denominators and radicands to be strictly positive, and redundantly encloses every squared length. Thus exact unit edges follow from the formulas.

The complete doubled strip passes the [integer separation checks](long_five.md) with grid 2000. The vertical span of the representative triangles is less than three, including the rounding allowance for ignoring farther translates. Offsets zero through two require 57,684 face comparisons. In each pair, cancel common barycentric weights and test separating planes for all remaining assignments of shared vertices. The padded grid certifies separation even with displacement of 1/5000 per vertex on this strip. Arbitrary displacements need not preserve unit lengths.

The discovery search interleaved the new edge tips with their private vertices and recursively constructed any missing parents on demand. It kept a partial fit and released small neighborhoods of the unfilled positions together with all their dependents. The replay needs only the resulting integers.

## 4. Attachment to the rays

Use the first ray off 336 and retain second rays at j = 12,24,… . On each, take third rays at k = 12,24,… . As in [the splitting rule](long_cubic.md#why-these-are-faces-of-the-actual-tiling), skipping a branch just omits its continuation. Keep the first block of each third ray unchanged. Use B0 at every subsequent step, with no further split. This changes only the extra tip position. B0 has the same ordered abstract path as D0. See [the local checks](long_relay.py) for seed to B0 and B0 to B0. In particular the translating five-face blocks in section 1 occur with their actual tiling labels. A full seven-cycle fixes continuation across each of its edges, so the identification with the abstract strip propagates along the ray.

For every m ≥ 32 include the two complete disks of radius four centered at O and V of that height. Their union lies within graph distance five of the O center. In the straight strip, O centers differing by t in height are exactly |t| steps apart, since the successive O edges are straight and unit. The same holds abstractly for the continuing chain, identified by the development above. Hence only the repeating portion of the chain is needed near any added disk. In particular a vertex of another block of that chain in the disk must belong to a block at most six steps away.

Here are details ensuring different parts of the starting subcomplex cannot claim the same abstract vertex. Use the original full bands above E. On any upper boundary line one can project each child to an incident parent in the preceding line, choosing either endpoint for an edge apex. Adjacent vertices project to equal or adjacent parents by the order of the new boundary. Extending this projection by the identity below the line preserves this property on edges. Every active center has an active parent, and distinct active centers at any level are nonadjacent by the original splitting induction.

Suppose an O center at level l = j+k+m is within ten steps of another active center. Their connecting path stays at levels ≥ l−10. Project to level l−10 choosing the active parent wherever possible. The projected centers are at most ten edges apart on that boundary. But the O ancestry has been a private nonsplitting continuation for at least four steps before this projection level. If the other ancestor were different, their ancestors four steps earlier would already be distinct. Two parent centers at distance d have children at distance at least 2(d−1)+1 when one of the two children is private. This counts the intervening private children and edge apices. Starting with d ≥ 2 gives distances at least 3, 5, 9, 17. This contradicts ten. The common ancestor has just one continuation, so the other center lies on the same chain. Every old ray face contains its active center. This proves freshness both against other old faces and between the added disks on distinct chains. Levels alone separate them from E.

For geometric separation write λ,μ,ν for coefficients on a,b,c. Relative to an O center any point of the two disks is at Euclidean distance at most five. Its coefficient changes are bounded by 15/√8, 5 and 15/√8, respectively, by the dual basis. Distinct j or k at spacing twelve therefore separate different enlarged rays, including the original unit blocks. The second rays have ν ≤ 1 and the first ray has |μ| ≤ 1. The new pieces have positive μ,ν and stay beyond the cylinder of E by the [positive drift bounds](long_cubic.md#5-the-strip-exact-checks-and-growth). On their own chain they miss the initial block by height. All remaining comparisons on one chain are covered by the doubled strip.

Finally O is at graph distance j+k+m from 336 by the original band levels and its path. V differs by at most one. Summing over positive multiples of twelve for j,k and all m ≥ 32, then counting both lines, yields R³/432 + O(R²). Boundedly many new faces per height preserve properness and the cubic upper bound by positive drift.
