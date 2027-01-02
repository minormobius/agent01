# Seven 07 · The sharp cost of a large split below the top disk

2 January 2027 · Draft for independent review · [Exact tests and eight disks](price334.py)

**The factor is √84 in the limit.** It increases with the bearing.
For each sufficiently small fixed p > 0 above π the sharp leading
factor is

    Cₚ = cos p,     P = sin p,     d₀ = 2√5 Cₚ − P,
    F(p) = √(3 + (3 + 12√5/d₀)²).                                     (1)

A disk can approach this factor from either side even if its back
segment is required to stay clear. The length errors can have
either sign independently on every layer. The extremal motion
has a simple feature. V splits from B parallel to the first axis
to leading order, since the height change at A is twice that at I.

## 1. Statement

Use the [bearing334 template and ordering](bearing334.md#1-template-and-weighted-bound)
at θ = π+p. Take at least two pairwise disjoint embedded copies
of the same 17 faces. All 32 edges remain unit. Allow the extra
distance |j−x| to vary and write

    E = |j−x|−1,     L = |j−N|.

Thus j = x′ in the original notation. The other labels in the
calculation are U for unprimed A and A,V,I for A′,B′,X′. Every
vertex is within η of its template position in a common frame.
D is the supremal displacement between corresponding vertices.
All bounds are uniform for p,η sufficiently small and positive.

Sum over disks **other than the first**, omitting none if the
order has no first member. With the variables of §2 we have

    Σ [ L + 5(|α−2ι| + |e|) − F(p)|E| ]₊ = O(ηD/p),                    (2)

where [z]₊ = max(z,0). In particular

    Σ L ≤ F(p) Σ |E| + O(ηD/p),
    F(p) = √84 + (27√5/(5√84)) p + O(p²).

The second line follows by expansion of (1). The first disk
must be excepted by the unit example of
[bearing334 §1](bearing334.md#1-template-and-weighted-bound).
As η/p tends to zero, the cost in |E| of splits on the D scale
is thus bounded below. Near equality forces both differences
inside the penalty in (2) to be small in sum.

Here is a converse. Take p and η/p sufficiently small. On any
finite or countably infinite linear order of size at least two,
including its first member if present, prescribe **nonzero signed**
errors Eᵢ and numbers βᵢ with

    0 < D ≤ c₀η,         Σ |Eᵢ| ≤ c₁D,         |βᵢ| ≤ c₂ η/p.            (3)

For some absolute c₀,c₁,c₂ > 0 there are disks of exactly that
diameter, in the stated order, with the prescribed errors and

    Lᵢ = (F(p) + βᵢ) |Eᵢ|                                               (4)

on every disk. The extra closed segments xj are clear except
at their own ends. One can also insert zero errors as in §6.

For example, take two equal absolute errors each a fixed small
multiple of D. Choosing β = 0 gives sharpness for each fixed p
as η tends to zero, and hence in the joint limit. Choosing
β = c₂η/p shows that the remainder in the sum bound cannot be
o(ηD/p), even with nonzero errors of order D. No assertion about
extension to the entire tiling is needed.

## 2. Three possible directions suffice for the upper bound

Use coordinates (r,u,v) of metric diag(1,3/4,3/4) and put

    α = v(A−y),     ι = v(I−C),     ν = v(V−B),
    j−N = (r,−Cₚ d + P e,−P d − Cₚ e),
    σ = |A−y| + |I−C| + |V−B| + L.

By [bearing334 §§2–3](bearing334.md#2-rotated-equations-and-the-two-signs)
we still have the first rows of (3) there, the signed graph
orders (4), and

    Σ σ = O(D),        Σ |ν| = O(ηD) off the top.                        (5)

Indeed the two graph tests and the BU cut use just the incident
triangles. The block order and summed displacement bounds come
from [pair334 §§5–6](pair334.md#5-from-order-to-contact) with
independent x,j. The opposite orders on BY and telescoping at
C then give the second estimate in (5). None of these steps
uses |j−x| = 1.

Now the equations with errors O(ησ) are

    d = 2√5 Cₚ ι − P(α+ν)/2,
    r = −3√5 ((1+Cₚ)α − Cₚ ι) + 3P(α−ν)/4,
    E = d/2 − e/√2.                                                     (6)

For the last equation expand about the actual unit vector N−x,
then replace it by the template vector. Its last two coordinates
in the rotated frame are 2/3,−2√2/3. The quadratic remainder
is O(L²) = O(ησ).

Choose the sign ε of AVI above ByC as in bearing334, ±1 according
to the order. Up to an O(ησ) allowance we have

    εα, ει, −εe ≥ 0,       2√5 P ε(α−2ι) ≤ Cₚ εν.                      (7)

The last inequality compares V with B on the back triangles.
In (6) multiply all variables by ε and set ν to zero. Clip ει
and −εe to the nonnegative half line, then clip εα to the
interval from zero to twice the clipped ει. Denote the resulting
triple by (A₀,I₀,J₀) in the order α,ι,−e. By (7) the total
change in the inputs is at most a constant times

    (|ν| + ησ)/P.

The same is true of the outputs r,d,e,E, the norm L and the
penalty in (2), using the linear equations without their errors.
It therefore suffices to prove the desired inequality exactly
on the clipped cone and sum these allowances by (5).

The three rays below have nonnegative coefficients I₀−A₀/2,
A₀/2 and J₀ respectively. The table gives the length error
from (6) and the ratio of the norm to that error.

    (A₀,I₀,J₀)        error             ratio
    (0,1,0)           √5 Cₚ             √12
    (2,1,0)           d₀/2              F(p)
    (0,0,1)           1/√2              √(3/2)

Indeed on the first two rays r equals 3d/2 and −6√5−3d/2
respectively, and L² = r² + 3(d²+e²)/4. On the last ray
only e survives. Apply the triangle inequality to L and
linearity to the positive errors. The slack in F(p) times the
error is at least

    (F(p)−√12) √5 Cₚ (I₀−A₀/2) + (F(p)−√(3/2)) J₀/√2
       ≥ 5 (|A₀−2I₀| + J₀),

using F(p) > 9 and Cₚ > .99. This proves (2), including for
arbitrary families by the finite subset argument of bearing334.

## 3. Tuning the ratio without losing the sign at V

Use [bearing334 §4](bearing334.md#4-opening-above-π) through
the solve at z, starting at the moved template. In particular
B has increments (λ,0,−tλ), X,U drop by 3t,2t up to O(λ),
and all parameter ranges below use small constants. Set

    0 ≤ λ ≤ κt,      0 < |a| ≤ κt,       |b| ≤ t/(20P),

with κ, p and t/P sufficiently small. Use a signed opening a.
Replace the remaining two-center solves by the following ones,
specifying heights relative to the indicated actual vertices.

    vertex    unit centers      height difference
    A         C,z               v(A−y) = (2+b)a
    Z         C,A               v(Z−z) = (2+b)a
    I         A,Z               v(I−C) = a
    V         A,I               v(V−B) = ta
    j         A,V               (v−H u)(j−N) = ta,    H = tan p.

Finish with the usual three unit distances at M to A,z,j and
at W to C,Z,Y. The horizontal minors at zero parameters are
nonzero by [slide334 §1](slide334.md#1-an-exact-template-and-two-openings).
The oblique height at j reduces to v there. All these solves
are analytic on the local branches. At a = 0 the exact
retraction A,Z,I,V,j → y,z,C,B,N holds by local uniqueness.

In particular e = −Cₚ ta exactly. By the first rows of
[bearing334 (3)](bearing334.md#2-rotated-equations-and-the-two-signs),

    (V−B)/a = (−3√5(2+b) + O(t),  2√5 b + O(t),  t).                    (8)

Here all the errors after division are uniform down to a = 0.
The first two components use the bars in the unchanged front
part within O(t) of its template and the analytic factor a.
In particular H times the second component has magnitude
at most (2√5/(20Cₚ) + O(p))t. Thus the signed gain of V over B
in v−Hu is at least t|a|/2 in the direction of a, for both
signs.

Put G = E/a and R = |(j−N)/a| / G, extended analytically at
a = 0. G tends to √5 and the norm has nonzero argument. At
t = λ = a = 0, keep p,b fixed. In the derivative with respect
to a take (α,ι,ν,e) = (2+b,1,0,0) in (6) with zero errors.
This is exact since the derivative is taken at the moved
template. At b = 0 this gives R = F(p). At p = 0 it gives

    R = √(3 + (9+6b)²),        ∂R/∂b at b = 0 is 54/√84 > 5.

First solve E = aG for a at prescribed small E of either sign
with |E| ≤ κt. This gives |a| ≤ |E| and the signs agree.
At E = 0 the inverse a is zero for all b. Thus after the
substitution the derivative of R in b is still above 5 near
the origin. At b = 0 we have R = F(p) + O(t), uniformly since
λ,|a| ≤ κt. The endpoints b = ±t/(20P) therefore bracket
every target F(p)+β with |β| ≤ t/(8P) when p is small enough.
There is a unique b in this range for each target, and the
inverses have uniformly bounded λ derivatives even as E tends
to zero. This proves the tuning claim subject to disjointness.

## 4. One disk and its extra segment

At the flat origin the split directions divided by a are

    A−y, Z−z     2R₀       R₀ = (−3√5,−2√5,1)
    I−C          R₀
    V−B          (−6√5,0,0)
    j−N          (−9√5,−2√5,0).

Use the directions with the sign of a. At X,U the drops divided
by t remain 3,2 with O(κ+t) errors, also against I,A in place
of C,y. The [replay](price334.py) checks the strict supports of
[slide334 §2](slide334.md#2-embedding-and-projection) on 120 face
pairs for a > 0 and 128 for a < 0, plus all 17 segment tests
for each sign. Namely, identify limiting matches and find a
linear functional constant there, with strict signs on the
unmatched corners and on each directed split at a match. With
no matches separate all nine differences. Level the functional
on the actual matches of one face by an o(1) change using
independence of the edge rows. Strict signs persist on the
normalized differences. Hence equality requires precisely a
shared simplex. This also treats xj against BxN.

The remaining tests use planes. Write above and below for
comparison in v over r,u, using the whole plane. In each row
the left face is strictly on the stated side, the right faces
weakly on the other side.

    a > 0      left     side      plane     right
               AVI      above     BCY       BCY BYX BXU BUx BxN
               AVI      above     ByC       ByC BNy
               AjV      above     BNy       BCY BYX BXU BUx BxN ByC BNy
               AMj      above     BNy       BNy BxN

    a < 0      AVI,AjV  below     ByC       ByC
               AVI,AjV  below     BNy       BNy
               AVI      above     BXU       BXU BUx
               AjV      above     cut       BXU BUx

Here are the signs for the first three planes. As in
[bearing334 §4](bearing334.md#4-opening-above-π) their gradients
at λ = 0 are zero, zero and (0,H), with increments λ/4000 times

    BCY (−800,−400),     ByC (−640,−480),     BNy (−640,−310)

up to O((p+t)λ). Thus y is on or above BCY. C,Y are below BNy
by H plus (170,10) respectively in units λ/4000 for the
increments, up to the same errors. N is below BCY and ByC by
P = sin p plus increments (10,170) respectively in those units.
X,U are below all three by their drops, as u(U)−u(B) =
O(t²+λ) and the tilt helps at X. The signs at x,M are strict
already at the limit.

Relative to any of the three planes A gains over y and I over C
with sign a and magnitude at least |a|/2, by the limiting
directions. V gains over B with sign a by (8), since the λ
correction costs O(κt|a|). Relative to BNy the gain at j over
N is ta + O(κt|a|) by the imposed height. For negative a the
test against ByC at j also follows from the strict drop of N
of at least P and |j−N| = O(κt), with t/P small.

For the last two rows use functionals measured from B. The
BXU plane is the zero set of

    v + t(l r + m u),        (l,m) = (2,2) + O(κ+t).

This follows by solving on U and X with limiting horizontal
differences (1,0), (1/2,1) and the two drops. The cut plane is

    v − H u + t l r,         l = 2 + O(κ+t),

where l levels U with B exactly. For BXU the values at y,C
are 2t,3t up to O((κ+t)t). For the cut plane y,N give 2t,t
up to the same error by cancellation at the moved N. X is
strictly below the cut plane, with value −H−2t + O((κ+t)t).
Thus A,I or A,j as applicable remain strictly above, changing
the values by O(κt). The corner x is below both planes. At V
divide the gain by t|a|. For BXU it tends to 12√5−1. For the
cut plane it differs from 12√5−1 by at most 2√5/(20Cₚ) + o(1)
by (8), as κ,p,t/P go to zero. Both signs are strict. This
finishes the internal tests.

## 5. Two disks with independent signs

For a pair with λ₂−λ₁ = Δ > 0, impose just

    max(|a₁|,|a₂|) ≤ κΔ.                                                (9)

The diameter of the pair is between Δ and 3Δ, and the set
distance including the extra segments is at least a constant
times tΔ. Here is why the full table of [bearing334 §5](bearing334.md#5-separating-the-layers-uniformly-in-pt)
works with (9), even when t/P tends to zero.

At a = 0 all positions are exactly those used there for every
b. Compare at zero opening first, then open each disk at its
own parameters. At any matched pair under the retraction, the
difference divided by Δ is the old zero-opening rate plus
O(κ+t+p). This proves the diameter bounds using the first
coordinate of B and the speed check. Include Bxj in each disk
just for these comparisons. It contains the extra segment and
still retracts to BxN.

* The 258 strict tests need only the same rates, the limiting
  positions and the t drops at X,U up to O((κ+t)t). Those
  conditions persist.
* In the 60 tilted tests level the left matches as before. The
  changes of order O(κt) in vertex positions require changes of
  order O(κ) in the two tilt coefficients by horizontal row
  rank. Thus all unmatched signs and the strict v rate signs
  away from B,Y persist. At B,Y the margin before opening is
  of order tΔ, with the same sign under these changes of tilt.
  The only new corner there is V. Relative to B its change in
  v is ta and its change in H u is O(t|a|) by (8). The rest
  of the functional has horizontal coefficients O(t). Thus
  **on either side** its cost is O(t|a|) = O(κtΔ), small
  enough to keep the margin.
* In the six mixed tests the left triangle is BXU or BUx,
  independent of a. The matched B is always the actual B.
  The only possible change is j on the right in Bxj. There
  j is unmatched with strict limiting sign.

There are finitely many tests and their covectors are bounded.
The margins give the claimed distance. In particular ByC has
the required order, since it does not move with a.

## 6. Realization and zero errors

Fix κ small enough and take t = cη for a fixed small c > 0.
All labels are within η of the moved template by smoothness
and the exact retraction at a = λ = t = 0. Take c₀ small
enough that D ≤ κt. In §3 the range |β| ≤ t/(8P) includes
(3) with c₂ = c/8.

Give each index mass mᵢ = |Eᵢ| and let S be the sum. Place
each at the sum of all earlier masses plus half its own.
Rescale the span to [0,τ], where D/3 ≤ τ ≤ D. These are the
λ coordinates. For any two in order,

    Δ ≥ τ max(m₁,m₂)/(2S),

since the original span is at most S. This works in any
countable order, using the infimum and supremum. Solve §3
at each coordinate. Since |aᵢ| ≤ mᵢ we have (9) for small c₁.
The diameter lies between τ and 3τ by §5 and the full span.
It varies continuously, since the inverse solves have uniformly
bounded derivatives and so the supremum is Lipschitz in τ.
The two endpoints bracket D. This gives (4).

Optionally prescribe Eᵢ = 0 on any subset. There prescribe
a positive split Lᵢ in place of βᵢ and give the index mass
mᵢ = (1+p/η)Lᵢ, or just Lᵢ if it is first in the order.
Use Σ mᵢ ≤ c₁D in (3). On these disks use [bearing334 §§4–6](bearing334.md#4-opening-above-π),
with the same λ,t and the inverse for the split. Indeed all
disks still agree at zero opening for equal λ,t. The opening of
a zero-error disk meets its own side of bearing334 (9) by the
mass bound after shrinking c₁, including when the other disk
has nonzero error. Its V comparison there was per side, so
it combines directly with §5. All the other comparisons use
only the common rates and the O(κΔ) perturbations. The same
diameter argument applies.

## 7. An exact example

Run `python3 -BS price334.py`. The replay checks the ray
identities, the flat split vectors, the finite supports and
the rates. The order, perturbation estimates and inverse
arguments are analytic.

For an independent check it also takes P = 1/1000, t = 10⁻⁵
and eight indices i = 0,…,7 with λ = (i+1)10⁻⁸ and
a = (−1)ⁱ10⁻¹¹. It certifies

    9.16647210 < F(p) < 9.16647211,
    L/|E| = F(p)           on the first four disks,
    L/|E| = F(p) + .001    on the last four disks,
    2.23·10⁻¹¹ < |E| < 2.24·10⁻¹¹ with alternating signs,
    8.25578·10⁻⁸ < D < 8.25579·10⁻⁸,     minimum distance > 10⁻¹⁴.

The replay uses the outward interval sphere solves of
[bearsample](bearsample.py) on the grid 10⁻⁸⁰. For j rotate
the last two orthonormal coordinates by −p, add Cₚ(√3/2)ta
to the rotated last coordinate of N, solve on A,V and rotate
back. For each ratio target K, bisection only selects a
bracket in [−t/(20P),t/(20P)] of width below 10⁻⁴⁴. Opposite
signs of L−K|E| at its ends and a continuous solve on the
whole bracket certify exact equality somewhere inside.
All subsequent checks enclose the entire bracket.

The code reads the ByC order at the fixed projected centroid.
It checks 1224 internal and 9072 between-disk pairs, including
the extra segments, with the [same interval and integer
support tests as split334 §7](split334.md#7-exact-finite-instance).
The example makes no use of the unspecified small constants
in (3).
