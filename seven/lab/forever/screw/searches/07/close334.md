# Seven 07 · Three complete stars exclude a 334 return

1 January 2027 · Draft for independent review · [Exact checks](close334.py)

**There is an ε > 0 for which the two matching tests of
[three334 §1](three334.md#1-the-smaller-patch-and-the-claim) are
impossible.** Use two disjoint embedded copies of these 17 unit
faces on 16 vertices, with links in coherent cyclic order.

    B    C  Y  X  A  x  N  y
    C    A′ Z  W  Y  B  y  z
    A′   B′ X′ Z  C  z  M  x′

In the first copy each prime must be within ε of its namesake.
Across copies each vertex must be within ε of its counterpart.
There is no further contact hypothesis, no fourth complete star
and no minimum hinge opening. The tolerance is qualitative.
This does not establish that a tiling must contain such a return.

## 1. Reduction and the two returns

Otherwise take both errors to zero, translate, and pass to a
common labelled limit. Use [median334 §1](median334.md#1-setting)
throughout. In particular we take limits of displacement
directions and of displacements divided by a common maximum on
specified sets. The latter obey linearized bars on actual edges.
We never identify motions of distinct labels at a common position.

The contact exclusions summarized in [gate334 §6](gate334.md#6-matching-the-two-tips)
give X ≠ C, Y ≠ A and Z ≠ B. [Median334](median334.md) and
[return334](return334.md) give t ≤ √2. By
[strict334 §6](strict334.md#6-consequences-and-replay) we have
s = 2/t > √2 and, exchanging ends if necessary, y = A.
All eight front comparisons can be taken positive. At B and A′
any nonzero limiting motion has strictly negative product toward
C, so both products at C toward these ends are nonnegative.

Use the frame of [return334](return334.md). Put A = A′ = 0,
b = B = B′, c = C, b·c = 1/2, h = √3/2, k = b × c / h. Write

    f = (c−b/2)/h,    D = (b−c/2)/h,    T = 2 atan t,    S = 2 atan s,
    P(v) = b/2 + h(f cos v + k sin v),    R(v) = c/2 + h(D cos v + k sin v),
    X = X′ = P(T),    Z = R(S),    x = x′ = P(α),    z = R(β),

taking α,β in [0,2π).

First suppose also z = B. As in [return334 §2](return334.md#2-two-returns)
the three consecutive faces CBy, Cyz, CzA′ are strictly ordered
in height in each copy. Thus the separately normalized y−A′ and
z−B have opposite vertical limits. Exchange ends and reverse
handedness together to take y−A′ upward in one copy. This keeps
k pointing toward the front tips. Now **yC enters A′X′Z**, even
for acute T. Indeed

    h k + r c = u X + v Z,
    r = (s⁴−s²+4)/(4s(s²+1)),    u = (s²−1)(s²+4)/(4s(s²+1)),    v = 1/s.

All three coefficients are positive and the determinant of
−c,X,Z in the b,c,h k basis is 4s/(s²+4). Center at the actual
A′ and scale lengths by |y−A′|/h as unit. The three coefficients
stay positive and bounded while the edges tend to infinite length.
This gives a transverse intersection in the actual copy. We use
this persistence of strict ray intersections below as well.

## 2. One return and a common scale

Let z ≠ B. The direction and bearings in
[return334 §1](return334.md#1-the-direction-at-b) still give

    d_B = b,      T ≤ α ≤ 2π−δ,      N = P(α+δ),      δ = acos(1/3).    (1)

Indeed the pole i + λ(Y−B) there, with i = −b, still works since
i·(Y−B) = (1+3 cos S)/4 > −1/2. Take max(0,−i·(Y−B)) < λ < 1/2.
Strict convexity, sector separation and both shared-edge tests
in that proof use just 0 < T,S < π and the front rhombus.

All three back comparisons at C are positive by
[return334 §3](return334.md#3-one-return-and-the-sign-of-the-angle).
In detail, CA′ cannot change since it would require a change
on A′z too, shutting all sides of CzA′. Cy is open and Cz cannot
change alone. The last two faces Cyz and CzA′ have unit normals
−n and n with

    n = c × z / h = sin β D − cos β k.

Thus d_C is in the c,z plane. Its vertical component is nonpositive
by CBy, and cannot vanish by the two nonnegative radial products
and [median334 (2)](median334.md#3-what-the-center-can-do).
Hence sin β ≠ 0. The spokes yB and A′B′ give cos β ≤ 0 as in
[back334 §3](back334.md#3-a-test-from-the-two-spokes-toward-b).
Indeed y−A′ tends in direction to ±n by the two common bars to C,z.
For cos β > 0 the projection of b on c,z has positive coefficients
(1−cos β)/2 and cos β, while n·b ≠ 0. One spoke would pierce the
other triangle.

Normalize displacements together on A′,B,C,y,z. If the vector
at C vanishes, so do those at A′ and B by the strict end products
and the two bars. At z the opposed normal tests and the bars to
C,A′ then force zero. At y the three bars to B,C,z force zero
since sin β ≠ 0. This contradicts the normalization. Thus rescale
the common limit vectors v to k·v_C = −1.

Use U,V as in median334 (2). Then

    U = D·v_C = −cot β,            V = ((−c)−(b−c)/2)·v_C / h,
    r_A = −c·v_C = (U+2V)/(2h) ≥ 0,    r_B = (b−c)·v_C = (2U+V)/(2h) ≥ 0.
    v_B = 2r_B b,     b·v_y = 2r_B,     c·v_A′ = −r_A.                 (2)

The last line uses (1) and BC, By, CA′. Also v_y−v_A′ is parallel
to n by the two pairs of bars to C,z, and n·v_y ≤ 0 ≤ n·v_A′.

At z read zA′C, zCy in that order. The first normal is n. By
[shut §3](shut.md#3-a-directional-test-at-a-shut-hinge) the quantity

    H_z = (−z−(c−z)/2)·v_z = −z·v_A′ + (z−c)·v_C/2                   (3)

is nonnegative if the first face is lower along n in both copies,
nonpositive if higher in both. The equality uses zA′ and zC.
This also holds if v_z vanishes on the common scale.

## 3. Positive sine

For sin β > 0, U ≥ 0 and n·b > 0. Therefore

    2r_B = b·v_y ≤ b·v_A′ ≤ r_A.

The last inequality follows from [motion (4)](motion.md#2-a-three-sector-corner-forces-radial-motion)
at A′ and is strict for nonzero v_A′. But 2r_B−r_A = 3U/(2h) ≥ 0.
Hence v_A′ = 0, both radial products vanish, v_C = −k and β = π/2.

In both copies y−A′ must point along n in the limit. Otherwise
A′Z enters yCz, since

    Z = (1−cos(S−β)) c/2 + cos(S−β) z + h sin(β−S) n

and 0 < S−β < π/2. Thus zA′C is lower along n in both copies.
Equation (3) gives H_z = −h/2, a contradiction.

## 4. Negative sine and the middle normals

Put σ = −sin β > 0, p = −cos β ≥ 0 and F = p/σ. Then
U = −F and V ≥ 2F. Since 0 < S < β < 2π, the disk order in
[return334 §4](return334.md#4-the-remaining-side-of-cz) applies.
At C about the common direction to A, the exits must read
B, Z, z from A′, z from y in increasing bearing. The other order
alternates. Hence in each copy y−A′ tends in direction to −n,
the direction of increasing bearing at β. The first face at z
is higher in both. By (2),(3) and z = c/2−h(pD+σ k),

    z·v_A′ ≥ (z−c)·v_C/2 = r_A/4 + h/(2σ) > 0.                       (4)

We need the two bounds

    F < .30,           2h r_A < .78  if s ≥ 2.6.                       (5)

Use the median frame centered at C from [motion §4](motion.md#4-the-334-case-on-one-trace).
The distance (2s²−1)/(1+s²) between the front tips is at most √3,
so s < 3.2. The spoke toward W is (m,0,n₀) with n₀ > 0,
m+2sn₀ = (1+s²)/√3, and q = −m/n₀ ≤ 1/√2. The direction v_C
is (U+V,(U−V)/(2h),−1). Using **both** middle normals, as in
[back334 §5](back334.md), gives

    U+V ± P₀(U−V) ≤ q,       P₀ = (1+2sq)/(2s²−1).

Indeed the first test is from (Z−C) × (W−C) and the second
interchanges U,V. Thus q ≥ V−F ≥ 0 and 0 < P₀ < 1 since
s²−1 > s/√2. Keeping the stronger test gives
(1+P₀)V−(1−P₀)F ≤ q. Combining with V ≥ 2F, then maximizing
2V−F at the two endpoints of the resulting F interval, gives

    F ≤ q/(1+3P₀),       2h r_A ≤ max(2q/(1+P₀), 3q/(1+3P₀)).

Each q/(1+jP₀) is increasing in s and q for j > 0. Here are
strict upper bounds by evaluation at the right endpoints and
the indicated q bounds.

| s range | q | q/(1+3P₀) | 2h r_A |
|---|---:|---:|---:|
| √2 to 2.2 | .71 | .293 | |
| 2.2 to 2.6 | .56 | .290 | |
| 2.6 to 3.2 | .40 | .259 | .78 |

For the last two q bounds use √3(2s−q)/(1+s²) = √(1+q²).
At the listed bound the left side is already smaller at the
left endpoint and decreases with s. This proves (5).
In particular p < .30 and σ > .95.

## 5. The bearing at the other end

With φ = π + atan(2F), we have

    T ≤ α ≤ φ.                                                       (6)

The lower bound is (1). For the upper bound use only the ray
part of [return334 §4](return334.md#4-the-remaining-side-of-cz).
If α > φ, put ψ = α+δ ≤ 2π and l = √(σ²/4+p²). Then

    −n + r P(ψ) = u b + v P(α),
    r = l sin(α−φ)/(h sin δ),      v = l sin(ψ−φ)/(h sin δ),
    u = σh + (r−v)/2.

Here l/(2h sin δ) < σh by 1/4+F² < 2 = 4h⁴ sin²δ.
Thus yN enters A′x′B′ transversely, except when ψ = 2π and p = 0.
In that case A′x′ enters Cyz by the last identity of return334 §4.

All comparisons at A′ agree. Indeed b·z = (1−3p)/4 < 1/2 implies
M ≠ B and x′ ≠ z, so with CA′ fixed any possible changes are
isolated. Write v_A′ = (−L b + J c)/h + e k. Then

    h z·v_A′ = J/2 − (1−3p)L/4 − 3σ e/4.                             (7)

For e ≥ 0 the front tests give J ≤ cot T e and L ≥ −cot S e ≥ 0.
As cot T = (s²−4)/(4s) < 1/2 and σ > .95, (7) contradicts (4).

For e < 0 scale just this direction to e = −1 to test signs.
The CzA′ test gives L ≥ F and the two tests at b give

    J ≤ −cot T,       cos α + J sin α ≥ 0.

By (6) either α = T or α > π. In the latter case F > 0 and
J ≤ −cot α ≤ −1/(2F) < −5/3. Then (7) is negative, again
contradicting (4).

## 6. Coincident bearings

Thus α = T. Restore the common scale. The two opposed tests at b
put v_A′ in the b,X plane, so

    v_A′ = −ρ b − λ X,       λ > 0,    ρ ≥ 0.

The signs use e < 0 and the X × Z test with det(b,X,Z) < 0.
Put a = c·X = (s²−2)/(s²+4), so 0 < a < .58. The shared neighbor
M of z and x′ = X in the link at A′ gives |z−X| ≤ √3. Hence

    −1/2 ≤ z·X = a/2 − p(1−a)/2 − 3σ sin T/4 ≤ a/2 − 3 sin T/4.

For the last step use 1−σ = p²/(1+σ) and
3p/(4(1+σ)) < .12 < .21 < (1−a)/2. Consequently

    0 ≤ 1+a−3 sin T/2 = 2(s²−3s+1)/(s²+4).

This requires s ≥ (3+√5)/2 > 2.6 and a > .44. But now
r_A = ρ/2 + λa ≥ λa and z·v_A′ ≤ λ/2 since b·z > 0.
By (4) we get λ ≥ r_A/2 + h/σ, hence

    2h r_A ≥ (3/2)a/(1−a/2) > .84.

This contradicts (5), excluding the last limit.

Run `python3 -BS close334.py` with the checks in [NEXT.md](NEXT.md).
It checks incidences, the yC crossing, the radial and normal
identities and the rational estimates. The ray identities have
degree at most twelve per variable after clearing denominators
and are tested on a 13 by 13 grid. Linear tests use a basis.
The order, compactness and sign arguments are analytic.
