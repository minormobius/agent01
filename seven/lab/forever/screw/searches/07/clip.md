# Seven 07 · Both ends of the frequency interval with an input cap

31 December 2026 · Draft for independent review · [Uncapped sums](width.md) · [Rates](approach.md) · [Replay](width07.py)

For a rational frequency the cap can change either endpoint.
One endpoint uses the greatest input to a high. The other
uses the **least input to a low**, even though the cap in the
calculation is the high cap. The two calculations use the
same short list of slope assignments.

## 1. Formula

Use [width §1](width.md), including its local hypotheses and
units. As in [even §2](even.md) assume M > v⋆+y₀/K, where
v⋆ = d y₀/(1−a). Write c(y) = M−y/K for the high cap.
Take x = k/n reduced in (0,1), p = n−k, and θ as in width §3.

Number the positions 0,…,n−1 in increasing order of their
input states. At position i use a high if i < k, otherwise
a low. The next position in the direction of applying the
maps is i+p modulo n. All indices on positions are cyclic.

For each integer h with n θ < h ≤ n take the a row exactly
on the h positions starting at k in **spatial order**

    k, k+1, …, k+h−1                 modulo n.

Use the R row elsewhere. From position i compose once around
in steps of p. Denote the resulting affine map by

    t ↦ λ_h t + B_{ih} + E_{ih} y,       λ_h = a^h R^(n−h) < 1.

Thus each B uses the intercepts 0 and 1−R, and E uses d or
one on highs and zero on lows. Every E_{ih} is positive.
Put

    L_i = min_h [(1−λ_h) M − B_{ih}] / [E_{ih} + (1−λ_h)/K].

Then the **exact interval** of y with greatest frequency x is

    Y⁻(x) = min(Y∞⁻(x), L_k),        Y⁺(x) = min(Y∞⁺(x), L_{k−1}).       (1)

Here Y∞⁻,Y∞⁺ are the explicit sums [width (4)](width.md).
Multiply the width by Δ/d₂ to get the width in p units of
clearance. For example a = 1/4, R = K = 2, d = 1/16 and
M = 11/20 give [2037/1930,17/16] for two highs in five.
The geometric interval has K < R. The calculation holds
also with K = R as in this example.

## 2. Sorted periodic states

Fix y₀ < y ≤ Y∞⁺(x). Write A_i = G for i < k and A_i = F
otherwise. Take the least nonnegative periodic states

    v_{i+p} = A_i(v_i).                                                (2)

Indeed the word read in reverse order of application starting
at i has its jth bit for j ≥ 1 equal to

    ⌊(i+j k)/n⌋ − ⌊(i+(j−1) k)/n⌋.                                   (3)

Its cyclic shifts are the even word. For instance at i = k−1
the bits are ⌈(j+1)x⌉−⌈j x⌉, designating exactly the positive
positions ⌊r/x⌋ for integers r ≥ 1. The uncapped problem is
feasible. Iterate the n rows from zero simultaneously. The
iterates increase to (2) and are bounded above by any periodic
supersolution. We may use one whose high inputs are at most
the cut u of [width §2](width.md), since the construction of
[even §5](even.md) for the uncapped problem places all high
inputs in (F(u),u]. In particular v_{k−1} ≤ u.

The iterates stay sorted. Within either group this follows
by strict increase of its map. Across the join, after two
updates, compare

    F(G(t_{k−1})) ≤ G(F(t_{k−1})) ≤ G(F(t_k))

using the earlier iterate t and D ≥ 0 up to u. This compares
positions p−1 and p in the new iterate. The first update is
sorted directly. In the limit the states are strictly ordered.
Indeed all interior adjacent gaps except the one at p come
from a single increasing map on another adjacent pair. The
gap at p is positive whenever that at k is positive by the
display. Thus any equality propagates back around the cycle
of gaps to all of them. This would make G fix a state.

Consequently the extra cap test is exactly

    v_{k−1}(y) ≤ c(y).                                                 (4)

To see that it covers the low cap too, if M < 1 then
G(c(y)) ≤ M whenever c(y) ≥ 0. The first row uses dK < a,
and for the second the difference from M is
(R−1)(M−1)+y(1−R/K) ≤ 0. If M ≥ 1 the low cap already
holds. The largest state is G(v_{k−1}). Necessity of (4)
uses minimality, including for competitors that need not be
periodic, by the even spacing theorem.

