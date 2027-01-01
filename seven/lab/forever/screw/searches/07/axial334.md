# Seven 07 · Only the middle contact can save 334

1 January 2027 · Draft for independent review · [Exact checks](axial334.py)

Keep the four lifted stars of [lift §4](lift.md#4-a-finite-exclusion-for-approximate-returns)
for 334, with no clearance condition. In any common limit of
the proposed disjoint embedded pairs,

    X = C.

Thus a fixed positive lower bound on the distance of the front tip of
AB from C, by itself, gives a uniform positive exclusion tolerance.
Indeed otherwise take both errors to zero and pass to a common
limit by compactness. We give no numerical tolerance and leave
open whether X = C can actually occur.

## 1. An axial direction with a prescribed sign

Suppose X ≠ C. By [seam334](seam334.md) and the preceding
reductions there is just one front side contact and at least
one back contact. Choose names with Y = A and Z ≠ B. Use
[side334 §1](side334.md#1-the-order-at-the-first-ab), with links

    A     B X Z C z M x
    B     C Y X A x N y
    C     A Z W Y B y z.

Use the notation of [seam334 §1](seam334.md#1-two-readings-of-ab)
except that now x = P(α) with

    0 ≤ α < T,     π/2 ≤ T < π,    0 < S ≤ 2 arctan 2,
    tan(T/2) tan(S/2) = 2.

In particular the upper bound on T from a shut AB is gone.
Write a = A−B. Choose comparisons positive on BCY. On **either**
B lift, BY and BA are open, so BX cannot change alone.
The positive comparisons on BCY, BYX, BXA, BAx give

    d_B = λ a                                                         (1)

for the limiting unit displacement direction. Indeed the two
opposite normals on BYX,BXA first put it in the form
λ a + μ (X−B). The BCY and BAx products give μ sin T ≥ 0
and −μ sin(T−α) ≥ 0. This part of [side334 §2](side334.md#2-axial-motion-at-b)
uses no back regularity.

On the **first AB** we have λ > 0. The Y−A direction is +n
in either copy by side334 §1. Read Y,X,A at B. The first face
is lower along a × (X−B) = −h n. The
[directional test](shut.md#3-a-directional-test-at-a-shut-hinge)
gives (a−(X−B)/2)·d_B ≥ 0, as required. At the B adjacent to
the central C we will establish the sign separately if needed.

## 2. If z = B then α = 0

On the first A the link splits into B,X,Z,C,B and B,M,x,B.
The regular front and open CA have positive comparisons through
the quadrilateral. The triangle has positive comparisons too,
starting from ABx. The hinges at x,M are open by z = B and
the triangle bars. These polygons are strictly convex in a
common hemisphere. They have the same orientation by the nonzero
direction and the weak normal tests, and their interiors cannot
overlap by winding. This is the argument of
[regular334 §5](regular334.md#5-both-back-tips-cannot-return-together)
at A alone. It allows a shared boundary arc.

At the B spoke the quadrilateral occupies the sector (0,T) in
P angles. Indeed the two edge directions point toward C and X
and T < π. The ray toward x of the triangle has angle α.
Strict inclusion would overlap interiors, so α = 0. Then x = C
and the triangle and quadrilateral share the arc BC in opposite
directions. At the A attached to the central C the same proof
applies. In particular with positive comparisons on its regular
front we have

    d_A·C < 0,                                                        (2)

since the signed cone of the clockwise triangle B,M,C,B is the
negative span of its three spokes with mutual products 1/2.
Here det(C,B,X) < 0 fixes the quadrilateral's sense.

## 3. The y contact requires α ≥ δ

Suppose y = A, allowing z = B as well. At B the three steps
A,x,N,y limit to a triangle A,x,N,A. They have positive tests
starting with BAx. The hinges on x,N are open since N ≠ A
and x ≠ A. By the strict axial sign in §1 at the first edge,
det(a,x−B,N−B) is positive, using the signed dual basis of
this triangle. The two unit chord choices for N are therefore
resolved as

    N = P(α−δ),     δ = arccos(1/3).

In fact the same triangle forces λ > 0 on **either** B lift
by (1) and its positive determinant. If α ≠ δ then N ≠ C,
so By is open. ByC is then positive, and BC keeps its
comparison directly.

If α < δ then N has strictly negative height and interior
projection over ABC. Consequently y is **below** Y along k,
since otherwise yN would pierce BCY by the projection test of
[seam334 §2](seam334.md#2-if-ab-keeps-its-comparison).
But at B read y,C,Y, with first normal −h k. The first face
would be higher along this normal, forcing

    (a−(C−B)/2)·d_B ≤ 0

by the directional test. This contradicts λ > 0. Hence α ≥ δ
and §2 excludes z = B.

## 4. No reversal can save y = A

We now have z ≠ B. Work at the central C with its actual A,B,
again choosing BCY positive. Since λ > 0 at this B, the BC bar
gives

    (B−C)·d_C ≤ 0.                                                   (3)

Even when α = δ, BC cannot change. Indeed Cy is open since z ≠ B.
A change on BC would therefore require a change on CY, so W = B.
Then the loop A,Z,W,A at C has negative comparisons on all
three steps, since CZ and CW are open. But det(A−C,Z−C,B−C)
is strictly negative. Hence d_C lies in the positive span of
these three spokes by the signed dual basis, contradicting (3).

CY now also keeps its comparison. CA cannot change either. This
would require z = Z and, at A, M = C since AZ is open. All
three edges of ACz would then be shut, using y = A across Cz,
impossible by [nonbranching](../../triples.md#1-three-local-facts).
Finally Cz cannot change alone. Thus all comparisons at C are
positive.

### The flat back angle

Write z = R(β). If β = π then z = C−B. Work at the actual A.
The ACz comparison gives e = k·d_A ≥ 0. Writing
d_A = (U B + V C)/h + e k, the ABX and ABx comparisons give

    e cot α ≤ V ≤ e cot T.

Since 0 < α < T < π we have e = V = 0 and then U < 0 by
the front AZC test. Also AMx and AzM are positive since M ≠ B
and z ≠ x. Indeed M is adjacent to z, whereas |B−z| = √3.

Write M = (m₁,m₂,m₃). We have m₂ = (1+m₁)/(2h) > 0 by
M·z = 1/2, with M = −B excluded by M·x = 1/2.
Testing AzM and AMx against −B gives respectively

    m₃ ≤ 0,        m₃ cos α − m₂ sin α ≥ 0.

This forces cos α < 0, but then
M·x = m₁/2 + h (m₂ cos α + m₃ sin α) < 1/2, impossible.

### The sign of the fold at BC

We have sin β ≠ 0 since z ≠ B as well. The opposed comparisons
at BC and Cz put d_C in both ABC and ACz directions. By (3)
it points along C−A. Thus the loop A,Z,W,A at C has negative
determinant, giving W = R(S−δ) by the tetrahedral chord.

The actual Y and y must have the **same relative height in
both copies** along k for all sufficiently late pairs.

* If S ≠ δ, the projection of W is interior to ABC since
  0 < |S−δ| < π/2. The edge YW therefore forces Y to be
  the higher tip toward W as in seam334 §5.
* If S = δ then W = B. The three successive faces CWY, CYB,
  CBy are monotone in height over a common interior disk by
  the [crossing test](../../paths.md#three-consecutive-faces).
  Label them 0,1,2. Their positive comparisons give alternating
  physical signs. If the orders in copies P,Q were opposite,
  choose the height axis with P₀ < P₁ < P₂ and Q₂ < Q₁ < Q₀.
  For Q₁ < P₁ we would have Q₂ < P₂ against the required
  sign. For Q₁ > P₁ we would have Q₀ > P₀, also impossible.
  The order of the last two faces is the order of Y and y
  since both lie on the same side of the projected hinge.

Now if y is below Y we get the same contradiction at B as in
§3. If Y is below y, read Y,B,y at C, with first normal h k.
By the directional test

    ((A−C) − (B−C)/2)·d_C ≥ 0.

This is impossible for a positive multiple of C−A. Hence no
y contact survives.

## 5. A lone z contact

It remains to take z = B and y ≠ A. We have x = C by §2.
On the first B, the interval x,N,y,C becomes a triangle loop
C,N,y,C. The three comparisons are positive. Start at ByC
across the open BC, then use N ≠ C and x ≠ y. By §1 the
direction there is a. Its product toward C is 1/2. Thus
the triangle is positive and a is in its positive cone.
A unit direction in this cone with that product can only be
the spoke toward N or y. Indeed the norm of a convex combination
of distinct unit spokes is strictly below one, and all three
products with the C spoke are at least 1/2 before normalization.
This forces N = A. Thus y is a regular tetrahedral apex over
ABC. The positive ByC comparison against a places y above ABC.

Now use the central C. The comparison on BCY is positive and
(1) at this B must have λ > 0 by the ByC test with that same
apex. Hence (3) holds. At C every comparison is positive.
Indeed BC and CA are open. The only possible changes on CY and
Cy are isolated since CW and Cz are open. The opposed normals
on CYB, CzA and on CBy, Cyz put the C direction parallel to BC,
as y is off the ABC plane. By (3) it points along C−B, giving
strictly negative product toward A. But the A of this edge has
strictly negative product toward C by (2). This violates the
AC bar, completing the proof.

## Replay

Run `python3 -BS axial334.py` with the controls in [NEXT.md](NEXT.md).
The script checks the angle and sign identities, the flat back case,
the two possible height orders and the final cone products. The
link and directional arguments are analytic.
