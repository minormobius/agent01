# Seven 07 · Requiring large gaps almost everywhere

31 December 2026 · Draft for independent review · [Spacing theorem](even.md) · [Replay](even07.py)

In the expanding interval the best designated height approaches
the best mean exponentially fast in the number of highs per low.
Both slopes enter the exponent. Along schedules with one low
per period even the leading factor can oscillate. Sections
6–7 give the complementary result for sparse highs and a
threshold in the required floor.

## 1. Rate and phase

Use [even §§1–2](even.md) with fixed geometry, ρ₂ > 1 and
0 ≤ l < b. In particular H(x) is the optimal height in p units
at frequency x on the shut hinge with zero initial rate at D.
Write

    A = log(1/a),       B = log R,       θ = B/(A+B),      c = AB/(A+B).

As x increases to one,

    log(H(x)−b) = −c/(1−x) + O(1).                                     (1)

Here and throughout the constants may depend on the floor and
geometry. The more precise answer for k highs per low uses
the normalized excess e = y−y₀ = d₂(H−b)/Δ of even §2. Put

    e_k = d₂ [H(k/(k+1))−b]/Δ,     τ_k = exp(−ck),
    α = d/(1−a),                   β = 1/(R−1).

Write G_e for the high map at y = y₀+e and put

    V(e) = min(1, M, G_e(M−(y₀+e)/K)),
    I = [v₀, min(F⁻¹(v₀),V(0))].

Then

    e_k = τ_k Ψ(θ k)/(α+β) + O(τ_k²),                                 (2)

    Ψ(t) = max over v in I of
           inf over u in ℤ−t of  a^u (v₀−F(v)) + R^u (v−v₀).            (3)

The function Ψ is continuous, positive, one-periodic and
nonconstant. Thus for irrational θ the limit points of
e_k/τ_k fill a nondegenerate closed interval. For rational
θ there are finitely many values in the limit. All θ in
(0,1) arise in the geometric problem at each sufficiently
small fixed δ. Indeed on the interval between the two changes
in [slowpeaks §4](slowpeaks.md), R varies continuously from
infinity to one while a stays strictly between zero and one
including at the ends. The claim uses only intermediate values.

## 2. Exact reduction for one low

By the even spacing theorem test k successive highs with a
single low, repeated. In the direction of application of the
maps start with v just before applying the low. For e ≥ 0
the exact test for this period is

    0 ≤ v ≤ V(e),           G_e^k(F(v)) ≤ v                              (4)

for some v. Indeed the least periodic states satisfy equality
in each map by the increasing limit of the finite tests. The
last high input is at most M−(y₀+e)/K, proving necessity of
the third upper bound. Conversely the successive high inputs
are nondecreasing since G_e is at least the identity. The
third bound and strict increase of G_e give the cap on the
last input and hence on them all. Allow slack on the final
output to repeat the period.

The two high lines have fixed points v₀+αe and v₀−βe
respectively. Since the orbit is nondecreasing and the larger
slope wins on the right, a maximizing composition uses j
copies of the first line followed by k−j of the second.
Every such composition is a lower bound for the iterate and
at least one gives equality. Thus the last condition in (4)
is exactly the following k+1 inequalities, with 0 ≤ j ≤ k.

    [α(1−a^j) + β(1−R^(j−k))] e
        ≤ a^j (v₀−F(v)) + R^(j−k) (v−v₀).                             (5)

In particular all e_k are strictly positive. At e = 0 take
any interior point of I. It has strict room in all these
bounds and in the cap since V(0) > v₀ by even §2.

## 3. The leading factor

Set u = j−θk. Then a^j = τ_k a^u and R^(j−k) = τ_k R^u.
The choice of j nearest θk in (5) gives e_k = O(τ_k),
uniformly over v in [0,1]. Conversely at any fixed interior
point of I the two coefficients v₀−F(v) and v−v₀ are
strictly positive. For every real u at least one of a^u,R^u
is at least one. Thus e_k is bounded below by a positive
multiple of τ_k for all sufficiently large k.

Here are details justifying the uniform error in (2). Call the
two coefficients P(v) and S(v), in the displayed order.
At optimizers in (4) **both are bounded away from zero on
the positive side** for large k. Otherwise take a subsequence
with v converging and, for example, limiting P ≤ 0.
Choose a fixed large L and take u in [−L−1,−L] on the shifted
lattice. This choice occurs in (5) for large k. After division
by τ_k the limit superior of the right side is at most R^(−L),
whereas the left is bounded below independently of L in the
limit. This is impossible. For S use [L,L+1] and a^L.
The identical argument applies to maximizers of (3) uniformly
in phase, using the fixed interior point as a lower bound.
The infimum in (3) is upper semicontinuous as a function of
v, so a maximizer exists even before this restriction.

