# Seven 07 · Thirteen faces exclude a single front contact

1 January 2027 · Draft for independent review · [Exact checks](inside334.py)

**The thirteen faces in [gate334 §1](gate334.md#1-the-patches-and-the-angles)
already exclude Y = A′ with regular back.** The unprimed A and x
do not occur. In particular the exclusion survives dropping the
fourth match x′ = x on the seventeen faces of [separate334](separate334.md).

The back path at A′ has to stay inside the front quadrilateral.
Both z and x′ then need large bearings. That puts their common
neighbor M on a particular side of the plane of A′Cz,
where the bars and normal tests at **z** give opposite inequalities.

## 1. Setup and signs

Use two disjoint embedded copies of unit equilateral faces tending
after translation to the same labelled limit. Keep BYX and the
two complete stars with cyclic links

    A′   B′ X′ Z  C  z  M  x′
    C    A′ Z  W  Y  B  y  z.

Assume at the limit

    A′ = Y = 0,    B′ = B = b,    X′ = X,    C = c,
    X ≠ c,    Z ≠ b,    y ≠ 0,    z ≠ b.

Write p = z, j = x′ in that frame. Use [gate334 §§1–5](gate334.md)
including the strict endpoints there. With h = √3/2, b·c = 1/2,
h k = b × c and δ = acos(1/3), the coordinates in basis b,c,h k are

    P(v) = ((1−cos v)/2, cos v, sin v),
    R(v) = (cos v, (1−cos v)/2, sin v),
    X = P(T),    j = P(γ),    Z = R(S),    p = R(β),
    π/2 ≤ T < π,    s = tan(S/2) = 2/t,    t = tan(T/2),
    0 < γ < T,      0 < β ≤ S < π.

Put a = tan(γ/2), u = tan(β/2), g = tan(δ/2) = 1/√2.
In particular s ≤ 2 < tan δ = 2√2, so S < 2δ.

Use the [comparison and bar rules](median334.md#1-setting) and
the signs from [spoke334 §§1–4](spoke334.md). Choose comparisons
positive around C, so its limiting displacement direction is −c.
At A′ the three front faces through b,X,Z,c and the step cp
are positive. So is jb since γ < T. A change at p requires
M = c, one at M requires p = j and one at j requires M = b.

We can discard **M = b** right away. Then β = δ and pM is positive
since the p hinge is open. Use the M = B balance in
[equal334 §1](equal334.md#1-signs-on-the-primed-star).
It uses just the three front tests, cp, pM, CYB and the three
bars on A′Cz with the C direction above. It never uses j = X.
If M ≠ c as well, both pM and Mj are positive, even if p = j.

Write d for the nonzero limiting displacement direction at A′.
For d = U b + V c + e h k the jb and bX tests give

    e cot γ ≤ V ≤ e cot T.

Thus e ≤ 0. Equality would force V = 0, then U = 0 by Zc and cp.
Rescale to d = −q where q = L b + H c + h k. We have c·q ≥ 0
by the actual A′C bar and the direction −c at C.

## 2. A test at the opposite end of the hinge

Set n = c × p and E = c−p/2. Normalize the three displacements
on A′,C,z by the largest of their lengths and pass to limits
V₀,V_C,V_z. Thus V₀ is a nonnegative multiple of −q and V_C a
nonnegative multiple of −c. The three bars give

    c·V_C = c·V₀,       p·V_z = p·V₀,
    E·V_z = (p+c)·V₀/2.                                              (1)

Indeed (c−p)·V_z = (c−p)·V_C = c·V₀/2. We always have n·V_z ≥ 0.

Suppose p·q > 0. Either of the following is impossible.

* **M·E > 0, M·n > 0 and pM positive.** The normal at z of A′zM is

      h² (p × M) = (M·n) E − (M·E) n.

  Its test forces E·V_z ≥ 0. By (1) this requires V₀ = 0 and
  E·V_z = 0, hence also n·V_z = 0.
* **M = c, pM positive and M higher than C toward n in both
  copies.** Here n·V_z = 0 by the opposed normals. At z the link
  reads M,A′,C with first normal −n. Its first face is lower along
  −n. The [shut hinge test](shut.md#3-a-directional-test-at-a-shut-hinge)
  gives E·V_z ≥ 0 since the repeated spoke minus half the hinge
  spoke is (c−p)−(−p)/2 = E. Again V₀ = 0 and E·V_z = 0.

In both cases the bars now kill V_C and the remaining component
p·V_z. All three vectors vanish, contrary to normalization.

**Exclude M = c.** We have γ = δ by M·j = 1/2.
If p = j, the three consecutive faces on c,p,M,j tend to the
same triangle. Both outer tips C and x′ have edges to the same
limiting regular apex b, via CB and x′B′. By the
[centroid test](spoke334.md#2-order-on-a-shared-edge)
both outer faces must be higher toward b than the middle face,
impossible by [strict monotonicity](../../paths.md#three-consecutive-faces).
This argument allows changes on the two intervening hinges.

Otherwise pM and Mj are positive since the hinge on M is open
and M ≠ b. The opposed cp and pM tests give L = cot β.
The Mj test gives L ≤ a/2 = cot δ. Thus β > δ. Also
q = p/sin β + λ c, so c·q ≥ 0 gives p·q ≥ 3/(4 sin β) > 0.
For Δ = β−δ we have 0 < Δ < π/2, n·j = h² sin Δ > 0 and
the projection of j to the c,p plane is

    ((1−cos Δ)/2)c + (cos Δ)p.

Both coefficients are positive. In each copy the actual M must
be higher than C toward n. Otherwise the edge Mx′ enters A′Cz.
Indeed the normalized M−C tends along −n by the common bars
to A′ and z. In units of |M−C| solve for the intersection of
the ray from M toward x′ with the plane of A′Cz. Its limiting
travel is positive and so are the two coefficients from C toward
A′ and z, by the projection above. The three directions are
independent and all edge lengths in those units diverge, so
the crossing persists. The second test after (1) now excludes M = c.

## 3. Keeping the back path inside

Let K be the closed convex spherical quadrilateral b,X,Z,c of
[gate334 §4](gate334.md#4-closing-the-quadrilateral). It lies in
an open hemisphere. We claim the whole arc path c,p,M,j,b lies in K.

Use the sphere of radius 1/4 around the actual A′ and the same
closed curve and trimmed back path as in gate334 §§3–4. The
curve follows the front link b,X,Z,c and returns on the arc of
CYB, with two short connectors shrinking to c and b. The path
starts a small fixed way from c toward p and ends a small fixed
way before b on jb. **Both** ends have winding of absolute value
one for late copies. At b use 0 < γ < T. At c use 0 < β < S,
or for β = S use the inside order forced by ZW exactly as in
gate334 §4. Winding is taken in a chart omitting an exterior
point off the limiting paths.

The limiting trimmed path misses b. The lengths π/3 of the steps,
p ≠ b and M ≠ b leave only a possible passage in the interior
of pM. Its two exits would have bearings θ,θ+π where 0 < θ < π/2
by the transverse coordinates of p. They alternate with 0,T of
the chain through Y, impossible by the disk test of gate334 §3.
At c there is **at most one** passage, in the interior of Mj,
since M ≠ c and j ≠ c.

Consequently any parameter of the trimmed path whose limit is
outside K can be joined along that path to one of its ends
without hitting b or c in the limit. That compact subpath then
misses both connectors for late copies. It misses the other arcs
by embeddedness. Winding would be constant from the end to an
exterior point, a contradiction. Taking arbitrarily short trims
proves the claim. This argument does not need to decide the exit
order at the possible single passage through c.

For any direction with positive third coordinate use the planar
chart obtained by dividing by that coordinate. The four tip
coordinates are

    X = (t/2, cot T),   j = (a/2, cot γ),
    Z = (cot S, s/2),   p = (cot β, u/2).                            (2)

Arcs to b run horizontally right and arcs to c vertically up,
both to infinity. In particular **a,u cannot both be ≤ g with
one strict**. Otherwise a²+au < 1 and u²+au < 1. The vertical
ray from p and horizontal ray from j cross strictly in both
interiors, impossible in nearby simple links.

The XZ half-plane of K at j gives

    0 ≤ (t−a)[t²+4−at(t²−2)].                                       (3)

Indeed this is −det(X,Z,j) times (1+t²)(4+t²)(1+a²)/2 in
the coordinate basis, using the unscaled unit spokes.
If t > 2√2 then a ≤ (t²+4)/(t(t²−2)) < g, since the bound
equals g at 2√2 and its derivative has numerator −t⁴−14t²+8. Also u ≤ 2/t < g.
Thus t ≤ 2√2 and **T ≤ 2δ**. Equality forces a = u = g.

## 4. The coincident tips

If p = j, then β = γ = δ. Every vertex of K has product at
least 1/2 with j. This uses T,S ≤ 2δ and the product
(1+3 cos(T−γ))/4 at X, with its counterpart at Z.
Equality inside K is possible only at vertices with equality,
by the strict shortening of a convex combination of distinct
unit vectors before normalization. Thus M·j = 1/2 and M ≠ b,c
require T = 2δ, M = X and S = δ, so p = Z.

The positive tests on Zc,cp and pM,Mj now force d parallel to
p, since c,p,X are independent. It points along −p. Read p,M,j
at A′. The edge x′B′ runs from j to the regular apex b, with
(p × X)·b > 0. The centroid test puts the second face higher
along p × X in both copies. The shut hinge test therefore gives
(p−X/2)·d ≥ 0, whereas d points along −p.
This excludes coincidence. In particular T < 2δ from here on.

## 5. Projecting along the displacement

The three front tests put the ray of q in K. They give the
three half-planes of bX,XZ,Zc and the last one follows from
positive third coordinate. Equivalently, the four homogeneous
half-spaces cut out the cone of K, as seen by taking a section
in its open hemisphere. The jb and cp tests give H ≤ cot γ and
L ≤ cot β. We also need

    L ≤ a/2,          H ≤ u/2.                                        (4)

Here is a direct ray test including the projected poles. Take
the order of copies for which the displacement at A′ points
along q in the limit. Use length units making the displacement
tend to q. If L > a/2 and H < cot γ, then

    q + (cot γ−H)c = (L−a/2)b + j/sin γ.

This forces the second copy's spoke to C through the first
copy's step bj. All coefficients are strictly positive and
b,j,c independent. If H = cot γ instead, q is strictly inside
the planar sector bj. The second center then either hits that
face or has distance o(1) from its plane in these units.
The second copy's spokes to c and X have strictly opposite
limiting sides since cot T < cot γ. One therefore hits the
plane within o(1) of the center, still interior to the face.
This proves the first bound.

For the other bound suppose H > u/2. If L < cot β, use

    q + (cot β−L)b = (H−u/2)c + p/sin β.

If L = cot β and β < S, use the opposite sides of b and Z
at cp. Finally if L = cot β and β = S, write
q = p/sin β + (H−u/2)c. The pM test det(p,M,q) ≤ 0 gives
det(c,p,M) ≤ 0. But K lies on the nonnegative side of this
plane since p = Z. Thus M lies on cZ and has product 1/2
with Z, requiring M = c, already excluded.

## 6. Eliminating the smaller bearings

Suppose γ ≤ δ. We must have T−γ ≥ δ. Otherwise j has product
at least 1/2 with every vertex of K, strict at X and Z. For Z
use the identity

    2(1+a²)(1+s²)(j·Z−1/2) = 3as(2−as),                            (5)

with as < ts = 2. As in §4 this would force M = b or c.
Since S < 2δ, we have S−β < δ as well, for otherwise β < δ
and the two rays cross by §3.

Write M = m b + n₁ c + v h k, v ≥ 0. We have

    m ≥ (t/2)v.

Indeed the part of K with m ≤ (t/2)v is the triangle c,X,Z,
cut off by the diagonal cX. There p has product 1/2 with c,
strictly greater with Z and at least 1/2 with X by (5) with
u,t in place of a,s. Thus within that triangle M could only
be c or X. The latter gives equality in the displayed bound.

Now cot γ ≥ cot(T−δ) > cot(T/2) = s/2 ≥ H, using T < 2δ
and (4). From det(M,j,q) ≤ 0 we obtain

    (n₁−Hv)(a/2−L) ≥ (m−Lv)(cot γ−H).

Since m ≥ (t/2)v ≥ (a/2)v and L ≤ a/2, this implies
n₁ ≥ v cot γ. Indeed if a/2 = L we must have v = m = 0,
giving M = c. Hence M belongs to the cone on b,c,j.
Every generator has product at least 1/2 with j, leaving
only b or c for M. This contradiction gives γ > δ.

The same reasoning gives β > δ. Explicitly, if β ≤ δ then
β < S since T < 2δ implies S > δ. Use p in place of j,
swap b,c and X,Z and reverse the arc order, so the determinant
inequality comes from pM. Now S−β ≥ δ, T−γ < δ,
n₁ ≥ (s/2)v and cot β > t/2 ≥ L. We obtain m ≥ v cot β
and M in the cone on c,b,p, again impossible.

## 7. Both large bearings fail at z

We have T−γ < δ and S−β < δ with both bearings above δ.
**First, β = S is impossible.** It would give L = cot S
by the two opposed tests, so q in K would be on cZ and
H ≥ s/2. But H ≤ cot γ < cot δ = g/2 < s/2.
Now the triangle argument of §6 on c,X,Z gives m > (t/2)v,
since p·X > 1/2 by β < S. On b,X,Z we likewise get n₁ > (s/2)v since γ < T.

Thus M belongs to the cone on b,c and the intersection of
the two diagonals. That intersection has coordinates (t/2,s/2)
in (2) and is the normalized c+X by the rhombus identity.
Its product with c is √((1+c·X)/2) > 1/2. It follows that
c·M ≥ 1/2 and hence M·E ≥ 1/4. Also

    n·M = h² sin β (m−v cot β) > 0

since cot β < g/2 < t/2. Finally L ≤ cot β < t/2 puts q in
the cone on c,X,Z, whose three generators have positive product
with p. So p·q > 0. This is exactly the first impossibility
in §2, completing the proof.

By compactness the exclusion is uniform on frames keeping
|X−C|, |Z−B|, |y−Y| and |z−B| bounded away from zero.
There is no computed tolerance here. The argument allows all
hinges to approach closure and uses no motion of an unprimed A.

Run `python3 -BS inside334.py` with the [controls](NEXT.md).
The replay checks the face sets, signs, bar identity, determinant
and chart formulas, and endpoint cases. The crossing, winding
and limiting arguments above are analytic.
