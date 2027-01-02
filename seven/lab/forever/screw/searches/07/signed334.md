# Seven 07 · Either sign on every layer of the flat 334 stack

2 January 2027 · Draft for independent review · [Exact tests](signed334.py) · [Eight layers](signedsample.py)

**All L back separations can be exactly 1 − D/(600L).** Each
minus sign can independently be changed to plus, or the
separation set to one exactly. The useful change from
[spread334](spread334.md) is at B′. Let it move
sideways at the full rate but drop vertically at a rate smaller
by a factor t. For the short separation this puts A′B′X′ above
BXA and below BCy even at their corners near B.

## 1. Prescribing the diameter and the errors

Use the 17 closed unit equilateral faces given by the three
cyclic links

    B    C  Y  X  A  x  N  y
    C    A′ Z  W  Y  B  y  z
    A′   B′ X′ Z  C  z  M  x′.

Take any finite or countably infinite linear order with at least
two entries. For every sufficiently small prescribed D > 0 take
**any real numbers** Eᵢ with

    Σ |Eᵢ| ≤ D/600.                                                    (1)

There are pairwise disjoint embedded copies of this disk such that

    sup over i,j and labels P of |Pᵢ−Pⱼ| = D,
    |x′ᵢ−xᵢ| − 1 = Eᵢ   for every i.                                   (2)

