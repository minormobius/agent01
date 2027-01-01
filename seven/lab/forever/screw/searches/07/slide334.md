# Seven 07 · The flat reversal is possible, and three copies force a back contact

1 January 2027 · Draft for independent review · [Exact replay](slide334.py)

Keep the [17 closed unit equilateral faces](three334.md) with cyclic links

    B    C  Y  X  A  x  N  y
    C    A′ Z  W  Y  B  y  z
    A′   B′ X′ Z  C  z  M  x′.

Allow x and x′ to move independently. **Arbitrarily many disjoint
embedded copies can approach the flat reversal** with

    A′ = A,   B′ = B,   X′ = X = C,   Y ≠ A,   Z ≠ B.                 (1)

They reverse order across all three hinges A′Z, A′C and Cz. Unlike
[returntips](returntips.md), neither side contact occurs. There
is a price for the missing fourth match. With three close copies,
the back tips x and x′ must be **one edge apart in the limit**.
Sections 4–5 give a linear error bound. All claims concern finite
patches, with no extension to a whole tiling assumed.

## 1. An exact template and two openings

Use the frame of [middle334 §2](middle334.md). With a = A−C,
b = B−C in the limit, write h = √3/2, i = a−b, f = −(a+b)/(2h)
and k = (a × b)/h. Coordinates (r,u,v) use the scaled axes
i,h f,h k. Here are **72 times** the coordinates.

    C = X = X′     (   0,          0,          0)
    A = y = A′     (  36,        −72,          0)
    B = B′         ( −36,        −72,          0)
    Y              ( −72,          0,          0)
    z = Z          (  24,        −32,       32√5)
    N = x′         (   0,       −144,          0)
    x              (   0,        −96,      −48√2)
    W              ( −36,  −24+12√10, 24√5+12√2)
    M              (9√10,   −96−6√10, 24√5+12√2)

Here θ = γ = π are the bearings of N and x′ about AB, measured
from f toward k, and α = π + arccos(1/3) is the bearing of x.
The back separation is one since xN is a bar. The equalities
denote coincident positions only. All 16 labels remain distinct.

For §§1–3 and the replay write A,V,I,j for A′,B′,X′,x′ and U
for the unprimed A. Fix CBY. Solve for the remaining vertices
in this order, each at distance one from the listed centers.

    X BY     U BX     y BC     N By     x BUN    z Cy    A Cz
    Z CA     I AZ     V AI     j AV     M Azj    W CZY

For two centers prescribe also the change in v (before the factor
72). Use −3t at X, −2t at U, e/9 at each of A,Z,I,V,j and zero
elsewhere. The replay checks the 32 unit bars with the diagonal
metric (1,3/4,3/4), the horizontal minor for each two-center
solve and the triple determinant for each three-center solve.
All minors are nonzero. Thus there is a local analytic solution.

At e = 0 we have exactly

    (A,Z,I,V,j) = (y,z,C,B,N).                                        (2)

Indeed only X,U,x depend on t. The five left entries all have
the same e derivative at the origin,

    D = (−√5/3, −2√5/9, 1/9).

The t derivatives at X,U have zero horizontal coordinates.
These rates follow by substitution in the differentiated bars
and uniqueness of the successive solves. Take 0 < e ≤ t² with
t positive and small. Within each group in the table, X or U
splits downward along k to first order in t. Each left entry
in (2) splits from its right entry along D to first order in e.

## 2. Embedding and projection