On the resulting compact range with P,S strictly positive,
only bounded |u| can minimize (3) or the right side of (5)
divided by its positive coefficient on e. Indeed the numerator
after scaling grows uniformly at either end and the coefficient
is at most α+β, while a nearest integer gives a bounded ratio.
On bounded |u| that coefficient is α+β+O(τ_k). The minimum
in (5) as an upper bound for e is therefore the expression
in (3) at that v times τ_k/(α+β), with error O(τ_k²).
This estimate uses finitely many consecutive j near θk and
is uniform on slightly enlarged compact ranges as well.

Finally V(e) = V(0)+O(e) since the cap is piecewise affine.
Clipping an optimizing v of (4) to V(0) moves it by O(τ_k),
changing the last estimate by O(τ_k²) since the finitely many
scaled functions have bounded slopes. This proves the upper
bound. Conversely take a maximizer of (3) and clip it to
V(0)−C τ_k for a sufficiently large fixed C to cover the cap
for every e up to the proposed leading term. The resulting
loss is again O(τ_k²). Decreasing the leading term by a fixed
sufficient multiple of τ_k² now satisfies every inequality.
This proves (2). Monotonicity between k/(k+1) and (k+1)/(k+2)
then gives (1).

## 4. Why the factor varies

Periodicity is immediate. Positivity and continuity follow
from the interior point bound and the finite restriction of
§3 on a common compact set. To see nonconstancy restrict
t to [0,1]. The list of relevant integers u+t is finite.
On each affine part F(v) = m v + h, the maximum of the lower
envelope in (3) occurs at a fixed endpoint or an intersection
of two lines. One may cut down to P,S ≥ ε > 0 as in §3,
so every candidate used has both coefficients positive.

At a fixed endpoint the value for any one integer is a positive
linear combination of a^u and R^u. At an intersection indexed
by u and u+n with n a positive integer,

    P(v) = λ (R/a)^u S(v),            λ = (R^n−1)/(1−a^n) > 0.

The common value is therefore

    (1+λ) [v₀−m v₀−h] R^u / [m + λ (R/a)^u].

The bracket is positive there since it equals P(v)+m S(v).
Each candidate is a nonconstant analytic function of t.
A finite collection of them cannot take one fixed value
between them at every t in an interval. This proves the
claim. For irrational θ the multiples modulo one are dense
by the elementary small-step argument. Among N+1 consecutive
multiples two differ modulo one by at most 1/N. Repeating that
nonzero step gives a 1/N net in either direction, starting
arbitrarily late. This proves the stated limit set.

## 5. A rational example with three phases

Take the first example of [even §6](even.md). Here a = 1/4,
R = 2, d = 1/16, M = 3, K = 2. This illustrates the recursion
independently of the geometric constants. We have θ = 1/3,
y₀ = 12/13 and v₀ = 1/13. For k = 3m+i, m ≥ 1, i in {0,1,2},
the **exact** answer is

    e_k = 252 / [169 (4+6·2^i) 4^m − 1456].                            (6)

Indeed use F(v) ≥ v/4 in (5) and put

    U = v₀+e/12−v/4,       W = v−v₀+e,        4U+W = 3/13+4e/3.

The upper bound on (13/12) 4^m e is the minimum of

    4^(−n) U + 2^(n−i) W,                   −m ≤ n = j−m ≤ k−m.

The n = −1 and 0 lines have opposite weak slopes in v.
Equating them gives W = 6·2^i U, hence bound 7U. Solving
for equality gives (6). Conversely at this e take that U,W
and v = W+v₀−e. Here 0 < e < 1/20 and 0 < W ≤ 3/13+4e/3,
so 0 < v < 4/7 and F(v) = v/4. The caps are slack.
The expression as a function of real n is convex, so the
two equal adjacent integer values are minimal. This proves
feasibility. Rescaling (6) by 4^(k/3) gives three distinct
limits.

    python3 -BS even07.py

The replay compares (5) with the cyclic solve for k = 1
through 16, and verifies (6) by (5) at k = 3 through 19
and 90 through 92 in rational arithmetic.

## 6. A floor threshold for sparse highs

