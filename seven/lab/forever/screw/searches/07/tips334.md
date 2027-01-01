# Seven 07 · Neither end can take both tips of BC on three stars

1 January 2027 · Draft for independent review · [Exact checks](tips334.py)

**The 17 faces of [three334 §1](three334.md#1-the-smaller-patch-and-the-claim)
exclude Y = y = A in a common limit.** By exchange they also
exclude Z = z = B. This holds with arbitrarily small openings and
arbitrarily unequal displacement speeds. In particular there is
a fixed ε > 0 for which the matches of three334 §1 and
max(|Y−A|, |y−A|) ≤ ε in the first copy are impossible. Otherwise
translate and take a common limit as ε tends to zero. We give
no numerical tolerance.

Here are the actual cyclic links in the two disjoint embedded
unit copies. Primes label distinct vertices of the domain.
Face names indicate incidence. Read orientations from these links.

    B    C  Y  X  A  x  N  y
    C    A′ Z  W  Y  B  y  z
    A′   B′ X′ Z  C  z  M  x′

Use the limiting matches A′ = A, B′ = B, X′ = X, x′ = x.
Assume Y = y = A. We can take X ≠ C by [three334](three334.md)
and Z ≠ B by [double334](double334.md). The rest of this
argument is independent of those exclusions.

## 1. The two small triangles

Use the frame of [seam334 §1](seam334.md#1-two-readings-of-ab).

    A = 0,   B = (1,0,0),   f = (0,1,0),   k = (0,0,1),
    h = √3/2,   C = B/2 + h f,   D = h B − f/2,
    P(v) = B/2 + h(f cos v + k sin v),
    R(v) = C/2 + h(D cos v + k sin v).

At A′ the front three B′,X′,Z,C are regular. Choose handedness
as in [motion §2](motion.md#2-a-three-sector-corner-forces-radial-motion).
Then

    X = P(T),    Z = R(S),    0 < T,S < π,
    t = tan(T/2),     tan(S/2) = 2/t.

Write δ = arccos(1/3). Since Y = y = A in the limit, there are
two equilateral spherical triangles in the links. Write

    B    i = −B,   j = x−B,   l = N−B,   e = C−B,
         σ = sign det(i,j,l),   x = P(α),   N = P(θ),   θ = α−σδ,
    C    a = −C,   p = Z−C,   w = W−C,   b = B−C,
         τ = sign det(a,p,w),   W = R(F),   F = S+τδ,    z = R(β).

Angles here are modulo 2π. Use representatives in [0,2π)
when comparing bearings. The two turn formulas follow from
pairwise products 1/2 and the oriented transverse bases f,k
and D,k. Neither turn can cross bearing zero strictly. At B
the arc jl would cross the interior of ie in the link, as
in [double334 §4](double334.md#4-a-full-chord-between-the-exits).
At C the identical argument uses pw and ab. In fact, at **any**
strict intermediate bearing on the short turn a normalized
positive combination of the two spokes has axial product > 1/2.
The arc thus crosses the radial arc of length π/3 transversely,
which would persist in an embedded approximant.

Use the [comparison rules](tetra244.md#1-which-tips) on a common
subsequence. A change needs a shut hinge and an adjacent change
at each complete end. Three shut edges of one face are impossible.
Take the subtraction positive on CYB. Use d for individual unit
displacement limits and V after dividing on a specified set by
the largest displacement there. Normal tests apply to both.
Only V is used across bars.

Whenever the three B triangle faces BAx, BxN, BNy are positive,
d_B belongs to σ times the nonnegative cone on i,j,l. The
oriented normals give the dual basis up to a common signed factor.
Likewise positive CA′Z, CZW, CWY put d_C in τ times the cone on
a,p,w. In particular the signs of i·d_B and a·d_C are then
strictly σ and τ.

The hinges CZ,CW,A′X′,A′Z are open. So the three C triangle
comparisons agree with all three A′ front comparisons. CA′ cannot
change. It would require z = Z and an adjacent change at A′z,
thus M = C. But Cz is already shut, giving three shut edges
of CzA′. In particular CzA′ always has the front sign.

## 2. A balance that fixes the turn at C

**We have τ = +1, even if we drop y = A.** Only the five faces
A′B′X′, A′X′Z, CA′Z, CZW, CWY are needed for this step. Retain
A′ = Y = 0, B′ = B, the regular front at A′ with the same frame
and the C triangle. All four intervening hinges are open. For
example, across CZ the tips A′ and W have distance one in the
limit, and across CW so do Z and Y. Temporarily make these
comparisons positive, reversing the subtraction if necessary.

Suppose τ = −1. The C cone now has generators C, C−Z, C−W.
Their products with C are 1, 1/2, 1/2. Hence C·d_A′ ≥ 0
by the actual CA′ bar. By [motion (3)](motion.md#2-a-three-sector-corner-forces-radial-motion)
at the C end of the A′ fan, t² ≥ 2. For g₁,g₂,g₃ the products
of d_A′ with its three oriented **unit** normals in order, put
u = C+Z. Direct substitution in the same fan formulas gives

    u·d_A′ = −√3/(4t) [(t²+4)g₁ + (t²−2)g₂ + 2g₃] < 0.              (1)

At t² = 2 the sole possible equality would use g₂ alone, giving
C·d_A′ < 0. The three products determine the direction.

But the C cone generators have products 3/2, 0, 1/2 with u.
At Z both n₃ = Z × C / h and n₄ = (Z−C) × (W−C) / h give
nonnegative tests. For τ = −1 we have

    3 n₄ + n₃ = 2h sin δ (C+Z).

Indeed n₄ is perpendicular to Z−C, with n₄·C = h sin δ
and n₄·n₃ = −1/3. Thus u has nonnegative product with
the motion at **both** C and Z.

Normalize on A′,C,Z. The three bars give the exact balance

    2u·V_A′ = u·(V_C + V_Z).                                         (2)

To see it, replace C·V_A′ and Z·V_A′ by C·V_C and Z·V_Z,
then use (C−Z)·(V_C−V_Z) = 0. By (1) we must have V_A′ = 0.
Then V_C vanishes by the CA′ bar and its strict C product.
Both C and Z products at Z now vanish, and the n₃,n₄ tests
kill the last component. This contradicts the normalization.

## 3. The sign on BC

Restore y = A and take CYB positive. Since τ = +1, we have
0 < F = S+δ < 2π, so W ≠ B. If BC changes, BY is open
and hence By must change, forcing N = C. At C the hinge CY
is open, so Cy must change too, forcing z = B. That would
shut all three edges of CBy. Thus BC keeps its comparison.

Both d_B and d_C are now horizontal by the opposite normals
at BC. All six triangle faces are positive. Indeed By cannot
change alone since BN is open, and Bx is open too. CY cannot
change alone since CW is open. Whenever z ≠ B, Cy is open,
so Cz keeps its comparison too, since CA′ is unchanged.

## 4. Which tip is higher

We spell out the order at B since no fourth star controls it.
When x ≠ X, BA and BY are open and BX cannot change alone.
The opposed normals at BX and horizontality give

    d_B = σ i

since sin T > 0. If x = C, N is a tetrahedral apex, above
for σ negative and below for σ positive. The edge yN forces
y above Y in the first case and below in the second by the
centroid test. Both contradict the [directional test](double334.md#2-the-motion-at-c-and-the-order-of-three-faces)
on y,C,Y at B. Indeed y above Y in both copies requires
(i−e/2)·d_B ≥ 0, and y below Y requires ≤ 0. So x ≠ C.

For α ≠ T we also have

    α < T   if σ = +1,        α > T   if σ = −1.                        (3)

Use a transverse disk at the limiting midpoint of AB as in
[double334 §4](double334.md#4-a-full-chord-between-the-exits).
The BY strand joins bearings 0,T and BA joins T,α. At the
double exit T the BA leg comes first in increasing angle if
α < T, and last if α > T, by nonalternation. Thus BYX is
higher than BXA along n = (B × X)/h in the first case, lower
in the second. Its oriented normal is −h n. The directional
test on Y,X,A at B now gives nonnegative and nonpositive
products respectively with i−(X−B)/2. This proves (3).

The order of y and Y is the same in both copies. Indeed for
N ≠ C the bearings θ and T are distinct by (3) and no wrap
in §1 (also when α = T). At the same disk the two strands
BY and By join bearing zero to T and θ respectively. Their
order at zero is fixed by these distinct exits. This reads the
actual height order since disjoint graphs retain their order up
to a transverse cut in the interior of the common limiting face.
For N = C, x is an apex, so Nx fixes the order of N and C
across By, and the [monotone triple](../../paths.md#three-consecutive-faces) BNy,ByC,BCY fixes the order
of y and Y.

At C the products of a−b/2 with a,p,w are 3/4, (1−b·p)/2,
(1−b·w)/2, all strictly positive. Hence y **must be higher**
than Y by the directional test on Y,B,y. At B this requires
σ positive. Indeed i−e/2 has the same strict products on the
B triangle unless N = C, and in that case Nx forces N above
C, so x is the upper apex and σ positive directly. We have proved

    δ ≤ α ≤ T,       θ = α−δ,       d_B = i.                            (4)

For the direction when α = T, horizontality kills both j,l
if θ > 0. If θ = 0 it kills j. Since BNy is higher than ByC
along its own normal h k, the directional test on N,y,C
gives (e−i/2)·d_B ≤ 0, killing the e coefficient too.

## 5. Two horizontal exits

The BC bar with (4) requires b·d_C ≤ 0 since e·d_B = 1/2.
For nonhorizontal z the opposed tests at BC and Cz put d_C
on the common line of their planes, parallel to a. Then
a·d_C > 0 forces d_C = a, contradicting b·a = 1/2.
There are just two horizontal cases.

**z = B.** Now N ≠ C by nonbranching at CBy. The four faces
CYB,CBy,Cyz,CzA′ increase in height in that order. This uses
y higher than Y, then two monotone triples, even if Cy and Cz
change comparisons.

At A′ the limiting link splits into B,X,Z,C,B and B,M,x,B.
All signs are positive since A′z,A′M,A′x′ are open and A′B′
cannot change alone. Apply the argument of [axial334 §2](axial334.md#2-if-z--b-then-α--0)
at this star. The strictly convex quadrilateral and triangle
are in a common hemisphere. Their signed cones must contain the
same nonzero direction, so both polygons run clockwise. Interior
overlap would give winding number two, impossible in a limit of
simple links. At B the quadrilateral occupies (0,T), excluding
0 < α < T. Thus α = T by (4). Since det(B,M,x) < 0, the bearing
of M is T+δ < 2π.

In the AB disk take the strands BY, By, A′z. Their exits near
C occur in that order by the four heights above. Their other
exits have respective bearings T, T−δ, T+δ, all nonzero.
They would have to occur in reverse order. This is impossible.

**z = C−B.** Here Cz keeps its sign. Since d_C is horizontal
in the positive cone on a,p,w and b·d_C ≤ 0, we need
F = S+δ ≥ π. Otherwise both p,w have positive height. But
F > π would make the radial arc from a to z−C cross pw by §1.
Thus S = T = π−δ.

If α < T, the [flat back argument of axial334 §4](axial334.md#the-flat-back-angle)
applies at A′ alone. In detail, CzA′ gives k·d_A′ ≥ 0.
The positive A′B′X′ and A′x′B′ tests give
(k·d_A′) cot α ≤ f·d_A′ ≤ (k·d_A′) cot T. Hence both components
vanish and CA′Z forces d_A′ = −B. All back tests used here
are positive since M ≠ B and z ≠ x, with A′C unchanged.
Writing M in the B,f,k axes, the two tests on A′zM and A′Mx′
give M₃ ≤ 0 and M₃ cos α ≥ M₂ sin α. But M₂ = (1+M₁)/(2h) > 0
by M·z = 1/2 and M ≠ −B. Thus cos α < 0, contradicting M·x = 1/2.

Finally α = T. Now x = X, z·X = −1/2 and M = z+X by the
two unit distances and |M| = 1. Again M ≠ B and z ≠ x, so
the A′ back signs agree and A′B′ cannot change alone.
Its opposed tests give d_A′ = −ρ B + v X. The A′X′Z test
gives ρ ≥ 0, whereas A′Mx′ requires ρ n·M ≥ 0. Since
n·M = −h sin T < 0, we get ρ = 0. The CzA′ test gives d_A′ = X.

Normalize on A′,B,C,y,z. Both A′ and y are joined to C and z.
The four bars give equal products of V_A′ and V_y with C and
with z = C−B. Hence by By,

    B·V_A′ = B·V_y = B·V_B.

The two ends have opposite strict signs on their individual scales
since B·X = 1/2 and d_B = −B. Thus both vanish. The CA′ bar
kills V_C since a·d_C > 0. Now V_z vanishes by its bars to C,A′
and the opposed normals at Cz. Only a vertical V_y remains.
ByC requires k·V_y ≤ 0 and BNy requires
cos θ k·V_y ≥ 0. But θ = π−2δ has cosine 7/9.
This kills the last vector, a contradiction.

Run `python3 -BS tips334.py` here for incidences, changes, the
normal and bar identities, disk orders and both flat endpoints.
The crossing, compactness and directional arguments are analytic.
