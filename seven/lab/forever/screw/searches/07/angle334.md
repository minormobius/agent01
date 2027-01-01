# Seven 07 · A middle contact distinguishes the two ends of 334

1 January 2027 · Draft for independent review · [Exact checks](angle334.py)

Use the four lifted stars of [lift §4](lift.md#4-a-finite-exclusion-for-approximate-returns)
without clearance. Pass to a common limit of disjoint embedded unit
pairs with both errors tending to zero. By [axial334](axial334.md)
the front tip X of AB lands on C. Here assume

    X = C,     Y ≠ A,     Z ≠ B.

The projections in §1 work with arbitrary back tips. For the main
result assume **Y,Z lie strictly on one side of ABC and y,z strictly
on the other**. With the path in the order A,B,C,A′, the angles S,V
at CA,CB measured from the rim triangle toward Z,Y must satisfy

    0 < t = −cos V ≤ 1/3,    r = −cos S ≥ √((1−t²)/(1+3t²)) ≥ √(2/3).   (1)

In particular the side with the larger angle is prescribed. Completing
the next star B′ with the same matches is impossible under these
side assumptions. The four-star case in (1) remains open.

## 1. A projection using a whole face

Use [regular334 §1](regular334.md#1-the-rim-signs) for the links

    A     B X Z C z M x
    B     C Y X A x N y
    C     A Z W Y B y z.

The A row applies twice. Use X for the actual tip at the first AB,
C for the central vertex, and X′ for the front tip at A′B′. Denote
the outer C at the first A by C₀. In formulas for limiting positions
put C = 0 and write

    a = A,  b = B,  h = √3/2,  k = (a × b)/h,
    p = Z = (1−c)a/2 + c b + h s k,    (c,s) = (cos S,sin S),
    q = Y = d a + (1−d)b/2 + h u k,    (d,u) = (cos V,sin V),
    m = (a × p)/h,   D = (b × q)/h,   Δ = m·D = su/2 − cd.

Allow either sign of either sine here. Necessarily

    c,d ≤ 0,    8 p·q = 1+3c+3d−3cd+6su ≥ −4,
    Δ > 0    implies    J = su + d(1−c)/2 ≤ 0.                        (2)

Indeed W is a common unit spoke with products 1/2 against p,q,
giving the second bound by Cauchy on p+q. Across BY the two tips
X,C each have a ray toward a. Across A′Z the tips X′,C each have
a ray toward b. Normalize the first tip difference X−C in one copy.
Its subsequential limit is ±D by the two equal lengths to B,Y.
In the basis b,q,D we have

    a = (1−d)b/2 + d q + h u D,
    p = I b + J q + h (u(1−c)/2 − d s) D,    I = (1+3c)/4 − J/2.

If 0 < d < 1 the ray from one of the tips toward a pierces the
opposite BY face. In units of |X−C| one starts at ±D relative
to the other tip, choosing the sign opposite the normal component
of the ray. The intersection has both face coefficients and the
ray parameter strictly positive. The three directions are independent,
so the intersection persists before passage to the limit and lies
on the finite triangles. This is [back334 §3](back334.md#3-a-test-from-the-two-spokes-toward-b).
The same test at A′Z gives c ≤ 0.

Now **both** X and C carry a whole triangle toward a,p, using
different lifts. The determinant of their projected rays in b,q
coordinates is (1−d)J/2 − d I = Δ. If Δ,J > 0, the ray toward
a + λp with λ just above −d/J has both coefficients positive.
Here u ≠ 0 since su > 0, so we can also avoid a zero normal
component. The same piercing works, proving (2).

## 2. Order and the boundary of the projection

From now on choose handedness so s,u > 0 and the back angles
are −β,−γ with 0 < β,γ < π on CA,CB. The regular back three gives
tan(β/2) tan(γ/2) = 2 by [motion §2](motion.md#2-a-three-sector-corner-forces-radial-motion).

In each copy the normalized differences satisfy

    X−C → D,      X−C₀ → −m,      X′−C → −m.                          (3)

Here and only here each arrow divides the difference by its own
length first. In the spherical link at B look in a small disk about
the spoke toward C. The strands from A through X to Y and from y
through C to Y must have nonalternating exits. In increasing bearing
the distinct directions are A at 0, Y at V, y at 2π−γ. Thus the
X exit toward Y precedes the C exit toward Y. The increasing tangent
at V is −D. Since the difference has limiting direction ±D, the sign
is as claimed. As in [both334 §1](both334.md#1-two-disks-at-the-first-ab),
cut the disk transversely near the Y exit. The starting difference
is asymptotically transverse, and the graph slopes along the two
outgoing arcs tend to zero. Disjointness preserves their order
to the cut even at arbitrarily small separations. At either A
use B,Z,z at 0,S,2π−β with increasing tangent m at S.

We claim **Δ ≤ 0**. Otherwise J ≤ 0 by (2), so d < 0. Use

    p = (J/d) a − (Δ/d) b − (h s/d) D.

For J < 0 the ray from C toward p hits the interior of XAB by
(3), rescaling as in §1. For J = 0 the limiting intersection is
on XB with strictly positive ray and edge parameters. Use both
faces XBA and XBY. The two linear systems for intersection have
nonzero determinants of opposite signs since

    det(p,b,a) = d det(p,b,q),     det(p,b,q) ≠ 0.

On the actual triangles the coefficients of the third vertices
A,Y have the same Cramer numerator because the edge XB is shared.
Thus one coefficient is nonnegative. The other two parameters
stay strictly positive, and the face coefficients sum to less
than one in the original scale. Even an exact hit on XB is
forbidden since the ray starts at C along CZ. This proves the
claim, including the boundary bearing.

In particular r,t are strictly positive and

    (1−r²)(1−t²) ≤ 4r²t².                                            (4)

## 3. A comparison on five actual vertices

Choose positive face comparisons on ABX. These continue through
the front threes at A,B and the front four at C and through the
back three at C. Indeed AX,BX are open. The shut hinges AZ,BY
cannot change sign in isolation since the adjacent rim hinges
are open by the opposite sides. At C the internal front hinges
are open since a·q,b·p ≤ 1/4 exclude W = A,B and p = q would
require b·p = 1/2. Use [tetra244 §1](tetra244.md#1-which-tips)
for these sign rules. No sign on ABx is used.

Divide the differences between copies on **A,B,X,C,Y** by the
largest of their lengths and take limits U with maximum norm one.
Only use bars with both endpoints present. Their linear equations
follow by subtraction of squared lengths. Use the weak normal
tests at these vertices also on incident faces with other endpoints,
by the individual corner estimate of [motion §1](motion.md#1-two-comparison-rules).
Put

    P = −a·U_C,    Q = −b·U_C = −b·U_B,    L = −a·U_X = −a·U_A.

The bars to B,Y give U_X−U_C parallel to D and the comparisons
on BYX,BCY give opposite signs along D. Hence

    U_X = U_C + λD,     λ ≥ 0,     L = P − h u λ ≤ P.                  (5)

At A the two opposed normal tests on X,Z,C₀ give

    U_A = −L a + μ(p−a/2),       μ ≥ 0,      μ ≥ 2L.                   (6)

Indeed k·U_A ≥ 0 on ABX. The first face AXZ is higher along
its normal −h m by (3), so [shut §3](shut.md#3-a-directional-test-at-a-shut-hinge)
gives (−a−(p−a)/2)·U_A = 3L/4−3μ/8 ≤ 0. This remains true for
a zero vector. At B read C,Y,X. The first face is higher along
−h D. Thus (6) holds there with Q,b,q,ν in place of L,a,p,μ.
The bar AB gives

    0 = (b−a)·U_A + (a−b)·U_B
      = L/2 − 3rμ/4 + Q/2 − 3tν/4.                                   (7)

In particular U_C ≠ 0. Otherwise Q = 0 and L ≤ 0, so (7) forces
L = μ = ν = 0. Then λ = 0 by (5). The bars from Y to B,C force
U_Y parallel to D and the opposed tests at Y kill it too.

## 4. Bounds from the central back three

We have

    P,Q > 0,    Q ≥ (1−r)P/(2+2r),    P ≥ (1−t)Q/(2+2t).               (8)

Write G = k·U_C. The front tests against m,−D give

    P−2Q ≤ √3 G cot S,     Q−2P ≤ √3 G cot V.

The back end tests replace cot S,cot V by −cot β,−cot γ.
If G ≥ 0 the front tests give Q ≥ P/2 and P ≥ Q/2. If G < 0
write E = −√3 G. Then

    P−2Q ≤ min(r/s,cot β) E,      Q−2P ≤ cot γ E.

If cot β ≤ 0 we again have Q ≥ P/2. Otherwise put

    v = max(tan(β/2), √((1−r)/(1+r))) < 1,
    U = (1−v²)/(2v),     V₀ = (4−v²)/(4v).

Then min(r/s,cot β) = U and −cot γ ≥ V₀ by the half-angle
relation. Eliminating E yields

    (2V₀−U) Q ≥ (V₀−2U) P,       (V₀−2U)/(2V₀−U) = v²/2.

Exchanging the two bounds gives the other inequality with t.
Thus each of P,Q is at least a positive multiple of the other
with both multipliers at most 1/2. Both must be positive or
both zero. Zero would force G = 0 by the strict front cotangents
and at least one strictly negative back cotangent. This contradicts
U_C ≠ 0, proving (8).

## 5. The asymmetry

Equations (6)–(8) give

    0 ≤ (1−3r)L + (1−3t)Q.                                            (9)

Suppose r ≤ 1/3. Then (4) gives t ≥ √((1−r²)/(1+3r²)) ≥ 1−2r².
In particular

    (3t−1)(1−r) − 2(1+r)(1−3r) ≥ 2r + 6r³ > 0.

Using L ≤ P and the lower bound for Q in (8) now makes (9)
strictly negative. So r > 1/3. If t > 1/3 too, both contributions
in (7) are strictly negative or zero, with the B term strict.
This proves (1) by (4). In fact λ > 0, since for L = P the same
strict inequality with r,t exchanged would contradict (9).

Finally suppose a complete B′ is supplied as the fifth star
with the same label matches. Read B′,A′,C,B in reverse and
exchange A,B with the link orders reversed. This is another
four-star test of the same form with S,V exchanged. It requires
r ≤ 1/3, a contradiction. By compactness this gives a uniform
positive exclusion tolerance for this five-star pattern if the
signed heights of Y,Z and y,z on their respective sides stay
bounded away from zero. No fifth star is assumed in (1).

Run `python3 -BS angle334.py` here. It checks the projection,
boundary determinant, normal and bar identities and the final
polynomial bounds. Order, incidence and compactness are analytic.
