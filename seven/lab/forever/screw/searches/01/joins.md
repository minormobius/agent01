# Growing along a bridge and finding the first forced turn

30 December 2026 · Computer-assisted proof draft for audit · [Thread 01](README.md)

**Both six-ring frames now admit seven more complete stars apiece.** On D the growth runs from vertex 909 along the whole side of one bridge. It encounters a specific obstruction at the far end. Changing just the last two new triangles cannot fix it. Even changing all five triangles needed to close the last two stars together requires a change in one of four positions or one motion direction.

The old positions can be kept in the positive construction. The velocity field changes. The negative results apply to specified frames and neighborhoods. The full simply connected unit tiling in three dimensions remains open.

| | C | D |
|---|---:|---:|
| Bridges retained | 73 | 72 |
| Original five-face openings | 44 | 36 |
| Openings beyond two-face reach | 8 | 5 |
| Two-tip-position tests, counting each branch | 72 | 62 |
| Strict triangle piercings | 43 | 33 |
| Crossings at a shared vertex | 6 | 4 |
| Clear placements excluded by forces | 17 | 21 |
| Closures achieved simultaneously | 6 | 4 |
| Further three-face closures along a bridge | 1 | 3 |
| Final vertices, edges, triangles | 2183, 5206, 2951 | 2167, 5171, 2933 |
| Full stars, originally 617 | 624 | 624 |
| Marked seventh-ring faces, of 3647 | 304, up from 292 | 297, up from 288 |
| Certified corner cosine above | 0.023157 | 0.002295 |

The bridge triangles and the marked disk are different counts. Every stage retains the original 2,240 faces through ring six. A complete star on the side of a bridge can add zero faces to the marked seventh ring.

## Reproduction

Run from this directory with Python 3.10 or later, without optimization. No numerical packages are needed.

    (cd ../../../../refit/bridges/complete && python3 -BS verify_full.py | diff -u run.txt -)
    python3 -BS chain.py
    python3 -BS turn.py

The first command checks the [input frames](../../../../refit/bridges/complete/README.md). The second runs [joins.py](joins.py) on both, then verifies the [bridge continuation](chain.py) and the two outcomes at 888. The third runs the [interval test](turn.py) from two steps earlier. Its 86 terminal intervals split into 61 outer-face failures, 16 shared-face failures and 9 reach failures.

[Witness data](joins.json) give the passing center/sign pairs, force certificates and replacement velocity triples in units of $10^{-100}$. The signs refer to the ordered endpoints in the code. The discovery search used two sphere intersections per opening and local linear programs, first allowing arbitrary neighboring velocities, then fitting the survivors together. High precision refinement of the tangency equations produced the velocity witness. No solver return code is part of the proof.

## The construction

A five-face opening at $i$ has an ordered link path from $b$ to $a$. Add faces $(i,a,k),(i,k,b)$. The tip $k$ must be at unit distance from $i,a,b$. With $e=a-i$, $f=b-i$, $h=e\cdot f$, its two candidate steps are

$$
m\ \pm\ \frac{e\times f}{|e\times f|}\sqrt{1-|m|^2},
\qquad m=\frac{e+f}{2(1+h)}.
$$

The code verifies both candidates independently by residuals and opposite determinant signs. If $|a-b|>\sqrt3$, the intersection of the unit spheres about $i,k$ has diameter too small to contain $a,b$. These exhaust the old five-face openings.

* In C the six passing centers are 629, 640, 773, 907, 909 and 988. The new tip at 988 is used in closing 1769.
* In D the four passing centers are 692, 812, 909 and 989. The new tip at 909 is used in closing 1698, then the operation repeats at 1700 and 1702.

At each additional center there are four old triangles. The same rule adds $(i,a,x),(i,x,y),(i,y,b)$. The first tip lies on the circle with diameter-plane center $(a+i)/2$ and radius $\sqrt3/2$. Project the listed seed perpendicular to $a-i$ and use the resulting direction. The first two velocity equations are axial constraints to $i,a$. The listed normal speed supplies the third equation. The second tip and its velocity are determined by three distances, up to the listed branch. The seed and speed vary by step. The resulting frames have compatible motions through all the joins. This is a finite sequence, with no assertion of a self-reproducing interface.

The replay extends the original triangulation by the combinatorial [collar](../../../../../papers/p3/band.py), propagates the marked edge through the standard seven-ring disk and checks the oriented incidences. The remapping into the collar stays injective. All new faces attach along a boundary path and use fresh tips, so none removes a bridge or adds a handle.

## What must change in a refit?

These bounds concern the same labeled frame, including the bridges, with the indicated two-face gaps filled. All comparisons use a common alignment.