### Why only n slope assignments suffice

The low rows of slope a form a prefix from position k, and
the high rows of slope a form a prefix from position zero.
If any high uses its a row, G(v₀) ≤ G(v_g) < a f where
v₀ here means the state at position zero in (2), and v_g
is the high corner of even §7. Indeed v_g and G(v_g) decrease
from v⋆ < a f. Since F(v_{n−1}) < G(v₀) this forces every
low to use slope a. Thus all a rows form one circular block
as in §1, including with either choice at a tie.

At y < Y∞⁺(x), every active composition around (2) has
product strictly below one. Otherwise increase y a little
within feasibility. The new state is at least the old one,
and that same composition requires an increase at least its
slope times the increase plus a strictly positive amount.
Every candidate composition with slope below one gives a
lower bound. An active one attains it. Hence

    v_i(y) = max_h [B_{ih} + E_{ih} y] / (1−λ_h).                       (5)

The formula extends to Y∞⁺ by increasing limits, since a
limiting fixed vector bounds the least one there and the
least one bounds all earlier solutions. This proves the
upper endpoint in (1) by (4). In particular (5) is continuous
and strictly increasing. At y₀ all states in the least
solution are at most the common high fixed point v⋆, so the
cap has room there.

## 3. Passing to the other side of a frequency

Here is a uniform tail estimate that also works at irrational
frequencies. For a rightward binary sequence b₁,b₂,…, define
the required input to be the increasing limit of the finite
compositions at zero, with step 1 outermost. For tails of
this word write V_j(y) for the state beginning with bit j.
Suppose solutions in [0,1] exist at y+η, η > 0, and there
are at most L consecutive lows. Write

    D_j = V_j(y+η)−V_j(y).

At every step use a slope s_j active at the lower height.
Convexity and the positive high increments give

    D_j ≥ s_j D_{j+1} + d η b_j,          1 ≥ D_j ≥ a^L d η.

For the finite truncation from zero at the lower height the
error just before step j is at most s_j times that just after
it. Divide by D_j. At a high its new value is at most 1−d η times the
old one since D_j ≤ 1. At a low it does not increase.
With r highs in the prefix, the absolute error at the start is

    ≤ (1−d η)^r / (a^L d η).                                           (6)

This estimate does not require contraction of the larger row.

At any frequency x use the two words, j ≥ 1,

    b_j⁺(x) = ⌈(j+1)x⌉−⌈jx⌉,        b_j⁻(x) = ⌊(j+1)x⌋−⌊jx⌋.           (7)

At rational x these give precisely positions k−1 and k of
(2). When z decreases to x from above, every fixed prefix of
b⁺(z) eventually agrees with b⁻(x). The integer arguments in
each ceiling then contribute one extra, and the noninteger
ones equal their floors plus one as well. From below the
prefix agrees with b⁺(x).

For fixed y < Y∞⁻(x) all nearby rational frequencies z > x
allow a common positive increase η in the uncapped problem,
by the meaning of the right limit. Their runs of lows are
bounded. By (6) the required inputs at position k_z−1 converge
to v_k(y) at x, with k_z the reduced numerator of z. If the
latter lies strictly below c(y), these nearby frequencies pass
the cap. If it lies strictly above, they fail. Strict increase
in (5) and the uncapped upper bound give exactly the lower
endpoint in (1). This proves the use of a low input there.

## 4. Irrational target and size of the exceptional set

At irrational x the words (7) agree. Write V_x(y) for their
common required input. At every y below the unique uncapped
height Y∞(x) of width §4, the same convergence argument from
either side applies. Existence of the bounded tails used in
(6) follows by matching each finite prefix with nearby rational
words at y+η. The threshold is

    Y(x) = sup { y₀ ≤ y < Y∞(x) : V_x(y) ≤ c(y) }.                     (8)

Indeed the input is nondecreasing and c strictly decreases.
Both one-sided limits therefore coincide, so an irrational
frequency is optimal at just one height. For numerical bounds
one can bracket it by the inner ends in (1) at neighboring
rationals. The bracket tends to zero. When Y(x) < Y∞(x),
(6) also gives continuity in y near Y(x) by uniform finite
approximation, so V_x(Y(x)) = c(Y(x)).

