# Seven 07 · The earlier bearing exclusion is strict

1 January 2027 · Draft for independent review · [Exact checks](equal334.py)

**In [spoke334](spoke334.md), restoring the match x′ = x gives**

    π/2 ≤ T < π,                    T < α ≤ T+π.

The new exclusion of equality α = T takes only **thirteen faces**.
Keep the complete A′ and C stars and BYX. No star at B is needed.
We only use the following limiting positions in the two disjoint
embedded unit copies, with the same conventions as spoke334.

    A′   B′ X′ Z  C  z  M  x′
    C    A′ Z  W  Y  B  y  z

    A′ = Y = 0,   B′ = B,   X′ = X,   X ≠ C,   Z ≠ B,   y ≠ 0,   z ≠ B.

We prove **x′ ≠ X**. In particular neither the unprimed A nor the
unprimed x occurs in this test. On the seventeen faces comparing
the two occurrences of x brings the result back to α. This distinction
matters because tip orders need not transfer between the two lifts.

## 1. Signs on the primed star

Suppose x′ = X. By [spoke334 §§1–5](spoke334.md#1-a-seven-star-lemma)
we have positive comparisons around C and, in its coordinates,

    X = P(T),    Z = R(S),    z = R(β),    R(s) = C/2 + h (D cos s + k sin s),
    t = tan(T/2) ≥ 1,         0 < β ≤ S,   tan(S/2) = 2/t.

Here only the C argument, the ten-face bound in §4 and the sector
argument in §5 are used. In particular there is no assumed upper
bound on t. The front three at A′ have positive comparisons since
the two intervening hinges are open. C·X = (1+3 cos T)/4 ≤ 1/4
gives both M ≠ C and z ≠ X by the edges Mx′ and Cz.
Thus A′z and A′M are open, giving positive comparisons on
A′Cz, A′zM, A′Mx′ as well.

**Exclude M = B.** This would give β = δ = arccos(1/3).
Apply [seam334 §4](seam334.md#4-a-balance-on-the-actual-acz)
on the actual A′Cz with the positive signs just proved. Here is
why dropping t ≤ 2 is harmless. To get B·d < 0 for every nonzero
weak direction d at A′, suppose instead B·d ≥ 0. Then
[motion (3)](motion.md#2-a-three-sector-corner-forces-radial-motion)
already forces t ≤ √2 and k·d < 0. We are inside the range of
the middle normal contradiction in seam334 §4. Its only tests
at A′ are the three front faces and A′zM.

On the common scale of A′,C,z the balance there expresses
B·V_A′ as a positive combination of normal products on A′Cz,
A′zM and CYB. Hence V_A′ = 0. The A′C bar kills V_C since
d_C = −C. The bars to A′ and C and the vanishing A′Cz normal
product kill V_z, a contradiction. This uses no information on
the comparison at A′B′.

Now A′x′ is open as M ≠ B. So A′x′B′ is positive too.

## 2. The sign left open by the missing star

Let d be the unit direction at A′. The opposed normals at A′B′
and the A′X′Z test give

    d = −ρ B − σ X,      ρ ≥ 0.

We do not know which of x′ and X′ is higher. The A′ZC and A′Cz
tests after dividing by h² read

    ρ sin S + σ sin T ≥ 0,
    −ρ sin β + σ sin T (cos β − (t/2) sin β) ≥ 0.                   (1)

Thus σ cannot vanish. If σ < 0 then

    1/sin S ≤ ρ/(|σ| sin T) ≤ t/2 − cot β ≤ t/2 − cot S = 1/sin S.

This forces z = Z. The front rhombus identity gives

    d/|σ| = X − (sin T/sin S) B = (sin T/sin S) Z − C.

But [spoke334 §2](spoke334.md#2-order-on-a-shared-edge) puts Z
higher than z toward W across the actual A′C. At A′ read Z,C,z.
The first face normal Z × C equals (−C) × (Z−C), so points
toward W by the positive triangle sense at C. In both copies
the first face is higher along its own normal. The
[directional test](shut.md#3-a-directional-test-at-a-shut-hinge)
gives (Z−C/2)·d ≤ 0, contradicting the strictly positive product
3 |σ| sin T/(4 sin S).

## 3. One tip order suffices

Consequently σ > 0. Now (1) gives β ≤ S/2. Let n = (B × X)/h.
Read x′,B′,X′ at A′. The first face normal is −h n and

    (X−B/2)·d = −3σ/4 < 0.

It is impossible that the first face is lower along its own
normal in **both** copies, by the same directional test. Pass to
a subsequence on which at least one copy has x′ below X′ along n.
In that copy the normalized x′−X′ tends to −n by the two bars.
That single order suffices for the crossing in
[seam334 §2](seam334.md#2-if-ab-keeps-its-comparison).

For clarity, put p = (B−X/2)/h. We have S/2 ≤ arctan 2 < δ,
so B·z > 1/2, p·z > 0 and

    n·z = h [cos T sin β − sin T (1−cos β)/2] < 0.

If n·M ≥ 0 then p·M > 0 by M·z = M·X = 1/2 and z ≠ X.
Equality n·M = 0 would give M = B. Otherwise M projects into
the strict interior of the triangle 0,B,X, with weight
(p·M)/h on B and equal remaining weights on 0,X. Thus the
edge x′M in the chosen copy crosses A′B′X′. In units of tip
separation its limiting ray from −n in direction M−X meets
the strict cone on −X,B−X transversely, so the crossing persists.

Hence n·M < 0. The A′Mx′ test ρ h n·M ≥ 0 forces ρ = 0.
The A′zM test now gives det(X,M,z) ≥ 0. In the oriented plane
p,−n transverse to X the azimuth of M lies in (0,π), and that
of z in (0,π/2). Thus M lies in azimuth between B and z,
including z's bearing but excluding B's. With M and B at the
same axial product 1/2 this forces M·z > B·z > 1/2. This final
contradiction excludes the coincident bearing.

Run `python3 -BS equal334.py` with spoke334.py and seam334.py.
The checks cover the patch, signs, formulas and equality case.
The one-copy crossing and the limiting arguments are analytic.
