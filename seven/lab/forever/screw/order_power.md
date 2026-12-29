# Even zero and infinite slopes allow only cyclic loops on single analytic branches

29 December 2026 · Proof draft for audit · [Exact checks](order_power.py) ·
[Order near a gap](order_loops.md) · [Counting failures](order_count.md)

**Result.** At an unattained gap endpoint suppose each edge of
a connected patch follows a single convergent fractional power
series in the scalar distances to the endpoint. The image of
the patch's loops in the surface group is cyclic or trivial.
The leading exponents, denominators, coefficients and radii may
vary from edge to edge without any uniform bounds. The scalar
change need not have a finite nonzero derivative at zero.

For the unit problem this eliminates a possible source of
exceptions in [the three-layer argument](order_loops.md).
When the two vertex motions are analytic, an edge perpendicular
to **just one** limiting tangent is harmless under this test.
Even perpendicularity at both ends sometimes suffices. The new
test and the three-layer test are separate. We do not take
the union of their marked graphs.

## 1. A class of changes of scalar

Use [the positive linear distances and actual tails](order_loops.md#1-returns-at-the-end-of-a-gap).
On an edge with scalar change x ↦ y, mark it when all actual
matches on some tail have

    y = f(x) = x^(p/q) U(x^(1/q)),    p,q positive integers,       (1)

where U is real analytic at zero with U(0) > 0. This requires
one formula for an entire tail. Two such formulas agreeing
at actual points approaching zero coincide as germs, by
putting x = t^m for a common multiple of the denominators and
applying the identity theorem. Each germ is positive and
strictly increasing on a short positive interval.

The inverse has the same form. Indeed y^(1/p) = t U(t)^(1/p)
for t = x^(1/q), an analytic change with positive derivative
at zero. Substitution also preserves (1), using the product
of the denominators and positive analytic roots of units.
Consequently a loop of marked edges gives a unique germ
depending only on the endpoint deck transformation. This
uses the cofinal tail correspondence in the order argument.
We may pass to the opposite group to match composition.
The representation of the loop image is faithful since
a nontrivial deck transformation fixes no actual scalar.

## 2. Commutators become arbitrarily slow

Send f in (1) to the increasing affine map

    z ↦ (p/q) z + log U(0).

These are the leading terms of log f(exp z) as z tends to
minus infinity. They compose exactly. The affine group has
abelian translation subgroup and abelian quotient. In
particular its second derived group is trivial.

Suppose the loop image is noncyclic. It lies in the
torsion-free discrete orientation-preserving group of
the hyperbolic tiling. Every nontrivial element has an axis.
Indeed the tiling group is cocompact and has no parabolics.
The subgroup preserving an axis is cyclic, since interchanging
its ends would give a half-turn and translations are discrete.
A nontrivial cyclic normal subgroup would force the whole
group to preserve its axis. Thus a noncyclic subgroup has
noncyclic commutator subgroup, and the same holds at the next
iteration. There exist two noncommuting elements f,g in the
kernel of the affine map, for instance in the second derived
subgroup.

Choose a common denominator m for these two series alone.
In the coordinate t = x^(1/m), both maps

    F(t) = f(t^m)^(1/m),     G(t) = g(t^m)^(1/m)

are analytic and tangent to the identity. We never need
another denominator. If F−id and G−id vanish to orders at
least 1+a and 1+b respectively, then

    [F,G] − id = O(t^(1+a+b)),   [F,G] = F G F⁻¹ G⁻¹.           (2)

Indeed F∘G − G∘F is the difference of changes of F−id and
G−id, each of order at least 1+a+b by differentiation.
Compose with F⁻¹ G⁻¹.

Replace g repeatedly by [f,g]. It never commutes with f.
Otherwise g f⁻¹ g⁻¹ = f⁻¹ [f,g] would commute with f, so
g would preserve its axis and commute with it already.
By (2) we get a nontrivial element with displacement O(t^(1+b))
for arbitrarily large b. In x this is O(x^(1+b/m)).

Choose b/m ≥ 1/3. This element is a single nonidentity
analytic germ in t and so has no positive fixed points
sufficiently near zero. Iterating it or its inverse downward
from a small actual scalar stays on actual scalars and tends
to zero. Between x and x/2 its steps are O(x^(4/3)), forcing
at least a constant times x^(−1/3) separated points at
scale x^(4/3) by [the packing argument](order_loops.md#3-no-nonidentity-return-can-have-multiplier-one).
This contradicts d < 1/4. In fact any packing exponent below
one suffices by choosing b larger. This proves the claim.

## 3. Tests from two vertex paths

Suppose the matched positions lie on analytic paths X(x)
and Y(y) in their own linear scalar distances to zero.
Write e = Y(0)−X(0), V = X′(0), W = Y′(0). The unit equation is

    P(x,y) = |Y(y)−X(x)|² − 1 = 0.

If either e·V or e·W is nonzero, one partial derivative of
P is nonzero. By the implicit function theorem one scalar
is an analytic function of the other. It cannot vanish
identically and its first nonzero coefficient is positive,
by the actual matches. This proves (1) in one direction
and hence in both, even if the first term has very high order.

If both products vanish, the quadratic term is

    A x² − 2 B xy + C y²,
    A = |V|² − e·X″(0),   B = V·W,   C = |W|² + e·Y″(0).

If AC < 0 the edge is again marked. Neither coordinate can
dominate the other along a subsequence, by dividing by the
square of the larger one. Every subsequential limit of y/x
must be the unique positive simple root of A−2Bu+Cu².
Apply the implicit function theorem to P(x,xu)/x² at that
root. This gives a single analytic solution for u near it.

For **straight** paths with both products zero, the exact
equation simply gives y W = x V. Thus these edges too are
marked. It follows that local straight paths on a whole
component suffice even when the lines vary with the gap.
This is a local argument with no bound on the number of
lines in a spatial ball.

## 4. Failures propagate along triangles

In the full quotient fix one scalar system for the tail,
including vertices not witnessing a positive gap. Two marked
sides of a triangle force the third by inversion and composition
on the same actual samples. Thus a face meeting an unmarked
edge has at least two unmarked sides. This implication also
works for the three-layer test applied separately.

Suppose the positions at all three vertices lie on analytic
paths. By §3 each unmarked edge has axial zeros at both ends.
At the corner shared by two unmarked sides the tangent is
therefore **normal to that face**. It is nonzero since its
linear scalar has derivative one. In particular each of the
two faces incident to an unmarked edge requires a normal
tangent at one of the ends of that edge.

This gives a sharper conclusion under two extra hypotheses
at the endpoint trace. Suppose the vertex paths are analytic
everywhere and no two adjacent face planes coincide. Then
the unmarked edges run along **complete zigzags**. To see
this, a face cannot have three unmarked sides. Otherwise
all three tangents are normal to that face and the next
face across any side would require one of them normal to
a different plane. Hence each touched triangle has exactly
two unmarked sides. Pass from one such triangle to the next
across their common unmarked edge. The corner between the two
unmarked sides must switch ends on that edge, since a single
tangent cannot be normal to both planes. This is precisely
the alternating turn rule. In the dual graph the paths have
degree two everywhere. They can close in the quotient.
Upstairs the alternating walk continues forever in both
directions. Here completeness just means the
bi-infinite extension with this local rule.

Write successive triangles as (a,b,c), (b,c,d), with b and
c the respective normal corners. Along the good side ac of
the first face, the tangents at a and c are normal to the
previous and next faces across ab and bc. Both have nonzero
product with the oriented edge ac, since in each case the
only common line of the two face planes is their shared
side. Their products must have the same sign by the exact
unit edge relation. Thus the matching along each bank of
the zigzag is an ordinary analytic change with positive
derivative. In particular this zigzag does not require
coincident triangles as in [the flat-line theorem](one_line.md).
That theorem does not exclude these paths.

## 5. Consequence for positive exponent and for the binary case

The proof of [the edge count](order_loops.md#4-from-loops-to-an-edge-count)
uses only cyclic loop image on each marked component.
The [weighted argument](order_count.md#2-weighted-lower-estimate)
uses this same bound, cofinal transport and symmetry under
inversion, all proved here. Hence with (1) as the new test,
the number of failing incidences per unit ball with both
displacements at least r is unbounded in supremum as r ↓ 0
and has limsup exponent D. As there, this uses the earlier
proofs for the hypothetical unit placement, including the
binary transfer at D = 0.

In particular the failures must come from nonanalytic paths
or simultaneous axial zeros not covered by §3, if we
test via analytic paths. The assertion about nonanalyticity
concerns failure to admit any such parametrization on the
actual tail. A polynomial relation at a single gap might
permit repeated switches among branches. We have not ruled
that out, or proved regularity of the actual positions.

Run `python3 -BS order_power.py`. It tests 196 commutator
orders and coefficients through degree 17, nested commutators
up to depth 16, 1,400 exponent comparisons, 512 exact
unit pairs at one or two axial zeros and the local transition
rules for an unmarked edge with noncoplanar incident faces. The group argument
and infinite limits are mathematical steps for review.
