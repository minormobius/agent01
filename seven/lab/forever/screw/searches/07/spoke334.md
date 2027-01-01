# Seven 07 · A repeated spoke fixes the direction even at a shut join

1 January 2027 · Draft for independent review · [Exact checks](spoke334.py)

**The single Y = A contact on three stars requires**

    π/2 ≤ T < π,                 T ≤ α ≤ T + π.                     (1)

In particular α < T is impossible. The two bounds come from
different subsets of ten faces when α ≠ 0. We use the complete
B star to include α = 0, giving twelve faces for the second
bound then. No star at the unprimed A is needed.

Use the two disjoint embedded unit copies of
[three334 §1](three334.md#1-the-smaller-patch-and-the-claim)
with both matching errors tending to zero. Pass to a common labelled
limit after translation. The actual links in coherent order are

    B    C  Y  X  A  x  N  y
    C    A′ Z  W  Y  B  y  z
    A′   B′ X′ Z  C  z  M  x′.

Assume in the limit

    Y = A = A′,   B′ = B,   X′ = X,   X ≠ C,   Z ≠ B,   y ≠ A,   z ≠ B.

Even x′ = x is unnecessary. No lower bound on separation or on
hinge openings is used. In the frame of [side334 §1](side334.md#1-the-order-at-the-first-ab)
write

    A = 0,   B = (1,0,0),   f = (0,1,0),   k = (0,0,1),
    h = √3/2,   C = B/2 + h f,    P(v) = B/2 + h (f cos v + k sin v),
    X = P(T),   x = P(α),         0 < T < π,   0 ≤ α < 2π.

This handedness is available by the regular front B′,X′,Z,C
at A′, as in [motion §2](motion.md#2-a-three-sector-corner-forces-radial-motion).
For the second bound alone we can drop the A′ front and just
assume X off the plane of ABC. We also give two constraints
on the remaining bearings in §5.

As usual, compactness gives positive exclusion tolerances on
compact sets of forbidden frames. For example fix η > 0 and
require the first copy to be within ε of such a labelled frame
with sin T, |Z−B|, |y−A|, |z−B| and T−α all at least η.
For sufficiently small ε the second copy cannot agree with the
first within ε at every vertex. Otherwise send ε to zero and
take a common limit, translating A to zero. We give no numerical ε.

## 1. A seven-star lemma

Use **only C**. The cyclic limiting spokes, all unit, are

    a, p, w, a, b, u, r
    a = A′−C = Y−C,   p = Z−C,   w = W−C,
    b = B−C,          u = y−C,   r = z−C.

Require u ≠ a and r ≠ b. Drop every other frame assumption.
Take a subsequence and choose the subtraction positive on CYB.
Here and below we use the [comparison rules](tetra244.md#1-which-tips).
A sign change needs a shut hinge and, at a complete star, a
neighboring change. Only the two a slots can be shut, and neither
can change. All seven comparisons are positive. Write d for a
limiting **unit** displacement at an individual vertex. Each
incident oriented normal has nonnegative product with d by the
[corner estimate](../../hinges.md#1-moving-in-from-a-corner).

We claim

    d_C = ε a,       ε = sign det(a,b,u) = sign det(a,p,w).           (2)

First follow [short_returns §2](short_returns.md#2-two-parallel-edges-force-a-shut-hinge)
up through the winding argument. In brief, a,p,w is a spherical
equilateral triangle. The two distinct common neighbors b,r of
a,u imply a·u > −1/2 and b+r is a positive multiple of a+u.
All seven spokes lie in the hemisphere with pole a+λu for
max(0,−a·u) < λ < 1/2. In its central projection the triangle
and the quadrilateral a,b,u,r are strictly convex, the latter
by its intersecting diagonals. The weak normal tests put d_C
in each polygon's cone multiplied by its orientation sign.
The signs must agree by the hemisphere. The interiors cannot
overlap since winding twice would persist on nearby simple links.
Thus ε d_C projects to a or to a shared edge from a. Such an edge
has opposite traversals and equal angular lengths π/3, so its
other end q satisfies either r = p = q or w = b = q.

## 2. Order on a shared edge

In either case the two successive faces at the shut join have
spokes q,a,q in the limit. Measure height along the **first**
face normal q × a. We show in each copy that the first face
is higher for ε positive and lower for ε negative.

The order comes from an actual rim edge to a tetrahedral apex.
If one of two tips approaching q has that edge, it must be
higher **toward the apex**. Indeed the tips share the hinge
from the center to the middle spoke. Their difference becomes
normal upon normalization by the two equal-bar equations.
Put C at zero and write the limiting apex as

    L = (a+q)/3 + H m,     H = √(2/3),

with m the unit normal toward it. If the tip with the edge were
lower, scale about the other tip by the tip separation. Then

    −m + (L−q)/H = ((0−q) + (a−q))/(3H).

Both coefficients into the opposite face are strictly positive,
and the ray is transverse. The crossing persists on the actual
edge and face, which have distinct tips. The tip order gives the
same order over any fixed interior point, since the faces are
graphs with a common hinge and both extend to the same side.

* For r = p the tips in order are z,Z with middle spoke to A′.
  The second tip has the edge ZW. The apex is w since Y tends
  to A′. The sign of (p × a)·w is −ε.
* For w = b the tips in order are W,B with middle spoke to Y.
  The first tip has the edge WZ. The apex is p since A′ tends
  to Y. The sign of (w × a)·p is ε.

This proves the stated order in both cases. The
[directional test](shut.md#3-a-directional-test-at-a-shut-hinge)
for two positive comparisons now gives

    (q−a/2)·(ε d_C) ≤ 0.

The products with a,q are 0,3/4. Thus the q coefficient vanishes
in their nonnegative cone, proving (2) even at the shut join.

## 3. Excluding earlier bearings

Use C and B, with no A′ front. Set

    i = −B,   e = C−B,   L = X−B,   j = x−B,   U = y−B.

The case α = T already satisfies the second bound in (1).
Otherwise BY and BA are open since X ≠ C and X ≠ x.
Across BY the positive sign on BCY continues onto BYX.
At complete B a sign change on BX would be isolated. Thus BXA
and BAx are also positive. This works at α = 0 even when N = A.

**Reduction when α ≠ 0,T.** Just keep the seven faces at C and
BYX, BXA, BAx. To see why BX still cannot change, cut a small
disk normal to the limiting AB at its midpoint. Each copy gives
two disjoint strands

    through BY from bearing 0 to T,    through BA from T to α.

All four strands are disjoint, since even their shared edge BX
in one copy is away from this disk. Fix the disk small before
passing to late indices. Each leg exits once near its indicated
bearing. Cut the exits near T by a short chord perpendicular to
that limiting ray, keeping the center and the other exits.
At the chord the two BYX exits must form one block and the
two BXA exits another. Indeed for any choice of one strand of
each type, just one relative order avoids alternating ends
with their two distinct other exits.

Read these four heights along n = (B × X)/h. The chord measures
them over a common interior point of ABX. The order persists
to a second such chord in a small disk normal to BX at its
midpoint, toward A. The two test points are joined inside the
common projected interior by a fixed segment, and disjoint
interiors keep the graph order along it. In the second disk
each copy joins its BYX and BXA legs through BX. Nonalternation
now forces **opposite** copy orders in the two blocks.
Their oriented normals tend to −h n and h n respectively, so
the comparison signs agree as required.

The opposed normals give d_B = λ i + μ L. The BCY and BAx tests
respectively read

    h² μ sin T ≥ 0,             −h² μ sin(T−α) ≥ 0.                  (3)

In fact μ > 0. Otherwise the positive ByC test and

    det(U,e,i) = det(a,b,u)

force d_B = ε i. By (2) the products of the two directions toward
the opposite end of BC are then **both** ε/2. Divide the two
displacements by the larger of their lengths and take limits.
The bar requires the two scaled inward products to sum to zero,
but they have the same weak sign and at least one is strict.
This proves μ > 0. Now (3) gives exactly T ≤ α ≤ T+π.

## 4. No acute front

Keep only C, the two faces A′B′X′ and A′X′Z, and BYX.
Here the origin is A′ = Y in the limit. Neither unprimed A nor
x is used. Restore the front assumptions. The five-face balance of
[tips334 §2](tips334.md#2-a-balance-that-fixes-the-turn-at-c)
gives ε = +1. It uses CA′Z, CZW, CWY in addition to those
two front faces. Thus (2) fixes d_C = −C.

Normalize on B,C,Y by the largest displacement on those three
vertices and denote the limits by V. Write V_C = −c C with
c ≥ 0 and put r₀ = B·V_B. The actual bars BC,BY,CY give

    B·V_Y = r₀,                 C·V_Y = −c,
    2h f·V_B = r₀−c,            2h f·V_Y = −2c−r₀.

At **both** B and Y the faces BCY and BYX give nonnegative
products with k and with f sin T − k cos T. If T < π/2 both
displayed f products must be nonnegative. Their sum forces
c = 0 and then r₀ = 0. The k products must vanish as well,
contradicting the normalization. At T = π/2 the same bars force
c = r₀ = 0 and leave at least one positive vertical component.
This proof of the first bound in (1) also applies at x = X.

## 5. Two remaining constraints

Use the full hypotheses. In the usual transverse coordinates put

    D = h B − f/2,   D′ = −h B − f/2,
    Z = C/2 + h (D cos S + k sin S),   z = C/2 + h (D cos β + k sin β),
    y−B = e/2 + h (D′ cos v + k sin v).

Here 0 < S,v,β < π by the regular front, ε = +1 and the regular
back. Indeed det(a,b,u) = h² sin v, and for each pair of angles
(d,g) = (T,S), (v,β) the squared length of X′Z, yz respectively
minus one equals

    h² [(1−cos d)(1−cos g) − 2 sin d sin g].

Since z ≠ B, this forces sin β > 0 and
tan(T/2) tan(S/2) = tan(v/2) tan(β/2) = 2.
At a the quadrilateral occupies the sector from bearing 0 to β
in D,k, while the triangle starts at S and turns positively
through arccos(1/3). Thus β ≤ S by disjoint interiors, or **v ≥ T**.

If α > T rescale d_B to λ i + L by §3. Then

    sin T cot v − (1−cos T)/2 ≤ λ ≤ min(0, −(1+3 cos T)/2).

The lower bound is ByC. The BC bar gives the second upper bound
since d_C has strictly positive inward product. For λ ≤ 0,
the disk in §3 now has the BYX block first in increasing bearing
at T, since the circular order is 0,T,α. Thus BYX is higher
along its own normal −h n. Apply the directional test at B
to i,L,i to obtain (i−L/2)·(λ i+L) ≤ 0.

These are necessary conditions. We have not excluded the later
bearings or the coincident bearing T on three stars. Run
`python3 -BS spoke334.py` here for the incidence, order and
algebra checks. Winding, graph separation and the limit arguments
are analytic.
