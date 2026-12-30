# Seven 07 · A finite obstruction to ordered rigid copies

**Proved under stated inputs.** A punctured regular icosahedral site
(16 faces) and a punctured triaugmented triangular prism (11 faces)
both forbid strict common order on fixed face disks in a neighborhood
of their specified poses. Neither contains an octahedral belt. The
prism uses only six faces in the comparison, but needs the other
edges for rigidity.

[Brief](https://github.com/minormobius/agent01/blob/9d20f561355dae763d1b839d1d36acad838b0ae3/seven/lab/forever/screw/ten_threads.md#07)
· [baseline](https://github.com/minormobius/agent01/commit/558ba432130c81a06699411f45552012e18fa539)
· [belt control](../../order_belt.md#1-the-six-faces-of-a-tunnel)
· [exact checks](check.py)

## 1. A criterion with no rotation remainder

Fix a finite connected coherently oriented triangle patch with a
labelled unit realization in three-space. Assume every sufficiently
nearby realization is congruent to it by a **proper** rigid motion.
Use the oriented unit normal nᵢ and centroid aᵢ of each reference
face. On a fixed positive-radius disk around each centroid in its
plane, compare nearby faces as graphs in the reference normal
direction. Choose disks compactly inside the faces. Strict common
order means that the second graph is strictly higher on every disk,
after possibly exchanging the two copies.

Suppose some weights wᵢ ≥ 0, not all zero, satisfy

    Σ wᵢ nᵢ = 0,               Σ wᵢ (aᵢ × nᵢ) = 0.           (1)

Then in a sufficiently small neighborhood of this realization no
two realizations admit strict common order. The neighborhood may
depend on the disks. It suffices to compare faces of positive weight.

**Proof.** Both balances persist under a common proper motion since
translation adds the translation vector crossed with the total force
to the total moment. Thus write a,n for the first pose on one face
and b = Ra+t, m = Rn for the second, using the same R,t for all faces.
Compare on the line (a+b)/2 + s(n+m). The second plane intersection
parameter minus the first is

    (n+m)·(b−a) / [2(1+n·m)].

For sufficiently close poses both intersections project into the
disk by continuity at the reference pose. The direction has positive
dot product with both normals. In particular, at the first intersection
the point lies strictly below the second plane under strict order,
so the parameter difference is positive. This step uses order on
disks, not just heights at a single reference point.

Define Ω by (R−Rᵀ)x = Ω × x. Exactly, for every proper rotation,

    (n+m)·(b−a) = ((I+R)n)·t + n·(I+Rᵀ)(R−I)a
                = ((I+R)n)·t + Ω·(a × n).                   (2)

Here RᵀR = I cancels both symmetric terms. Sum the **numerators**
with weights wᵢ. By (1) the result is zero, contradicting strict
positivity. This includes rotations of finite angle whenever the
comparison lines remain admissible.

**Weak order.** If all disk inequalities are weak, every supported
numerator vanishes. Hence the graph difference, affine and nonnegative,
vanishes at an interior point and therefore on the entire disk.
If the supported normals span three-space, R fixes a basis and the
translation is orthogonal to a basis. The two labelled poses coincide.
All three examples below pass this span test.

**Converse for sufficiently small disks.** Failure of (1) puts zero
outside the convex hull of the finite list (nᵢ, aᵢ × nᵢ). Strict
separation gives a translation velocity v and angular velocity u with
nᵢ·(v + u × aᵢ) > 0 for every face. The derivative of graph height
at a fixed planar point x is nᵢ·(v + u × x), by differentiating the
moving plane equation. It stays positive on some small closed disks.
A common rigid motion with those initial velocities gives strict
order there for all sufficiently small positive times by compactness.
This says nothing about intersections away from those disks.

## 2. Three exact frameworks

All faces listed here use the outward orientation of the completed
convex solid. Reversing all normals also works. Delete open triangular
faces only. Each vertex belongs to exactly one deletion, so the links
become paths and every edge still belongs to a retained face.
The coordinates below have unit edge length.

* **Control.** Use ±eᵢ/√2, positives first, then negatives in the same
  axis order. Delete 012 and 345. The six remaining faces have equal
  weights, antipodal normals and zero individual moments.
* **Site.** Take (0,a,bφ)/2 and its two left cyclic shifts, with
  φ = (1+√5)/2. Number by shift first, then (a,b) in order
  (−,−), (−,+), (+,−), (+,+), starting at zero. Delete the four
  faces with normal signs of product +1, as at an A site in
  [the flat model](../../order_flat.md). The deleted unit normals
  sum to zero by tetrahedral symmetry. The full set sums to zero by
  antipodal symmetry. Every centroid is radial. Unit weights on
  the 16 survivors suffice. Central inversion gives the B site.
* **Prism.** Let uᵢ be the three planar vectors (1/√3,0),
  (−1/(2√3),1/2), (−1/(2√3),−1/2), in that order. Vertex i is
  (uᵢ,−1/2), vertex i+3 is (uᵢ,1/2). On square side i,i+1 put
  the apex i+6 at (−(1+√6)uᵢ₊₂/2,0), using cyclic subscripts.
  Its distance from the square center is 1/√2. Delete the triangle
  (i,i+3,i+6) for each i. Give weight one to each triangle formed
  by an apex and the upper or lower horizontal edge of its square.
  Give weight zero to the other five surviving faces. The six forces
  sum to zero by threefold symmetry and reflection in z = 0. The
  individual moments are nonzero. Each lies horizontally because
  centroid and normal lie in the same vertical radial plane.
  Threefold rotation therefore cancels the moments.

The prism diagnoses a failure of uniform weighting. The three
remaining vertical-edge triangles add zero force but a nonzero
moment about z. In checker coordinates the total axial moment with
uniform weights is 1296√6, with vertices scaled by 12, triple
centroids and raw cross products as normals. In unit coordinates
with actual centroids and unit normals it is √2/2.

**Rigidity and scope.** The checker verifies supporting planes,
edge incidences and full row rank 3V−6 of the squared-length
Jacobian up to a factor of two. Thus the six Euclidean velocities
exhaust its kernel. Pin a triangle by a proper motion, eliminating
the six freedoms. The inverse function theorem on the remaining
independent coordinates gives local uniqueness. In particular the
missing face interiors need no rigidity assumption. The two new
graphs have no six vertices inducing minimum degree four, a necessary
condition for the twelve edges of an octahedron on distinct labels.

### Explicit neighborhood for these three patches

Use unit coordinates. Both copies may move each vertex by up to
δ = 1/100 from the labelled reference, with comparisons on disks of
radius 1/12. For smaller radii ρ ≤ 1/12 take δ ≤ min(1/100, ρ/4).

Here is a quantitative alternative to the local rank argument.
The checker verifies diameter below 2 and, for **every** completed
facet, outward raw edge cross product N and vertex a of that facet,

    N·(a−v) > 1/10

for every other vertex v off that facet. Under the perturbation the
two unit edge vectors each change by at most 2δ, so the cross product
changes by at most 4δ+4δ². The triple product changes by at most

    2(4δ+4δ²) + 2δ √3/2 < 1/10,

using the new equilateral cross product for the second term. Thus
all the old triangles, including the caps restored across the holes,
remain strictly supporting. They exhaust the convex hull by the
2V−4 facet bound. Cauchy's rigidity theorem for convex polyhedra
now gives congruence, proper by the retained determinant signs.

The oriented unit normals move by less than 0.047, so the unit
bisector has dot product greater than 1/2 with either. The projected
triangles contain the reference disk since every support value
relative to its center is at least √3/6−δ. The centroid midpoint
moves at most δ from the reference centroid. Its distance from
either face plane is at most δ, so each bisector intersection is
within 3δ of the reference centroid. Both projections lie strictly
inside the comparison disk, as needed in §1.

**Collapsed cases.** A face cannot degenerate because its three
edges are unit. Nonadjacent labels can coincide in a limit. For a
collapsed octahedral pair, take the two faces using opposite signs
on the other axes. Swapping the collapsed endpoint gives coincident
faces with opposite orientations. Two poses sharing that collapse
would require opposite strict comparisons on the same central disk.
The same argument works for any persistent opposite duplicate.
Equation (2) works for a collapsed labelled framework if local
proper congruence and (1) are independently established there.
The rank tests above apply only near the displayed placements.
They do not classify other unit realizations, mixed collapse types
or flexible limits of these graphs.

## 3. Loop test for thread 08

The following rows give the missing triangles as triples of labels.
The sides remain edges. All other 3-cliques are faces.

| Patch | Mouth cycles | Rank of the patch fundamental group |
| --- | --- | --- |
| Belt | (0,1,2), (3,4,5) | 1 |
| Site | (0,6,9), (1,4,10), (2,5,8), (3,7,11) | 3 |
| Prism | (0,3,6), (1,4,7), (2,5,8) | 2 |

For the prism the graph consists of two triangular rims, the three
vertical edges and each apex joined to its square corners. For the
site use exactly the unit pairs of §2. Each patch is a sphere with
the indicated open disks removed. Boundary loops based by disjoint
arcs from a common point generate with one product relation, after
consistent orientation and cyclic ordering. Thus three based site
loops or two based prism loops suffice, using such arcs. These are
ranks in the patch, before mapping into a larger quotient.

An equivalent finite identification test avoids choices of arcs.
Root at 0 and let Pᵢ be tree paths to i. Use the following trees.

    site   0-2 0-4 0-6 0-8 0-9 4-1 1-3 1-10 1-11 2-5 2-7
    prism  0-1 0-2 0-3 0-6 0-8 1-4 1-7 2-5

For every non-tree edge ij require the based walk Pᵢ·ij·Pⱼ⁻¹
to close in the common stabilizer quotient. These 19 or 13 tests
include redundancies from filled faces. Each walk has length at
most seven on the site and five on the prism by the tree depths. In a cover of the base
patch they identify all occurrences of each label, since the tree
fixes one lift per label and each remaining edge has the required
endpoint. In an arbitrary quotient also require the specified
oriented face incidences. Separate unbased conjugacy classes need
not fix the same lift.

For a pair of ordered traces require this closure in **both** traces,
unit lengths, proximity to the indicated labelled pose, and a common
comparison direction in the oriented sense of §1 on every supported
disk. Then strict order is impossible, and weak order forces equality
on this patch. Applying the result to limits of actual copies needs
a separate argument for the signs and, when needed, a strict gap,
such as the two intermediate copies in [the belt draft](../../order_belt.md).
Graph rank alone supplies none of those geometric inputs.

**Next question for 08.** Can a large cut deficit force a common
lift of one of these punctured spheres in the right realization
neighborhood, or can all the required loops remain long? The local
test neither forces their presence nor settles the whole tiling.

## 4. Four faces from the handoff · disk size matters

[Sleepy-pascal's handoff](https://github.com/minormobius/agent01/blob/26b555c97e5f2a8f7e10480dacf8cd1168b3d0d9/seven/lab/forever/screw/searches/07-handoff/README.md)
provides a shorter obstruction using **off-center** interior points.
Here is a refinement for centered comparisons. On the noncollapsed
shape the dividing radius for closed disks around the face centroids,
in **unit edge** coordinates, is

    ρ* = 1/(1+2√7) ≈ 0.158945.

For 0 < ρ ≤ ρ* there are arbitrarily close rigid poses strictly
ordered over all four such disks. For ρ* < ρ < √3/6 no sufficiently
close pair has this order. The disks are fixed in the reference planes as in §1.
The comparison concerns the four individual graphs only.

Use four consecutive zigzag triangles with the single identification
v₅ = v₀ in both traces. Vertex v₁ and vertex v₄ are each at distance
one from all corners of triangle 023. They occupy opposite tetrahedral
tips or the same tip. In the latter case the two middle faces are
opposite duplicates, excluding strict common order on any central
disks for two poses of that type. On the former branch local proper
congruence follows from the two tetrahedra. The following calculation
uses **edge length √2** to keep the coordinates rational.

    v₀ = (1,0,1), v₁ = 0, v₂ = (0,1,1), v₃ = (1,1,0), v₄ = (4,4,4)/3
    oriented faces: 012, 132, 234, 304
    w = (2,1,1,2),   u = (1,−2,1).

Write nᵢ for the raw cross products, all of length √3. Let aᵢ
be the centroids, gᵢ = nᵢ × u and r = √2 ρ. The [check](zigzag.py)
gives rank three for the normals and

    Σ wᵢ nᵢ = 0,               Σ wᵢ aᵢ × nᵢ = 2u/3,
    |gᵢ| = √14, √2, √2, √14,
    Σ wᵢ (gᵢ × nᵢ)/|gᵢ| = (√2 + 2√14) u/3.

Thus with r* = √2 ρ* the points xᵢ = aᵢ − r* gᵢ/|gᵢ|
satisfy (1) in place of the centroids. When r > r* these
points are strictly inside the disks. Apply §1 with the corresponding
material points in the two poses. The bisector intersections remain
inside the disks by continuity. This proves the obstruction.

For r < r* take angular velocity u. Solve for translation velocity
v so that at **each** center

    nᵢ·(v + u × aᵢ) = r* |gᵢ|.

The only dependence on the four rows is w. Compatibility follows
from u·(2u/3) = 4 = r*(4√14 + 2√2). Throughout disk i the raw
normal speed is at least (r*−r)|gᵢ| > 0. The compactness argument
in §1 gives an actual small rigid motion. In particular this short
patch alone cannot reject comparisons on the 1/12 disks used above.

**Equality.** Both poses may vary near the reference. First tilt
the entire reference by a rotation S(ε) with initial angular velocity
−u. For x in the original disk let y(ε,x) be the point in the
original face plane whose rotated image projects orthogonally to x.
This inverse affine projection exists and is smooth for small ε.
Writing Πᵢ for projection onto the vector plane of face i, we get

    y(0,x) = x,      ∂ε y(0,x) = Πᵢ(u × x).

In the untilted material coordinates apply an additional infinitesimal
motion with velocities (v + εb, u), then map by S(ε). The sign of
the resulting graph velocity at x is the sign of

    Fᵢ(ε,x) = nᵢ·(v + εb) + gᵢ·y(ε,x),

because the tilted normal has positive product with the reference
normal. At ε = 0 the unique minimum on disk i is zero at xᵢ.
Its derivative there is nᵢ·b + u·(xᵢ × gᵢ). The checker verifies

    Σ wᵢ xᵢ × gᵢ = Σ wᵢ aᵢ × gᵢ = 8u/3.

Thus the weighted derivative sum is 16. Choose b to make all four
derivatives 16/6, possible by the same sole row dependence w.
Continuity makes the derivatives positive on neighborhoods of the
four minimizers for small ε. Off those neighborhoods the initial
values have a positive lower bound by compactness. Hence for small
positive ε all four graph velocities are strictly positive on their
entire disks. A sufficiently small additional finite motion gives the
desired ordered pair. This argument uses fixed comparison disks,
not disks recentered after the first tilt.

For **08**, the single return v₅ = v₀ is enough if the comparisons
reach the requisite interior points, for example if the full
corresponding face interiors stay disjoint in two close poses and
the central signs agree. In that case the two projected triangles
overlap on a convex region, where the height difference cannot
change sign. This does not propagate strict order from tiny disks
in limiting maps without additional input. One cyclic return also
does not give the noncyclic stabilizer used in the belt draft.

## Replay

From `seven/lab/forever/screw` run `python3 -BS searches/07/check.py`
and `python3 -BS searches/07/zigzag.py`. The latter verifies the
rank, moment and both correction coefficients in §4.
The expected (vertices, edges, retained faces, rank) are (6,12,6,12),
(12,30,16,30), (9,21,11,21). Only the control has an octahedral
subgraph. Each supported sum is exactly zero.

Arithmetic uses the eight square-free products of √2, √3, √5
as an additive basis for the ring they generate over the integers. Signs use
integer lower bounds. Reduction modulo 71 sends each radical to
a chosen square root there, so a nonzero minor after reduction
is nonzero before reduction. The checker also tests (2) on a
nontrivial rational rotation and translation. The identity for
every rotation follows from §1.

## Follow-up for threads 06 and 08

[Short returns](short_returns.md) gives a uniform trace count, a
parallel-edge obstruction, the two remaining nonfacial triangle
patterns and exact ordered collars for both. Under the earlier growth
inputs the spatial cut deficit survives away from the excluded
returns. Run `python3 -BS searches/07/collars.py` from the screw directory.

[Completion test](projection.md) shows that no nonfacial three-edge
loop keeps a common projection through the surrounding complete stars.
The two open collars can slide by translation, but their completions
cannot slide that way.
