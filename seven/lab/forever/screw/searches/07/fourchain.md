# Seven 07 · Exact layers with countably many four-edge loops

30 December 2026 · Proof draft for independent review ·
[Exact checker](fourchain.py) · [Triangle exclusion](lift.md)

**Four edges are enough for an essential circuit through complete
seven-stars.** There is an infinite periodic surface B with boundary,
made of exact unit equilateral triangles in three-space. It is a graph
over a planar region. Its fundamental group is free of countably
infinite rank with a basis of four-edge circuits, one per period,
after connecting them to a basepoint. Each circuit has all seven faces
at all four corners. Its turns on the hole side are 3333.

For every ε > 0 its universal cover has an injective facewise affine
unit placement within ε of the projection to B in space. This cover
is a connected simply connected part of the regular {3,7} tiling.
One can arrange that the lifted layers are dense through an interval
in each local chart and approach B itself on every finite part.

The construction uses the cut and height idea of
[the two-hole construction by brave-allen](https://github.com/minormobius/agent01/blob/1f5773e88a99e238e4b717a90dfa1b1ca621546a/seven/lab/forever/holes/README.md).
Here the loops have length four, and a separately adjustable bridge
lets the construction continue in both directions with uniform
estimates. We give the infinite gluing and injectivity arguments below.

**Scope.** The boundary remains unfinished. The result concerns the
existence of ordered motion on the tested neighborhoods. It gives no
positive-gap exponent, and the number of holes in a spatial ball on
the base grows only linearly. In addition, §6 rules out completing
one particular inner corner while retaining an injective projection
in **any** direction. An injective placement with accumulating
layers need not be a topological embedding.

![Two annuli with four-edge circuits and a five-triangle bridge](fourchain.svg)

The drawing is the actual planar projection of the certificate
coordinates, rotated in the drawing plane. Each narrow white
quadrilateral is a hole. Labels in the first annulus are reused in
the next period. The dashed cut goes from the inner
rim to the outer rim through vertex 5.

## 1. Incidences and what the force test sees

The eight faces on vertices 0 through 7 are consecutive triples
modulo eight with alternating orientation. They form a triangulated
annulus, with even and odd vertices on the respective boundaries.
At each odd vertex the three faces on the inside run between the
two adjacent odd vertices. The outside adds four faces there.
In detail, with indices i modulo four, put

    Aᵢ = 2i+1,    Wᵢ = 8+2i,    Rᵢ = 9+2i.

Add the triangles

    (Aᵢ,Rᵢ,Aᵢ₊₁),    (Aᵢ,Rᵢ₋₁,Wᵢ),    (Aᵢ,Wᵢ,Rᵢ).

The resulting annulus has 16 vertices, 36 edges and 20 faces.
The odd circuit 1–3–5–7–1 is essential since the band between
it and the even rim is an annulus. The projection check in §2
orients every face toward the positive vertical. This gives three direct tests.

* All vertical translates are mutually disjoint. The same holds
  for the complete chain B.
* No nonzero nonnegative weights can balance the normals of
  these faces, regardless of moments. The vertical velocity at
  every vertex satisfies all edge equations and is strictly
  positive on every incident oriented normal. Thus even the
  [weak-cone test](motion.md#1-two-comparison-rules) on these
  stars cannot give an obstruction. More explicitly, summing
  the weighted edge forces against this common velocity gives
  zero for any symmetric real edge weights.
* Although the eight alternating faces wrap round a hole, their
  folds change sense. The uniform one-way fold hypothesis in
  [the coil test](https://github.com/minormobius/agent01/blob/3d2e991ea376ac5d280c0c4261958907c329a7b2/seven/lab/forever/screw/searches/08/winding.md)
  is absent here. The signed volumes against the next vertex
  have signs ++++++−−, with absolute scalar triple products
  exceeding 0.4 even after correction.

For each n in the integers take one annulus. Join it to the next
by the five alternating consecutive triples of

    9, 10, 16, 17, 18, 14′, 15′,

where primes mean the next annulus. Only the two end edges glue to
annuli. The new strip is a disk. At 9,10,14′,15′ the incident counts
increase by 1,2,2,1 respectively and end at four. All boundary
vertices have at most four faces. There are 19 vertices, 45 edges
and 25 faces per period. The checker verifies directed incidences,
links, rims and Euler counts on one, two and three annuli, including
both attachments on the middle annulus. No other local type occurs.

Joining adjacent annuli by disks along intervals gives the free
product of their fundamental groups by van Kampen. Every compact
loop and every homotopy disk is contained in a finite subchain.
Thus the basis indexed by the integers works for B. Cut each
annulus along 4–5–12 from inner to outer boundary. These cuts
are disjoint and avoid the strips. The cut surface is simply
connected, being a chain of disks glued along intervals.

## 2. Exact equations and the projection

Run `python3 -BS searches/07/fourchain.py` from
`seven/lab/forever/screw`. The data and verification use integers
and rational arithmetic. Floating point was used to discover the
shape. The search fitted eight vertices with unit first and second
neighbor distances, tested for a common projection, added the
outside fans by unit sphere intersections, and fitted the bridge.
The last optimization enlarged the smallest projected separation.
No optimizer output is assumed accurate.

Divide the 19 integer triples and the translation T called
`SHIFT` by 10¹⁵. Hold T fixed. On one period use the equations
Fₑ = (|pᵢ−pⱼ|²−1)/2, including the appropriate T on the far end
of the strip. All norms in the following calculation are maximum
norms and their induced operator norms. The checker performs exact
elimination, inverts a nonsingular selection of columns and
multiplies back to verify each right inverse.

| Equations | Rows | Columns | Right inverse norm at most |
| --- | ---: | ---: | ---: |
| Period with fixed T | 45 | 57 | 23 |
| Annulus holding 4,5,12, omitting the two cut edges | 34 | 39 | 27 |
| Strip holding the two end edges, omitting those edges | 9 | 9 | 13 |

Let p be the listed period, D a right inverse of its derivative
and r = 10⁻⁹. We have ‖F(p)‖ < 10⁻¹³. The quadratic remainder
Q(u) has norm ≤ 6r² on the r-box, since each coordinate difference
changes by at most 2r. The map

    u ↦ −D (F(p) + Q(u))

takes the closed box into itself. A fixed point gives exact edges.
One may use contraction since the remainder has derivative norm
≤ 12r there. For the two other matrices the same derivative
perturbation bound times the displayed inverse bound is below
1/2. Thus at the **exact** points these two systems still have full
row rank, by the geometric series for the perturbed right inverse.

For three successive annuli and two intervening strips, every
oriented projected triangle has double area greater than 1/64.
For each of the 2,415 face pairs the checker finds a supporting
edge of one face containing all shared vertices. Every unshared
vertex of the other face is strictly across the line with signed
determinant margin greater than 1/64. This proves precisely the
prescribed intersections. These margins are at the listed points.
Every tested coordinate difference is below 12 in absolute value,
so determinant errors are at most 96r+8r² < 100r. The strict
tests persist. Group each annulus with its outgoing strip. Their
listed y range is inside (−1,4) relative to the period origin
while T_y > 4. Periods two or more steps apart remain separated.
The exact B therefore projects injectively. Disjoint closed faces
with no common vertex even have a uniform positive projected
distance by periodicity and finite comparison.

## 3. Independent shifts on countably many cuts

Write e for the unit vertical. In the cut annulus keep the corners
4,5,12 on the first bank fixed and put their duplicates on the
second bank at their exact positions plus δ e. The two cut edges
on either bank retain length one. All other edges occur once,
and the only edges between held vertices are the cut edges.
The second rank test and the implicit function theorem give a
smooth correction to all remaining coordinates for |δ| small,
zero at δ = 0. Hold surplus coordinates fixed. The derivative
with respect to free coordinates at zero is exactly the checked
matrix since cutting duplicates only held vertices.

The strip now has two independently perturbed end edges, supplied
by the neighboring annuli with parameters δ and δ′. Both end
lengths remain one. The last rank test gives a smooth correction
of its three new vertices, zero at (0,0). Thus each annulus uses
one parameter, and every bridge just two. One neighborhood and
one bound on first derivatives work everywhere by translation.
There is no inverse to estimate on an infinite matrix.

## 4. Filling local height intervals without intersections

Choose increasing bijections gₙ of [0,1] fixing its ends, such
that gₙ−id has Lipschitz constant ≤ η uniformly. Take 0 < λ < 1
and η small. For every height t in [0,1] make a copy of the
entire cut chain, vertically translated by λt, using

    δₙ(t) = λ(gₙ(t)−t)

in annulus n, with both adjacent parameters used on each strip.
The second bank in copy t coincides with the first bank in copy
gₙ(t). Identify them. This gives exact unit edges and a continuous
affine map on each triangle. The parameter endpoints 0 and 1 give
B and its translate by λe. The displacement from the base is at
most λ + O(λη) everywhere, so it can be made smaller than any
specified ε.

Here are details that ensure injectivity also at arbitrarily close
heights and uniformly down the chain. Above the closed star of
any base vertex the glued family is a product of that star and
[0,λ], with a height label s at the vertex. Away from a cut vertex
take s = λt. At a cut vertex take s from the first bank. On the
second bank use t = gₙ⁻¹(s/λ). This is a product because a cut
splits the star into just two fans, and both incident cut edges,
when present, have the same gluing. A face at a vertex off the
cut has one copy at each t, also when an opposite edge is cut.

On this product the spatial map has the form

    (x,s) ↦ B(x) + s e + U(x,s).

The error has size O(λη). At fixed s its Lipschitz constant in
the intrinsic star metric is O(λη) since it is affine on each
unit triangle, continuous across edges and bounded at the corners.
At fixed x it has Lipschitz constant O(η) in s. Indeed the
corrections of §3 have uniformly bounded derivatives, the changes
δₙ have Lipschitz constant ≤ λη in t, and gₙ⁻¹−id has Lipschitz
constant at most η/(1−η). The last bound also controls the term
λt−s when switching banks.

The map without U has a uniformly Lipschitz inverse on its image.
First recover x by horizontal projection. On each finite projected
star this inverse is piecewise affine with a finite Lipschitz bound
in the intrinsic metric. For a direct argument, rays in the planar
fan are distinct, each triangle has a bounded affine inverse, and
two points in different sectors can be joined along their segment
if it stays inside the star. Otherwise one can work in a small
neighborhood of a shared vertex using the finite positive angles
between nonadjacent sectors, or cross a shared side within the
two triangles. More explicitly, for triangles sharing just a vertex,
the path through it costs at most a constant times projected distance
by separation of their direction intervals. For adjacent triangles
use the line of their common edge. If the straight segment crosses
outside that edge, pass through the nearer endpoint. The distance
of the crossing beyond the endpoint is bounded by a constant times
the sum of perpendicular distances to the line, by the two finite
triangles' side slopes. This sum is at most the distance between
the points. There are only finitely many shapes. Then recover s
by subtracting the height of B(x). Taking η sufficiently small
keeps the map with U injective on every star. Any pair of faces
sharing a vertex is covered by such a chart. Faces with no common
vertex stay separate by §2 and the uniform bound on the horizontal
corrections. This proves injectivity on the glued family.

## 5. A single simply connected sheet with dense layers

For completeness we produce the height changes simultaneously.
We need one height moved by every nonidentity word and an orbit
dense in the interval. No differentiability at the endpoints
beyond the Lipschitz estimates of §4 is needed.

Enumerate the generators by positive integers j. Use the real
line as the covering space of the real projective line by sending
x to the line of angle x, modulo π. Choose a small a > 0. For
each j take a closed neighborhood with nonempty interior of the
rotation by a 2⁻ʲ in PSL₂(R), small enough that each chosen lift
fⱼ of the projective action satisfies

    a 2⁻ʲ / 2 < fⱼ(x)−x < 2a 2⁻ʲ,        |fⱼ′(x)−1| < a.

Use the lift close to that translation. These are uniform bounds
by periodicity. Take compact balls in local coordinates.

One can choose the matrices in the product of these neighborhoods
so that no nonempty reduced word is the projective identity.
For any such word the identity condition is closed with empty
interior. It involves finitely many variables and is real analytic
on a connected product of groups. To see that it is a proper condition, take hyperbolic maps
for those finitely many letters with all
attracting and repelling intervals disjoint and raise them to
large powers. Each map sends the complement of its repelling
interval into its attracting one, and the inverse does the reverse.
A reduced word moves a point outside all intervals into one of
them. The countably many requirements now follow by Baire's
theorem on the compact product.

Conjugate the fⱼ by H(x) = 1/2 + arctan(x)/π and extend to the
closed interval. This gives the required gₙ. The derivative ratio
H′(fⱼ(x))/H′(x) lies between exp(−2a) and exp(2a) because
the logarithmic derivative of H′ is bounded by one. Thus η can
be made arbitrarily small. A nontrivial word has at most two
fixed projective directions and at most countably many fixed
lifts. Choose t₀ outside the union of those exceptional sets and
the two endpoints. Its orbit is free. Every interior orbit is
dense because on the real line one can reach any open interval
by iterating a single sufficiently small positive step, forward
or backward, with a positive lower bound on that step.

Follow only the copies reached from t₀. Their adjacency is the
Cayley tree of the free group. The cut pieces are simply connected
and glue on connected intervals, giving the universal cover.
The restricted spatial map is injective by §4. Local heights are
dense, and for heights tending to zero every fixed finite set
of neighboring words tends to zero as well by continuity.
Consequently finite parts tend to the base placement with exactly
the identifications of the covering projection.

Finally the domain occurs in the {3,7} tiling. In the simply
connected cover, every boundary vertex has at most four incident
faces. Attach a fresh triangle outside each boundary edge. At
each old boundary vertex of count k, complete its fan between
the two new tips using 4−k private vertices. This adds exactly
7−k faces including the two just attached. All new boundary
counts are at most three. The operation is a collar attachment
and retains simple connectivity. Iterating gives a simply
connected boundaryless triangular surface of degree seven. Give
its faces the regular hyperbolic shape of angles 2π/7. It is
complete by the uniform finite star geometry and develops onto
the hyperbolic plane, giving the regular tiling. This last
extension is purely combinatorial.

## 6. The next inner corner fails in every projection

**Local obstruction for the certified shape.** Keep the first eight
faces at the exact positions found in §2. The inner rim is
0–2–4–6–0. No addition of the four missing triangles at 0 can keep
the patch injectively projected along **any** common direction.
All new points may be chosen freely subject to the unit edges.
We do require the projection to embed the enlarged patch, a stronger
condition than a collection of local motions in space.

Here is the argument, including numerical tolerances. All decimal
bounds are outward. The last test of [fourchain.py](fourchain.py)
verifies them with fractions.

### Only a small cone of directions works on the old band

Let d be a unit projection direction. Choose its sign so the
oriented double-area normals of the existing triangles have positive
products with d. This is necessary since the band is connected
across edges and the projected triangles must fit together.
Use subscript h for the first two coordinates in the original
certificate frame.

For the **listed** coordinates the horizontal parts of normals on
faces 6,1,3,5,0 in that cyclic order have convex hull containing
the disk of radius 0.47 about zero. The checker verifies each
supporting line and its distance. Their vertical components lie in
(0.016,0.0165). Correcting the positions changes each normal by
less than 10⁻⁷ in Euclidean norm, by expanding the cross product
of two near-unit edges. In particular one of the five normals
before correction has horizontal product at most −0.47 |d_h|.
Positivity after correction implies

    |d_h| < 0.036,              d_z > 0.9993.

Indeed a nonpositive vertical component would now be below −0.9993,
impossible for that same normal.

### Where a new tip can project

Take 0 as origin. Write u,v,w for the true vectors to 2,6,4 in
that order. Use bars for orthogonal projection to the oriented
plane perpendicular to d, and put b = ū, c = v̄, f = w̄.
The checked bounds in the certificate frame are

    0.5509 < −u_z, −v_z < 0.551,       |u_h|, |v_h| < 0.835,
    |w_h| < 0.137,     |w| < 0.877,    0.53 < u·v < 0.54.

The 10⁻⁷ slack in the squared lengths and products covers the
10⁻⁹ coordinate errors. Hence

    0.52 < −u·d, −v·d < 0.582,      0.80 < |b|, |c| < 0.855,
    |f| < 0.17,                     0.19 < b·c < 0.27.

For the bound on f use |w_h| + |w| |d_h|. Also
d·(u × v) < 0 and d·(u × w + w × v) > 0. At the listed positions
the two cross expressions have vertical components below −0.65
and above 0.13 respectively and horizontal norms below one.

Thus the simple projected rim 0,b,f,c,0 runs counterclockwise
and has a reflex corner at 0. Any new fan filling that corner
must lie in the closed hole. Indeed its first triangle adjoins
the hole side of the edge to b. Interior points of the fan are
connected through its internal edges and cannot cross the rim.
In particular all the new projected points lie in the convex
hull of 0,b,c,f.

Write the four new triangles in fan order with spokes
u,P,W,Q,v and let p be the projection of P. Projected distances
along and to the left of the ray b are denoted by x,y. The
first new triangle requires y > 0. Since c is strictly to the
right, the hull bound gives y ≤ 0.17. The same hull bound gives
x ≤ |b| since b·c < 0.27 and |b| > 0.80. On the circle of
unit neighbors of the origin and u one has exactly

    x = |b|/2 ± |u·d| √(3/4−y²).

This follows by resolving the radius about u/2 in the two
directions perpendicular to u, one horizontal in the projection
plane and perpendicular to b, the other in the span of u and d.
The second term exceeds |b|/2. The plus sign is impossible,
so x < 0. Consequently b·p and c·p are both strictly negative,
using b·c > 0 and the sign of the transverse coordinate of c.
Interchanging the roles and measuring to the right of c gives
the same conclusion for the projection q of Q.

### Two consecutive unit spokes cannot fit

The cone of planar vectors having negative product with both b
and c is an angular interval of length less than π. Both p,q
lie in it. The projected ray of W lies in it too, since a simple
projected fan follows the arc from p to q avoiding b and c, and
the complementary arc contains both b and c.

Every point of the hull in this cone has norm below 0.4. To see
this, let t be the combined weight on b,c in a convex combination.
Taking product with b+c gives at least 0.83t − 0.30(1−t).
Thus t < 0.30/1.13 and the norm is at most 0.17 + 0.685t < 0.4.

In particular the unit vectors P and W both have projected length
below 0.4. Their product has magnitude at least 1−2(0.4)² > 1/2,
by splitting off the components parallel to d. But the face
0,P,W requires exactly 1/2. This proves the obstruction.

## 7. What remains

For this example the projection method already fails at a single
inner vertex, even allowing a new direction. The argument keeps
the old band fixed. Refitting the band or allowing motion with
different directions at different vertices remains open. So does
the original whole-plane question.
