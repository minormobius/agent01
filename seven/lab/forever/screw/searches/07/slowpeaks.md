# Seven 07 · The sharp individual gap with zero opening rate

31 December 2026 · Draft for independent review · [Sequence test](profile07.md) · [Replay](profile07.py) · [Frequency](schedule.md)

At the optimal displacement ratio, the largest individual
gap changes formula twice on the active arc. The first change
is close to where the best average changes formula. For
positive δ the two changes are distinct. Exactly at the
change for the average, a stack can keep the best average
as its liminf and still have larger gaps infinitely often.

## 1. The reference and the general answer

Use [profile07 §1](profile07.md#1-scope-and-result), in particular
σ = 0, exact displacement steps Q = Q₀, Base and A with any
proper subset of D, and the selected active arc including
both moving joins. Let G₀ be the best average of the normalized
gaps g = distance/s² from [slow](slow.md), and P₀ the largest
limsup on a single disjoint C¹ stack. At r = −.392,

    G₀ → .1519106726…,
    P₀−G₀ = (13.5152384952…) δ² + O(δ³),
    P₀/G₀ = 1 + (88.9683276171…) δ² + O(δ³).

The formulas below also give the exact answer for small positive
δ, including when r varies with δ. They use **p units**,
p = h g/(1−q), q = Q². Denote the best average in these units by
b = h G₀/(1−q). The shifts and column coefficients below are
those of profile07 §§2–3. Define

    P(t) = (f₀−c₄ ε t)/μ,          B(l) = (f₀−μl)/(c₄ ε),
    ρᵢ = q aᵢ,                     dᵢ = (1−q) Mᵢ,
    Sᵢ(l) = (1−q)(Kᵢ+Mᵢ l)/(1−ρᵢ)      when ρᵢ ≠ 1.

The lowercase dᵢ here are the p slopes of the two functions.
B(l) is the inverse of P, distinct from the constant B in
profile07 (2). Take any desired floor 0 ≤ l ≤ b, imposing
liminf p_j ≥ l. Form the two numbers

    t_l = max { Sᵢ(l) : ρᵢ < 1 },
    u_l = min ( { B(l) } ∪ { Sᵢ(l) : ρᵢ > 1 } ).

Use only rows present in profile07 (3), i.e. row 2 only
if C > 0. Row 1 always occurs in the first maximum.

**Peak with a floor.** The largest possible limsup in p units is

    min ( P(t_l),  minᵢ [u_l − ρᵢ t_l − (1−q)Kᵢ]/dᵢ ).                (1)

It is attained, with liminf exactly l, by a stack whose
derivative is Lipschitz. Without a floor the first entry
suffices. Thus

    P₀ = (1−q) P(t₀)/h.                                               (2)

Attainment of a prescribed sequence here allows additive
errors tending to zero. In particular
a zero floor is compatible with strictly disjoint images.

## 2. Why the floor acts on both sides

For the constant input l the permitted stationary continuation
states are exactly [t_l,u_l]. Indeed the inequalities are
t ≥ Φ_l(t) and t ≤ B(l). A row of slope one just requires
Kᵢ+Mᵢ l ≤ 0. To see the interval is nonempty, the constant
mean solution of slow is attainable. The tests for smaller
l are weaker. Iterating Φ_l from t_* of profile07 gives an
increasing sequence bounded above by B(l). It converges to
the least fixed point, t_l. Conversely a state satisfying
the inequalities bounds every finite test from above.

Consider one peak of size p ≥ l surrounded by values l.
The tests starting at the peak require p ≤ P(t_l). At the
preceding steps one must be able to iterate Φ_l on Φ_p(t_l)
arbitrarily many times without exceeding B(l). Since
Φ_p(t_l) ≥ t_l, this is equivalent to Φ_p(t_l) ≤ u_l.
For sufficiency use monotonicity and Φ_l(u_l) ≤ u_l.
For necessity an initial value above B(l) fails at once,
and a value above S₂(l) with ρ₂ > 1 grows without bound
under just the second row. This proves the two constraints
in (1).

For any actual limsup, center a finite block at indices
approaching it and replace every other entry by l up to o(1).
Monotonicity and continuity at each fixed length show that
this one-peak test is necessary. Conversely prescribe the
maximum at the squares and l elsewhere. Eventually each fixed
length sees at most one peak. Thus all tests of profile07 (1)
hold and the profile theorem supplies the stack.

For l = 0 the number t₀ stays bounded, since it is at least
t_* and at most the bounded stationary continuation of the
mean construction in slow. At p = P(t₀) the one-step solve
profile07 (9) then gives a bounded Φ_p(t₀) uniformly for
small δ. But u₀ tends uniformly to infinity. Indeed B(0)
has order 1/q. If ρ₂ > 1, then C > 0 is O(q), and

    S₂(0) = (1−q)(C B + G F) / [C(1−qγ)+q c₄ G].

The denominator is negative of magnitude O(q), and G F
is strictly negative bounded away from zero. This proves (2).
The analogous comparison for arbitrary l can be delicate
very close to the change for the mean.

One can also keep mean b while attaining (2). In the squares
construction replace each isolated peak position by one at
n³, n ≥ 2, with n zeros on both sides, and take b elsewhere.
Every limiting fixed-length block either sees just the peak
and zeros or is bounded by b. The modified indices have density
zero, so the mean is unchanged. This uses no uniform error
estimate in the block length.

## 3. Where the peak changes formula

Use the functions of the geometry evaluated at the current Q.
There are two interior changes of (2), in increasing order
of r. Call the locations r₁(δ),r₂(δ). They are the simple zeros
of the respective expressions

    C,              S = F − C J/j − c₄ ε S₁(0).                       (3)

The first expression increases through zero and the second
decreases through zero. At δ = 0,

    −.395085685646504 < r₁(0) < −.395085685646503,
    −.389831143897646 < r₂(0) < −.389831143897645.

At the first point C₋ in profile07 changes from C to zero.
At the second, t₀ changes from S₁(0) to S₂(0). To verify
the latter assertion, when C > 0 compare the second row
at p = 0, t = S₁(0) to the first. Their difference is

    (1−q)(m₂−m₁) S.

Thus S ≥ 0 gives the first fixed point as the least one.
If S < 0, C is bounded away from zero, ρ₂ < 1 and the second
fixed point takes over. The only zeros of (3) at δ = 0 are
the two above by §6. Simplicity, compactness and the analytic
active continuation of optimum §2 give the same description
at small δ.

The peak P₀ is continuous. Write [ ] for right derivative
minus left derivative in r at fixed δ. At the two points
respectively,

    [∂ᵣ P₀] = 27.6412955306… + O(δ),
    [∂ᵣ P₀] = (−1262.54809…) δ² + O(δ³).

Indeed at the first point, for fixed t, using C instead of
zero for C₋ changes P(t) from p to

    p − C(J−Lp)/(jD−CL).

The first jump at δ = 0 is therefore Cᵣ(J−LF/D)/(h j D).
For the second jump subtract the fixed points, obtaining

    S₂(0)−S₁(0) = (1−q)(m₂−m₁) S/(1−ρ₂).

Since Q = Λ₀ δ + O(δ²) by ratio (1), the leading coefficient
in the second jump is

    −Λ₀² c₄ (m₂−m₁) Sᵣ/(h D)

at the second zero for δ = 0.

### The gain at −.392

Here C > 0, S > 0 and both slopes ρᵢ are small. The mean
solution takes no extra AORA input. Its stationary t tends
to B+E F/D and b tends to F/D. This follows directly by
substituting p = b, zero slacks, Δz = b+εt in profile07 §3.
In particular b = P(t) there. The least state for zero gaps
tends to K₁. Subtracting the two values of P gives

    P₀−G₀ = δ² Λ₀² c₄ (B+E F/D−K₁)/(h D) + O(δ³),                    (4)

with the coefficient evaluated at δ = 0. All data near this
point on the chosen branches are analytic.

## 4. The exceptional point for the mean

Let r_m(δ) be the AORA change in [slow §6](slow.md#6-the-change-at-a-and-replay).
In the present notation the zero of B₁₁ in slow (2) is

    C(1−qγ) + q c₄ G = 0.                                             (5)

At positive δ this requires C > 0. Equation (5) says exactly
ρ₂ = 1. Thus the interval r₁(δ) < r < r_m(δ) contains the
expanding second row. Its width is

    r_m(δ)−r₁(δ) = (.3459583162…) δ² + O(δ³).

The leading coefficient is −Λ₀² c₄ G/Cᵣ at r₁(0), by subtracting
the two zero equations. The zeros are simple with the asserted
orientation by §6.

Except at (5), requiring liminf p_j ≥ b forces p_j → b.
Indeed at l = b we must have u_b = t_b. Otherwise increasing
l slightly still leaves an interval, by continuity of the
bounds when neither slope equals one. This would contradict
optimality of the mean. Since Φ_b(t_b) = t_b, strict increase
in p now gives the claim by (1).

At (5) the behavior is different. The sharp limsup subject
to that same floor is b+Δ with

    Δ = C (J−L b)/(jD) > 0.                                           (6)

The excess in g units satisfies

    (1−q)Δ/h = (9.5627360602…) δ² + O(δ³).

Here the coefficient is −Λ₀² c₄ G (J−L F/D)/(h j D) at r₁(0).
In particular the maximum excess at the best floor vanishes
on either side of this single parameter.

To see this, use the mean solution of slow with no added
AORA input. Its stationary state is B(b) by the U equality.
At that state W₀ = 0 in profile07 (6), so the second function
is tight, and the first is strictly smaller by J−L b > 0.
Since ρ₂ = 1 this gives K₂+M₂ b = 0. For p = b the second
function is the identity. The first meets it at t_b = S₁(b),
strictly below B(b). At the meeting the AORA capacity is
just exhausted, giving

    F−Db−c₄ ε t_b = C (J−L b)/j.

Hence P(t_b) = b+Δ. For t ≥ t_b and p ≥ b the second function
dominates by its larger slopes in both variables. In particular
Φ_{b+Δ}(t_b) = t_b + d₂ Δ ≤ B(b), since

    χ = d₂ c₄ ε/D = 1 − q(γ−c₄ E/D) ∈ (0,1)                            (7)

by profile07 §6 and (5). Now (1) proves (6).

## 5. Several successive large gaps at the exceptional point

There is an exact rule even for clusters. At (5) and with
liminf p_j ≥ b, put e_j = max(0,p_j−b). The negative deviations
are o(1). The possible nonnegative excesses are exactly those
satisfying, for each fixed n,

    e_j + χ Σ_{k=1}^n e_{j+k} ≤ Δ + o(1).                              (8)

For necessity use blocks with an arbitrarily long but fixed
suffix of entries bounded below by b up to o(1). The state
entering from that suffix is bounded below in the limit by
the corresponding iterate of Φ_b at t_*. Let the suffix length
increase to get t_b. Each remaining application of Φ_{b+e}
adds d₂ e to the state by §4. Substitution gives (8).
For sufficiency start each finite test at t_b instead of the
smaller t_*. The same calculation and monotonicity prove it.

For every fixed k ≥ 1 the sharp limsup of the sum of k
consecutive excesses is

    Δ [1−(1−χ)ᵏ]/χ.                                                   (9)

To prove this, adding one term on the left increases the
upper bound for the sum from s to Δ+(1−χ)s by (8).
For equality use k entries in increasing order

    Δ(1−χ)^(k−1), …, Δ(1−χ), Δ

surrounded by zeros with distances between blocks tending
to infinity. Every suffix of the block meets its bound,
and a zero preceding the block pays at most χ times the
whole sum, less than Δ. The construction has average b.
In fact (9) bounds the upper mean excess by Δ/(kχ) for
each k, so every such stack has mean b and its fixed positive
excesses have density zero.

## 6. Numerical enclosures

    python3 -BS profile07.py

The replay checks both signs in (3) on all 35 cells at δ = 0.
For each expression only one cell can contain a zero. There
it differentiates with ratio.tangent, lifting the constants
in the existing velocity and quadratic solvers to value and
derivative pairs. The derivative has strict sign and bisection
with polynomial restriction brackets the zero. A second
band.check on a smaller interval inside that cell verifies
the sharper enclosures. The same inclusion test is used for
the reference point. All computations use integer enclosures.

At −.392 the following are lower endpoints with open width
10⁻¹⁰ at δ = 0.

| Quantity | Lower endpoint |
| --- | ---: |
| a₁ | 1.0611744948 |
| a₂ | 2.4888701863 |
| M₁ | 3.4786324317 |
| M₂ | 11.5656720410 |
| G₀ | .1519106726 |
| Switch in g units in profile07 §3 | .0621266990 |
| Coefficient in (4) | 13.5152384952 |
| Relative coefficient in §1 | 88.9683276171 |

The same width applies to the displayed decimal leading
coefficients of the first derivative jump at r₁, the location
difference and the exceptional excess in §4. The coefficient
of δ² in the first derivative jump at r₂ lies in
(−1262.54810,−1262.54808).
