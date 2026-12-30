# Seven 07 · One seven-star and one exterior face

30 December 2026 · Draft for independent review ·
[Exclusion checks](eight.py) · [All eight deletions](eight_open.py) ·
[Previous two-star test](twostars.md)

**Eight faces suffice. Every one of the eight is necessary for
this example.** Take a complete seven-star and attach one triangle
to a rim edge. Prescribe a small box for just four of the faces.
Two disjoint embedded unit copies cannot approach a common limit
there, even allowing shut hinges and reversals of order. A single
embedded copy exists. Delete any one face and the remaining seven
admit an interval of pairwise disjoint exact unit copies approaching
a common limit in the box.

The earlier test took 16 faces around two complete stars on a lifted
strip. This test needs one complete star, no repeated labels and
no assumption of a return. Its sharpness concerns the eight specified
faces and the positional conditions below. We have no lower bound
of eight for other shapes or other obstructions.

## 1. Patch and coordinates

Call the center U. In positive order its link reads

    O → A → B → C → S → Z → P → O.

Attach BDC along BC. Thus the eight oriented triangles are

    UOA, UAB, UBC, BDC, UCS, USZ, UZP, UPO.

The first four are the old strip. Put U at the origin and use
lower-case letters for the position vectors. The old coordinates
must lie within .0003 in each entry of this table.

| Point | x | y | z |
| --- | ---: | ---: | ---: |
| O | −.681528 | −.481605 | .550977 |
| A | .060197 | .018395 | .998017 |
| B | −.834317 | .018395 | .550977 |
| C | −.817863 | −.481605 | −.314892 |
| D | −.834317 | −.981605 | .550977 |

Only the common **limit** needs to satisfy the closed box condition.
All faces are unit equilateral with affine placement. Each actual
copy is embedded and disjoint from the other. No restriction on S,Z,P
beyond the unit incidences is imposed. A shut hinge in the limit
means that the two tips opposite the hinge coincide.

