# Two separated copies already force an edge-length error

29 December 2026 · Proof draft for audit · [Exact certificates](order_lock.py) ·
[The near-unit surface](order_flat.md) · [Beyond small corrections](order_belt.md)

A **mouth** is one of the triangular openings where an octahedral
tunnel meets an icosahedron. Take a mouth edge vw of the base
surface B. Use the two full stars of its ends, with the two common
faces identified. Work with lifts, so a repeated label elsewhere
in the patch need not be a repeated vertex.

**Two copies.** Place two such patches with affine faces. Allow
*every vertex of each* to move independently by at most 1/50
from its base position. Assume the two v stars are disjoint
and the two w stars are disjoint. No preassigned order or
directions of motion are needed. In the order from inside to
outside the lengths of the two copies of the edge satisfy

    length₂ − length₁ > (3/20)(|v₂−v₁| + |w₂−w₁|).              (1)

In particular even making this one edge the same length in
both patches is impossible. With both errors bounded by ε
the sum of the two separations must be less than 40ε/3.

**Infinitely many copies.** In any injective exact unit placement
of the universal cover, only finitely many lifts of this fixed
edge can have their two entire endpoint stars within **1/12**
of the base positions. The same conclusion holds in a bounded
region if, after aligning the directed edge, the corresponding
outward face normals at each end differ from the model by at
most any fixed angle strictly below arcsin(1/3), about 19.47°.
One may choose separate rotations about the edge at its ends.

Thus if the initial near-unit construction is within ρ of B,
a correction to an injective unit sheet would have to move a
vertex by more than 1/12 − ρ in each of all but finitely many
such patches. This bound applies after any one global rigid
alignment. There is no family of corrections tending uniformly
to zero as the length tolerance tends to zero.

