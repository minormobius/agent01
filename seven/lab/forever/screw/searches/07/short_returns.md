# Seven 07 → 08 · Which short returns can carry the deficit?

30 December 2026 · Proof draft for independent review ·
[Finite comparison](README.md) · [Exact collar check](collars.py)

**Conditional result.** Consider the quotient by the common
orientation-preserving stabilizer of two absolute traces of an ordered
gap. For every fixed k, the spatial deficit test can require its
witness to have a k-neighborhood with no parallel edges and only
two possible nonfacial triangle types, **244 and 334**, up to
permutation and side exchange. If D > 0, k can grow linearly with the
intrinsic radius at the rate in §5. Both types admit embedded unit
collars with arbitrarily many strictly ordered copies.

This does not force a short loop. A quotient with no short loops
passes the test. The exclusion is on neighborhoods of selected sets,
not on the entire surface. In particular the examples below do not
give complete seven-stars.

## 1. Uniform count for one endpoint

Adopt the actual flags of a single hypothetical embedding, the
local order and bounded oscillation of [cuts §§1–3](../../cuts.md),
and the [change theorem](../../triples.md#4-consequence-for-the-whole-plane).
A trace here is a limit of distinct actual flags on all finite
balls, with **absolute** positions. It is line-free if it contains
no endless zigzag mapped to one triangle. Count distinct full
marked traces, even when some coordinates agree. For each of the
following tests fix the location in a finite marked ball.

* A shut hinge, meaning two adjacent faces with the same image.
* A four-face zigzag with v₅ = v₀, as in [the handoff test](README.md#4-four-faces-from-the-handoff--disk-size-matters).
* The octahedral belt, including collapsed realizations.
* The punctured site or prism of [§2](README.md#2-three-exact-frameworks)
  in the specified congruence class, allowing either handedness.

For a patch with repeated labels, specify the finitely many lifted
faces, with coherent orientation, and require the indicated copies
of each label to agree in the trace. There is no such requirement
on the approximating flags. For a patch occurring in a quotient
one can choose lifts along a face tree, so only a bounded ball and
finitely many choices are needed when rooted at a patch vertex.

**Claim.** For any one test the number of line-free traces passing
it, rooted in any spatial unit ball, has a bound independent of
the ball. No common periodic subgroup or bound on the length of
its generators is needed. This strengthens the local finiteness
argument of [the belt draft §2](../../order_belt.md) in the direction
asked about in [thread 06](https://github.com/minormobius/agent01/blob/6b85d1f5437f29a6fd12f792f6526eaa49ea4f00/seven/lab/forever/screw/searches/06/README.md).

**Uniform chart step.** Take a connected finite face region containing
the test faces and the root flag. Choose r large enough to include
the local-order R-balls at all corners in this region, including
along a fixed set of paths from the root. Put flags of a slightly
enlarged spatial ball into boxes of sufficiently small dᵣ-diameter.
Boundedly many boxes suffice, uniformly under translations, because
relative coordinates lie in a bounded set. Assign each trace to a
box supplying infinitely many converging flags. Take limits of those
flags only within the chosen box.

On one such box, the pattern of oriented face comparisons throughout
the region is fixed up to overall reversal. Indeed at every root the
seven comparisons have fixed relative signs by local order. Move to
the next root along the chosen paths using the fixed pairwise order
relation at neighboring markings in cuts §1. The finite paths require
only an enlarged r. Use face disks about the reference centroids,
chosen inside the projected triangles for the whole box. For
corresponding actual faces the sign is constant on the common
projected interior by disjointness and convexity.

If the box supplies **even one** line-free trace, that pattern is
constant in the coherent surface orientation. Take approximants of
that trace in the box with pairwise disjoint growing balls, possible
by discarding finitely many nearby roots at each step. Stabilize the
comparisons of pairs on all finite regions by diagonal selection.
A change on the chosen region would force an endless flat zigzag in
this trace. Thus every pair of flags in the box has coherent order
on the region. This uses one actual line-free trace per occupied
box. It never takes a limit of line-free traces and presumes it
line-free.

**Counting step.** Use the root scalar of cuts §1. At most two of
our full traces have any given scalar value in a box. On either
side, two different cluster maps would give arbitrarily long
alternations separated on a fixed finite ball, against bounded
oscillation. A single flag exactly at the scalar cannot supply a
sequence of distinct flags.

Four distinct scalar values would give two fixed actual flags
strictly between the extreme values by approximating the middle
ones. Approximate the extremes from inside the same box. On every
comparison disk the extreme graphs enclose the two fixed middle
graphs, in a common sense. Hence the strict gap between the middle
graphs survives on every disk between the two limiting poses.
There are at most six traces per box and type once such strict
order is excluded.

Here are the types and exclusions. For a shut hinge use the
same physical disk at the two copies of the coincident triangle.
The opposite orientations contradict strict order. A collapsed
belt or the collapsed four-face return contains such a hinge,
as proved in [the belt draft](../../order_belt.md) and the
[four-face calculation](README.md). Otherwise the belt is regular,
and the site, prism and four-face return have fixed shapes for
each handedness. Use [the finite identity](README.md#1-a-criterion-with-no-rotation-remainder).
For the four-face return use disks of radius **1/5** in unit
coordinates, greater than 1/(1+2√7) and less than the inradius.
They fit after shrinking the box. One can use the first limiting
pose itself as reference, since actual signed order extends over
the whole common projected interior. Shrinking the mesh depends
only on these fixed shapes and interiors. The shut-hinge disk
requires only the fixed equilateral shape. This proves the claim.

## 2. Two parallel edges force a shut hinge

This step is local. Work in one oriented quotient covered by the
tiling, with an invariant trace supplied by disjoint approximants
of growing disks. A loop edge is impossible by unit length. Suppose
two distinct edges e,f connect v to w and neither endpoint star has
a shut hinge. Work at lifts of v and w joined by a lift of e.
The other edge need not lift between those same two vertices.

Take pairs of disjoint approximants tending to the trace, pass
to a subsequence and order them to make their oriented comparisons
positive on the two stars. This is possible because only a shut
hinge can change the sign. At either center, the unit direction d
of the displacement from the first approximant to the second,
after passage to a limit, satisfies

    (pᵢ × pᵢ₊₁) · d ≥ 0

for all seven cyclically ordered limiting spokes pᵢ. This is the
[corner estimate](../../hinges.md#1-moving-in-from-a-corner), applied
with that center's **own** displacement as the scale. It does not
compare the sizes at the two ends. Indeed moving a fraction four
times that displacement toward a face centroid gives projected
overlap, and the relative error tends to zero as the shapes converge.

**Repeated spoke lemma.** Write A for the common unit ray of e,f
at v. The link splits into a triangle A B C A and a quadrilateral
A D E F A, in one cyclic order or the other. Consecutive equal rays
are impossible, and a two-step repetition would be a shut hinge.
We claim d = ±A, with sign given by the common sense of the two
polygons viewed along A.

To prove it, E differs from A and D differs from F. The two
solutions D,F to x·A = x·E = 1/2 on the sphere imply A·E > −1/2.
All rays lie in an open hemisphere with pole proportional to
A + t E for max(0,−A·E) < t < 1/2. This follows directly by
dotting with the rays, using A·B = A·C = 1/2. Project radially
to the plane of pole product one. Each loop is a strictly convex
polygon there. For the quadrilateral, D+F is a positive multiple
of A+E, so the two diagonals meet internally, and their directions
are distinct by reflection across the span of A,E. For the triangle
the Gram matrix has diagonal one and off-diagonal 1/2.

The inequalities put d in the positive cone of the triangle or
its negative according to orientation, and likewise for the
quadrilateral. Indeed the inward edge half-spaces of a convex
polygon in this chart give exactly its cone: a nonzero point at
height zero would give a recession direction of a bounded polygon,
and a point of negative height could be combined with an interior
point to give such a direction. Hence the two orientations agree.
Their interiors cannot overlap, since at any point of overlap the
projected link would wind twice. The nearby embedded links are
simple polygons in the same chart and winding at this point is
stable. The intersection consists only of A: a common segment
from A would follow an edge of each polygon, traversed in opposite
directions since their interiors are disjoint. The two incident
spokes along it are at the same spherical distance π/3 from A.
That is an immediate backtrack at the join, a shut hinge. Thus
the signed cone intersection gives exactly the claimed ray.

**Compare ends.** More explicitly, take the link interval from e
to f at v and denote its first and last interior spokes by B,C,
also when it is the quadrilateral. The sign of d relative to A
is sign det(A,B,C) by strict convexity. In the oriented link at w
take the corresponding interval from f to e. Its first and last
spokes are C−A and B−A, because the same incident triangles are
read backwards at the other ends of their edges. The common ray
is −A. These are equalities of trace positions in the quotient.
Now

    det(−A,C−A,B−A) = det(A,B,C).

So dᵥ = σA and d_w = −σA for one sign σ. For the actual displacements
uᵥ,u_w the two exact lengths of e give

    (u_w−uᵥ) · (e₁+e₂) = 0,

where both edge vectors point from v to w. Divide by |u_w|+|uᵥ|.
As e₁,e₂ tend to A the left side tends to −2σ, a contradiction
even for an unbounded ratio of displacements. This proves §2.

## 3. Triangle turns

Mark in the quotient every vertex participating in a test of §1 in
**either** trace. A shut hinge marks its face vertices. Consider a
three-edge circuit with its immediate neighbors unmarked. It has
three distinct vertices A,B,C. No parallel edges occur there by §2.
Record the numbers of sectors from AB to AC at A, BC to BA at B,
and CA to CB at C in the oriented links. Reversing the circuit
complements the numbers to seven and permutes them. Cyclically starting
elsewhere permutes cyclically. We report the unordered triple up
to side exchange, without needing to realize each permutation by
an oriented symmetry.

A one-sector turn gives the actual face, since the third edge
is unique. The same holds for six. Thus the other numbers are
2 through 5. Write the labels in increasing order, choosing the
lexicographically smaller of the two sides.

* **222, 223, 224, 225.** Two turns of two at A,B use the same
  tip X across AB. Faces ABX, ACX and BCX close the entire link
  at X in three steps unless XC has parallel copies. Both are
  impossible. The one-step neighborhood ensures §2 applies there.
* **233, 234, 235.** A two at A and a three at B give fans
  B,X,C and C,Y,X,A respectively. Read the four-face zigzag
  C,A,X,B,Y,C. Its last label equals its first, the test in §1.
  Alternatively a two and a five give fans B,X,C and A,Y,C
  on opposite sides, yielding C,X,A,B,Y,C. Permuting the corner
  names can reverse surface orientation. In that case use the
  reverse link convention throughout this local description.
* **333.** Name the tips across AB, BC, CA by X,Y,Z. Each corner
  joins its two tips by one more triangle. The cyclic strip
  A,X,B,Y,C,Z,A,X is the six-face belt. Its labelled unit equations
  include all twelve edges, so either a regular belt or a collapse
  is marked.
* **244, 334.** Both pass the finite collar test below.

This is a necessary condition away from the marked vertices. It
does not assert that the remaining cycles are essential or that
all seven incident triangles can be completed in space.

## 4. Exact embedded examples for both surviving collars

Use the following points and **divide all coordinates by √2**.

    O = (0,0,0)       M = (1,1,0)       R = (1,0,1)       S = (0,1,1)
    P = (65,−8,−47)/57     Q = (28,−37,5)/33     H = (70,5,5)/33
    W = (304+7√334, −88−7√334, 62+8√334)/216.

For each row label the points 0 through 6 in the given order.
Read three digits as an oriented face. The inner circuit is 012.

| Type | Points | Faces | Outer rim |
| --- | --- | --- | --- |
| 244 | S O M R Q P H | 013 203 125 143 154 236 265 | 3654 |
| 334 | O M R P H Q W | 013 124 205 035 143 256 264 | 3564 |

The projection along d = (−20,20,1) embeds each entire collar.
To see this, temporarily cap the hole with 021. The seven vertices,
fourteen edges and eight oriented triangles form a disk. Its links
are cycles internally and paths on the rim, with the listed single
boundary, and Euler characteristic one. In each case the projected
rim is a strictly convex quadrilateral with the other vertices
strictly inside. Every triangle, including the cap, has positive
projected orientation. In fact in unit coordinates

    d · ((b−a) × (c−a)) > 1/8

for every oriented face abc. The checker verifies these strict
inequalities and all edge lengths exactly in ℚ(√334).

For a point off the projected edges the sum of triangle winding
numbers equals the winding of the boundary, since the paired edges
cancel. Thus there is exactly one preimage inside the quadrilateral
away from projected edges. At each interior edge the incident faces
lie on opposite sides. At each interior vertex the oriented fan
winds positively at least once, and so covers a neighborhood. Two
distinct interior preimages would then produce two preimages of an
off-edge point. The rim is simple and no interior point maps to it.
This proves the embedding, also after deleting the cap.

Consequently any distinct real translates along d give disjoint
copies, strictly ordered in the common oriented sense. They are
copies of a finite annulus. The proof provides neither a way to
join the copies nor the missing sectors of the seven-stars.

## 5. Keeping the cut deficit away from short returns

Use the hypotheses and notation of [rank escape](../../rank_escape.md),
[spatial cuts](../../rank_windows.md) and [local growth](../../rank_growth.md)
for the corresponding statements below. This section depends on
their selection and signed estimates. Sections 1–4 use no grid bound.

Let S be the quotient of an ordered label by its common stabilizer.
Use the **full** cut in S even after excluding vertices. Let F be
the marked vertices of §3. They are intrinsic to the ordered pair,
with either endpoint allowed to trigger a mark. Define

    A eligible at distance k  ⇔  every v in A has dist_S(v,F) > k.

Restrict attention to noncyclic stabilizers. Both traces are then
unattained and line-free by [cuts §6](../../cuts.md). Trivial and
cyclic orbits have no positive deficit by [rank §2](../../rank.md)
and have uniformly bounded positive label counts per spatial unit
ball by rank escape. They may be discarded here.

### Cost of avoiding a neighborhood

With λ = (3+√5)/2, the number of genuine ordered gap labels per
spatial unit ball of midpoints whose roots lie within k of F is

    O((1+k)³ λᵏ).                                             (1)

To see this, choose a witnessing endpoint Y and lift a path of length
at most k from the original root to the test, rerooting Y there. Its
new root lies in a ball of radius k plus a constant, as the original
gap is bounded and edges are unit. It is a full marked trace, even
when that marking is absent from the positive gap lists. Section 1
bounds the number of rerooted maps by O((1+k)³) by a spatial cover.
There are at most seven times the size of a tiling k-ball possible
inverse flag changes, counting vertices with all positive markings.
A fixed changed flag determines the entire change of labels.

For clarity, a tiling sphere has one- and two-parent counts starting
at (7,0) at radius one. To add the next ring, take one shared new
vertex outside each boundary edge and two or one private neighbors
respectively between the shared ones at each old vertex. Join them
in cyclic order. This gives the matrix with rows (2,1), (1,1).
The construction exhausts a simply connected surface of degree seven
with all triangular faces, hence the regular tiling by development
with angles 2π/7. Equivalently its complete hyperbolic metric follows
from the finite shape and bounded valence stars, with a uniform
positive distance to exit a star from a sufficiently small vertex
neighborhood. The matrix gives ball size O(λᵏ).

Each reconstructed endpoint belongs to boundedly many original
lists in the unit-ball enlargement. In each list its root position
fixes its scalar, incident to at most two complementary intervals.
Count both orders and choices of endpoint. This proves (1) without
assuming a bound on arbitrary zero-mass labels. In particular no
bound on the lengths of the stabilizer generators is needed.

### Every fixed k, including D = 0

In both rows of the spatial cuts theorem one may replace Δ(L,h)
by its supremum over eligible sets. More precisely, the family of
noncyclic orbits on which this smaller supremum is at most the
stated loss still has uniformly bounded counts per spatial unit
ball. This holds for each fixed k and each of the three choices of
spatial map in that theorem.

Indeed suppose such a family has unbounded counts. Select on the
whole offending orbits first, with the original lists and weights.
Keep the original ball masses for the peak estimate. For fixed
discount η the mass within k of F is bounded independently of scale
by (1), the unit cap and summability over spatial cubes. This is
o(W) along the same diagonal choice, taking the mass limit first.
Zero the vertex masses there **after** selection. Removing mass m
from vertices costs at most 14m in directed edge minima by degree
seven, so the signed lower bound loses o(T). Integrate the new
positive superlevel cuts, all eligible. The new peak in each piece
is at most its old peak, so use the unmodified bound (4) of
rank_windows.md. The wall cost cannot increase. This gives the
same contradiction to (5) there. No interval or order catalogue
was rebuilt after deletion.

### A linear buffer at D > 0

Write γ = κD/(s₀R) in the notation of rank_growth.md. For every
0 ≤ θ < γ/log λ, let Qθ(e,r) be Q(e,r) there with the additional
requirement of eligibility at distance ⌊θr⌋. Then

    limsup log(1 + sup_e Qθ(e,r)) / r ≥ γ.                   (2)

Use the same finite-scale selection with slope error δ, width α
and path discount slack ξ. Set μ = (κ−ξ)/s₀, so its final radius
is r = ((1+α)R/μ + α)n + O(1). By (2) of rank_growth.md the
retained labels lie in a spatial ball of radius n², each of mass at
most P, with liminf log(W/P)/n ≥ (1−α)D. For k = ⌊θr⌋ the discarded
mass within k of F is bounded by

    O((1+n)⁶ (1+k)³ λᵏ P).

Choose α and ξ sufficiently small that

    θ log(λ) ((1+α)R/μ + α) < (1−α)D.

Thus the loss is o(W). Cyclic orbits cost only O((1+n)⁶ P) on
the same window. Apply the intrinsic-ball and cube partitions to
the surviving masses with the **old** centers and distances. All
paths used to find centers may still traverse discarded vertices.
Again the directed minimum sum loses o(T), and all positive
superlevel sets used for cuts are eligible. This gives the old
lower rate (1−α)D / ((1+α)R/μ + α) for Qθ. Taking α,ξ down to zero
proves (2). By rank §2 the **sum** of the component charges in those
sets is at least their deficit divided by 6√5. No assertion that one
component carries the whole sum is needed.

For the loop conclusion on an entire k-neighborhood, ask for
eligibility at distance k+1 to include the extra step of §3.
That constant change leaves both estimates unchanged. Exact returns
were removed, with no quantitative clearance from approximate
returns. The argument does not forbid very long loops, or bound
the ranks of arbitrary quotients from above.

## Replay and next test

From `seven/lab/forever/screw` run `python3 -BS searches/07/collars.py`.
Expected: ten rows, only 244 and 334 left for testing, then two
successful disk checks. The finite checks certify the two examples
and case accounting. The comparison, winding and mass arguments
are mathematical proofs for review.

The next local question is whether one can supply the other sides
of the triangular rims with full seven-stars. The required turn
counts there are 533 and 443. A one-sided projection does not
show that this completion works.
