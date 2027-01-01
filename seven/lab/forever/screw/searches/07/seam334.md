# Seven 07 · A shut AB cannot save a single side contact

1 January 2027 · Draft for independent review · [Exact checks](seam334.py)

Under the four lifted stars and matching hypotheses of
[side334](side334.md), with **no clearance**, we prove

    X ≠ C,   Y = A,   Z ≠ B    imply    x ≠ X.                         (1)

There is no assumption on either back contact. Thus, by the two
relabellings and [both334](both334.md), [back334](back334.md) and
[side334](side334.md), any common limit has

* X = C, or
* exactly one of Y = A and Z = B, with x ≠ X and **at least one**
  of y = A and z = B.

In particular fixed positive lower bounds on just |X−C|, |y−A|
and |z−B| give a uniform positive exclusion tolerance by compactness.
The result is qualitative and conditional on the lifted pattern.

## 1. Two readings of AB

Assume the left side of (1) and x = X. Recall the limiting links

    A     B X Z C z M x
    B     C Y X A x N y
    C     A Z W Y B y z.

Use the first actual AB with its two complete stars in §§2–3.
Use the central C with its two actual neighbors in §§4–5.
In the second test the neighbor A is the other lift in the original
naming. If we exchanged A,B and reversed the link orders, it is B
that is the other lift. We transfer limiting positions between
these tests, never comparison signs or displacements.