The earlier [unzip experiments](../../README.md#what-happened)
found a related difficulty in a strict linear program. Here the
separation inequalities are consequences of actual disjointness,
at finite displacement and with arbitrarily uneven gaps.

## 1. The special directions at an opening

Write e for the unit step from v to w in B, nᵢ for the seven
outward **unit** face normals at v and U for the unit vector
in the direction Nᵥ of [the construction](order_flat.md#1-a-periodic-unit-surface-with-transverse-vectors).
At w use −e and its own normals and U. At either end,

    nᵢ·U > 2/5,      e·U < 0,
    nᵢ·x ≥ 0 for all i    implies    −e·x ≥ |x|/2.             (2)

Indeed three of the normals suffice for the implication.
The same three satisfy

    −√(2/3) ≤ nᵢ·e ≤ 0,
    conv{projections of these nᵢ onto e⊥}
        contains the radius 1/3 disk centered at zero.         (3)

In particular for any unit vector orthogonal to e one of these
three normals has product at most −1/3 with that vector.

[The exact check](order_lock.py) finds a triple for every one
of the 24 directed mouth incidences at one A site. Inversion
and translations give the rest. It uses the field of
[the base check](order_flat.py), with rational enclosures for
strict signs. For three independent normals the dual rays are
the pairwise cross products signed inward. Every x satisfying
the three inequalities is a nonnegative combination of these
rays. Testing (2) on the rays suffices by the triangle inequality.
For (3) the three signed planar determinants agree in sign and
the three lines are at distance at least 1/3 from zero. With
raw normals of length √3/2 the squared distance test is 1/12.

The half in (2) is sharp even with all seven normals. Exactly
the two mouth spokes at each vertex pass this test. On every
other spoke the check finds a direction in the cone with
strictly positive projection onto that spoke. These facts
concern the cone alone, without solving any neighboring stars.

## 2. How to read the order on the two stars

Put δ = 1/50. On a model equilateral face a vertex perturbation
extends to an affine error of derivative norm at most

    k = 4δ/√3 < .0463.

Indeed its projection onto any unit direction has range at
most 2δ and the least width of the unit triangle is √3/2.

Project the star along U. The unperturbed projected fan winds
once by [the link argument](order_flat.md#2-ordered-copies-can-be-separated-by-moving-vertices-alone).
Each face projects with least singular value nᵢ·U > 2/5.
During straight interpolation to either patch, k < 2/5 keeps
the projected determinants positive. The winding stays one,
so each projected star is a disk with a single-valued graph.

The two disks contain the projection of the model center
and the segments from that center to all seven model face
centroids. In the unperturbed fan each such segment stays
at least (2/5)√3/6 from the outer edge of its own triangle.
The whole boundary has projected distance at least (2/5)√3/2
from the center. Thus along the first .3 of unprojected
length the clearance is at least (2/5)√3/2 − .3 > δ. On
the remainder, the unprojected distance to the two radial
sides is at least .15, so its projection has clearance at
least .06 from these sides too. The boundary moves by at most δ.
Disjointness makes the two graph heights strictly ordered in
the same sense throughout these segments.

At a face centroid the sense of comparison is the same if we
project along the model normal nᵢ. Indeed for every unit direction
along the normalized interpolation between U and nᵢ the product
with nᵢ is at least 2/5. The line in that direction through the
model centroid meets both triangle interiors. The projected
centroid has initial boundary clearance at least (2/5)√3/6 > δ,
and orientation persists. The two intersections cannot pass
one another. Thus all seven comparisons agree in their own
outward normal charts. The two stars of the other endpoint
give the same order by a common face of the edge.

## 3. A comparison at the scale of a single gap

Write d = v₂−v₁ in this order, D = |d| > 0. Fix a face
normal n = nᵢ. Project orthogonally onto its model face plane.
Let p₁,p₂ be the projected copies of v. Let b be the inward
unit angle bisector in this plane. Use the point

    z = (p₁+p₂)/2 + (6/5) D b.

It is interior to both projected triangles. To verify this,
center each projected triangle at its own pⱼ. Its two steps
are obtained by a linear map within k of the identity. The
inverse differs from the identity by at most

    m = k/(1−k) < .049.

Before applying the inverse, z−pⱼ is at least (.6−.5)D
inside each radial side of the model wedge and has norm
at most 1.7D. The inverse costs at most 1.7mD < .1D.
The result also lies short of the opposite side because
(1+m)1.7D ≤ (1+m)1.7·2δ < √3/2.

The order at z agrees with the centroid comparison by
convexity of the common projected region. Each graph has
slope at most m. By the parallelogram identity,

    |z−p₁| + |z−p₂| ≤ √(4(6/5)²+1) D = 2.6 D.

Therefore n·d > −2.6mD, simultaneously at all seven faces.
There is no residual of order δ independent of D.

The vector d/D + .32 U belongs to the cone (2), since
.32·.4 > 2.6m. Its angle with d is at most arcsin(.32),
by the tangent from the origin to the radius .32 ball
centered at d/D. By (2) this gives

    −e·d ≥ sin(π/6 − arcsin(.32)) D > .196 D.

The same reasoning reverses e at w. Put Eⱼ = wⱼ−vⱼ and
M = (E₁+E₂)/2. Then |M−e| ≤ .04, and

    |E₂|−|E₁| = M·(E₂−E₁) / ((|E₂|+|E₁|)/2).

The numerator exceeds (.196−.04) times the sum of the two
endpoint separations and the denominator is at most 1.04.
This proves (1).

## 4. A larger forbidden region for recurring unit patches

Here is a general test on a limiting pair of endpoint stars.
Suppose each limiting fan admits an axis having positive product
with all its consistently oriented unit normals mᵢ. Use a common
orientation on the shared faces. At an endpoint with outgoing
limiting edge step E suppose

    |u| = 1 and all mᵢ·u ≥ 0    imply    E·u < 0.              (4)

If this holds at both ends with their respective outgoing
steps, the patch cannot be an accumulation of disjoint copies
with that edge of fixed positive length.

Indeed take pairs converging to the same limiting patch.
The projected fans at each end have winding one. For actual
embedded stars this follows by the simple link argument, and
passes to the limit since the determinants stay positive.
The graph and centroid argument of §2 applies with the
positive limiting clearances. In §3 the face error derivative
now tends to zero relative to the limiting unit triangle.
Thus the unit directions of the two endpoint differences in
the common order satisfy all limiting weak inequalities on
passing to a subsequence. By (4) the mean edge has strictly
negative product with the first difference and strictly
positive product with the second for all late pairs.
The equal-length identity forbids this, even if one difference
is arbitrarily small relative to the other. For a fixed
nonunit limiting triangle shape the same reasoning uses its
positive least width and a point along its bisector far
enough in units of D.

For the angular assertion, put the limiting E on the model
e by the chosen rotation at each end. The limiting mᵢ still
have positive product with U, by (2) and the angular tolerance.
No unit vector in e⊥ satisfies all their weak inequalities,
by (3). A vector in that cone with e·u ≥ 0 could be combined
with U to give a nonzero vector in e⊥ in the cone, impossible.
This verifies (4).

For the positional assertion, assume every vertex lies
within 1/12 of the base. The limiting edge E is unit and
|E−e| ≤ 1/6. The affine derivative difference on each face
is at most 1/(3√3). The sine of the normal change is at
most this number, by taking the component of the old tangent
directions along the new normal. The change is acute by
straight interpolation. Thus U still works for the graph,
and every unit u in the new cone satisfies

    nᵢ·u ≥ −1/(3√3).

As before it cannot have e·u ≥ 0, by (3) and combination
with U. Write t = −e·u > 0. If E·u ≥ 0 then t ≤ 1/6.
Apply (3) to the normalized projection of u onto e⊥.
For one of the three normals,

    nᵢ·u ≤ −√(1−t²)/3 + √(2/3)t
          ≤ −(√35−√6)/18 < −1/(3√3).

The last strict comparison follows from 17² > 4·6·12.
This proves (4) again.

Infinitely many such patches in a bounded region would have
a convergent subsequence by compactness, including the
chosen rotations in the angular version. Different lifts of
a closed base star are disjoint in the cover, since the star
is a disk. Injectivity makes them disjoint in space. This
establishes both finiteness assertions.

## 5. A witness in ring three and a positive fraction of large moves

Every base vertex belongs to one mouth. Starting at any vertex
x₀ upstairs, lift the walk around its mouth in both directions.
Write the lifted walk as

    x₋₂, x₋₁, x₀, x₁, x₂.

The labels at i and i+3 agree. These are distinct vertices.
For instance a closed lift would give a nonfacial three-cycle
in the simply connected tiling, impossible by the angle sum
of a hyperbolic triangle. Each of its angles is at least
2π/7 and a nonfacial three-cycle has a corner of at least
4π/7. Equivalently, check the walk in the disk below.

Thus x₋₂x₋₁ and x₁x₂ are different lifts of the same oriented
edge and all four endpoint stars fit in radius three. This
gives (1) in an 85-vertex disk at **any** center. In the
[lab disk](../../disk.py), the mouth makes a turn of three
sectors on the tunnel side and four on the site side.
The check tests all 14 markings. For the root mouth neighbors
1 and 5, the two copies have indices 1→15 and 24→5.
The [old three-ring solution](../../sheets/unzipped_3.json)
escapes this neighborhood decisively. Its vertices 1 and 24
are more than two units apart, so in this marking at least
one moved more than one unit from their shared model position,
even after the best common rigid alignment.

There is also a large-disk bound for **any** injective exact
placement. Write Bₙ for a graph ball in X. For either
tolerance of §4, call a mouth edge close if its full two-star
patch meets that tolerance. For the positional test one can
even fit a fresh rigid motion to the model at each edge.
Only O(n³) close mouth edges have an end in Bₙ.

Indeed there is a uniform bound on the number with a first
endpoint in any spatial unit cube. Otherwise, within each
of a sequence of increasingly crowded cubes, keep one
combinatorial marking and greedily choose an unbounded number
of patches with pairwise disjoint vertex sets. Each choice
costs only a bounded number by bounded degree. Translate
each cube to the origin. In the compact space of bounded
vertex tuples find **two from the same cube** with tuple
distance tending to zero, by a finite cover at each scale.
Pass to a common limit including the aligning rotations.
This contradicts the pair argument of §4. Now the image of
Bₙ lies in a spatial ball of radius n.

In particular, suppose every old vertex is within ρ < 1/12
of its base. The number of vertices in Bₙ moving more than
1/12 − ρ in any exact correction is at least

    (|Bₙ₋₂| − O(n³)) / 16.

Each vertex of Bₙ₋₂ has two mouth edges whose full endpoint
stars lie in Bₙ. Count each edge at most twice. Except for
the O(n³) edges just bounded, each requires a move that
large. A moved vertex belongs to the closed star of at most
eight possible endpoints, each incident to two mouth edges.
This is a positive asymptotic fraction since the tiling balls
grow exponentially with limiting successive ratio (3+√5)/2.

Run `python3 -BS order_lock.py`. The finite certificates and
rational constants are checked by the program. The graph,
separation and compactness arguments are for mathematical
review. The earlier grid and asymptotic packing arguments
are not inputs here.