In the lettering of [inner](inner.md) the old points O,A,U,B,C,D
are occurrences 0 through 5. Translate its frame to U. This includes
the entire earlier 10⁻⁷ box, since its relative errors are at most
2·10⁻⁷ in addition to rounding the table. Either reading of the
symmetric reference works after reflection. A single exact embedded
completion follows from [inner §1](inner.md#1-adding-the-ring-in-space),
taking S,Z,P there at 20,24,19 respectively. Thus the exclusion
is nonvacuous.

## 2. Force the motion at U from three centers

Suppose there are pairs approaching a common limit. On a subsequence
fix the sign on each face, comparing the two actual graphs at the
limiting face center along the oriented normal. The sign holds over
the common projected interior by convexity and disjointness. It can
change only across a shut hinge by the [transverse disk argument](../../triples.md#1-three-local-facts).
The old normals

    N₀ = o × a,    N₁ = a × b,    N₂ = b × c,
    Nᴅ = (d−b) × (c−b)

have positive last coordinate throughout the box. The old signs
therefore agree. Name the copies I,II with II above I there.

Take displacements II minus I at A,U,B. Divide by the largest
absolute coordinate among these nine entries and take a subsequential
limit v_A,v_U,v_B. They are not all zero. The three bars of AUB
give the usual equations by subtraction of squared lengths, for
example (a−b)·(v_A−v_B) = 0. At any of the three centers, each
incident face of positive sign gives N·v ≥ 0 for its limiting
oriented normal N. This is the [corner estimate](../../hinges.md#1-moving-in-from-a-corner)
with the error bounded by the convergence error times a constant
times the displacement at that corner. Other vertices need not
move at comparable speeds.

Here and below, a **positive combination** uses strictly positive
coefficients on every indicated vector. Put

    x = .5,     y = −.753,     g = x a + y b,
    f_A = (x−1)a + b,          f_B = a + (y−1)b.

The checker verifies that f_A is a positive combination of N₀,N₁
and f_B a positive combination of N₁,N₂,Nᴅ. For f_A the third
coefficient in the basis a,N₀,N₁ vanishes exactly since a·b = 1/2.
This is what lets us dispense with a second exterior triangle.
The bar equations give

    g·v_U = f_A·v_A + f_B·v_B ≥ 0.

Indeed the terms transferred on AU,BU give x a·v_U and y b·v_U,
and the remaining term is the AB equation. If v_U vanished, all
the comparisons in these two combinations would be zero.
The three independent normals at B would give v_B = 0.
At A the two normals would leave only motion parallel to a,
ruled out by AU. This contradicts the normalization.

Write u = v_U/|v_U|. Each positive combination of N₀,N₁,g has
strictly positive product with u, since they form a basis and
each comparison is nonnegative. Set

    m = a−o/2,      n = −N₀.

The vectors −c, o and .15m−N₀ are such combinations. Also
c + .38a is a positive combination of N₀,N₁,o. Therefore

    −.38 < c·u < 0,      o·u > 0,      0 ≤ N₀·u < .15 m·u.       (1)

In particular m·u > 0. These basis tests and every subsequent
numerical bound in the exclusion are checked with outward rational
intervals in [eight.py](eight.py).

## 3. The hinge on UO

Parametrize p around o, starting from a, by

    p = o/2 + m cos θ + n sin θ,     0 < θ < 2π,
    t = −cot(θ/2),      (1+t²)p = o−a − 2tn + t²a.

This applies directly when p ≠ a, and in each actual embedded
star even when p tends to a. The perpendicular vectors m,n have
length √3/2. The choice n = −o × a fixes the angle convention.

**A bound from the old link.** On the unit sphere at U take o as
pole and read azimuth by products with (m,n). The old short arcs
a to b to c stay strictly inside the cap of radius π/3 after a.
Indeed the pole products are 1/2, above .86 and above .61.
Normalize positive combinations on each arc. Their azimuth goes
clockwise from zero through quadrant IV at b into quadrant III at c,
since

    m·b > 0,   n·b < 0,   m·c < −.67,   −.054 < n·c < 0.

At t = 1/20 the angle is in quadrant III with sine/cosine ratio
40/399 > .054/.67. Thus for any finite t ≥ 1/20 the radial arc
from o to p crosses the old path before reaching radius π/3.
Even a hit exactly at b persists, since the two sides straddle the
radial arc. This contradicts simplicity of nearby links. The strict
bounds also apply in the approximants for all sufficiently late
indices, excluding approach to a through angles just below 2π.

**If p = a and UO preserves the sign**, the actual angles therefore
tend to zero from above. In each copy the actual P lies below UOA
in its oriented direction because N₀·p = −(3/4) sin θ with actual
spokes. In the link p → o → a, the first face UPO is higher when
read along its limiting normal −N₀. Apply the [shut hinge test](shut.md#3-a-directional-test-at-a-shut-hinge)
at U with X = a, Y = o. The higher first strand requires
(a−o/2)·u ≤ 0, contrary to (1). Geometrically, in a small transverse
section the two wedges must nest, so the displacement of the
enclosing hinge cannot point into the narrower wedge.

**If p = a and UO changes sign**, we first show z = o. Otherwise
the link contains z → a → o → a → b. If z ≠ b, the exits toward
z and b at a have distinct bearings and neither is the bearing
toward o. By the [end-disk test](shut.md#5-classifying-changes-of-sign)
on a common small sphere, the first two strands from the two
copies group together at a and so do the two returning strands.
Their joins at o must nest. This gives opposite physical orders
on the two strands and equal oriented signs, impossible.

If z = b, read the cycle o,a,b,c,s,b,a. There is no other shut
hinge. In particular o ≠ b, a ≠ c, and s differs from b,c by
unit edges and from a because a·c < 0. A single change on a cycle
is impossible. Thus z = o as claimed.

Now s is a common unit neighbor of o,c on the unit sphere. For
unit vectors i,j write

    k = 1/(2+2i·j),
    L±(i,j) = k(i+j) ± √((1−k)/(1−(i·j)²)) (i × j).

These are the two solutions with products 1/2 against both i,j.
For s = L±(o,c) we have |s−b|² > .25, and c ≠ o. Hence UC,US
are open and both UCS,USZ have positive sign. But for the minus
choice −(c × s) is a positive combination of N₀,N₁,g, and for
the plus choice so is −(s × o). Either contradicts the required
weak comparison at U. This finishes p = a.

## 4. The narrow interval and the exact endpoint

Suppose p ≠ a. The hinge on UO is open and UPO has positive sign.
Thus

    0 ≤ (1+t²)(p × o)·u = (1−t²) N₀·u + 2t m·u.

By (1) this rules out t ≤ −.075, considering t ≤ −1 and
−1 ≤ t ≤ −.075 separately. The old link bound now gives

    −.075 < t < .05.

The checker covers this entire interval in 125 closed subintervals
of width .001. It verifies

    |c−p| < .24,       p·u ≥ −1/2.                              (2)

For the second bound, expand p + a/2 in N₀,N₁,o. The first two
coefficients are positive by interval calculation. The third is
exactly 2(a·p+1/2) = 3t²/(1+t²) by taking product with a.
Thus equality p·u = −1/2 requires both u = a and t = 0, since
o·u > 0. Keeping that coefficient exact matters here.

All three comparisons on the fan c,s,z,p are positive in sign,
so weakly nonnegative against u. In fact US and UZ cannot shut
because either would give |c−p| = 1. UC and UP cannot both shut
because then s = b and z = o, whereas b·o > .86. At most one
possible change between UBC and UPO, both positive, means none.

**Fan lemma.** For successive unit spokes c,s,z,p of three unit
equilateral faces, suppose |c−p| < .24, −.38 < c·u < 0 and
p·u ≥ −.5 for a unit u. If the three oriented cross products
have nonnegative products with u, then p·u = −.5 and z = −u.

To prove this put

    l = c × s,    j = s × z,    r = z × p,
    I = c·j,      J = p·j,      K = c·r.

Both c·z and p·s are in (.26,.74) by the endpoint distance.
Resolving c and z perpendicular to s gives

    I² = (3/4)² − (c·z−1/4)² > .75²−.49² > .56².

Likewise |J| > .56. As |I−J| < .24 they have the same sign.
Also |K| < .24 by subtracting p from c. Now

    l × j = I s,     j × r = J z,     r × l = J w,
    w = c − (K/J)s,                   l·(j × r) = I J > 0.

The unit direction q of w has c·q > .90. Indeed |w−c| < .43,
so the angle is acute with sine below .43. Then p·q > .66.

Expand u in the three displayed cross products. Its coefficients
are its products with r,l,j respectively divided by I J, hence
nonnegative. If I,J are positive this contradicts c·u < 0.
Otherwise −u has the direction of

    R = αs + βz + γq,       α,β,γ ≥ 0,    R ≠ 0.

Since c·R < .38 |R|, we have

    .5α + (c·z)β + .90γ < .38(α+β+γ).

In particular β > 0, α < β and c·z < .38. The combined bound

    c·z + p·s = 1 + (p−c)·(s−z) > .76

uses |s−z| = 1. Thus p·s > .38. Since

    (.76α+β)² − |αs+βz|² = α(.52β−.4224α) ≥ 0,

we get p·R ≥ |R|/2, strictly if α or γ is positive. The assumed
p·u ≥ −.5 therefore forces α = γ = 0, z = −u and p·u = −.5.
This proves the lemma.

**The equality case crosses.** We are left with

    u = a,       z = −a,       p = o−a.

For s = L₋(c,z) the checker finds (c × s)·a < 0. For the other
choice it finds strictly positive λ,μ,ν with

    c + νs = λp + μo.

This gives an interior intersection of the two spherical arcs
from c to s and from p to o, by normalizing the common vector.
The checked nonzero determinant of p,o,−s makes it transverse.
It would persist in the approximating links, impossible for a
single embedded star. This proves the eight-face exclusion.

## 5. A finite consequence

The maximum distance between corresponding vertices of disjoint
copies has a positive lower bound when the old coordinates of
both lie in the box in the same axes. Use each copy's own U for
the box test and actual positions for the pair distance. Otherwise
translate both together to fix the first U. The unit graph is
connected, so a subsequence gives the forbidden common limit.

Consequently there is a uniform finite packing bound for
pairwise disjoint copies with U in any spatial unit ball.
The same holds if the frames used to test the box vary between
copies. In a putative countersequence the first frame can be
fixed by rotating the pair together and the common limit is
already in its box. The distance bound is qualitative.
No test on the rest of the tiling is needed.

## 6. All eight one-face deletions

We give a family for each omission. Use the **same** exact old
positions O,A,U,B,C,D taken from [fourchain §2](fourchain.md#2-exact-equations-and-the-projection)
in the rotated frame of inner §2, with U at zero. These are
strictly inside the box. Keep the listed positions even when
an old face is omitted, dropping any unused vertex. S,Z,P may
depend on the omission. The old positions specify the limit.
Individual positions may move in the family.

The following table describes the verified motions. When UBC is
removed the exterior face meets the rest at B and C separately,
so the remaining complex need not be a surface at those two points.
We test injectivity on the entire remaining complex, retaining BC
on the exterior face. Each deletion removes just that triangle
and any edges or vertices unused by the seven retained triangles.

| Omitted | Motion | Edge equations in a moving framework |
| --- | --- | ---: |
| UOA | Flex | 15 |
| UAB | Flex | 15 |
| UBC | Flex | 16 |
| BDC | Common translation | |
| UCS, USZ, UZP or UPO | Vertical translation | |

**Exact starting coordinates.** In the first four rows take s
by rotating b about c and p by rotating a about o. The two
rational half-angle tangents and a sign in `ROTATIONS` specify
these choices, taking z = L±(s,p). Rotation of v with axis e
and e·v = 1/2 uses

    (v + t²(e−v) + 2t(e × v))/(1+t²).

In the last row deleting a face cuts the chain c,s,z,p,o.
Starting at c or o respectively, construct the remaining spokes
outward along each piece. Use the [unit spoke formula](twostars.md#5-deleting-one-face)
with horizontal directions proportional to (−1,−r,0), taking
r = .625,.661,.698 at s,z,p in that order. The signs are given
in the replay. This enforces all remaining unit lengths exactly.

**Integrating the three velocities.** For each flex let M be the
derivative of the retained half squared edge lengths with respect
to all vertex coordinates. The checker encloses M and takes an
exact right inverse at the midpoint matrix by rational elimination
on selected columns, verifying by multiplication. Let L bound
its maximum row sum and δ bound the maximum absolute row sum of
the matrix error. The tests give Lδ < .01, so at the true points
the derivative still has a right inverse of norm ≤ L/(1−Lδ)
by geometric series.

For the listed trial velocity v, subtract this right inverse
applied to Mv. The resulting velocity lies in the exact kernel.
The correction in maximum norm is bounded by L ‖Mv‖∞/(1−Lδ),
below 9·10⁻⁶ in all three cases. All signs are checked with
this error included. Full row rank and the implicit function
theorem give a smooth curve of exact unit placements through the
given one with this derivative. Indeed one may vary the free
coordinates linearly and solve for the selected coordinates.
The two types of translation use no rank test.

## 7. Why the moving copies stay disjoint

For each retained face the oriented cross product is strictly
positive against the velocity at **all three** of its vertices.
The exterior face is reversed in the UBC deletion only. Hence
the product is positive throughout that face by affine interpolation.
The replay checks all 21 face pairs for each deletion.

* Faces with no shared vertex are strictly separated in space by
  a linear functional, verified on all nine differences of corners.
* At a shared vertex the two triangles project along that vertex's
  velocity into sectors meeting only at that vertex. A supporting
  edge through it has both other vertices of the opposite face
  strictly across its line.
* For a shared edge the triangles traverse the edge oppositely.
  Projection along the velocity at **any** point of the edge
  puts them on opposite sides with nonzero area by the face signs.

These strict tests give an embedded starting patch and persist
for nearby times, giving embedding at each such time.

For disjointness between times, suppose there were intersections
for arbitrarily close times tending to zero. Fix the two faces f,g
by a subsequence. Write their times as τ and τ+h, h > 0. At time τ
the two material points giving the intersection are separated by
h times the velocity of the second point plus o(h), taking first
minus second. In the limit they coincide at a point of the common
simplex by injectivity at zero. Their difference divided by h
therefore tends to the velocity there.

On a single face the difference is tangent, impossible by the
strict normal product. For faces meeting at one vertex, project
at time τ along the limiting velocity. Their sectors still have
a positive angular separation. Thus the projected difference
controls the sum of the distances to the vertex by a fixed
multiple, using also the bounded inverses of the face projections.
The projected difference is o(h), contradicting a nonzero limiting
velocity. For faces sharing an edge use the same projection. Since
the two points project to opposite sides, their distances from
the common edge **line** are o(h), again by bounded inverses.
The limiting velocity would then be parallel to the edge, also
impossible. This proves joint injectivity on a small interval.

The constructions were found by sampling unit spokes and solving
linear programs for strict face signs. The proof needs only the
rational and interval checks on the recorded data. It proves
necessity of every face for this particular test, without requiring
the eight deletion families to use a single choice of the free tips.

## Replay

From this directory use Python 3.10 or later with assertions enabled.

    python3 -BS fourchain.py
    python3 -BS inner.py
    python3 -BS eight.py
    python3 -BS eight_open.py

The first two verify the old exact realization and single-copy
extension. The new scripts use the interval type in [shut.py](shut.py)
and elementary geometry helpers, with no external dependencies.
The exclusion itself uses only the first table, not the exact
old solution. The deletion examples use that solution and its
smaller error bound.
