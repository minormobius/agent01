# Seven 07 · Both BC tips can return in 334

1 January 2027 · Draft for independent review · [Rational replay](returntips.py)

**Yes, even arbitrarily many disjoint copies work.** Keep three
matches A′ = A, B′ = B and X′ = X, with independent x and x′.
On the 17 faces we can have X = C and Y = y = A in the limit.
The key is to arrange the copies while two triangles are folded
exactly shut and only then open them. The resulting order reverses
across BY. [Flip334](flip334.md) shows why this is necessary and
why completing Y rules it out.

## 1. A count at one template

Use [three334 §1](three334.md#1-the-smaller-patch-and-the-claim),
with these oriented links and no further identifications in the domain.

    B    C  Y  X  A  x  N  y
    C    A′ Z  W  Y  B  y  z
    A′   B′ X′ Z  C  z  M  x′

In a right-handed orthonormal frame i,f,k give coordinates on
the scaled axes i,h f,H k, where h = √3/2 and H = √(2/3).
Thus the metric is diagonal with entries 1, 3/4, 2/3. Take

    C = X = X′   (0,0,0)
    A′ = A = Y = y   (−1/2,−1,0)
    B′ = B = z       ( 1/2,−1,0)
    Z   (−1,0,0)                   W   (−1/2,−1/3,1)
    x   (0,−4/3,1)                 N   (0,−2,0)
    M   (0,−1−647/649,−54/649)     x′  (0,−1−503/1947,−665/649).

All 32 bars have length one. The squared back separation is
5329/1947. In particular the fourth match in three334 is essential.

For all sufficiently small η > 0 and every d > 0 the maximum
number of embedded unit copies within η at each vertex, with
pairwise set distances at least d, is

    Θ(1 + η²/d).                                                       (1)

This remains true marking only C,X,X′,A,A′,B,B′. We give
the lower bound with all 16 marks here. See [flip334 §§5–6](flip334.md#5-how-many-copies)
for the upper bound with seven. Without a minimum gap a countably
infinite disjoint family fits, even though no uncountable one does.
These are separate finite disks. We make no extension to one sheet.

## 2. Two independent small parameters

For the calculations only use A,V,I,j for A′,B′,X′,x′ and U for
the unprimed A. Fix C,B,Y. On the other 13 vertices impose the
remaining 29 squared bar equations and prescribe the following
**changes** to the third coordinate.

    vertex    X   U    y     z    A    I    Z     V   N   M
    change    s   s   −t   −3t/2 −2t  −2t  −t   −12t  0   0

At zero the 39 by 39 Jacobian is invertible by rational elimination
in `jacobian`. The bar rows differentiate half squared length.
Thus we have an analytic solution for small t,s. When s = 0
we have X = C and U = Y exactly. The two horizontal unit circles
about B,Y select C locally for X. The ones about B,X then select
Y for U.

For t > 0 sufficiently small and 0 < s ≤ t² the three groups
of vertices coincident at the template split in the following
increasing height order.

    A y Y U      V z B      I C X

Every difference within a group, divided by its length, tends
to the signed vertical unit vector. Indeed all their first
t derivatives at zero are vertical by the same elimination.
For the smaller splits C,X and Y,U, use the exact coincidences
at s = 0 and differentiate in s. The horizontal derivatives
at the origin vanish by the two bars to B,Y for X and to B,X
for U. The vertical coordinate changes are exactly s.

**Embedding.** The function `separate` checks all 136 unordered
pairs of faces. It uses the separating planes of [series](series.md)
with unit directions at the split matches, allowing both scales.
Here is the whole criterion.

* With no common limiting corners find a covector strictly
  positive on every difference from the first triangle to the
  second.
* Otherwise find one constant on the common limiting corners,
  strictly lower at all remaining corners of the first triangle,
  strictly higher at the remaining ones of the second. At each
  split match require strict positivity on the signed vertical
  from the first occurrence to the second.

The replay tries either normal for three matches. Otherwise
it sums candidate covectors from cross products with weak signs
and verifies all required strict products. For two or three
matches move the covector continuously to stay constant on the
corresponding actual edge or face of the first triangle. All
strict tests persist, including on the normalized split differences.
Thus equality with the separating level on the second triangle
requires a point of the actual common simplex. On the first
triangle that point has unique barycentric coordinates. This
proves injectivity including at edges and vertices.

## 3. A graph before opening

Hold s = 0 and remove BYX and BXU, replacing U by Y on BUx.
The remaining 15 triangles have the same spatial union as
the whole folded patch. They form a disk with oriented boundary

    Z W Y x N y z M j V I Z.

Project by

    π_t(r,u,v) = (u−tr, v−tr/4),        D_t = (1,t,t/4).

Thus D_t is the direction of projection in the scaled frame.
For all small t > 0 this disk projects injectively. The proof
uses three tests in `projected`.

1. Every oriented face projects with positive doubled area
   at least c t for some fixed c > 0. Check that the constant
   and linear coefficients are lexicographically positive,
   using π₀ of the derivative minus (r,r/4).
2. All 44 pairs of nonadjacent boundary segments have distance
   at least c t after reducing c if needed. For each pair one
   fixed linear functional has all four endpoint differences
   positive by the same coefficient test.
3. At every boundary corner the two outgoing rays have distinct
   limiting directions. Use the first derivative when an edge
   collapses in projection.

The last two tests give a simple polygon. The sum of projected
triangle winding numbers off the edges is the polygon winding
number by cancellation, so each interior point off the edges
is covered once and each exterior point zero times. The interior
of the disk maps openly, since at an interior vertex all positive
sectors go at least once around, and across an interior edge
the triangles cover opposite sides. This precludes any extra
preimage on the edges or boundary. The first coordinate r is
therefore a continuous piecewise affine function on the polygon.

## 4. Separating the copies

On each projected triangle the gradient of r has size O(1/t)
by the area test and bounded edge lengths. The same Lipschitz
bound holds on the polygon. Indeed for points separated by at
least c t it follows from bounded r. For closer points, replace
each exterior interval of their chord by a path on the boundary.
Its endpoints must be on identical or adjacent edges by test 2.
Going via the common vertex on adjacent edges costs at most a
fixed multiple of the interval length by test 3. The resulting
path has length bounded by that same multiple of the chord.

Translate the folded image by λ D_t for 0 ≤ λ ≤ t. The distance
between any two such images is at least

    c₁ t |λ−λ′|                                                       (2)

for a fixed c₁ > 0. Indeed π_t is uniformly bounded and unchanged
by the translations. If two translated points are distance d₀
apart, the original r coordinates differ by at most O(d₀/t)
by the graph bound. The translated r coordinates differ by at
most d₀. Subtract to obtain (2).

For any finite selection take s positive, at most t² and so
small that the O(s) perturbation of the entire folded image
costs at most half the smallest bound (2). This works by analytic
dependence and affine interpolation, including on the two
triangles restored at this step. We now have embedded copies,
even congruent ones. Choose t a fixed small multiple of η and
space λ by 2d/(c₁ t) on [0,t]. This proves the lower half of (1).
For an infinite family use λ = t 2^(−n), n ≥ 0, opening each
copy separately by so little that it moves less than one quarter
of (2) for its nearest parameter neighbor.

The order change is visible already before perturbation. CYB,
BYX and BXU occupy the same triangle, with alternating oriented
normals. Distinct translates give the same physical order on
all three, retained for sufficiently small openings.

Run `python3 -BS returntips.py` for the exact tests. The graph,
two scales and packing arguments require geometric review.
