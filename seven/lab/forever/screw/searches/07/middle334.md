# Seven 07 · Three stars exclude every middle contact in 334

1 January 2027 · Draft for independent review · [Exact checks](middle334.py)

**The flat reversal cannot occur on B,C,A′ alone.** Compare the
A′ end of one copy to the B end of the other. Two transverse cuts
put a face of the second copy between two faces of the first that
meet at a crease. This forces a corner to move against a strict
inequality from the actual bars at B,C,Y.

As a consequence, on the [17 faces of three334 §1](three334.md#1-the-smaller-patch-and-the-claim)
there is ε > 0 excluding two disjoint embedded unit copies under
these tests alone.

* In the first copy each primed vertex is within ε of its namesake
  and |X−C| ≤ ε.
* At every vertex the copies agree within ε.

There is no opening bound or extra side contact hypothesis. This
gives no numerical ε. The case X ≠ C in the limit on three stars
remains open.

## 1. Which reductions still work

Otherwise send ε to zero, translate and take a common labelled
limit. As always equal positions in the limit impose no extra
incidences. The complete links are cyclically

    B    C  Y  X  A  x  N  y
    C    A′ Z  W  Y  B  y  z
    A′   B′ X′ Z  C  z  M  x′.

We have X = X′ = C. By [three334](three334.md) we may assume
Y ≠ A and Z ≠ B. Put

    C = 0,     A′ = A = a,     B = B′ = b,     h = √3/2,    k = (a × b)/h,
    Z = p = (1+r)a/2 − r b + h s k,    Y = q = (1+t)b/2 − t a + h u k,
    r²+s² = t²+u² = 1.

The first two projection tests of [angle334 §1](angle334.md#1-a-projection-using-a-whole-face)
give r,t ≥ 0. Across BY the edges from X and C go to A and A′.
Across A′Z the edges from X′ and C go to B′ and B. We do **not**
use a triangle XAZ on the first lift.

If y ≠ A and z ≠ B, §6 below gives the regular back exclusion.
Otherwise exchange the ends and reverse the link orders as
necessary to take y = A. [Ends334 §§5–6](ends334.md#5-a-back-contact-requires-a-flat-angle)
apply from this point. Section 5 uses just the B star and its
exchange at A′. Section 6 uses the shared C, both those stars
and the four faces in its (7). In particular the k test there
uses A′B′X′. We obtain, after choosing handedness,

    q = b−a,     Z = z = p,      0 ≤ r ≤ 1/3,      s = √(1−r²),
    m = (a × p)/h.

The comparisons change at all three edges A′Z, A′C, Cz. We now
exclude exactly this flat reversal without either outer star.

## 2. A strict product at C

Write displacements from copy 1 to copy 2, positive on CA′Z.
By [flat334 §§2–3](flat334.md#2-the-central-order-and-a-strict-sign)
the seven comparisons at B and the front four at C are positive.
Those sections use the central C and B with their own spokes.
They give the strict product toward B at C (negative), and the
following triangle at B. Set

    i = a−b,    f = −(a+b)/(2h),    δ = arccos(1/3),
    j = x−b = i/2 + h(f cos α + k sin α),
    l = N−b = i/2 + h(f cos θ + k sin θ),
    δ ≤ α ≤ 2π,     θ = α−δ,     det(i,j,l) > 0.

Normalize displacements on C,B,Y by their largest length and
take limits V. Then V_C survives by [ends334 §1](ends334.md#1-use-both-ends)
on BY with tip C. Indeed X is below C along k in each copy by
flat334 §2, and both comparisons on BY are positive. Put

    Q = −b·V_C = −b·V_B > 0,      R = i·V_B,      P = a·V_C.

We claim

    P ≥ 2R−3Q ≥ R/2 > 0.                                             (1)

At B the three oriented normals on BAx, BxN, BNy are positive
multiples of the dual basis of i,j,l in cyclic order. Hence V_B
is a nonzero nonnegative combination of i,j,l and R > 0. It is
horizontal by the opposed tests on BY. Thus f·V_B ≤ 0. Indeed
in the horizontal combination, when the two sines have the same
strict sign both corresponding coefficients vanish. For
π ≤ α ≤ π+δ both cosines are nonpositive. At the remaining
endpoints α = δ, 2π the direction is i by flat334 §3.
Consequently Q ≤ R/2 since b = −i/2 − h f.

At Y the same opposed tests give horizontality. The CWY normal
is −D(a+b)/2 + h(1+2J)k with D > 0 in flat334 §2. Its corner
test at Y gives (a+b)·V_Y ≤ 0. By the BY and CY bars,

    a·V_Y = R−Q,       (b−a)·V_Y = −Q−P.

Twice the first plus the second gives 2R−3Q−P ≤ 0, proving (1).

## 3. Two exceptional exits

Consider the four consecutive faces listed by incidence

    F₀ = X′A′Z,     F₁ = CA′Z,     F₂ = CzA′,     F₃ = Cyz.

They tend to the same triangle. Within either copy their heights
along m are strictly monotone in this order, in one direction
or the other, by the [crossing test](../../paths.md#three-consecutive-faces)
on the two triples. The order at each hinge fixes the sign of
the asymptotically normal difference of its opposite tips.

If α = 2π then x′ = C. The bars to A′,z,x′ make M a regular
apex over 0,a,p. Read height toward M, on whichever side it lies.
If z is below Z then zM pierces CA′Z. Otherwise y is above A′
by monotonicity, and A′M pierces Cyz. Both follow by the
[centroid test](both334.md#3-an-edge-crossing-at-the-tetrahedron)
using the tip separation at that hinge alone.

If θ = 0 then N = C and x is the regular apex **above** ABC by
det(i,j,l) > 0. Thus N is above C across By, since otherwise
Nx pierces CBy by the same test. But then NB pierces CZW by
the positive combination in flat334 §2. In that calculation
replace X by N, since only the direction +k of the normalized
difference from C and the edge toward B are needed.

## 4. Comparing the ends of different copies

Now 0 < θ < α < 2π. Put G₀ = A′B′X′ and G₃ = CBy. Superscripts
denote copies. Inequalities between G faces use heights along k,
and those between F faces use m. For all sufficiently late pairs,

    G₀¹ < G₃²,        F₀¹ > F₃².                                     (2)

First cut a small transverse disk at the midpoint of the limiting
AB. In copy 1 follow G₀ through A′B′ to A′B′x′. In copy 2 follow
G₃ through By to ByN. In the plane with axes f,k the two exits
toward C are at bearing zero in the limit. The other two exits
are toward N at θ and toward x′ at α. Since the two strands are
disjoint, the exits near zero must be in the order G₀¹,G₃² in
increasing angle, to avoid alternating ends. This proves the
first inequality.

Next cut at the midpoint of limiting CA, measuring bearings about
a from b toward k. Follow G₀¹ through A′X′ to F₀¹, and G₃²
through Cy to F₃². At the b bearing the increasing transverse
direction is k. At the p bearing it is m. The order near b
was just proved, so near p it must reverse. This gives the
second inequality.

In each cut take the radius small and fixed. Each triangle leg
exits once since its segment goes from the approaching hinge
to outside the disk. At a double exit use a short chord normal
to the limiting ray. Its points project to a common interior
point of the limiting face, so the order is the graph order.
This is the [transverse disk test of uniform334 §6](uniform334.md#6-two-transverse-disks-force-opposite-orders).
It does not compare the speeds of approach of different edges.

The crucial consequence is

    F₁¹ < F₃² < F₀¹.                                                  (3)

Indeed F₁,F₂,F₃ have limiting unit normals m,−m,m and
comparison signs +,−,+ respectively. Thus F₂ and F₃ in copy 2
are higher along m than their respective matches.
At the Cz fold the two intervals
of heights cannot nest by those comparisons or interlace by
noncrossing. Thus F₂¹ < F₃². Here one may cut at the limiting
Cz midpoint, where the two legs of each joined strand exit near
the same bearing toward a. In the CA disk F₁¹ and F₂¹ join
each other, while F₃² escapes to the b bearing. It cannot lie
between them at the p exit. This proves (3).

## 5. What fits inside the crease

Let d = y₂−A′₁ in the actual pairs, D = |d| > 0, and take a
subsequential limit v of d/D. The [corner estimate](../../hinges.md#1-moving-in-from-a-corner)
applies to any two faces with the same limiting triangle, matching
corners by position. Apply it at a in both comparisons of (3),
and to the G faces in (2). Thus

    m·v = 0,       k·v ≥ 0.

There is a further restriction from the **edge** A′₁Z₁ where the
two bounding faces in (3) meet. Orthogonally project onto the
plane of a,p. No point interior to this projected edge can be
interior to the projection of F₃². Indeed both F₀¹ and F₁¹
project on the same side of the edge, toward 0. Approach such
a point from that side in the common projected interiors.
The strict orders (3) hold throughout by convexity of the overlaps
and disjointness. In the limit at the edge they force F₃² to meet
the actual crease.

Consequently

    (a+p)·v ≤ 0.                                                       (4)

Here a+p is perpendicular to p−a and points out of the triangle.
To see the sign, let η tend to zero bounding all position errors
from the common limit. Compare points a fraction λ = D/√(D+η)
along the projected edges A′₁Z₁ and y₂z₂ respectively. The
second minus the first is D(v+o(1)), since λη = o(D) and v
lies in this plane. If (4) failed, the first point would lie
strictly on the inward side of the second edge. It would be
interior to the projection of F₃² because λ tends to zero
but λ/D tends to infinity, leaving clearance from both other
sides. This is the forbidden overlap.

Write v = ξ a + ω p. Then hs ω ≥ 0 and ξ+ω ≤ 0, so

    a·v = ξ + ω/2 < 0                                                 (5)

by unit length. To compare this with (1) we must still account
for the separation of the two tips **within** copy 1. Write
T for the largest displacement length on C,B,Y in §2. Set

    L = max(T, |y₂−y₁|, |y₁−A′₁|).

Across C₁z₁ the difference y₁−A′₁ is asymptotically normal
by the two bars. Take limits on this common scale, writing

    T/L → τ,    (y₂−y₁)/L → U,    (y₁−A′₁)/L → μ m,    D/L → κ.
    κ v = U + μ m.

The bars Cy and By give a·U = τP and i·U = τR. Taking the a
product in the last vector equation gives κ = τ = 0 by (1),(5).
Now U is vertical by both bars but parallel to m, which is
nonvertical since s > 0. Thus U = 0 and μ = 0, contradicting
the definition of L. This excludes the reversal.

## 6. The regular back with one missing face

It remains to justify the reduction when y ≠ A and z ≠ B.
Read [ends334 §§2–4](ends334.md#2-the-central-c-when-neither-back-tip-returns)
through (6) and the strict sine tests. We already assume X = C.
The hinge orders there use the B and A′ links and the faces at
their common C. The endpoint tests on the AB lifts use BXA and
A′B′X′. The only input needed from angle334 §1 for those steps
is r,t ≥ 0. Thus in each copy, writing D = (b × q)/h, we have

    (X−C)/|X−C| → D,      s,u > 0,      Δ = su/2 − rt > 0.

For the last crossing we must replace the two-sided whole-face
test of angle334 §1. We know the sign of the tip difference now,
so one whole face suffices. In the basis b,q,D write

    a = (1+t)b/2 − t q + h u D,        p = I b + J q + h H D,
    J = su − t(1+r)/2,      I = (1−3r)/4 − J/2,
    H = u(1+r)/2 + t s > 0,      Δ = (1+t)J/2 + t I.

If J > 0 take the ray from C toward a + λ p for λ just above
t/J. Its b coefficient starts at Δ/J > 0, its q coefficient
becomes positive and its D coefficient is positive. Thus the
actual triangle CA′Z meets XBY. In units |X−C| divide the ray
by its D coefficient to get the intersection. The three directions
are independent and all three parameters strictly positive, so
this persists with the actual edges. The parameters shrink to
zero in original units.

If J ≤ 0 then t > 0. Use

    p = −(J/t) a + (Δ/t) b + (h s/t) D.

For J < 0 the edge CZ hits XBA in the same way. At J = 0 use
both XBA and XBY as in [angle334 §2](angle334.md#2-order-and-the-boundary-of-the-projection).
Now det(p,b,a) = −t det(p,b,q) ≠ 0, so the two systems have
opposite determinant signs. In the actual systems the coefficient
of the third vertex has the same Cramer numerator since XB is
shared. In one system that coefficient is nonnegative while
the other two parameters stay strictly positive. Even a hit on
XB contradicts embedding. No face XAZ was used.

This exhausts the limiting cases and proves the claimed uniform
exclusion. Run `python3 -BS middle334.py` for the incidences,
disk orders, normal and bar identities, projected cone and ray
formulas. The passage to the limit and the crossings are analytic.