**The set of heights for irrational x strictly lowered by
the cap has Hausdorff dimension zero.** Restrict first to
x ≥ 1/L and Y∞(x)−Y(x) ≥ η > 0. For two such targets
sharing their first N bits, evaluate both inputs at the
smaller of their heights. The inputs differ by at most twice
(6) with r ≥ N/L−1. Since c has slope −1/K and each input
is nondecreasing, the heights differ by at most K times this
bound. There are only O(N²) different prefixes, using the
breaks of the floors through index N+1. These exponentially
small covers prove the claim on each restricted set. Take
the countable union over L and reciprocal integers η.

## 5. Where the cap takes over

On the geometric interval one also has a² < dR for sufficiently
small δ, by the positive limiting ratio dR/a of even §7 and
a tending uniformly to zero. If M ≥ R/K the entire curve is
uncapped. Otherwise there is one cut height y_c in [y₀,KM).
For y ≤ y_c the uncapped frequency still holds. For y > y_c
the cap strictly lowers the greatest frequency whenever the
uncapped frequency is irrational.

To find the cut height, use u(y) of width §2, choosing the
smaller value at y = R−1. The function u(y)+y/K increases
strictly from u₀+y₀/K to R/K, with an upward jump at R−1.
Indeed the two slopes of u are (d−a)/[a(R−a)] and −f/R,
both greater than −1/R. Here u₀ = (1−ω₀)v⋆/a > v⋆
from width §2. If M ≤ u₀+y₀/K take y_c = y₀. In that case
the cap restricts the cut immediately above the mean.
Otherwise let y_c be the last height with u(y)+y/K ≤ M.
It exists since the function takes the lower value at the
jump. For y₀ < y ≤ y_c the cut u is an allowed input,
including the output condition by the same cap check
as in §2. The construction in even §5 applies unchanged.

For y_c < y < KM we have 0 < c(y) < u. Compare the lifts
of even §§3–4 in one fixed coordinate. The minimum m over
translates can only increase when inputs are restricted.
It strictly increases on a subinterval. Indeed for an input
between max(c(y),F(u)) and u the minimizing representative
is removed, and shifting down by one strictly increases
the cost since D is positive below the first zero. Further
downward shifts cannot decrease it. Thus the continuous
inverse N of even (4) decreases weakly and somewhere strictly.
Here the uncapped N is a piecewise linear circle homeomorphism
with finitely many pieces. This follows by using the affine
initial cell in even §3, since only finitely many translated
cells occur between G(F(u)) and G(u).

For clarity, an irrational rotation number makes such a
homeomorphism conjugate to its rigid rotation. Here is a
proof in the needed case. Write L for its lift and r for
its rotation. The function

    h(t) = sup over integer j of L^j(t)−j r

is finite by the displacement bound, nondecreasing and
commutes with unit translation. It satisfies h(L(t)) = h(t)+r.
A jump would propagate unchanged to infinitely many distinct
points modulo one, so h is continuous. To rule out a collapsed
interval, take arbitrarily large convergent denominators q
of r. In any q consecutive iterates, visits to a fixed
linearity interval [s,t) count q[h(t)−h(s)]+O(1). Indeed
their h images form a rotation segment within 1/q of a grid
as in width §4, with at most two ambiguous boundary visits.
Thus on every linearity piece of L^q the log slope is q times
the same weighted average of the original log slopes, up
to a bounded error. Integrating the slopes over a period
forces the average to vanish. All these iterates therefore
have slopes uniformly bounded below. The images of a
collapsed open interval would be disjoint modulo one and
have lengths bounded below along these q, impossible.

Conjugating the two inverse lifts by this h, the capped one
is at most the rigid rotation and strictly below on an open
interval. Some fixed number of rotation steps visits this
interval from every start, by density and compactness. Thus
at that iterate the capped map is strictly below the rotation
everywhere, with uniform margin. Its rotation number is
strictly smaller. The frequency formula of even §4 is strictly
increasing in this number. This proves the strict decrease
for irrational uncapped frequencies, with zero frequency at
and beyond KM already clear from the high cap. Consequently
(8) and the dimension result cover all irrational targets
whose uncapped heights exceed y_c. No strict drop for rational
frequencies is assumed in this argument.

