# The two middle spans cannot both return exactly

28 December 2026 · Proof draft for independent review

[H53 and its reversal](oneflank.md#5-counting-repeats) ·
[Viewer](https://proofs.mino.mobi/seven/explore/returns#spread) ·
[Open count through twelve rings](twelve.md)

In H53 the shared children in the first run on ring three are
65,67,70,73,75. Under binary comparison, **67,70,73 cannot all
have the same limiting position**. The same holds for 106,109,112
in the second run. The two runs correspond under the known
shape period. Thus at least one of the same two middle spans
must stay open in both. The result applies in reverse order
to H53R. It leaves the case of distinct endpoints open.

## 1. Motion at the ends of a closed span

Consider four children U₀,…,U₃ of a parent O in coherent order.
The two middle children are pins in the sense of [oneflank](oneflank.md).
They have four quiet children each. Let U₀ and U₃ have the
same limit. We show that at each end, the signed unit direction
has **absolute product at least 1/√3** with the ray to O.

Use [four §§1–2](four.md) with just two pins. Both pins need
three active neighbors so O and the two ends are active.
Put O at zero, let eⱼ = uⱼ₊₁−uⱼ and let xⱼ be as there,
with −x₃ pointing from U₃ to the exterior vertex across U₂U₃.
The four consecutive quiet rays at either pin have opposite
extremes. Hence xⱼ₊₁ = eⱼ−xⱼ at each step. With u₃ = u₀,

    x₃ = e₂−e₁+e₀−x₀ = −2e₁−x₀.

Both x₀ and x₃ are unit, so x₀ = −e₁ = x₃. The three distinct
rays form the unit tetrahedron with O. Up to an orthogonal
change of coordinates take u₀,u₁,u₂,u₃ = A,B,C,A with A,B,C
as in [oneflank §1](oneflank.md). Thus x₀ = B−C = (1,0,0).
For an orientation-reversing coordinate change transform signed
directions by the negative of that change. The absolute product
we seek is invariant.

Normalize the velocities of O and these four children together
by the largest speed among them. Denote their limits by g and
Dⱼ. The quiet exterior velocities vanish. Write wⱼ = xⱼ×uⱼ.
Directly, xⱼ·uⱼ = 0 and wⱼ·eⱼ = 1/√2 at all three steps.
The edge equations of four §2 give

    Dⱼ = (g·uⱼ)uⱼ + bⱼ wⱼ,
    bⱼ₊₁+bⱼ = (uⱼ+uⱼ₊₁)·g / √2.

Take the alternating sum. With q = g·A this yields b₃+b₀ = √2 q.
At U₀ the normal (B−A)×(−A) has product −b₀/2 with D₀.
At U₃ the normal (−A)×(C−A) has product −b₃/2 with D₃.
Both products are nonnegative. Thus q ≤ 0.

If q = 0 then b₀ = b₃ = 0. At O the products of g with
A×B, B×C, C×A are all nonnegative. The first and third sum
to −g_z and the second equals −q/√2 + g_z/2. Hence g_z = 0
and then g_x = 0. This would give g = 0 and all Dⱼ = 0 by
the recurrence, impossible under the normalization.

So q < 0 and |b₀|,|b₃| ≤ √2 |q|. Each end has nonzero velocity
on this scale. Its absolute product after normalization to unit
length is |q|/√(q²+bⱼ²) ≥ 1/√3, as required.

## 2. The common endpoint

Let P be the shared child of the two consecutive parents O,Q.
Take both spans in the same coherent order, ending the first
at P and starting the second there. At P write L,R for the rays
to O,Q. Let X point to the first of the three quiet children of
P, on the side of the first span, and Z to the last. In coherent
link order at P the seven rays are

    X, middle quiet ray, Z, next private child of Q,
    R, L, preceding private child of O.

With h the signed unit direction at P, Z is X rotated by +120°
about h. In particular X·Z = −1/2 and h·(X×Z) = √3/2.
If both spans return exactly, §1 gives L perpendicular to X
and R perpendicular to Z, since these are the end rays −x₃
and x₀ in their respective spans. Write

    L = a h + b(h×X),       R = c h + d(h×Z).

Then |a|,|c| ≥ 1/√3 and |b|,|d| ≤ √(2/3).
The face sign h·(R×L) = −√3 bd/2 ≥ 0 gives bd ≤ 0. But

    L·R = ac − bd/2

cannot equal 1/2. If ac < 0 it is at most −1/3+1/3 = 0.
Otherwise write |a| = cos α, |c| = cos β with both angles in
[0, arccos(1/√3)]. The expression is then

    cos α cos β + (sin α sin β)/2.

It is positive and concave in either angle separately, so its
minimum occurs at a corner of the rectangle. The four values
are 1, 1/√3, 1/√3 and 2/3, all above 1/2. The triangle OPQ
requires L·R = 1/2. This contradiction uses only the common
unit direction at P. The normalizations in §1 for the two spans
may be different.

For the first H53 run the parent indices are 26 and 27 on ring
two. P is 70 and its children are quiet. The four private sites
68,69,71,72 are pins. Translate by fifteen parent positions for
the second run. No assumption of periodic velocities was used.