* Even for one embedded realization, **at least 24 old vertices on C and 17 on D** must move by more than $10^{-12}$ if all original five-face openings are filled. Requiring a strictly one-sided tangent field increases these lower bounds to **34 and 26**.
* The reach tests give much larger movements on particular pairs. In C at 806 at least one of 1309 and 1727 must move more than **0.128923**. In D at 827 at least one of 1343 and 2027 must move more than **0.110774**. These follow by subtracting $\sqrt3$ from the endpoint separation and halving. The eight C endpoint pairs and five D pairs within their respective frames are disjoint.
* For the actual end of the D chain, 888 has two candidate tips. The positive branch pierces triangle $(546,887,1440)$. The negative branch is embedded, but the force check on vertices 888, 1441, 2165 and the proposed tip 2167 excludes nearby disjoint copies and strictly one-sided tangent motion.

For the first bound the checker builds one set of old labels per failed opening. It includes the center and two endpoints, the old triangle of each collision witness and the vertices of the old faces incident to each force support. Both branches must be accounted for. The checker takes explicit pairwise disjoint subfamilies. Moving no vertex of such a set beyond the stated tolerance leaves its obstruction intact, as quantified below. No maximality of these subfamilies is assumed.

## The angle obstruction before the last step

Undo the 1702 closure on D, retaining 1698 and 1700. In coordinates relative to 888 set $a=1702$, $c=2163$ and $d=1441$, using the labels for their positions. The new shared tip $r$ has $|r|=|r-a|=1$. The 1702 side requires $|r-c|\le\sqrt3$. At 888 the other new tip $y$ must be a unit step with $d\cdot y=r\cdot y=1/2$. The oriented face normals at 888 are proportional to

$$
r\times a,\qquad d\times y,\qquad y\times r.
$$

**Local exclusion.** Allow each of the four absolute positions to vary componentwise by 0.0005 from the replay coordinates, keeping the old unit edges. Allow a unit direction at 888 to vary componentwise by 0.02 from its normalized replay velocity. There is no simultaneous completion with even nonnegative products of that direction with the three normals. All other velocities are free. No collision tests are needed here.

Indeed write $r=a/2+(\sqrt3/2)(u\cos t+w\sin t)$ with $u$ the normalized cross of $a$ with the vertical axis and $w=a\times u$. The verifier covers the circle by both signs of

$$
(\cos t,\sin t)=\pm((1-q^2)/(1+q^2),2q/(1+q^2)),\quad -1\le q\le1 .
$$

It bisects closed intervals using integer bounds on the $10^{-18}$ grid, rounding outward. It tests reach and the shared face first. For $h=r\cdot d\ge-1/2$ the candidates for $y$ are the previous formula with $e=r,f=d$. Both branches must fail. A denominator interval containing zero triggers subdivision, never rejection. This rules out repairing the last step simply by picking different angles. The next search can change the incoming tip 2163, or deliberately rotate the velocity at 888 and propagate that change back through its old neighbors.

## Proof details for the finite certificates

### Exactness of the positive examples

Use the exact corrected old frame from the [complete replay](../../../../refit/bridges/complete/run.txt). Its positions differ from the original integers after scaling by less than $10^{-120}$ per component. The old derivative of half squared edge lengths has a right inverse with row-sum norm below $10^{19}$, using the two recorded bounds below $10^{18}$ and the Neumann series for the correction. Write $Q=10^{100}$. Truncating to this grid changes old positions by less than $2/Q$ per component including correction.

The checker bounds squared-length residuals by $10^{-92}$ at scale $Q$. At each tip it checks a three-row system of steps to three predecessors, or two steps and a third row normal to their plane. The absolute determinant exceeds 0.18. The steps have norm at most 1.001, and the supplementary row, when present, has norm below one. The inverse has row-sum norm below 20 by cofactors.

Here are conservative propagation bounds in component sup norm. For predecessor errors at most $b$, the residual at the proposed tip is at most $10^{-92}+2b$ for each half-squared length. Use an auxiliary linear equation through the proposal in the two-step case. Applying the fixed inverse to cancel the residual and nonlinear remainder contracts on the ball of radius $100(10^{-92}+b)$, since the derivative change there is bounded by six times the sum of that radius and $b$. The first tips at the independent openings constitute **one** level. Each subsequent three-face step adds two levels. Thus through at most seven levels the position error stays below $10^{-76}$. The same argument works for the terminal test at one more level with bound $10^{-74}$. At each two-branch test the opposite determinant signs separate the two solutions. Three noncollinear sphere centers admit at most two.

For the tangent problem the corrected local inverse has norm below 21. Solving successively for increments multiplies a previous bound $K\ge1$ by at most 200, since each old step contributes at most $2K$ to its own row. A global right inverse therefore has norm below $10^{19}200^7$. The stored field has component magnitudes below $10^6$ and axial residuals below $10^{-88}$. The corrected positions change each residual by less than $12\cdot10^6\cdot10^{-76}$. Cancelling the resulting error changes the velocities by less than $10^{-32}$ per component. The old positions are fixed throughout the tip construction. This last tiny correction may affect velocities anywhere.

