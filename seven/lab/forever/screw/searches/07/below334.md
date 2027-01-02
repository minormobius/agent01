# Seven 07 · The sharp split cost below π on every disk

2 January 2027 · Draft for independent review · [Finite checks](below334.py) · [Two examples](belowsample.py)

**Yes, the whole stack can attain the factor 24√5/q to leading
order, including its top.** At a fixed small angle q below π the
sharp limiting ratio of tip split to absolute length error is

    1/g(q) = √(3 + (3 + 12√5 cot(q/2))²) = 24√5/q + 3 + O(q).         (1)

The upper bound needs just one embedded disk. Either sign of
error works independently on each disk. At tolerance η one
can decrease the error per unit split by η. In particular
**all back segments can be unit** for g(q) ≤ η, reaching
q = (24√5 + o(1))η. We do not claim that the constant 24√5
in this last sufficient condition is optimal.

## 1. Local statement

Use [bearing334 §1](bearing334.md#1-template-and-weighted-bound)
at θ = π−q. Each labelled vertex must be within Euclidean distance
η of its moved template position, in a common frame. Recall that
U denotes unprimed A and A,V,I,j denote A′,B′,X′,x′. Each disk
has the 17 closed equilateral faces in the cyclic links

    B    C Y X U x N y
    C    A Z W Y B y z
    A    V I Z C z M j.

Keep all 32 unit edges and measure

    E = |j−x|−1,            L = |j−N|.

The segment xj is extra. Define ε = +1 when AVI lies above ByC
in the graph order along v and −1 otherwise. Use S = εL as
the signed split. Put s = sin q, c = cos q and use the continuous
formula

    g(q) = s / √(3s² + (3s + 12√5(1+c))²).

For all sufficiently small q ≥ 0 and η > 0, each embedded disk
satisfies

    |E|/L ≥ g(q) − O(η).                                                (2)

When η/q is sufficiently small, E has sign ε. No order between
disks or clearance hypothesis on xj is needed for this bound.

Conversely, on any finite or countably infinite linear order of
size at least two prescribe nonzero real Sᵢ and real Eᵢ. Put

    m(u,w) = max(|u|, |w|, |u−w|),       J = sup Σ m(Sᵢ,Sⱼ),

summing over successive pairs of arbitrary finite increasing
sublists. There are absolute constants c₀,δ > 0 such that the
following conditions suffice to realize these data with prescribed
displacement diameter D.

    0 < D ≤ c₀ η,             J ≤ D/6,
    g(q) − η ≤ Eᵢ/Sᵢ ≤ g(q) + δ   for every i.                           (3)

Here D is the supremum of distances between corresponding
vertices in different disks. Realization is by pairwise disjoint
embedded disks ordered from highest to lowest on ByC at the
fixed projected template centroid. All extra segments xj are
clear except at their own ends.

For n disks, |Sᵢ| = D/(12(n−1)) works for **every sign pattern**.
If all signs agree take D/(6(n−1)). More generally Σ |Sᵢ| ≤ D/12
suffices. These conclusions use m(u,w) ≤ |u|+|w|. The scale D/n
is optimal up to constants by [pair334 §1](pair334.md#1-statements).

Taking Eᵢ/Sᵢ = g(q) proves sharpness in (1) as η decreases to
zero. As q decreases with η/q → 0, (2) bounds L/|E| by
(1/g(q))(1+O(η/q)). Choosing Eᵢ/Sᵢ = g(q)−η shows that the
order of this relative correction is necessary. At g(q) ≤ η
choose Eᵢ = 0. The results concern local patches only.

## 2. A bound from four directions

Use coordinates (r,u,v) on axes i,h f,h k, h = √3/2, as in
[slide334 §1](slide334.md#1-an-exact-template-and-two-openings),
with metric diag(1,3/4,3/4). In one copy put

    α = v(A−y),        ι = v(I−C),       ν = v(V−B),
    j−N = (r,−c d−s e,s d−c e),
    σ = |A−y| + |I−C| + |V−B| + L.

By [bearing334 §2](bearing334.md#2-rotated-equations-and-the-two-signs)
and [price334 §2](price334.md#2-three-possible-directions-suffice-for-the-upper-bound),
with q on the present side of π, we have up to O(ησ) in each row

    d = 2√5 c ι + s(α+ν)/2,
    r = −3√5 ((1+c)α−cι) + 3s(ν−α)/4,
    E = d/2 − e/√2,
    εα, ει, εν, −εe ≥ 0.                                                (4)

Indeed the first two rows use the four bars from j,N to their
bases. The third pairs j−N with the template N−x, with rotated
components (0,2/3,−2√2/3). Replacing the actual unit vector costs
O(ηL) and the Taylor remainder is O(L²). The last row compares
the two disjoint graphs AVI,AjV and ByC,BNy at matched corners.
At the back use height v + (s/c)u. Its difference at j,N is
−e/c. Its slopes on the two back triangles are O(η). Thus the
same projected corner correction works for all four signs.

Multiply the linear rows by ε and clip the four signed inputs
in the last row to the nonnegative half line. The change in
each input and output including the norm L is O(ησ).
The following table gives the linear cost and ratio on the
positive unit axes after clipping.

    axis        cost in εE       norm divided by cost
    εα             s/4                     1/g(q)
    ει             √5 c                    √12
    εν             s/4                     √12
    −εe            1/√2                    √(3/2)

For α alone, r = −3√5(1+c)−3s/4 and d = s/2 in the signed
coordinates. For each of ι and ν alone r = 3d/2. Use
L² = r² + 3(d²+e²)/4. At q = 0 read the cost inequalities
by continuity. Since g(q) < 1/10 for small q, on the last
three axes at least half the cost remains after subtracting
g(q) times the norm. By the triangle inequality and undoing
the clipping,

    ε E ≥ g(q)L + (|ι|+s|ν|+|e|)/8 − O(ησ).                            (5)

Here σ = O(L+|ι|+|ν|). Indeed the r equation controls |α|
by this expression plus O(ησ), and the first three vector
equations in bearing334 (3) then control σ by absorption.
If η/q is sufficiently small, absorb the |ι|,|ν| portions of
the error in (5). The result is at least (g(q)−O(η))L > 0.
Otherwise g(q) = O(η) and (2) follows from nonnegativity.
This argument is why the first disk obeys the same bound as
the others.

## 3. Motion, translation and tuning the cost

Take t = 5η/7. To leave room at the raised corner N use a
slightly different starting angle π−Q, with

    sin Q = sin q + t/100,             H = tan Q.

Start at that template. Use 0 ≤ λ ≤ κt, 0 < |a| ≤ κt and
t/50 ≤ b ≤ b₀ with positive κ,b₀ sufficiently small. All
increments below are from the starting template, before a
common translation. Follow [split334 §3](split334.md#3-a-motion-with-an-adjustable-split)
with the following specifications.

* Move B by (λ,−700λ/4000,−tλ). Give Y increments 8λ/4000
  and −tλ in u,v and solve BY for r.
* Solve unit distances to the indicated centers in order,
  prescribing the stated v increments at two-center solves.

      C BY   −7170λ/4000        X BY   −3t+λ/10
      U BX   −2t+λ/100          y BC   −7160λ/4000
      N By   −260λ/4000         x BUN
      z Cy   −7820λ/4000
      A Cz   as y plus a        Z CA   as z plus a
      I AZ   as C plus ta/50    V AI   as B plus ta

* Solve j on A,V prescribing (v+H u)(j−N) = ba. Finish M on
  A,z,j and W on C,Z,Y.

All branches are analytic near the origin by the nonzero
minors of slide334. The oblique height reduces there to v.
At zero opening a = 0 the labels A,Z,I,V,j retract exactly
to y,z,C,B,N by uniqueness, independently of b. Consequently
each difference factors analytically by a, and I−C even by
ta since both tips solve the same two bars to A,Z.

**Fitting the tolerance.** Translate all disks by

    t (2/5, 1/4, 3/2).

At q = λ = a = 0 the untranslated t derivatives have only
v components except at x,M. They are −3 at X, −2 at U,
1/100 at j,N and zero on all other labels apart from x,M.
The three bars at each of x,M determine the remaining rates.
[The replay](below334.py) checks that after translation every
speed is strictly below 7/5 in the given metric. For a small
fixed q the starting point at t = λ = a = 0 is the required
template at π−q. By continuity the strict speed bound persists
with room for the O(κt) changes from λ,a. Thus every vertex
lies within η. The translation has no effect on distances.

**Prescribing a signed split first.** Put

    W₀ = |(j−N)/a|,         G = (E/a)/W₀

with analytic extensions at a = 0. At the origin W₀ = 6√5.
The equation a W₀ = S has a unique local inverse with
|a| ≤ |S|/13.3 and sign a equal to sign S. Section 4 shows
that sign a is precisely ε. Allow |S| ≤ κt and substitute
this inverse into G. At λ = t = S = b = 0 the α direction
of (4) gives G = g(q) exactly, for each small q.

At the origin, ∂G/∂b = 1/(6√10) > 0 from the last cost
column of the table. Indeed at q = t = 0 we have e = −ba,
and E/a vanishes at b = 0 after setting λ = S = 0. This
derivative stays bounded below by a positive constant. At
the lower endpoint b = t/50, the derivative of G in t at
q = λ = S = 0 is

    [1/400 − 6√10 + √5/50 + √2/100] / (6√5) < −7/5.                    (6)

To see this, differentiate E/a. Changing Q alone contributes
1/400 from sin Q divided by four. At fixed Q = 0 the drop
at U gives the first component −√2 for the t derivative
of x, by [split334 (7)](split334.md#3-a-motion-with-an-adjustable-split).
It pairs with the opening (−6√5,0,0) at j to contribute
−6√10 to the length derivative. The height additions at
I,V,j contribute √5/50, zero and √2/100 by the differentiated
bars of split334 (4) before the unit constraint on xj.
The denominator has zero multiplier since E/a vanishes at
the origin.

It follows, taking q,t,κ sufficiently small, that the value
at b = t/50 is below g(q)−7t/5 = g(q)−η. This uses the
strict margin in (6), continuity in q and the O(κt)
perturbation from λ,S. At the fixed small b₀ it exceeds
g(q)+δ for a uniform δ > 0 by the positive derivative.
Hence every price E/S in (3) can be set exactly. The inverses
for a,b have bounded λ derivatives for fixed S and price,
uniform even as S tends to zero.

## 4. Embedding for both signs

At the flat origin the directions from the retraction labels
to the opening labels, with the sign of a still to be applied,
are

    A,Z,I       R = (−3√5,−2√5,1)
    V           (−3√5,2√5,0)
    j           (−6√5,0,0).

For I divide by ta/50, otherwise by a. The I direction follows
from the two bars shared with C. Deviations tend to zero with
q,t,b₀. X,U split down from C,y or I,A with directions divided
by t within O(κ+t) of the vertical vectors of heights −3,−2.
These controls apply also when |a| is arbitrarily small.

The [exact tests](below334.py) give strict covectors as in
[slide334 §2](slide334.md#2-embedding-and-projection) on
123 face pairs for positive a, 131 for negative a and all
17 comparisons with the extra segment for either sign.
These covectors are constant on the limiting matches with
unmatched corners strictly separated, and strictly order
each match of different labels by its split direction. With
no matches all nine corner differences have strict signs.
Level the matched corners of the first member by a small
correction using independence of the edge rows. The strict
signs on normalized splits persist, so equality is possible
only on the prescribed common simplex.

Here are the remaining comparisons. Use height in v relative
to the given plane. The left triangle is strictly on the
indicated side and each right triangle weakly on the other.

    sign     left    side      plane     right
     +       AVI     above     BCY       BCY BYX BXU
     +       AVI     above     ByC       ByC
     +       AjV     above     BCY       BCY BYX BXU BUx
     +       AjV     above     ByC       ByC
     +       AjV     above     BNy       BNy BxN
     +       AMj     above     BNy       BNy BxN

     −       AVI     below     ByC       ByC BNy
     −       AVI     above     BXU       BXU BUx
     −       AjV     below     BNy       BNy

Indeed BCY and ByC have slopes O(λ), with y weakly above BCY
by [split334 §4](split334.md#4-embedding-the-disk-and-the-extra-segment).
Their vertex solves are unchanged. At λ = a = 0 the vertex N
is above both by sin Q ≥ t/100. All changes at N,j and of
those planes are O(κt), so both tips stay above. X,U are below
by their t drops, and x is strictly below already at the limit.
For A,I,V compare to y,C,B. The height gains a, ta/50, ta
keep their signs since projection corrections cost O(λ|a|).
In particular the ByC test gives ε = sign a.

BNy has gradient (0,−H) + O(λ). Relative to it the gains of
A,V,j from y,B,N respectively, divided by a, are

    1 + H(−2√5 + O(t)) + O(λ),
    t + H( 2√5 + O(t)) + O(λ),
    b + O(λ).

They are positive since b ≥ t/50 and λ ≤ κt. The signs at
M and x are strict at the limit.

Finally for a < 0 the plane BXU, with coordinates based at B,
has equation v + t(l r + m u) = 0 with l,m = 2 + O(κ+t).
Solve on X,U with limiting horizontal rows (1/2,1) and (1,0).
The left functional is positive at C,y by 3t,2t respectively
up to O((κ+t)t), hence positive also at I,A. At V its value
divided by t|a| tends to 2√5−1 > 0 as κ,t go to zero. This
uses the exact v difference ta. The vertex x is strictly
below, finishing the table.

## 5. Separation including the off-axis tilt

Take λ₂−λ₁ = Δ > 0, with

    m(a₁,a₂) ≤ (156/4000) Δ.                                           (7)

We show that all corresponding displacements are at most
(31/10)Δ and that the set distance, even including xj, is
Θ(tΔ). For these comparisons include the full Bxj triangle
in each disk. It retracts to BxN.

At λ = a = t = q = b = 0 the base λ rates L₀ and opening
rates W are exactly those in [split334 §5](split334.md#5-separating-two-layers).
The j rate in a agrees because the imposed height derivative
at the origin is zero. For matched retraction labels F on the
first disk and G on the second,

    (G₂−F₁)/Δ = L₀(F) + (a₂ W(G)−a₁ W(F))/Δ + O(q+t+b₀).               (8)

First vary λ at zero opening, where b has no effect. Then
use the a derivative separately on each side. All errors
before division multiply Δ or one of the |aᵢ|, so unrelated
choices of b on arbitrarily close disks are allowed.

For F = G we need only the difference of the a parameters.
For distinct labels with the same retraction only one of
W(F),W(G) can be nonzero. Thus (7) allows a test at the base
and both signs of 156 times either opening rate added to 4000
times the base. The replay uses all these possibilities on
one covector in each test. The strict speed bound at the
endpoints gives the claimed displacement bound by convexity.
The first coordinate at B changes by Δ.

For the 324 ordered comparisons, choose functionals with
the right member higher. Level on the left matched vertices.

* **278 strict tests.** In addition to retraction matches use
  the limiting coincidences X = C and U = y. The latter
  comparisons use the t drops of §4. All retraction matches
  have strict rate signs in (8). The unmatched corners have
  strict limiting signs. Leveling costs o(1) by independence
  of the edge rows. Thus all required margins are at least
  of order Δ, using Δ ≤ κt.
* **46 tilted tests.** Here match by retraction alone. With
  the triples l,m,z in [spread334.py](spread334.py), except
  BUx BYX changed to (6,10,1), take

      z [v + K u + t(l r + m u)/4].

  Use K = H exactly when **both** retracted triangles contain N.
  At q = t = λ = a = 0 the flat tests use the leading values
  and the linear t terms from the tilt and X,U drops, initially
  holding N fixed. They agree at all matches, and order every
  unmatched corner strictly through that order. The following
  checks justify using them at the raised N.

  In 26 pairs N is absent, and in 12 it occurs only on the
  left with z = −1. In the latter its rise helps, and the
  horizontal change from the flat N costs O(t Q²) in the
  tilt. In the eight remaining pairs the readings are BNy
  against BNy or BxN with z = −1. At zero λ,a the contribution
  v+H u is exactly equal on B,y,N. The horizontal change again
  costs O(t Q²). The sign at x is strict at the limit.

  In all cases the left level discrepancies are O((κ+t+Q²)t).
  Adjust l,m by O(κ+t+Q²) using the full horizontal row rank.
  This keeps all the unmatched margins. Away from B,Y the
  retraction matches have strict v rate signs by (8).
  At a match over B or Y write r₀,u₀ for the leading horizontal
  rates in (8), and χ for the indicator of the actual label V.
  Apart from the K term the signed gain divided by tΔ is

      z [−1 + (χ(G)a₂−χ(F)a₁)/Δ + (l r₀ + m u₀)/4]
          + O(κ+t+q+b₀).

  This uses the exact v increment at V. The replay checks
  strict positivity at the same endpoints as (8). Where
  K = H only B of these two base labels is matched. There
  the extra term helps, **even for opposite signs**, since

      4000 u₀ ≤ −700 + 156·2√5 < 0.

  Thus the actual u displacement is negative and z = −1.
  No bound on H/t is needed.

The bounded functionals give distance at least a fixed
multiple of tΔ. For the opposite bound, move from the first
B a large fixed multiple of Δ toward the centroid of BCY
and match projection on the second BCY. There is enough
projected clearance by nondegeneracy. The v difference at
equal weights is O(tΔ+Δ²) by the B step, and matching costs
O(λ₂Δ) by the slope.

## 6. Assigning the diameter

For each index i take the supremal sum defining J restricted
to sublists ending at i, allowing the singleton with sum zero.
Divide by J to get pᵢ in [0,1]. Appending j gives

    pⱼ−pᵢ ≥ m(Sᵢ,Sⱼ)/J        for i < j.

The span is one by adding along sublists approaching J.
Also |Sᵢ| ≤ J. In a finite list one may just sum successive
costs, since m(u,w) is the diameter of {0,u,w} and insertion
cannot reduce the sum.

For τ between 10D/31 and D use λᵢ = τ pᵢ. Choose c₀ small
enough that D ≤ κt. Apply §3 to the given Sᵢ and prices.
For equal signs the largest magnitude bounds the difference,
and for opposite signs the difference is the sum of magnitudes.
Thus m(aᵢ,aⱼ) ≤ m(Sᵢ,Sⱼ)/13.3 and

    m(aᵢ,aⱼ)/Δ ≤ J/(13.3 τ) ≤ 31/(60·13.3) < 156/4000.

So (7) holds. The diameter lies between τ and (31/10)τ.
It is continuous even as a supremum by the uniform derivative
bounds in §3. The two endpoints bracket D. The order of ByC
follows directly at the fixed centroid from the negative λ
rates at C,y, the nonpositive rate at B and the O(λ) slope.

## 7. Two certified stacks

Run `python3 -BS below334.py` and `python3 -BS belowsample.py`.
The first replay checks the algebra, margins, limiting rates
and finite separations. The graph orders, perturbation bounds
and inverse arguments are analytic.

The second replay takes t = 10⁻⁵, η = 1.4·10⁻⁵, λᵢ = i·10⁻⁹
for i = 1,…,8 and alternating signed splits of magnitude
2.4·10⁻¹⁰. It certifies the following two cases.

* Choose cot(q/2) = (√(η⁻²−3)−3)/(12√5), so g(q) = η and
  53.66787 < sin(q)/η < 53.66788. **E = 0 on all eight disks.**
* Choose sin q = 1/100. Then .00018623953 < g(q) < .00018623954.
  The first four disks have E/S = g(q) and the last four
  have E/S = g(q)−η, with alternating error signs.

In each case the maximum vertex error from the moved template
is below .993η. The diameter is between 2.04306·10⁻⁸ and
2.04308·10⁻⁸, so J < D/6. The minimum set distance exceeds
10⁻¹⁵.

For these examples use the equivalent third sphere at j of
radius 1+E about x. Measure b afterwards by the oblique height
and check t/10 < b < 27t. As in [split334 §7](split334.md#7-exact-finite-instance)
use outward intervals on the grid 10⁻⁸⁰. Iteration chooses only
a center for a. The endpoint signs on a bracket of radius
10⁻⁴⁸ and the local sphere solves throughout the bracket give
the exact prescribed split by continuity. All further tests
enclose the whole bracket. The replay checks the centroid order
and the same integer supports on the grid 10⁻³⁵ for 1224
internal and 9072 between-disk comparisons per stack. These
finite instances do not depend on the unspecified smallness
thresholds of the theorem.