For embedding, `separate` checks all 136 face pairs as in
[returntips §2](returntips.md#2-two-independent-small-parameters).
With no limiting match it finds a covector positive on all nine
directed corner differences. Otherwise it finds a covector constant
on the matched limiting corners, with remaining corners strictly
below for the first triangle and above for the second. At each
match of distinct labels it is strictly positive on the limiting
split direction from first to second. The arithmetic uses integer
coefficients of radicals and certified lower bounds from `check.K`.

For two or three matches move this covector continuously to stay
constant on the corresponding actual edge or face of the first
triangle. Strict signs persist even on the normalized splits.
Equality on the second triangle now requires a point of the
shared simplex. Uniqueness of barycentric coordinates on the
first triangle proves the intersection is exactly as prescribed.

To separate copies, first take e = 0. By (2) four triangles now
occupy Cyz, two occupy CBy and two occupy BNy. The union equals
the image of the following oriented disk.

    Cyz CBy BCY BYX BXU BUx BxN BNy CWY CzW yMz yNM

The replay checks connectivity, links and the single boundary
zWYXUxNM. There are 11 vertices, 22 edges and 12 faces. Project by

    π_t(r,u,v) = (u, v+tr),       D_t = (1,0,−t).

The projection is injective for small positive t. The three tests
in `projection` certify the following for some c > 0.

* Every signed doubled area is at most −ct. Test the constant
  term and then the linear term if necessary. The derivative at
  x drops out because BU projects to zero at t = 0 and BxN has
  strict sign already.
* The 20 nonadjacent boundary edge pairs have distance at least
  ct. For each pair a fixed linear functional gives strict order
  on all four endpoint comparisons by the same coefficient test.
* At every boundary vertex the two outgoing projected directions
  have distinct limits. Use the first derivative for YX.

Thus the boundary is simple. Triangle winding numbers add to the
boundary winding number off projected edges, so the multiplicity
there is at most one. Interior points map openly, including on
edges and at vertices where the consistently oriented sectors
wind at least once around. Any extra preimage would therefore
give multiplicity at least two off the edges or violate boundary
simplicity.

## 3. Packing

The height r on this polygon is Lipschitz with constant O(1/t).
On each triangle use the area bound. For chords of length ≥ ct
use bounded height. For shorter chords detour each exterior
interval along identical or adjacent boundary edges, at bounded
relative cost by the direction test. As in [returntips §4](returntips.md#4-separating-the-copies),
two translates of the folded image by λ D_t and λ′ D_t have distance
at least

    c₁ t |λ−λ′|,       0 ≤ λ,λ′ ≤ t.

Indeed points within distance d₀ have projections within O(d₀).
Their original heights differ by O(d₀/t) and their translated
heights by at most d₀. Subtract to get the bound.

Take t a sufficiently small fixed multiple of η. Space λ by
2d/(c₁ t) and choose one positive e ≤ t² so small that opening
costs less than d in pair distance. Each displacement is O(e)
by analyticity, also on the repeated faces by affine interpolation.
This gives congruent embedded copies within η at all vertices.
For a countably infinite disjoint family use λ = t 2^(−n) and
open each separately at cost less than a quarter of its nearest
translation bound. The four coincident faces have alternating
oriented normals. Their physical orders under translation agree
and persist on opening sufficiently little, giving all three changes.

Consequently the maximal number with set distance ≥ d > 0 is
Θ(1 + η²/d), even marking just C,X,X′,A,A′,B,B′. The upper
bound and countability with these seven marks follow from
[flip334 §6](flip334.md#6-dropping-the-y-mark-as-well), since
the seven positions agree up to an isometry.

## 4. Three copies force the same bearing

Restore primes. Fix ρ > 0. Take three pairwise disjoint embedded
copies, with corresponding vertices of every pair within ε and
with the following tests in each copy.

    max(|A′−A|, |B′−B|, |X′−X|) ≤ ε,    min(|Y−A|, |Z−B|) ≥ ρ.

After a common exchange of ends if necessary, in **each** copy

    |x′−N| ≤ (√8 + o(1)) ε,      ||x′−x|−1| ≤ (√8 + o(1)) ε.          (3)

The error tends to zero with ε at fixed ρ. Exchange replaces
x′−N by x−M. We claim no sharp constant.

Send ε to zero and take a common labelled limit after translation.
By [separate334 §1](separate334.md) this gives (1). Use
[flip334 §6](flip334.md#6-dropping-the-y-mark-as-well) on pairs.
The two branches are separated, so one exchange suffices. As
in [middle334 §1](middle334.md), take C = 0 and choose handedness
so that

    y = a,   Y = b−a,   z = Z = p = (1+r)a/2 − r b + h√(1−r²) k,
    0 ≤ r ≤ 1/3,         m = (a × p)/h.

Here r is the shape parameter of middle334. In particular p is
off the plane of a,b. Both N and x′ differ from C in the limit
by [middle334 §3](middle334.md#3-two-exceptional-exits). The
x′ = C argument there uses the regular apex M over 0,a,p and
the internal order of the four faces below. The N = C argument
uses the regular apex x over 0,a,b on the positive side, from
the B star. Neither needs to transfer a bearing between x and x′.

Use these faces, listed by incidence.

    F₀ = X′A′Z    F₁ = CA′Z    F₂ = CzA′    F₃ = Cyz
    G₀ = A′B′X′   G₃ = CBy     T₀ = A′B′x′   T₃ = ByN

Compare F heights along m at the projected centroid of 0,a,p.
The order persists throughout each common projected interior by
disjointness and convexity. Number the copies 1,2,3 in increasing
F₁ order. There are changes across A′Z, A′C and Cz, hence the
same physical order on each F since the oriented normals alternate.

At each of the three hinges the two F heights of one copy span
an interval disjoint from that of every other copy, in copy order.
The individual orders exclude nesting. Interlacing would give
alternating ends of disjoint strands in a transverse disk at the
limiting hinge midpoint. Here and below take a small fixed disk.
Each leg exits once, and exits at the same limiting ray can be
read on a short transverse chord in graph order, as in
[middle334 §4](middle334.md#4-comparing-the-ends-of-different-copies).

Now cut at CA, measuring bearings about a from b toward k.
At p the increasing direction is m. We have

    F₀¹ < F₁²,     F₂² < F₃³.

At that exit F₁² and F₂² join one another in the disk, while
F₀¹ and F₃³ escape toward b through G₀¹ and G₃³. Neither escaping
strand can lie between the joined ends. Thus F₀¹ < F₃³. The same
test with F₃¹ < F₂² and F₁² < F₀³ gives F₃¹ < F₀³. The internal
direction of folding of copy 2 was immaterial. At b the two
through-strands must reverse their order to avoid alternation.
Reading G heights along k gives

    G₀¹ > G₃³,     G₀³ < G₃¹.                                        (4)

Finally cut at AB in the f,k plane. Each G₀ continues into T₀
and each G₃ into T₃. At the C exit, increasing bearing reads (4).
The back exits therefore require opposite orders in the two tests.
Since neither tends to C, distinct limiting bearings there are
impossible. N and x′ are both unit distance from a,b, so x′ = N
in the limit. Moreover T₀¹ versus T₃³ and T₀³ versus T₃¹ have
opposite height orders along a common normal n of a,b,N.

## 5. A linear estimate

At any fixed interior point of the limiting triangle, two copies
of the same face have heights within (1+o(1))ε. Compare equal
barycentric coordinates and correct the projected position by
O(ε) on a plane of slope o(1). It follows that each of the
intervals at Cz in §4 has width at most (1+o(1))ε. Indeed each
interval lies before or after a neighboring interval, so compare
its more distant endpoint to that same face in the neighbor.

F₂ and F₃ share Cz. The normalized difference of the opposite
tips A′,y tends up to sign to m by the two unit bars. Thus at
a fixed point of barycentric weight w on a their height distance
is (w+o(1)) |A′−y|. Use the actual weights on F₂ tending to the
limiting weights, then correct on F₃ by its vanishing slope.
Let w increase to one after taking the limit. The same argument
at the other two hinges gives

    max(|A′−y|, |Z−z|, |X′−C|) ≤ (1+o(1)) ε.                         (5)

At any fixed interior point of a,b,N the two opposite T comparisons
in §4 bound the absolute height difference of T₀ and T₃ in each
copy by (2+o(1))ε. For each sign use the comparison in that
direction, changing the copy on each side at cost at most
(1+o(1))ε.

The matched base displacements A′−y and B′−B are O(ε). If
|x′−N|/ε were unbounded, pass to a subsequence on which it tends
to infinity. By the two bars its unit direction would tend up to
sign to n. The height difference at the centroid would then be
(1/3+o(1)) |x′−N| in magnitude by the same barycentric comparison,
a contradiction.

Take a limit v of (x′−N)/ε. Moving the interior test point to
the tip after taking limits gives |n·v| ≤ 2, since now all the
slope corrections are o(ε). By (5) and the linearized bars to
the base, the products of v with the two limiting unit vectors
N−a and N−b each have magnitude at most one. Their mutual product
is 1/2. Inverting their Gram matrix bounds the squared tangential
length by 4(1+1+1)/3 = 4. Thus |v| ≤ √8, proving the first
bound in (3). The second follows from the actual bar xN.
The subsequence argument gives uniformity for fixed ρ.

Run `python3 -BS slide334.py` for the construction, separation,
projection and finite exit orders. The continuous arguments and
the quantitative estimate require geometric review.