The checks at scale $Q$ bound every speed from below by $10^{-12}$ and every tested absolute scalar triple product between distinct link rays and the velocity by $10^{-25}$. These signs survive correction, as do the stated cosines after reserving one part per million. Each projected sector turns positively by less than a half turn. Signs from the initial ray consist of positives followed by negatives, with the repeated terminal ray omitted in a closed link. This proves a single turn at a complete star and less than a full turn at an open one.

The right inverse and implicit function theorem give a smooth curve through the exact realization with the indicated tangent. The [secant argument](proof.md#5-from-positive-velocities-to-disjoint-families) applies to every pair of nearby times. For two triangles meeting only at one vertex, project along its velocity. Single turning makes their two closed projected sectors meet only at zero. On nonnegative coefficients of sum one the projected difference of the two sets of steps thus has norm bounded away from zero, also for nearby configurations. A secant scaled by the time difference converging to the velocity would project to zero, forcing all its scaled coefficients to vanish and contradicting nonzero speed. This supplies the vertex case without separate velocity separators.

### Geometry and perturbations

Use grid positions $p$ truncated to $10^{-12}$. They are within $2\cdot10^{-12}$ of the exact points. Every new triangle pair is checked, including pairs with old triangles. The axis-aligned bounding box shortcut requires a coordinate gap above $10^{-6}$. For the remaining clear pairs the [strict separators](proof.md#1-from-stored-coordinates-to-exact-unit-geometry) have margin above $10^{-6}$. Old pairs use the original replay. The negative certificates are either opposite plane signs and three equal edge-side signs for a strict piercing, or four equally signed cofactors of the two positive and two negated steps at a common vertex. In the latter case the positive linear dependence forces the interiors of the two sectors to overlap along a ray. All determinants used for rejection have magnitude above $10^{-7}$.

For a local refit moving each old support point by at most $10^{-12}$ Euclidean, each of the two potential tips moves by less than $2\cdot10^{-10}$ by the same three-row contraction. Reach failures have separate strict span checks. Use $10^{-9}$ as a uniform error from the grid, including for two copies sufficiently near such a refit. In a box pair tested for collision all six points have pairwise distances below four since the unit triangles have overlapping coordinate ranges up to $10^{-6}$. Triple products change by at most $3(4.001)^2\cdot2\cdot10^{-9}<10^{-7}$. Thus the negative geometry signs persist.

### A force test that includes open stars

The old wheel test used pointed cones. An added tip with just two faces may have a line in its cone. The following test also handles this case.

On a selected set of sites form a matrix $M$ with three rows per site. Its first columns are the gradients of half squared lengths on all bars with both ends selected, in lexicographic order. The remaining columns are raw face normals at **each** selected corner, in face and corner order. All entries use $p$. The checker **block** reads signed bar weights and positive corner weights as a vector $z$ in units of $10^{-8}$. It checks

$$
\|z\|_1<120000,\qquad z_{\rm corner}\ge0.9,\qquad
\|Mz\|_1<10^{-5}.
$$

It also checks by integers a proposed right inverse $B$ with maximum absolute column sum below 90 and $\|MB-I\|_1<0.1$. Consequently $\|M^T d\|_\infty\ge\|d\|_\infty/100$. No small or zero velocity can be silently discarded.

For actual disjoint copies close to the same local geometry, order the copies at each face centroid using its exact normal. To compare adjacent faces use the normalized sum of their exact unit normals. The grid check on the sum of raw normals gives projection factors above $10^{-5}$ on both. Their projected triangles lie on opposite sides of the shared edge, forming one graph there. The path from centroid to common midpoint to centroid has clearance at least $10^{-5}\sqrt3/6$ from the projected outer boundary. Perturbations within $2\cdot10^{-9}$ preserve it and the positive determinants. Interpolating projection directions at the centroids gives a common order as in [the gap comparison](proof.md#3-why-disjoint-copies-give-compatible-cone-inequalities). This argument needs only adjacent pairs. It works along open links too. If selected bar components are disconnected take the order separately on each component, since all faces around a selected vertex are joined by edges and neighboring sites share a face.

Let $d$ be their ordered vertex differences divided by the single maximum absolute component on selected sites. This denominator is positive for disjoint copies. The individual-gap estimate in the same comparison, with $\eta\le2\cdot10^{-9}$ from exact reference faces, gives each raw grid normal product at least $-4\cdot10^{-8}$ after scaling. Indeed each vertex speed is at most $\sqrt3$ and the grid normal error is below $10^{-10}$. Matching lengths imply that grid axial products have absolute value below $4\cdot10^{-8}$ by comparison with the mean step. For a tangent field in the nonnegative cones at the perturbed positions, the same bounds follow directly by perturbing its linear equations, whenever the field is nonzero somewhere on the support.

Now $|z^TM^Td|<10^{-5}$. Each corner product is at most

$$
(10^{-5}+120000\cdot4\cdot10^{-8})/0.9 < 0.006 .
$$

This contradicts the lower bound 0.01 on the maximum absolute product. Thus no nearby disjoint pair exists with the indicated equal lengths. Any nonnegative tangent field must vanish on the support. The proof makes no global assertion about fields with zeros elsewhere.