The order is by the first coordinate of B. The smallness
threshold is uniform. All positions are O(D) from the
[slide334 template](slide334.md#1-an-exact-template-and-two-openings),
so A′,B′,X′ approach A,B,X respectively, with Y away from A
and Z away from B. The [12D necessary bound](pair334.md#1-statements)
thus has a converse up to constants. Sections 2–5 treat the
nonzero errors. Section 7 adds exact equality on any subset.

More precisely put wᵢ = 600|Eᵢ|/D. Choose any weights bᵢ ≥ wᵢ
with sum one for nonzero errors. When allowing zero errors use
positive bᵢ with bᵢ ≥ 576|Eᵢ|/D and sum one as in §7. For i < j let

    pᵢⱼ = bᵢ/2 + Σ_{i<k<j} bₖ + bⱼ/2.

The distance between the entire disks i,j is Θ(D² pᵢⱼ)
and the maximum displacement of corresponding vertices is
Θ(D pᵢⱼ). In particular equal weights keep minimum distance of
order D²/L for every sign pattern. We leave the best constant open.
These are local disks with no claimed extension to the tiling.

## 2. Two ways to open one copy

Use U for unprimed A and A,V,I,j for A′,B′,X′,x′ in the
calculation. Coordinates (r,u,v) on i,h f,h k have metric
diag(1,3/4,3/4) as in slide334 §1. All increments below are
in actual scaled coordinates, without its table multiplier 72.
Take t > 0 small, 0 ≤ λ ≤ τ = κt, with κ > 0 a small fixed
constant. Start at the template and use the analytic branches
of these solves.

* Give B increments (λ, −λ/100, −tλ).
* Move Y by λ/100 in u and −tλ in v. Solve BY for r.
* At C prescribe v increment −λ/5 and solve CB,CY for r,u.

Continue with unit bars to the listed centers in order.

    X BY     U BX     y BC     N By     x BUN    z Cy    A Cz
    Z CA     I AZ     V AI     j AV     M Azj    W CZY

For the remaining two-center solves prescribe v increments

    X   −3t + λ/10          U   −2t + λ/100
    y   −4λ/25              N   −3λ/200          z   −λ/5.

For A,Z,I,V,j take the increments at y,z,C,B,N respectively
and add the following amounts.

    A,Z,I       e/9 − n
    V           e/9 − tn
    j           e/9 − n + d

For a positive error use e,d > 0 and n = 0. For a negative
error use n > 0 and e = d = 0. The replay checks the nonzero
minors. When all three parameters vanish the five labels agree
exactly with the corresponding y,z,C,B,N by local uniqueness.
Call this substitution the retraction.

At the origin the n derivatives of the five differences are

    A,Z,I,j      (3√5, 2√5, −1)
    V            (3√5, 2√5,  0).                                     (3)

These satisfy the differentiated bars. The v difference at V
in the negative opening is exactly −tn. Only j and M depend
on d, with j derivative (0,0,1) at the origin. Since Nx is a
unit bar, the error |j−x|−1 vanishes at e = d = n = 0 for all
small t,λ. Its derivatives in d and n at the origin are

    √2/2,     −√5 − √2/2,                                             (4)

by taking physical products with N−x = (0,−2/3,2√2/3).

## 3. Inside one disk

Use 0 < n ≤ τ for the negative opening. As in
[slide334 §2](slide334.md#2-embedding-and-projection), compare
limiting corners by position. In addition to the retraction
there are the coincidences X = C and U = y. The differences
X−C and U−y divided by t are (0,0,−3) and (0,0,−2) up to
O(κ+t). The same leading terms apply with I and A in place of
C and y. Differences in (3) divided by n have errors O(t),
since the differences vanish when n does.

For 130 of the 136 pairs the replay finds a strict separating
covector with these directions. At matched positions it has
a common value, the unmatched corners strictly on their
respective sides and the directed splits strictly positive.
With no match it orders all nine differences. For two or three
matches adjust it continuously to keep the matched corners of
one actual face level. The rank is full since a triangle stays
nondegenerate. The strict signs survive and equality on both
faces is possible only in their prescribed common simplex.

For the other six pairs use a functional

    σ [ v + t(l r + m u)/8 ]

with the **left** triangle higher. Start with the following
coefficients.

    left  right     l    m    σ
    AVI    BXU     16   16    +
    AVI    ByC      0    0    −
    AjV    BNy      0    0    −
    AjV    BUx     16    0    +
    AjV    BXU     16    0    +
    AjV    ByC      0    1    −

At λ = n = 0 the matched corners of the right face have the same
constant and linear coefficients in t. Every unmatched corner
is strictly on its required side by the first differing coefficient.
The replay checks this table. Adjust l,m by O(κ+t) to level
those right corners exactly. Indeed their discrepancies before
adjustment are O(κt+t²), and after division by t the one or two
horizontal edge rows have full rank. The unmatched margins of
order at least t persist.

At a match against X or U the left gain to first order in t
comes from the drop 3t or 2t up to O((κ+t)t). At a match
against C,y,N the gain is n to first order by (3) and σ = −1.
At V against B divide by **tn**. The result is

    σ [−1 + (3l + 2m)√5/8] + O(κ+t),

positive in all six cases. In particular the last row gives
1−√5/4. This comparison uses the exact drop, so it works even
for n arbitrarily small at fixed t.

For positive errors use d ≤ τ and e/d = O(t²). The 136 tests
of [offset334](offset334.md) apply. The splits at A,Z,I,V
divided by e tend uniformly to (−√5/3,−2√5/9,1/9) by analytic
division at e = 0. The split at j divided by d tends to
(0,0,1). The X,U estimates are unchanged. This completes both
embedding tests.

## 4. Between disks of either sign

For λ₁ < λ₂ set Δ = λ₂−λ₁. Initially put e₁ = e₂ = 0.
Require

    d₁ + d₂ + 4n₁ + 4n₂ ≤ (7/1000) Δ,                                 (5)

with all four parameters nonnegative. We show that the set
distance is bounded below by a fixed multiple of tΔ.

Here are the secant tests in [signed334.py](signed334.py).
For corners P of the first and Q of the second with the same
retraction, divide Q₂−P₁ by Δ. Let V₀ be the λ derivative at the
origin common to these labels, and P_d,P_n,Q_d,Q_n their
respective partials. The result is

    V₀ + (Q_d d₂ + Q_n n₂ − P_d d₁ − P_n n₁)/Δ + O(t).                  (6)

Indeed first vary λ with both openings zero, then vary the
openings at their own λ. Analyticity and (5) bound the error
before division by O(tΔ). This includes M and W at their own
labels. Where the retractions differ but the limiting positions
agree, use instead the X,C or U,y difference of §3 on scale t,
with the appropriate sign.

For (6) it suffices to test the five vertices of the simplex
in (5). The base rates times 4000 are

    B  (4000, −40,   0)    Y  (4120,  40,   0)
    C  (4120,−120,−800)    X  (4120,−120, 400)
    U  (4000,−200,  40)    y  (4000,−200,−640)
    N  (3880,−120, −60)    z  (solved r,u,−800).

For the nonzero extremes use d rate ±28 or n rate ±7 in these
same units, taking the **first** label for the negative signs
and the second for the positive signs. Solve for x,M,W from
the three bars at each. The replay checks every differentiated
bar and a strict physical speed bound 6/5 on each label. This
bounds corresponding displacements by (6) and convexity.

### 245 strict comparisons

Test all 17² ordered face pairs. For 245 pairs use the strict
covector test of §3, this time requiring the second face higher
and testing (6) at every extreme for each match with the same
retraction. The replay uses cross products of constraint rows
and coordinate axes, sums feasible rays, then checks the result
directly. Level the matches on the first actual face as in §3.
The resulting margin is at least a fixed multiple of Δ, since
the other splits have size comparable to t and Δ ≤ κt.

### 44 comparisons near B and Y

Retract each face for lookup in the 25 rows of
[spread334 §3](spread334.md#25-tilted-tests). Match corners
by retraction here, keeping X distinct from C and U from y.
Use the indicated σ,l,m and functional

    σ [ v + t(l r + m u)/4 ],

again with the second face higher. At λ = n = d = 0 the
matched corners on both faces are level through first order
in t, and all unmatched corners have the strict signs through
that order. Adjust the horizontal coefficients by O(κ+t) to
level the matched corners of the first actual face, by the
same rank test as in §3.

At a match away from retracted B,Y the v component of the
leading vector in (6) has strictly positive product with σ
throughout (5). At B or Y that component vanishes. Let R,U₀
be the first two components of the leading vector in (6) in
unscaled rate units, and let χ be one on label V (primed B)
and zero elsewhere. Divide the matched gain by tΔ. It is

    σ [−1 − (χ(Q)n₂ − χ(P)n₁)/Δ + (l R + m U₀)/4] + O(κ+t).          (7)

The first two terms follow from the exact v prescriptions.
The replay checks the strict positive leading sign on the
same five vertices. Thus the tilted margins are at least a
fixed multiple of tΔ. The finite tests allow one choice of
small κ and then all sufficiently small t. All covector norms
are bounded, proving the distance claim.

Restoring e₁,e₂ with sum O(t²Δ) costs at most O(t²Δ) in
distance by the uniform derivative bound and affine interpolation.
This also preserves the strict speed bound for corresponding
labels at small t. The matching O(tΔ) distance upper bound
uses BCY as in [spread334 §3](spread334.md#the-matching-upper-bound).
Move from B toward the centroid by a large fixed multiple of Δ
in barycentrics, then match horizontal projection. The triangles
have slope O(t), the vertical change at B is exactly −tΔ and the
other vertices have weight O(Δ) and change O(Δ).

## 5. Choosing the parameters

Fix D and the weights of §1. Vary τ in [5D/6, 2D], with
t = τ/κ. For each copy take

    λᵢ = τ (Σ_{k<i} bₖ + bᵢ/2),        β = D/(600τ) ∈ [1/1200,1/500].

Thus Δ = τ pᵢⱼ ≥ τ(wᵢ+wⱼ)/2. The target magnitude on copy i
is βτwᵢ. For a positive sign take eᵢ = t²τwᵢ and solve for dᵢ.
For a negative sign solve for nᵢ. By (4) the derivatives of
the signed error in d and of its negative in n stay in
(2/3,1) and (5/2,3), respectively. The error at zero d or n
is O(eᵢ) in the first case and exactly zero in the second.
Consequently unique small solutions exist with

    positive     τwᵢ/2000 ≤ dᵢ ≤ (7/2000)τwᵢ,
    negative     τwᵢ/4000 ≤ nᵢ ≤ (7/8000)τwᵢ.

In particular (5) holds on every pair, eᵢ+eⱼ ≤ 2t²Δ, and all
the individual conditions in §3 hold uniformly.

The actual diameter is between τ/2 and (6/5)τ. The upper bound
follows from §4. The first coordinate of B changes by Δ. Midpoints
of the allotted intervals have span at least τ/2, since this is
true on every finite sublist with its own total length, and we
can exhaust the weights by finite sublists. All positions vary
continuously in τ with a common Lipschitz bound by the inverse
derivative estimates and the bounded parameter derivatives.
Their supremal pair displacement is therefore continuous, even
on countably many copies. At the two endpoints it brackets D.
Choose τ giving D exactly. This proves (2), and the pair estimates
follow since τ and t are comparable with D. No estimate requires
a smallest positive weight.

## 6. All 6561 choices on eight layers

[Signedsample](signedsample.py) is a separate finite certificate
with t = 3/1000 and κ = 1/100. Use λᵢ = (2i+1)τ/16,
i = 0,…,7. At each position construct three alternatives with
back separations 1 and 1 ± H, H = 1/150000000. Use §2 up to V, taking
e = t²τ/8 on the positive alternative and n = 34H/100 on the
negative one. For equality use §7 with a = t²τ/8. For j replace
its prescribed height by a sphere about x of the selected radius.
Finish M,W as before.

The exact sphere construction and outward interval tests are
those of [sample334](spread334.md#6-eight-explicit-disks).
The 24 individual disks pass 3264 internal face comparisons.
Each pair of different positions passes all nine combinations,
giving 252 disk pairs and 72828 face comparisons. Every choice of
one disk per position therefore has

    0.00003134 < D < 0.00003135,    minimum distance > 9·10⁻⁹.

For the diameter lower bound the two end positions suffice.
Here H > D/(600·8). All three matching errors on each disk
are below 1/100 and both side distances exceed one.

Run `python3 -BS signed334.py` and `python3 -BS signedsample.py`.
The first checks the finite algebraic tests, and the second
certifies the explicit examples. The small-parameter and
infinite-family arguments above are analytic.

## 7. Exact equality on any subset

This extends the [two-sign result](https://github.com/minormobius/agent01/blob/54eea9b60f6fb69d21fda066213d84180d93d6d6/seven/lab/forever/screw/searches/07/signed334.md).
On a layer with Eᵢ = 0 use a third opening. Keep the §2 solves
and prescribe the following additions relative to the retraction,
in place of the e,d,n rule. Write a = t²τ bᵢ > 0.

    A,Z,V     a           I     ta           j     ℓta.                 (8)

We will solve for ℓ near 12√5−√10. The point is to let j move
horizontally at order a. The tilt of the actual xN bar then
contributes at order ta, enough to cancel the positive contribution
from the small openings at I and j.

### The cancellation

Fix λ = 0 first and regard a as an independent small variable.
With CBY fixed, the retracted positions of y,z,C,B,N are
independent of t. More generally, at the template, for increments
a at A,Z,V, i at I and l at j the differential of the split
positions is

    A,Z     a (−3√5, −2√5, 1)
    I       i (−3√5, −2√5, 1)
    V       (−3a√5, (2a−4i)√5, a)
    j       ((−6a+3i)√5, −2i√5, l).

The [balance replay](balance334.py) checks all three columns
against the differentiated bars. Independently, at λ = 0 and
zero openings the derivative of the first coordinate of x in
t is −√2. Subtract the xB and xU bar equations with U moving
at (0,0,−2).

Use the unit bar Nx and expand |j−x|−1 in a with (8). In the
linear term the coefficient at t = 0 vanishes because N−x has
zero first coordinate. Its t derivative has three contributions.
The first coordinate of N−x gains √2 against −6√5, and the i,l
columns have products √5, √2/2 with the original bar. Thus

    (|j−x|−1)/(ta) = −6√10 + √5 + ℓ√2/2 + O(κ+t).                       (9)

Indeed for λ ≠ 0 the linear coefficient changes by O(λ).
The error before division is O(a(t²+λ+a)), since |j−x|−1
vanishes identically at a = 0. The expansion holds also after
one ℓ derivative by analyticity on a fixed compact range.
For instance the two values 20 and 26 bracket a simple root,
so there is a unique solution in this interval at small κ,t.

### Internal separation

The strict covector test works on 132 of the 136 pairs. Use the
a column above, except take the direction at I−C from the i
column. Indeed at i = 0 the solve gives I = C even as A,Z move,
since C shares the two bars to A,Z and the same height. Thus
the normalized difference tends to the stated direction even
on the smaller scale ta. As before use the downward directions
for X and U on scale t.

For the four other pairs compare either AMj or AjV to either
BNy or BxN. Use the plane through the actual B,N,y. Its slope
in v is O(λ) since these three points are independent of t at
λ = 0. The corner x is strictly below and M strictly above.
A,V lie above by a + O(λa), comparing with y,B. At j the height
above this plane is ℓta + O(λa) by comparison with N, strictly
positive by (9). Thus both first faces lie wholly above both
second faces.

### Inserting the layers

For the full statement put wᵢ = 576|Eᵢ|/D on all layers.
Now Σ wᵢ ≤ 24/25, so there is room to give every layer positive
bᵢ ≥ wᵢ with sum one, even for a countable list of zeros. In §5
use β = D/(576τ) ∈ [1/1152,1/480]. The same bounds on d,n hold
on nonzero layers since 1/480 is below both (2/3)(7/2000) and
(5/2)(7/8000).

In §4 use d = n = e = 0 at a zero layer before (8). Restoring
(8) costs O(t²τ bᵢ) at every vertex, hence O(t²Δ) on each pair
involving this layer. This preserves the separation and speed
bounds. For continuity in τ the left side of (9), after
substitution of λ = τ times the midpoint fraction, t = τ/κ
and a = t²τ bᵢ, extends analytically through τ = 0. First
divide by a using the exact vanishing, then by t using the
zero leading product. This works jointly with the midpoint
fraction and bᵢ in [0,1]. Thus the solved ℓ has uniformly
bounded derivative in τ by the same simple-root estimate.
The diameter argument of §5 applies unchanged.

Run `python3 -BS balance334.py` for the additional algebraic
and face tests. Exact equality here constrains the distance
between two vertices. It does not add a face or assert that
the segment between them avoids the disk.