Use the frame of [side334 §1](side334.md#1-the-order-at-the-first-ab).
Write h = √3/2, δ = arccos(1/3) and

    A = 0,    B = (1,0,0),    C = (1/2,h,0),    k = (0,0,1),
    D = (h,−1/2,0),           D′ = (−h,−1/2,0),
    P(b) = B/2 + h (0,cos b,sin b),
    R(b) = C/2 + h (cos b D + sin b k),
    X = x = P(T),    Z = R(S),    z = R(β),    n = (B × X)/h,
    y−B = (C−B)/2 + h (cos v D′ + sin v k).

Take −π < β,v ≤ π. By [side334 §5](side334.md#5-a-bound-when-ab-shuts),

    1 ≤ t = tan(T/2) ≤ 2,     tan(S/2) = 2/t,
    π/2 ≤ T,S ≤ 2 arctan 2 < 2δ,     sin T, sin S ≥ 4/5.

Moreover X−x on the first edge, normalized in either copy, tends
to +n. We always have C·X = (1+3 cos T)/4 ≤ 1/4, so M ≠ C.
At **either** A the regular front three continues with unchanged
comparison through C,z,M. Even if Z = z, a change on AC would
be isolated at A since X ≠ C and M ≠ C. The hinge on Az is open.
We use the sign and bar rules of [tetra244 §§1–2](tetra244.md#1-which-tips).

## 2. If AB keeps its comparison

Choose positive comparisons on ABX and ABx. At B, BX cannot
change alone, as X ≠ C makes BY open. Thus BCY is positive too.
The opposite normals at the shut AB put the limiting unit
displacement directions in the forms

    d_A = −ρ B − σ X,      d_B = λ (A−B) + μ (X−B).

In fact

    ρ ≥ 0,    σ ≥ 0,    μ = 0,    λ > 0.                              (2)

The AXZ test gives ρ ≥ 0 since det(B,X,Z) = −h² sin S.
For the other signs use the [directional test](shut.md#3-a-directional-test-at-a-shut-hinge).
At A read x,B,X. The first face is higher along x × B = −h n.
Hence (X−B/2)·d_A = −h² σ ≤ 0. At B read X,A,x. The first
face is higher along (X−B) × (A−B) = h n. Thus h² μ ≤ 0.
But BCY gives h² μ sin T ≥ 0. This proves μ = 0. Now d_A has
strictly negative product toward B, so the AB bar requires
λ ≥ 0. The B direction is nonzero.

**The angle β cannot be in [0,π].** The ACz test gives

    0 ≤ det(C,z,d_A)/h²
      = −ρ sin β + σ sin T (cos β − (t/2) sin β).                      (3)

For 0 < β < π this forces σ > 0 and β ≤ S/2. First suppose
0 ≤ β ≤ S/2, including the separate possibility β = 0.
Then B·z > 1/2 since S/2 < δ. In particular M ≠ B.

Use the orthonormal directions p = (B−X/2)/h and −n transverse
to X, in that order, so p × (−n) = X. We have

    p·z > 0,    n·z = h (cos T sin β − sin T (1−cos β)/2) ≤ 0.

If n·M ≥ 0, then p·M > 0 by expanding M·z = 1/2 in these
coordinates. Indeed (M·X)(z·X) < 1/2 since M·X = 1/2 and
z ≠ X. Equality n·M = 0 would give M = B. For n·M > 0 the
projection of M on ABX is

    c B + (1−c) X/2,     c = (p·M)/h ∈ (0,1).

It is strictly interior. Thus xM pierces ABX at the first edge.
In units |X−x| about X, the ray starts at −n in the limit
and meets the opposite plane in the strictly positive cone of
A−X,B−X by the projection formula. The three directions are
independent, so solving the system in the actual copies preserves
the intersection. This is the same test as in side334 §5.

We conclude n·M < 0. The AMx comparison is positive since
M ≠ B. Its test ρ h n·M ≥ 0 forces ρ = 0. Now AzM gives
det(X,M,z) ≥ 0 since σ > 0. In the (p,−n) plane the azimuth of
M is in (0,π), that of z in [0,π/2). The determinant puts M
between B and z in azimuth. Since M and B have equal axial
components and projected lengths, M·z > B·z, impossible.

At β = π we have z = C−B. Equation (3) forces σ = 0. Again
M ≠ B and AMx requires n·M ≥ 0. But

    1/2 = M·z = −(1+cos T) M·B/2 + cos T/2 − h sin T n·M
              < (1+cos T)/2 + cos T/2 ≤ 1/2

because M ≠ −B by its product with X. This finishes the angle test.

## 3. What remains on the back

If y ≠ A and z ≠ B, the regular three at C gives
tan(v/2) tan(β/2) = 2 with finite nonzero factors. When AB
keeps its comparison, ByC is positive since BC is open, even
on a lift with an outer occurrence of C. Its product with d_B
in (2) is h² λ sin v. Thus β > 0, already excluded.

If AB changes comparison, the change must continue on Ax at A.
Indeed AX is open since Z ≠ B. Hence M = B and β = ±δ by
the unit bar Mz. With the regular back and β = −δ we have
cos v = −7/9 and sin v = −4√2/9. This gives

    (X−B)·(y−B) = −1/6 + (2/3) cos T − (√2/3) sin T < −1/2.

That is impossible because N−B is a common unit neighbor of
these two spokes, so their spherical distance is at most 2π/3.
The positive tetrahedral case is treated in §4.

If z = B, then M ≠ B, so AB keeps its comparison and the
β = 0 case of §2 applies. This also covers y = A, z = B
simultaneously. Only y = A with z ≠ B will need §5.

## 4. A balance on the actual ACz

Suppose M = B and β = δ. Work at the **central C** and the
complete A attached to it. Choose the positive sign on CAZ.
At C the next three faces CZW, CWY, CYB have this sign since
the three intervening hinges are open. In particular W ≠ B
because Z is not adjacent to B, as B·Z ≤ 1/4. At A the
comparisons on the front three, ACz and AzM are positive by §1.

First, every nonzero weak direction d at A has B·d < 0.
Suppose otherwise. By [motion (3)](motion.md#2-a-three-sector-corner-forces-radial-motion)
its vertical component is negative. Scale to d = (U B + V C)/h − k.
Then U ≥ −V/2 and the AzM test gives V ≥ −1/(2√2). The
middle front normal product satisfies

    g₂ = −1 − cos T − cos S − V sin T − U sin S
       ≤ −1/3 − V (sin T − sin S/2)
       ≤ −1/3 + 3/(10√2) < 0.

Indeed cos T + cos S = −6/(5+t²+4/t²) ≥ −2/3, and the
coefficient of −V lies in [3/10,3/5]. This contradicts g₂ ≥ 0.

Now divide the three displacements on the actual triangle ACz by
their **common maximum norm** and take a limit u_A,u_C,u_z.
Use raw normals

    L = C × z,     J = z × B,     K = (−C) × (B−C).

They correspond to ACz, AzM and CYB. The three bar equations give

    B·u_A = (2√2/3) L·u_A + (√2/6) L·(u_C+u_z)
            + (1/√2) (J·u_z + K·u_C).                               (4)

For verification, B − (2√2/3)L = (C+z)/3. The coefficients
of u_C,u_z on the right are (2z−C)/3 and (2C−z)/3, respectively.
Substitute C·u_A = C·u_C, z·u_A = z·u_z and
(C−z)·(u_C−u_z) = 0. This uses no bar from the A of this
test to the actual B.

Every summand on the right is nonnegative. Hence u_A = 0.
Also u_C = 0 since its product toward A vanishes and the three
positive comparisons around the loop A,Z,W,A put any nonzero
direction strictly to one side of that perpendicular plane.
Indeed the three spokes have mutual products 1/2 and the three
cross products are a common signed multiple of their dual basis.
Finally u_z is perpendicular to z and C by the bars, and to L
by (4). This contradicts the normalization.

## 5. A repeated y

Suppose y = A and z ≠ B. Write W = R(S±δ) and recall
N = P(T−δ) by side334 §5. Here W has unit distances from
A,C,Z and N from A,B,X. In this case sin β ≠ 0. Indeed
β = 0 was excluded by hypothesis, and β = π cannot accompany
a change on AB by §3 or unchanged order by §2.

Use the central C again. The whole link there has one comparison
sign. To see this, the hinges through the front four are open as
in §4. BC is flanked by open hinges on Y and y since W ≠ B
and z ≠ B. CA cannot change by §1, and the remaining hinge Cz
cannot change alone. Choose the sign positive.

The opposed normals at BC and Cz put the nonzero direction at C
in the intersection of the planes parallel to ABC and ACz.
Thus it is along A−C. At the actual B incident to C,
the faces BxN, BNy, ByC are positive since N ≠ C and x ≠ y.
The comparison on BAx is positive too since N ≠ A. The
three steps A,x,N,y
therefore limit to a triangle loop A,X,N,A with positive tests.
Its determinant at B is positive by N = P(T−δ). Thus the B
direction lies in the nonnegative span of its spokes, all with
strictly positive product toward A. The opposed normals at BC
also put it in the plane of ABC. Since X and N have strictly
positive heights, the direction is a positive multiple of A−B.

By the BC bar the C direction must point **away** from A.
The triangle loop A,Z,W,A at C therefore has negative determinant.
This gives W = R(S−δ).

Now Y and y are the two approaching tips across the same actual
BC. The edges YW and yN both go toward points strictly above ABC
with projections interior to ABC. Indeed S−δ and T−δ are strictly
between 0 and π/2, so the projection weights are the cosine and
two copies of half of one minus the cosine. The lower of Y,y
toward k sends its edge through the opposite face by the same
rescaling as in §2. This last contradiction proves (1).

## Replay

Run `python3 -BS seam334.py` with the controls in [NEXT.md](NEXT.md).
It checks the identities and bounds used above. Bar normalization,
sign propagation, directional order and persistence of crossings
are analytic.