### Distance of the two floor thresholds from the mean

The possibility y_c = y₀ is important for the actual geometry.
Write b₀ for the best mean in p units and q = Q₀². Put

    A = B(b₀)−t_{b₀},           L₀ = d₂/(R−1)+d₁/(1−a).

The distance b₀−l of the floor below the mean has two thresholds

    D₁ = A a/[(1−f)d₁],          D₂ = A/[L₀(R/K−v⋆−y₀/K)].

At distances ≥ D₁ the cap restricts the cut immediately
above the mean. At distances ≤ D₂ it is redundant everywhere.
In between there is an interior cut height. Indeed by
[dense §6](dense.md),

    M−v⋆−y₀/K = A/[L₀(b₀−l)],          u₀−v⋆ = (1−f)d y₀/a.

Set M equal to the two boundary values in §5 and use L₀ y₀ = d₂.
The inequalities 0 < D₂ < D₁ follow from the strict increase
of u+y/K. Uniformly throughout the expanding interval as
δ tends to zero,

    D₁/q = .2128223995… + o(1),
    D₂/(q f) = .1138980559… + o(1).                                  (9)

More precisely the limiting constants lie strictly between
the displayed truncations and the next decimals of the
same precision. Thus for every fixed floor strictly below
the limiting mean, all irrational optimal heights above the
mean lie in the dimension-zero set for sufficiently small δ.

Here are the details even if R approaches one or infinity.
In the original coefficients of [profile07 §2](profile07.md),
write G for the column coefficient and L for the AJGA cost.
At b₀ both rows coincide. Subtract them as in even §2 and
use R = q(γ−c₄G/C) to get

    A = C(J−L b₀)/(j c₄ ε) = (1−q)(−G)(J−L b₀)/[j(R−qγ)],

where ε here denotes q/(1−q). Since a = q a₁ and
d₁ = (1−q)M₁, this gives

    D₁/q = [−G(J−L b₀)a₁/(j M₁)] (R−a)/[(R−qγ)(1−a)].

The last factor tends uniformly to one. Also

    D₂/D₁ = (dR/a)(K/R)(1−f)y₀ / [1+(R−K−1)v⋆].

Here R−K = O(q), v⋆ = O(q), and (1−f)y₀/f tends uniformly
to one since d(R−1) = O(q). All remaining geometric data
in the two coefficients extend continuously to the limiting
first switch of slowpeaks §3. In particular t_{b₀} is bounded
by its first fixed point formula, so b₀ tends to F/D there.
The replay bounds the first bracket and its product with
the limiting dR/a on the root box used by even §7.

## 6. Computing the bounds

    python3 -BS width07.py

A direct calculation uses O(n²) arithmetic operations for
(1). One can instead store the compositions in a binary tree
in application order for each starting position. Begin with
all a slopes and change one row at a time as h decreases.
Updating the path to the root costs O(log n), giving O(n log n)
operations and O(n) storage. All formulas include equality
of slopes or height bounds where appropriate.

The replay checks both methods at all 57 reduced interior
fractions through denominator 13 on each of five examples.
It checks the uncapped corner orbits, the ordered periodic
states, the two relevant inputs at contact, and the upper
end against even07.ceiling. For the lower end the earlier
inverse lift gives N^k(0) = −p. It also tests both return
inequalities at nine arguments per end and the zero-width
criterion of even §7. These finite checks supplement the proofs.

| a | R | d | M | K | Interval at x = 2/5 |
| --- | --- | --- | --- | --- | --- |
| 1/4 | 2 | 1/16 | 3 | 2 | [15/11, 39/28] |
| 1/4 | 2 | 1/16 | 11/20 | 2 | [2037/1930, 17/16] |
| 1/100 | 2 | 53/20000 | 503/1000 | 199427/100000 | [8528794596073/8502812950000, 8525504050573/8499522404500] |
| 1/4 | 2 | 1/16 | 15/14 | 3/2 | [381/280, 39/28] |
| 1/4 | 2 | 1/16 | 27/25 | 3/2 | [681/500, 39/28] |

In the fourth row the cap just touches the upper solution
and in the fifth it is slack there. In both rows it reduces
the lower endpoint. See [approach](approach.md) for the
difference this makes near x = 2/5.
