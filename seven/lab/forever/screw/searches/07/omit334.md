# Seven 07 · What does skipping k crossings cost?

Draft for independent review · [Interval proof](omit334.py) · [Shared comparison code](length334.py) · [Eight disks](omitsample.py)

**The best gain drops exponentially in k.** There are three
different rates. Up to constant factors it pays to put the
first roughly log base 4.514 of n skips at the end. Earlier,
a skip immediately following a piercing can borrow room in
the tolerance ball at A. We give the sharp order uniformly
in both n and k, including the transition where the stack
runs out of piercings to pair with skips.

## 1. Result

Use the 17-face disks of [length334 §1](length334.md#1-statement)
with unit distance |x−j| = 1 and all the same tolerance balls.
Order the disks from highest to lowest on ByC. A **skip** at
step i means that the interior of segment jx of disk i misses
the relative interior of face BxN of disk i+1. Only these
successive tests count. With n ≥ 2, N = n−1 and 0 ≤ k ≤ N, let

    G(n,k) = lim (sup q/η − L) with at least k skips.

Take η down to zero first at fixed n,k. The supremum is over
the stack and positions of the skips. Here L = 85.80272619599…
and the limit exists by [finite334 §1](finite334.md#1-statement),
since the extra tests and order are semialgebraic.

Use the two growth rates from each of [length334](length334.md)
and [power334](power334.md), with exact definitions there.

    R = 1.90686440613…       ρ = 4.28349753540…     distance only
    C = 2.02883154711…       σ = 4.51406379928…     clear segments

Use also the paired rate M from §2, with 2.02222866653 < M <
2.02222866654. The letters C,M,N in scalar formulas denote
numbers, distinct from vertex names. Set

    β = 1 − log R / log ρ,          D₀ = (σ/ρ)^(1−β),
    h = min(k, log n / log σ),      u = k−h,       v = min(u,N−k).

Then with **absolute** comparison constants,

    G(n,k) ≍ R^(−N) n^(−β) D₀^(−h) (R/M)^v (R/C)^(u−v).               (1)

The same estimate holds with exactly k skips, even requiring
each skip and every other nonprescribed directed comparison
against a different disk's BxN to miss its entire plane.

For example, in the logarithm of (1) the successive slopes
in k are the logs of the following numbers. Rounding the two
transition positions to integer steps costs a bounded error.

    up to t = log n / log σ          1/D₀ ≈ .977007
    from t to (N+t)/2                R/M  ≈ .942952
    from (N+t)/2 to N             RM/C²  ≈ .936824

These are slopes up to an additive O(1) in the **whole log**.
We do not claim convergence of ratios at neighboring integers.
At k = N this gives the power in power334 even though only
the next BxN comparison is required. In particular a stack at
fraction c of the optimal distance-only gain can omit at most
O(1+log(1/c)) of the prescribed crossings in [pierce334](pierce334.md).
All statements concern this local template.

## 2. Early growth and the cost of alternating

Pass to limiting first-order data at fixed n with positive
gain G = lim q/η − L. Mark k actual skips, passing to a
subsequence with fixed order and marks. On every step write
p = p_i > 0, p' = p_{i+1}, Δ for next minus current, and
τ_i = 1.54^((i−n)/2) as in length334 §2–4. Keep its losses
T_k,J,W, Z split b_i and height deficit h₀. Let

    X_i = (T_U, J_i, T_A),         X_i ≥ 0,        sum X_i ≤ B₀ p_i.

This follows from [rate334 (2)](rate334.md#2-the-first-order-data).
Write f for the six rows of rate334 §4. On a marked step
we may also use the list fᶜ replacing only row four by

    −n(BxN)·(Δ_N + [−6√5 p,0,0]).

Its nonnegativity follows from [clear334 §2](clear334.md#2-a-necessary-comparison-without-filling-the-triangle)
on that one step, including possible tangencies. In either
list replace the last row F by F+a s, with a = min(h₀,a₀)
and a₀ an absolute small positive constant. By power334 §4
this row is ≥ −O(τ_i)(p+p'). All other rows are nonnegative.

With p and the eight step variables as in rate334, equate
coefficients in the two identities

    p' = R(a) p + z₀·ΔX + l₀·f,
    p' = C(a) p + z₁·ΔX + l₁·fᶜ.                                       (2)

The z and l depend on a. The solves on the eight variables
and p' are nonsingular at zero, with strictly positive weights.
Here R(0) = R and C(0) = C by testing the two early ideals.
The last three entries of the dual solves at zero are

    z₀ ≈ (.00383047, .00333921, .00385491),
    z₁ ≈ (.00509461, .00444123, .00802105).

Put x = z₀,A and y = z₁,A, the last entries. For a marked
step just after an unmarked one, interpolate the identities
with weight θ on the second, choosing the A coefficient
at equality,

    θ = (R(a)−1)x / (y−x−(C(a)−R(a))x),
    M(a) = R(a)+θ(C(a)−R(a)),       z₂ = (1−θ)z₀+θz₁,
    z₂,A = M(a) z₀,A.                                                    (3)

At zero the denominator is positive, θ ≈ .94586344706 and
M = M(0). The derivatives of R,C,M at zero all exceed .0027.
For example the derivatives of R and x are −l₀,₆ times
the s coordinate on the corresponding unit input p or ΔT_A,
all other inputs zero. This follows by differentiating the
solve with only row six changing. The replay uses the same
rule for C,y and differentiates (3). All strict inequalities
persist for small a₀.

### Multiplying in any order

Use type 0 on unmarked steps, type 2 on marked steps after an
unmarked one and type 1 on the remaining marked steps. For
initialization use type 0 on step 1 regardless of mark,
treating it as unmarked. This changes at most two factors.
Let r_j stand for R(a), C(a), M(a) respectively. On every
allowed transition i to j,

    r_j z_i ≥ z_j   componentwise.

The replay checks strict inequalities at zero for 00,02,10,11,
20,21, except for the A equality of 02 given by (3).
This comparison explains why a single clear rate on every
marked step would be problematic. The A inequality fails
for the direct transition 01.

Here are details to retain the exact rates with the summable
errors. In this paragraph index by steps again, with r_i,z_i
the selected coefficients there. Write e_i = K τ_i with K
large enough for (2), and e₀ = 0. Stop before the last fixed
number of steps so that all e_i used are sufficiently small.
On type 2 decrease θ by a fixed sufficiently large multiple
of e_i. This keeps the combination convex. Then with the
slightly changed coefficients

    (1+e_i) p' ≥ (r_i−e_i)p + z_i·ΔX,
    d_i z_{i−1} ≥ z_i,               d_i = (r_i−e_i)/(1+e_{i−1}).

Indeed at 02 the margin r_i x−z_i,A increases by the positive
denominator of (3) times the decrease in θ. This covers the
O(e_i) cost of using d_i. All strict comparisons persist.

Put P_{i+1} = (1+e_i)p'−z_i·X_{i+1}. Then P_{i+1} ≥ d_i P_i
for i ≥ 2. The first step gives P₂ ≥ .6p₁ after decreasing a₀
and the error threshold, since R−B₀ max z₀ > .7 at zero.
Also p₁ ≥ G/B₀. Since Σ e_i is bounded, and a is at least
a constant times h₀ by boundedness of H, this proves for
a prefix of m steps ending before that fixed tail,

    p_{m+1} ≥ c G exp(c' m h₀) R^(m−j) C^(j−b) M^b.                     (4)

Here j counts the marked steps in the prefix and b counts
the unmarked-to-marked transitions inside it, using the
original marks. Constants absorb the initialization.

## 3. Late growth with either kind of step

For the last part of the stack use the ten rows of length334
(4) on every unmarked step and of power334 (4) on every marked
one. In both lists use the true third row g·Δ_z−κ b_i from
power334 (2). Write f for the first seven rows in the chosen
list, and Y_i = (T_U,J_i,W_i) ≥ 0, so the last three are ΔY.
Only row six can be negative, with the same error as before
at a = 0.

The ten rows determine the eight step variables, p' and
d = b_{i+1}−b_i given p and b_i. Write V_i = (p_i,b_i)ᵗ.
With all ten rows zero, V_{i+1} = A V_i. Denote the two
matrices for unmarked and marked steps by A₀ and A₁.
To the indicated precision they are

    A₀ ≈ [  3.224594    .212882 ]     A₁ ≈ [  3.414948    .212882 ]
         [ 22.307554   −.201216 ]          [ 24.345122   −.201216 ].

Their eigenvalues on the ideal rays are ρ and σ respectively
by the definitions of the two late steps, where b_i/p_i
is 4.97413… or 5.16303… . The following bounds are certified
by [omit334.py](omit334.py) for either matrix.

* On vectors (1,t)ᵗ with 4.8 ≤ t ≤ 5.35 the first component
  of the image exceeds 4. The ratio second to first maps
  into (4.86,5.03) for A₀ and (5.10,5.28) for A₁.
* For row vectors (1,y) with .044 ≤ y ≤ .049, write
  (1,y)A = d(1,x). Then d > 4 and x belongs to
  (.047,.049) for A₀ or (.044,.0455) for A₁.
* On the actual data, for this same d,x,

      (1,y)V_{i+1} = d(1,x)V_i + l·f + z·ΔY.                            (5)

  All weights are positive, with z in the box
  (.0027,.0028) × (.0023,.0025) × (.55,1.21).

The tests use the interval endpoints. The ratios are fractional
linear with positive denominators, and the weights are affine
in y. No restriction on the actual b_i/p_i is needed.

### Products of the two matrices

For a word of steps choose the last row (1,y) arbitrarily
in the stated interval and propagate it backwards by (5),
using the returned x as y on the preceding step. The product
of the d's satisfies

    ∏ d_i ≥ c ρ^(number unmarked) σ^(number marked) 1.00006^w,           (6)

where w is the number of disjoint pairs of successive switches
in the list of switches, i.e. floor(half the number of switches).

To see this, apply the matrices in forward order to (1,5)ᵗ.
All resulting ratios t stay in the first interval. For each
matrix choose the fixed point x_j of its backwards map in the
second interval. The row (1,x_j) is a left eigenvector with
eigenvalue ρ or σ by testing on the corresponding ideal.
Measure the vector by this row along each constant run. At a
switch 0 to 1 the measurement changes by the factor
(1+x₁t)/(1+x₀t), with t < 5.03. At a switch 1 to 0 the
reciprocal function applies at t > 5.10. Either order gives
a product greater than 1.00006 for the two switches, since
x₀ > .047 and x₁ < .0455. An unpaired switch and the initial
and final choices of measurement cost only constant factors.
The measurement by the final row divided by the initial
backwards row measurement is exactly ∏ d_i. This proves (6).

### Starting late growth without assuming W is slack

Take a suffix of ℓ steps starting at disk i = n−ℓ. Let h' be
its number of marks. The bound needed at this cut is

    p_i ≤ K [ρ^(−ℓ+h') σ^(−h') 1.00006^(−w) + h₀ + √p₁ + √p₂].          (7)

To start, use the **unmarked** length334 rows throughout the
prefix, including on marked steps. Write A*_i = p_i+ξ b_i,
S_i = Σ_{j≤i} A*_j and E_i = z*·Y_i as in length334 §4.
The fixed row (1,ξ) and z* are those of (5) for A₀ at its
backwards fixed point. Indeed at y = ξ, (5) is length334 (7)
and the eigenvalue is ρ. Conversely the backwards fixed point
in our interval gives this same row, since at eigenvalue ρ
the equation for the second component fixes ξ uniquely
(the lower right entry of A₀ is negative).

By length334 (8) at i−1,

    E_i ≤ (1+K τ_{i−1}) S_i − ρ S_{i−1} + E₁
        ≤ (1+K τ_{i−1}) A*_i + E₁,

provided τ_{i−1} is small enough. The last line also holds
at i = 1. Here E₁ = O(h₀+√p₁+√p₂), independent of the marks.

Drop a fixed number of final steps to make all remaining
e_j = K' τ_j sufficiently small, with K' large enough to
cover row six in (5). This only costs a constant in (7),
including for short suffixes where p_i is already bounded.
Propagate the chosen row backwards through the retained suffix,
writing H_j = (1,x_j)V_j for its measurement at each level.
In this notation y at step j equals x_{j+1}. Thus

    Q_{j+1} = (1+e_j)H_{j+1} − z_j·Y_{j+1}
            ≥ (d_j−e_j)H_j − z_j·Y_j.

At j = i we have H_i ≥ (.044/.049) A*_i and
z_i·Y_i ≤ 2.2 E_i by the weight bounds. Since d_i > 4,
we obtain Q_{i+1} ≥ c p_i − 2.2 E₁ for some absolute c > 0.
On each further step put d'_j = (d_j−e_j)/(1+e_{j−1}).
Then d'_j > 3, so d'_j z_{j−1} ≥ z_j componentwise and
Q_{j+1} ≥ d'_j Q_j. The final Q is bounded above by the
vertex balls. Use Σ e_j = O(1) and (6), absorbing the bounded
first factor. This proves (7) without having to restart the
W estimate at every change of type.

## 4. Choosing the cut

Take the longest suffix for which ρ^(ℓ−h') σ^h' ≤ n. The
product exceeds n/σ, and for large n the prefix length
m = N−ℓ is comparable to n. The suffix has order log n and
h' ≤ h. In (4) use j = k−h' and b ≤ min(j,N−k). Combine
(4) and (7), noting that √p₁+√p₂ is exponentially small by
rate334 (3). Since (1/n+h₀) exp(−c'm h₀) = O(1/n),

    G ≤ K n^(−1) R^(−m) (R/M)^b (R/C)^(j−b).

The identity R^ℓ ≍ n^(1−β) D₀^(−h') follows by taking logs
of the suffix product. For fixed j the bound is largest
with b = min(j,N−k), since M < C. Increasing h' by one
reduces j by one and increases this bound by at least
M/(R D₀) > 1. Indeed D₀ < σ/ρ < M/R by the replay.
The same reasoning applies to real exponents. Replacing h'
by h proves the upper bound of (1).

In particular, at a fixed positive fraction of (1) we must
have h−h' = O(1) and min(j,N−k)−b = O(1). The early part
uses almost as many unmarked-to-marked transitions as possible.
In the suffix even the switch count is bounded. To check
this last assertion retain 1.00006^(−w) from (7) and put
t = n h₀. The preceding upper bound gains a factor at most
a constant times

    (1.00006^(−w) + t + n(√p₁+√p₂)) exp(−c'' t).

Alone this only bounds t. To remove the additive t term,
move the cut **forward** a fixed number of steps until
p at the new cut dominates the E₁ term in (7). Indeed (4)
at the original cut gives p_i ≥ c₁/n by near optimality
and the optimization above. By rate334 (3), for l ≥ 1,

    p_{i+l} ≥ (137/B₀) 1.54^(l−1) p_i.

This follows by growing the four-ball loss plus G after
the first increment. As E₁ = O(1/n), a fixed l suffices.
Use (7) with the E₁ term absorbed and the same lower bound
for p_{i+l}. Only boundedly many switches were lost. This
forces w = O(1). All these constants can depend on the
fraction. For bounded n the upper bounds follow on enlarging
constants by finite334.

## 5. The two-step motion at A

We now attain (1). The six step names below denote specific
vectors in the order of length334 §2, including the X entry
set to 1. E and L are the early and late distance ideals of
length334. S and T are the early and late clear ideals of
power334. The late letters will be used in the order L then T.

To attain M we need a pair P,Q of new early steps. For the
two systems in (2) at a = 0 let E' and S' denote the
responses to ΔT_A = 1 with p = 0, X entry 0, Z increment 0
and the eight other readings zero (six rows, ΔT_U and ΔJ).
Thus E and S have all nine readings zero with p = 1, and
E', S' have p' entries x,y. Write g for the **unmarked**
fourth row −n(CWY)·Δ_C. Put

    α = g(S)/g(S'),           δ_A = α R/(1−α x),
    P = E + δ_A E',           Q = S − α S'.                              (8)

Here g(S') > 0, α ≈ 29.27581706, 1−α x > 0 and δ_A ≈ 62.92663902.
On Q both fourth rows vanish. Thus (2) for P and the mixed
identity (3) for Q give the two ratios

    r_P = R + δ_A x ≈ 2.1494409153,
    r_Q = M − α M x ≈ 1.7940087759,
    δ_A = α r_P,             r_P r_Q = R M.

On the scale of P, the first step adds δ_A to the A loss
and Q consumes exactly that amount. The clearance created
in the A ball is what allows Q to have ratio smaller than R.

### How many of each step?

Write t = log n / log σ. If k ≤ t take k terminal T steps,
preceded by floor(log(n/σ^k)/log ρ) steps L. All other
steps are E. If k > t take floor(t) terminal T steps and
no L. In the remaining prefix use j = k−floor(t) skips
and b = min(j,N−k) pairs PQ. Use S for j−b unpaired skips
and E for the other N−k−b steps. Concatenate whole pairs,
single E's and single S's in any order.

In both cases the product of ideal late ratios is comparable
to n. By (8) and the calculation in §4 the reciprocal of the
product of **all** ideal ratios is comparable to (1), with
integer rounding costing only constant factors.

## 6. From the six steps to disks

Use the construction of [length334 §5](length334.md#5-a-stack-attaining-the-order).
For each letter use a strict endpoint w⁺ as follows. The
last two columns are the endpoint drop at B and the constant
drop at Y. Use E⁺,L⁺ from length334 and S⁺,T⁺ from power334.

    letter     endpoint                         B       Y
      E         E⁺                             45      38
      L         L⁺                             46      38
      S         S⁺                             50      42
      T         T⁺                             50      42
      P         E⁺                             45      34
      Q         S⁺ with last entry .00007      50      42

On step i take the convex combination of its ideal w* and
the table endpoint with endpoint weight

    e_i = e₀ max(1/n, (3/2)^(i−n)),       e_min = e₀/n.

Interpolate the B drop from Q₀(s*+2√5) to the indicated
endpoint by the same weight. Here Q₀ is the height constant
of rate334, and s* the second coordinate of that ideal.
Use the indicated Y drop on that step. Write r_i,d_i for
the p' and Z increment entries of the resulting step w_i.
Take λ_n = δ e₀ η, λ_i = λ_{i+1}/r_i and q = Lη+λ₁.
All ratios lie between 1.79 and 5. Since Σ e_i ≤ 4e₀,
the product changes by a bounded factor, including on P
where the ratio decreases. Thus λ₁/η has the order in (1).
As in length334 (11), λ_i/η ≤ δ e_i, and the opening on
entering the late steps is O(δ e_min η) by their product.

Use the initialization and input sums of length334 with E⁺
regardless of the first letter. In particular the input vector
is λ₁ E⁺/.93973 + Σ_{j<i} λ_j w_j with a separate Z split
B₁ = e₁ λ₁/10000, B_{i+1} = B_i+λ_i d_i.
The B and Y height changes use the sums of λ_j times
the respective drops in the table and interpolation, with
the factor −η and the starting Y lift as in length334.
All remaining solves and splits there are unchanged.
On early steps d_i ≤ e_i(r_i−1)/10000, using .00007 at
the strict end of Q. Hence B_i ≤ e_i λ_i/10000 up to the
first late step. For L and T, the respective bounds B_i/λ_i
are 4.97413… and 5.16303… (the exact ideal d/(p'−1)).
Each bound propagates by its own ideal and strict step.
The order L before T permits the increase between them.

### Balls and internal signs

On P and Q the C,z,x,M products are strictly inward, the
U products vanish and ΔJ is zero. For A the **pair** has
inward margin. In units of λ_i at P, its combined A loss
increment is

    (1−e_i)δ_A − r_i(1−e_{i+1})α
      + e_i ΔT_A(E⁺) + r_i e_{i+1} ΔT_A(Q⁺).

The first line is nonnegative by e_i ≤ e_{i+1}, r_i ≤ r_P
and (8). The strict increments are positive. P alone has
strict inward gain as well. At y the ideal P product and
the product on P+r_P Q are both strictly inward by the
replay, hence so are the perturbed values for small e₀.
This covers both levels of each pair. On all other steps
the original signs apply. Thus the gain on the active
labels is at least of order e_i λ_i in displacement units,
using the initialization or the preceding single step,
partial pair or whole pair. Adjacent sizes are comparable.
As in length334 the Z correction is inward and I follows C.

All early steps together cost O(δ e_min) in normalized
displacement at W. The late steps have zero ideal and
strictly inward endpoint products at W. This is exactly
the W argument in length334 §5, so quadratic costs again
fit for small δ. The other balls retain fixed slack.
All six ideals have ΔJ = 0 and the strict endpoints have
ΔJ > 3. Thus the back comparison at j is still negative
by the same initialization and last summand bound.
The remaining internal signs use the same split directions,
positive drops and V height, with errors O(δ e_i+η) on the
normalized comparisons. This proves embedding and tolerance
by length334 §5 and the sphere solves enforce all unit bars.

### All cross comparisons

Apply the summand and leveling argument of [length334 §6](length334.md#6-all-289-ordered-face-pairs).
For every pair of layers i < j the weights are λ_l/Δ for
i ≤ l < j, Δ = Σ λ_l over those steps. Use the weighted
mean e of e_l in the tilt table. As there Δ ≍ λ_j and
e ≍ e_j. All endpoint splits telescope with u = 1 on the
first summand only. The left Z split divided by λ_i ranges
from zero to e_i/10000, the L bound or the T bound according
to that summand. These are the only changes to the input
of the comparison proof.

* For the 213 strict pairs the replay finds one support per
  pair valid on all 18 ideal endpoint cases. Each letter
  contributes three cases, u = 0 with zero split and u = 1
  with zero or maximal left split.
* For the 29 weak pairs use the same axes. The C or I to C
  tie on the CWY axis occurs on E,P,Q by the unmarked row,
  including g(Q) = 0 by (8). The corresponding CZW tie
  occurs only on L. W to W on CWY ties on L,T. The Z to z
  tie at maximal late split now uses each late letter's own
  bound. The remaining ties at z,Y,M,j,N are as in length334,
  including the early zero Z split. The interval checks
  give a positive strict-end reading at every tie, and
  strict signs elsewhere. The same secondary axes handle
  unmatched vertices.
* The 47 tilted pairs give the same 49 zero terms on each
  letter. All six ideals satisfy F = 0, t = N = 0 in step
  coordinates, which gives the same identities for the
  zeros. The derivative tests at both table heights .83
  and .855 pass, with the individual B and Y drops above.
  In particular all Y constants are strict. On B to B the
  derivative from any step plus the tilt contribution from
  any letter exceeds 1.37, checking all 36 combinations
  for each tied reading as in length334. For V to B only
  the first summand can tie. On a nonadjacent comparison
  the remaining weight is at least 1.79/2.79. Thus the
  same averaged margins hold.

These comparisons keep the ByC order. The O(c_V e) and
O(δ e_j+η) errors are absorbed as in length334 by choosing
e₀ small, then c_V small, then δ small, then η sufficiently
small for fixed n.

### The prescribed crossings

Use n₀ = −n(BxN) and the normalized readings of pierce334 §5.
On S,T,Q the marked fourth row is zero at the ideal and
strictly positive at the endpoint. Thus j and x strictly
miss the next plane on the same side at small positive e_i.
On P the replay verifies all three strict piercing signs
as on E,L. For all six ideals n₀·Δ_N > 5 and n₀·Δ_x > 10
in units of the current opening. Thus two steps already
give a strict forward miss since 5(1+1.79) > 11, and every
reverse comparison misses by the same sum test in pierce334.
These decisions persist at small e₀ and sufficiently small η.
This gives exactly the prescribed crossings and proves (1).

## 7. Replays

    python3 -BS length334.py
    python3 -BS power334.py
    python3 -BS omit334.py
    python3 -BS omitsample.py

The third script uses the same outward interval arithmetic,
with the additional step types passed to the comparison
routines in length334.py. The last uses the rounded inputs,
sphere solves and interval tests of lengthsample. At η = 10⁻²⁰
it checks two eight-disk examples. Each passes 1,088 internal
and 8,092 cross comparisons with interdisk distance greater
than 10⁻⁵⁷. Both have four skips. In each case exactly three
segments pierce the next BxN and the other 53 directed tests
miss the whole plane.

    steps       sin(q)/η (approx.)    piercing steps
    EPQSLTT     85.8027261960706      1,2,5
    PQPQPQT     85.8027261963791      1,3,5

The examples exercise mixed steps and repeated pairs. They
are not numerical optimizations of the fixed eight-disk gain.