There is a different change near frequency zero. Return to
the geometric data of §1. Let H_s be the sharp isolated
peak with the chosen floor from [slowpeaks (1)](slowpeaks.md).
There is a unique l_c in (0,b) given by M = R/K, and

    log(H_s−H(x)) = −A/x + O(1)          for l < l_c,
                    −c/x + O(1)          for l ≥ l_c                    (7)

as x decreases to zero. At and above l_c the **entire**
normalized curve (H(x)−l)/(b−l) is independent of l.

First, K < R and dR < 1 on the geometric interval for all
sufficiently small δ. In the original notation of profile07
and slowpeaks,

    R−K = q(γ−c₄ E/D) > 0,
    dR = q M₁ (γC−c₄ G)/(CE−GD) = O(q).

The denominator stays positive and bounded away from zero
where C approaches zero, by profile07 §6. The expanding
interval shrinks to such a point. Put L = d₂/(R−1)+d₁/(1−a).
Then Δ = L(b−l) and

    M = [B(b)−t_b]/[L(b−l)] + [1/κ+d₁/(1−a)]/L.

Hence M is strictly increasing and tends to infinity.
For l = 0 the peak is given by the input cap with strict
room on the output by slowpeaks §2. Thus y = KM gives
G(0) < 1 and KM < R, proving existence and uniqueness of l_c.

In normalized units the sparse peak is

    y_s = min(KM,R).

Indeed the isolated high has input zero and must pay
y ≤ KM and G(0) ≤ min(M,1). If M < R/K, at y = KM we
have d y < min(M,1) by dK < dR < 1 and
1−R+KM < min(M,1). For the latter inequality when M ≤ 1
use (K−1)M < R−1. When M ≥ R/K the input cap is redundant
at every high. The output bound G(v) ≤ 1 already implies

    v ≤ (R−y)/R ≤ M−y/K.

Here M > 1, so the low cap is redundant as well. This proves
the peak formula and the independence statement, since
(H−l)/(b−l) = y/y₀.

## 7. One high and k lows

Write z = y_s−y and let z_k be the optimal loss at frequency
1/(k+1). By even §6 we need some high input v ≥ 0 with

    v ≤ M−y/K,          G(v) ≤ min(1,M),          F^k(G(v)) ≤ v.         (8)

Under these conditions the intervening lows are legal.
For fixed y just below y_s a sufficiently small positive
v satisfies the first two conditions with G(v) < 1.
Thus z_k tends to zero.

Below l_c the cap requires v ≤ z/K. Near z = 0 we have
G(v) = G_{peak}(0)+O(z) with 0 < G_{peak}(0) < min(1,M),
where the subscript indicates y = y_s. Choose a fixed n
with F^n(G_{peak}(0)) below the corner v_f of F. For all
k ≥ n and small z the last left side in (8) is

    a^k [C₀+O(z)],              C₀ = a^(−n) F^n(G_{peak}(0)) > 0.

Necessity with v ≤ z/K and sufficiency by taking v = z/K
therefore give z_k = K C₀ a^k + O(a^(2k)).

At or above l_c, y_s = R. For small z the expanding row
of G wins throughout [0,1] by dR < 1, giving G(v) = 1−z+Rv.
The iterates of F first use the expanding row, then the
contracting row, because the orbit decreases. Thus the last
condition of (8) is exactly

    z ≥ R v + R^(−j) − a^(j−k) R^(−j) v,             0 ≤ j ≤ k.         (9)

For large k let j = ⌊(kA−B)/(A+B)⌋. Then the j and j+1 lines
have slopes of opposite weak signs, from negative to positive.
Their intersection gives the exact answer

    v = v_f a^(k−j),          z_k = R v_f a^(k−j) + (1−v_f) R^(−j).     (10)

Indeed successive intersections occur at v_f a^(k−i)
for lines i,i+1, increasing in i. The slopes also increase,
so the two chosen lines dominate all others at their crossing.
This solution has z_k > Rv and z_k tends to zero, as needed
for the caps and the high row choice. Both terms in (10)
have order exp(−ck). Monotonicity between successive reciprocal
frequencies proves (7) in both regimes.

For a finite check take a = 1/4, R = 2, d = 1/16 and K = 3/2.
At M = 4/3 the replay verifies (10) for k = 1 through 19.
At M = 4/5 it checks z_k = 3/[5(2·4^k−1)] in the same range.
Indeed y_s = 6/5 there. Combining v ≤ z/K with
v ≥ 4^(−k)(1/5−z+2v) gives this lower bound, and equality
uses v = z/K, the expanding high row and only contracting
low rows.
