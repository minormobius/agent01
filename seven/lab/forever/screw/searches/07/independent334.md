# Seven 07 · Excluding a returning back tip with independent bearings

1 January 2027 · Draft for independent review · [Exact replay](independent334.py)

**On three stars with a regular front, y = A and z = B are each
impossible even with independent x and x′.** This holds for every
front angle, including the range s > √2 in [close334](close334.md).
The point is to use the spoke M between z and x′. Its projection
is forced to one side of the z ray. This rules out early bearings
of x′. For late bearings the only equality left by two crossing
tests forces M almost to the opposite extreme, where a sum of two
normal tests contradicts the speed at C.

## 1. Exactly which matches

Take two disjoint embedded unit copies approaching the same
labelled limit after translation. Use the 17 faces with cyclic links

    B    C  Y  X  A  x  N  y
    C    A′ Z  W  Y  B  y  z
    A′   B′ X′ Z  C  z  M  x′.

Require in the limit only A′ = A, B′ = B and X′ = X among the
prime matches. Assume X ≠ C, Y ≠ A, Z ≠ B (regular front).
By exchange suppose y = A. Use the comparison, bar and handedness
conventions of [median334 §1](median334.md#1-setting). In the frame
of [close334 §1](close334.md#1-reduction-and-the-two-returns) write

    A′ = 0,  b = B,  c = C,  h = √3/2,  k = b × c / h,  D = (b−c/2)/h,
    P(v) = b/2 + (c−b/2) cos v + h k sin v,
    R(v) = c/2 + h(D cos v + k sin v),
    X = P(T),  Z = R(S),  x = P(α),  j = x′ = P(γ),  z = R(β).

Here t = tan(T/2) > 0 and s = tan(S/2) = 2/t by the two front
fans, with T,S in (0,π). The independent bearings α,γ and the
angle β are in [0,2π).

The eight front comparisons agree. For s < √2 this uses only
[median334 §§1–3](median334.md) through (2). Its exclusion of
crossed arcs and its four-face test at coincident tips use no x
or x′. For s ≥ √2 the front joins are open since W lies on the
bisector at C. Take the comparisons positive. By
[return334 §1](return334.md#1-the-direction-at-b) the unit direction
at B is b. This argument uses only x at B and works for all s
as checked in close334 §2. Thus the direction at C tests
nonnegatively toward B by BC. Its vertical component is nonpositive
by CBy and strictly negative by median334 (2). Scaled to vertical
component −1, its two inward components U,V at CA,CB satisfy

    U,V ≤ L₀ = (s²−1)/(2s),        2U+V ≥ 0.                         (1)

In particular s ≥ 1. If z = B, use the yC crossing of close334 §1
for s > 1 and the yB crossing of return334 §2 for s = 1.
Both use X′ and Z, neither back bearing.

Suppose z ≠ B. As in [return334 §3](return334.md#3-one-return-and-the-sign-of-the-angle)
the back comparisons at C are positive. The two opposed tests
on Cz put the direction at C in the c,z plane, so sin β ≠ 0 and
U = −cot β. The two spokes to the B position give cos β ≤ 0.
Put n = c × z / h. In either copy y−A′ tends in direction to ±n.

## 2. Keeping the speeds separate

Divide the displacements between copies on A′,B,C,y,z by their
common maximum. Call the limits v with a subscript, abbreviating
v_A′ to v. Write

    τ = −k·v_C ≥ 0,     r = −c·v_C = −c·v,     r_B = (b−c)·v_C ≥ 0,
    2h r = τ(U+2V),     2h r_B = τ(2U+V),     v_B = 2r_B b.

Here v_C may vanish. The bars to C,z give v_y−v parallel to n,
and n·v_y ≤ 0 ≤ n·v. Also b·v_y = 2r_B by By. At least one of
v,v_C is nonzero. Otherwise v_B vanishes, v_y vanishes by the
bars to B,C,z, and v_z by the opposed tests and bars to C,A′.

If sin β > 0 then U ≥ 0 and n·b > 0. Thus

    0 ≤ 2r_B−r = 3τU/(2h),     2r_B ≤ b·v ≤ r,

with the last inequality strict for nonzero v by
[motion (4)](motion.md#2-a-three-sector-corner-forces-radial-motion).
Hence v = 0, both radial products vanish, τ > 0 and β = π/2.
For S > π/2 use [close334 §3](close334.md#3-positive-sine).
For S = π/2 use the final test of return334 §3. A negative n
exit of y−A′ in both copies violates the directional test at C,
and a positive one makes yz enter A′B′X′ since cos T = −3/5.

Henceforth put

    p = −cos β ≥ 0,    σ = −sin β > 0,   F = p/σ,   d = −n = σ D − p k.

Then U = −F and V ≥ 2F, so r ≥ 0. The exit order of
[return334 §4](return334.md#4-the-remaining-side-of-cz) uses only
0 < S < β < 2π and the C link. Thus y−A′ tends in direction to d
in **both** copies. At z the face zA′C is higher along n than zCy.
By [close334 (3)](close334.md#2-one-return-and-a-common-scale),

    Q = z·v ≥ (z−c)·v_C/2 = r/4 + h τ/(2σ).                          (2)

We need two bounds,

    F < .30,           2h r ≤ .97 τ  when p = 0.                     (3)

For 1 ≤ s ≤ √2 use (1) to get F ≤ L₀/2 and, at p = 0,
2h r ≤ 2L₀ τ ≤ τ/√2. For s > √2 apply [close334 §4](close334.md#4-negative-sine-and-the-middle-normals)
to the direction at C. That proof gives the first bound and, for
F = 0, the stronger expression 2h r ≤ 2τ q/(1+P₀). Evaluating
2q/(1+P₀) at the three upper corners of the table there gives
less than .963, .854, .677 respectively. These arguments apply
also for τ = 0. In particular p < .30, σ > .95 and b·z = (1−3p)/4
is positive and less than 1/2.

All comparisons at A′ are now positive. Indeed M ≠ b and j ≠ z
by b·z < 1/2, so any change with CA′ fixed would be isolated.
In fact Q > 0. If Q = 0, (2) gives v_C = 0 and r = 0, so v is
a nonzero positive multiple of n by the CzA′ test.
Write v = (−L b + J c)/h + e k. The first front test is
J ≤ cot T e. For n we would have J = σ/2 and e = p, impossible
since cot T = (s²−4)/(4s) < 1/2 by s < 3.2 (close334 §4 for
s > √2).

## 3. Which side of z can M use?

Resolve M using the unit bar to z,

    M = u c + (1−u) z/2 + w h d,          u²+w² = 1.                  (4)

We claim **u ≤ 0**. If u > 0 and w > 0, the ray A′M enters Cyz.
In fact, with the actual A′ as origin and |y−A′| as length unit,
the limiting equation M/(wh) = d + u c/(wh) + (1−u) z/(2wh)
has strictly positive coefficients. The rays M,c,z are independent.
Thus the intersection persists inside both actual simplices as
in close334 §1. All ray crossings below use the same argument.

If u > 0 and w < 0, the A′zM test fails since

    (z × M)·v = u h d·v + w(Q/2+r) < 0

by d·v ≤ 0. At u = 1 we would have M = c. In each copy the three
consecutive faces zMA′, zA′C, zCy then have strictly monotone
heights along d by the [crossing test](../../paths.md#three-consecutive-faces).
The last is above the middle by the direction of y−A′, so the
first is below the middle. Reading C,z,M at A′, the first face
A′Cz is therefore lower along its own normal −d in both copies.
[Shut §3](shut.md#3-a-directional-test-at-a-shut-hinge) requires
(c−z/2)·v ≥ 0, contradicting −r−Q/2 < 0. This proves the claim.

## 4. Early bearings

Suppose 0 ≤ γ ≤ T. Put a = c·j = (1+3 cos γ)/4. Then

    z·j = a/2 − p(1−a)/2 − 3σ sin γ/4,
    h d·j = σ(1−a)/2 − 3p sin γ/4.                                   (5)

Since j and z share the unit neighbor M on the unit sphere,
z·j ≥ −1/2. If a ≤ 0 then acos(−1/3) ≤ γ ≤ T ≤ 2 atan(2) by
s ≥ 1. Hence sin γ ≥ .8, contradicting (5) since σ > .95.

Now a > 0. By u ≤ 0, (4) and z·j ≤ a/2,

    M·j ≤ (1+3u)a/4 + |h d·j|
        ≤ a/4 + max((1−a)/2, 3p/4) < 1/2.

This contradicts the bar Mj. In particular no separate contact
argument is needed at γ = 0 or T.

## 5. Intermediate and late bearings

Recall v = (−L b + J c)/h + e k. We have

    h Q = J/2 − (1−3p)L/4 − 3σ e/4.

For e ≥ 0 we would have L ≥ −cot S e ≥ 0 and J ≤ cot T e ≤ e/2
from the front tests. This contradicts Q > 0. For the sign
argument alone scale v to e = −1. Then L ≥ F by CzA′ and

    J ≤ −cot T,        cos γ + J sin γ ≥ 0

by the two tests at b. Thus T < γ ≤ π is impossible. Put
φ = π + atan(2F). If π < γ ≤ φ we would have F > 0 and
J ≤ −cot γ ≤ −1/(2F) < −5/3, again impossible by Q > 0.
Return to the common scale.

It remains that φ < γ < 2π. For p > 0 the edge **yC** enters
A′x′B′. Indeed solve

    h d + R c = U b + V j,
    V = −p/sin γ,   R = σ/2 + V cos γ,   U = σ + (p/2) tan(γ/2).

Here U,V are local ray coefficients. We have V > 0 and R > 0
since −sin γ + 2F cos γ > 0. Also

    −F tan(γ/2) = F cot((γ−π)/2) < (1+√(1+4F²))/2 < 2.

Thus U > 0 and the determinant is nonzero by sin γ ≠ 0.

## 6. The split at p = 0

Now d = D, b = c/2 + h d and z = c/2 − h k. Write

    j = A₀ c + B₀ z + E₀ h d,
    A₀ = (1+3 cos γ+2 sin γ)/4,   B₀ = −sin γ > 0,   E₀ = (1−cos γ)/2 > 0.

If A₀ > 0 then A′x′ enters Cyz. If A₀ < 0 then **yz** enters
A′x′B′ since

    j − 2A₀ b = B₀ z + (E₀−2A₀) h d.

The respective determinants in the b,c,h k basis have absolute
values E₀ and E₀/2−A₀. Both intersections are strict.

At A₀ = 0 we have E₀ = (2−B₀)/3 and B₀²+h²E₀² = 1, giving
13B₀²−4B₀−8 = 0. Thus .95 < B₀ < 1. The bar Mj now gives

    w h² E₀ = (1−B₀)/2,       w² = (1−B₀)/(4h²(1+B₀)).

By (4) and §3, u < −.99. Add the A′Mj test to B₀ times the
A′zM test. The z terms cancel, giving

    0 ≤ h (M × d)·v = (1+3u) Q/4 + r/2,

since h d = z × c. Thus Q ≤ 2r/1.97. In particular r > 0,
so τ > 0 by (3). But (2),(3) imply

    h² ≤ (2/1.97 − 1/4) 2h r/τ ≤ (2/1.97 − 1/4) .97 < 3/4.

This contradiction completes the proof, including the case where
the two limiting edge rays meet at the boundary of the sectors.

## 7. Consequence for the three matches

With the regular front and just the three matches in §1, every
surviving limit must have a regular back and **t > √2**. Indeed
the regular-back argument of [strict334 §6](strict334.md#6-consequences-and-replay)
for s > √2 uses only the front fans and the back at C. At s = √2,
strict334 §§1–4 use no x′ = x either. The lower W balance uses
only the front. For upper W and negative back parameters §3 uses
the tip at the end with smaller parameter magnitude. For positive
parameters §4 uses the actual yz bar and then x at B alone.
For t > √2 the positive back parameters are excluded directly
by [median334 §4](median334.md#4-a-regular-back), before its use of
the fourth match. The case of two negative parameters there remains
open under the weaker matching.

By compactness, on any closed range of regular fronts separated
from X = C, Y = A, Z = B, sufficiently accurate matches exclude
even an approximate return y ≈ A or z ≈ B, uniformly in the two
back bearings. Translate and send the errors and the smaller of
the two return distances to zero to obtain the forbidden limit.
This gives no numerical tolerance and makes no claim at a front
contact without the fourth match.

Run `python3 -BS independent334.py` with the controls in [NEXT.md](NEXT.md).
It checks incidences, the vector and crossing identities, the
zero-coefficient case and the rational bounds. The rational
identities use half-angle parameters on 13 values apiece, with
degree at most twelve in either variable after clearing denominators.
The quadratic identities use three values per variable, and the
linear normal tests use a basis. The ordering arguments are analytic.
