# Seven 07 · A forced change of order at BY

1 January 2027 · Draft for independent review · [Construction](returntips.md)

On three stars with independent back bearings, **a return at Y
and X forces the comparison on BYX to reverse across both BY and
BX**. Completing Y excludes this limit with no clearance hypothesis.
On the original three stars the reversal does occur. It admits
countably many disjoint copies but rules out uncountably many.

## 1. The marks

Use [three334 §1](three334.md#1-the-smaller-patch-and-the-claim).
The cyclic links are

    B    C  Y  X  A  x  N  y
    C    A′ Z  W  Y  B  y  z
    A′   B′ X′ Z  C  z  M  x′.

Take pairs P,Q of disjoint embedded unit copies approaching a
common labelled limit with

    A′ = Y = A,       B′ = B,       X′ = X = C.                       (1)

In particular y, x and x′ are free. Equalities are only at the
limit. Pass to subsequences to stabilize face comparisons. As
in [triples §1](../../triples.md#1-three-local-facts), compare
corresponding triangles on a fixed interior disk along their
oriented normals. Take Q positive on CA′Z by swapping copies.

By [double334](double334.md), Z ≠ B. Apply [uniform334 §§1–5](uniform334.md)
reading the back tip at A′ throughout as x′. In §1 use the
projection test on the two actual spokes toward B,B′. The tests
at A′ in §§2–4 use only its own back triangle and the one at C.
The corner comparisons in §5 use X at B and X′ at A′. In
particular no bearing is transferred between the two back tips.
We obtain, with h = √3/2 and H = √(2/3),

    C = 0,    a = A′,    b = B,    a·b = 1/2,    k = (a × b)/h,
    i = b−a,    f = −(a+b)/(2h),    Z = p = −i,    z = b,
    W = (2a−b)/3 + H k,      y = a or i.

All comparisons at A′ are positive, as are CZW, CWY and CYB.
In each copy X is above C along k in the sense that the normalized
difference tends to k. Thus CYB is below BYX, which is below BXA
by [monotonicity](../../paths.md#three-consecutive-faces).
Their oriented normals tend to h k, −h k, h k respectively,
using cross products.

## 2. Exact direction at C without matching the back tips

Use the displacement Q minus P. At each vertex its limiting unit
direction has nonnegative products with all positive face normals
by the [corner test](../../hinges.md#1-moving-in-from-a-corner).
On any finite subset we may also divide by the largest displacement
length there and take limits V. The same weak inequalities hold
together with all linearized bars on the subset. At least one
vector survives.

First consider A′. Its direction is horizontal by the opposed
normals on A′Z. We show its f component is nonpositive. If M
or x′ equals C, the direction is i by uniform334 (1)–(2).
Otherwise write

    M−a  = i/2 + h(f cos ψ + k sin ψ),
    x′−a = i/2 + h(f cos γ + k sin γ),       0 < ψ,γ < 2π.

The **first** disk of [uniform334 §6](uniform334.md#6-two-transverse-disks-force-opposite-orders)
gives ψ < γ. Indeed at the i spoke of A′ the leg from X′ exits
before the leg from C near bearing zero, since X′ is below C.
Their other exits toward x′ and M must be reversed.
Thus γ−ψ is δ or 2π−δ, with δ = acos(1/3) by the unit edge Mx′.
In the second case the short arc between these two spokes
crosses the arc from i to −a transversely in the A′ link.
A strict convex combination cancelling k has positive f component
and, after normalization, i product strictly greater than 1/2.
This gives a persistent interior crossing. Hence γ−ψ = δ.

The ordered triangle i,M−a,x′−a now has positive determinant.
Its three normal tests put the direction in the nonnegative
cone on these spokes. In a horizontal combination the two sines
must cancel or the nonzero ones drop out. If the bearings straddle
π both cosines are negative, and at π the cosine is −1. This
proves the asserted f sign.

Normalize on C,A′,Z. All three vectors are horizontal by the
opposed tests on CYB and CzA′ at C and on A′Z at the other two.
For L(v) = −f·v/h, the a coefficient in the horizontal basis a,p,
the bars give [three334 (2)](three334.md#3-a-bar-identity-at-the-boundary-vertex-z),

    L(V_C) + L(V_Z) = 2L(V_A′).

The left terms are nonpositive by CZW, since p × W kills p
and is negative on a. The right side is nonnegative by the
preceding paragraph. Thus all vectors are parallel to i and
equal by the CA′ and CZ bars. The negative a product at C from
uniform334 §5 fixes the sign. In particular

    V_C = V_A′ = V_Z = i.                                             (2)

## 3. The edge YW cannot start inside a nested fold

Suppose BYX is positive. Then the two folds at BY nest by
[fifth §1](fifth.md#1-an-upper-bound-at-a-shut-crease).
The order over the interior is

    CYB(P) < CYB(Q) < BYX(Q) < BYX(P).

Normalize on C,B,Y. By [ends334 §1](ends334.md#1-use-both-ends)
on BY with tip C, this tip survives. Since CYB is lower along
its own normal, the endpoint inequalities give

    (a+b)·V_B ≤ 0,      (a+b)·V_Y ≤ 0.

Their sum is twice (a+b)·V_C by the three bars, hence zero by
(2). Both endpoints are horizontal by the opposed tests at BY.
The bars to C therefore give V_B = V_Y = V_C = i.

Write d = |Y_Q−Y_P|. In actual coordinates with origin Y_P
and first unit axis along Y_P B_P the displacement of Y_Q is

    (d + o(d), o(d), o(d)).

Take the second axis toward C_P perpendicular to the first
and the third tending to k. In a section at first coordinate
u the two P faces bound a thin wedge pointing in the positive
second direction. For 0 < u ≤ 2/3 its two rays are present to
distance at least c u for a fixed c > 0 by equilateral geometry.

**Y_Q is strictly inside that wedge.** Follow the Q hinge from
its midpoint to Y_Q. It starts strictly inside by nesting.
At first coordinate u its transverse distance from the P axis
is o(d) + o(1)u, uniformly, since the edges approach parallel
and u ≥ d/2. It cannot leave through a bounding face by
disjointness, nor run out of either face at the far end of a ray.
This proves the strict inclusion all the way to the tip.

But the edge from Y_Q toward W_Q has third component tending to
H > 0. It hits the upper bounding plane after positive travel
o(d), since the starting transverse coordinates are o(d) and
the plane slope tends to zero. Until the first exit the point
stays in the wedge with first coordinate asymptotic to d, so
that exit hits an actual P face. This contradiction forces the
change at BY.

## 4. The other edge of BYX

Write 4,5,6 for CYB, BYX, BXA. Since 4 is positive and 5 negative
we have 4P < 4Q and 5P < 5Q along k. At BY the two intervals
cannot interlace by the transverse cut of fifth §1. Hence
5P < 4Q. If 6 were negative we would get

    5P < 4Q < 6Q < 6P.

Compare the corners at X_P and C_Q using 5P < 4Q. Put
d = |C_Q−C_P|. By (2) and the order within P,

    C_Q−X_P = d(i+o(1)) − |X_P−C_P|(k+o(1)).

The corner test makes the normalized difference nonnegative
along k in the limit. Thus |X_P−C_P| = o(d).

Now 4Q is trapped between 5P and 6P, which meet at B_P X_P.
The projection of the interior of that crease cannot meet the
interior of the projected 4Q in the horizontal plane. Otherwise
approach the crease from the side toward a and use the two
strict orders on the common interiors. They force contact on
the crease, as in [middle334 §5](middle334.md#5-what-fits-inside-the-crease).

Yet the crease does enter that projection. Take a fraction λ
of the way from X_P to B_P with d ≪ λ ≪ 1 and λ times the
largest position error o(d), for instance λ = d/√(d+error).
Relative to the point the same fraction from C_Q to B_Q the
projected displacement is

    −d i + o(d) = d(a−b) + o(d).

This is strictly inward toward a across C_Q B_Q, and λ ≫ d
leaves room at both other sides. This contradiction proves 6
positive. Thus both BY and BX change.

**Completing Y.** In a complete Y star the change at YB must have
an adjacent change by the [one-corner and triple rules](order.md#2-a-putative-reversal).
YC is open since W ≠ B. YX cannot shut since BYX already has two
shut edges and three are impossible. Hence the 21 faces obtained
by completing Y admit a uniform exclusion tolerance for (1) and
agreement across copies at all vertices. Otherwise take errors
to zero and pass to a common labelled limit. No assumption about
matching the added vertices to old ones within a copy is needed.

## 5. How many copies

Fix the eight marks of (1) as in [returntips §1](returntips.md#1-a-count-at-one-template).
With each mark within η, leave all other vertices free. For
sufficiently small η, whenever two disjoint copies are also
sufficiently close at all other vertices, they have the change
at BY, coherent order at A′Z and

    |Z_Q−Z_P| + |A′_Q−A′_P| ≤ 3 |C_Q−C_P|,
    |C_Q−C_P| ≤ 2 |i·(C_Q−C_P)|.

Here i is fixed by the marks. These uniform thresholds follow
by contradiction, taking both errors to zero, using compactness
and (2) after subsequences. The absolute values allow either
choice of names. The same compactness ensures the nesting and
distance test of [fifth (1)](fifth.md#1-an-upper-bound-at-a-shut-crease)
at A′Z, since the two tips C and X′ have the same limit.

Partition the bounded unmarked positions into a fixed finite
number of cells of sufficiently small diameter. In each cell
the two tips of the outer A′Z fold are at distance at most 2η.
The crease midpoints differ by at most 3 |C_Q−C_P|/2. Hence
pairwise set separation d > 0 requires

    d ≤ 2√3 η |i·(C_Q−C_P)|.

The scalar coordinates range over an interval of length 2η.
This proves the upper bound O(1 + η²/d). The construction in
returntips gives the matching lower bound even with all marks.

Finally, at any one embedded copy the BY fold is open. In a
sufficiently small neighborhood of this copy two disjoint
members must have coherent order there by the open hinge disk
test, since otherwise a sequence limiting to that very copy
violates [triples §1](../../triples.md#1-three-local-facts).
Choose the neighborhood also small enough to force the change
by the first paragraph of this section. Thus any disjoint family
is discrete in finite dimensional vertex coordinates and at
most countable. The countably infinite example of returntips
attains this bound.

## 6. Dropping the Y mark as well

In fact (1) of [returntips](returntips.md) and the countability
conclusion hold marking only C,X,X′,A,A′,B,B′. To see the uniformity
we record exactly which crease to use. Still take a common labelled
limit, now without assuming either side contact Y = A or Z = B.
Keep C = 0, a = A, b = B, i = b−a. After possibly exchanging
the ends and reversing the links, we always have

    Y = i,    Z ≠ −i,    BY coherent,    A′Z a change,
    |b·d_C| > 0,                                                       (3)

where d_C is the limiting unit displacement at C. The exchanged
alternative has Z = −i, Y ≠ i with the two roles interchanged
and uses a in the last test.

* If there is a side contact it is unique by double334. Take
  Z = B by exchange. Sections 1–4 in the opposite reading give
  (3), with absolute product 1/2.
* With neither side contact, a regular back y ≠ A and z ≠ B
  is impossible by [middle334 §6](middle334.md#6-the-regular-back-with-one-missing-face).
  The orders from ends334 §§2–4 there use the front hinges
  and the back at C. The final rays use CA′Z, XBY, XBA and
  their exchanged versions. None needs a match of x with x′.
* Take y = A by exchange. [Ends334 §§5–6](ends334.md#5-a-back-contact-requires-a-flat-angle)
  use the back triangle at B and only the local spokes at A′.
  They give Y = i, positive comparisons through BY, and changes
  on A′Z, A′C and Cz. Here Z = z is nonhorizontal, so Z ≠ −i.
  The strict product is [flat334 §2](flat334.md#2-the-central-order-and-a-strict-sign).
  That argument uses X,C,W,B and the normal tests at C, before
  introducing any common back bearing.

These two sets of possible limits are separated. For (3) the
nonhorizontal Z has height of magnitude at least h√(8/9) in
the last case by ends334, and in the first case Z = b. Thus
|Z+i| is bounded away from zero. Likewise |Y−i| is bounded away
from zero on the exchanged set.

Partition the free coordinates into sufficiently small fixed
cells as in §5, splitting also by |Y−i| < 1/4 or its complement.
For close pairs in the first class use BY. Its two tips C,X
are marked. Both crease endpoints have displacement bounded by
a fixed multiple of |C_Q−C_P| by [ends334 §1](ends334.md#1-use-both-ends)
on this coherent fold. The lemma applies in either internal order
after reversing the naming of the copies if needed. The order
is fixed in the single contact by uniform334 §5 in the exchanged
reading and in the remaining case by flat334 §2. Also
|C_Q−C_P| is bounded by a fixed multiple of |b·(C_Q−C_P)| by (3).
These constants and the comparison signs hold for sufficiently
small η and cell diameter by the same subsequence argument as
in §5. In the other class use A′Z and a. The proof of §5 now
gives the same upper bound with seven marks, and discreteness
uses the changing crease in each class.

In particular, even without fixing positions, for some ε > 0
any disjoint family satisfying just

    max(|A′−A|, |B′−B|, |X′−X|) ≤ ε

in every copy is at most countable. For sufficiently small ε
any pair also within ε across all vertices must have a change
at BY or A′Z. Otherwise pass to a common limit after translation,
use [force334](force334.md) to obtain X = C, and apply (3) or its
exchange. At a fixed embedded copy both hinges are open. The
neighborhood argument of §5 gives discreteness again.
