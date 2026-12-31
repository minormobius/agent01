# Seven 07 · How often can a gap be large?

31 December 2026 · Draft for independent review · [Sequence theorem](crest.md) · [Finite checks](crest.py)

A large step needs room in the steps that follow it. At the
optimal displacement ratio Q, the best way to get two large
gaps per five steps is to alternate spacings of two and three.
The same rule of spacing the designated steps as evenly as
possible works at every real frequency. If we prescribe the
size instead, each rational frequency is optimal over an
interval of sizes.

## 1. The peak and the minimum

Use [crest §1](crest.md#1-result), writing G = Gσ and P = Pσ.
The individual numbers are distances divided by the square
of the larger displacement. We have

    g_j + θ Σ_{k≥1} ρ^(k−1) g_{j+k} ≤ P + o(1),
    λ = θ/(1−ρ) < 1,                  P = (1+λ)G.                        (1)

Every bounded nonnegative target satisfying (1) can be realized
up to o(1) by an actual disjoint stack on one motion with
Lipschitz derivative. These facts are all we need.

Fix a floor 0 ≤ l ≤ G, meaning liminf g_j ≥ l. Then

    max limsup g_j = P−λl = G + λ(G−l).                                (2)

The upper bound follows by replacing every future gap by
l−o(1). Equality is possible **with liminf l and mean G
simultaneously**. For l = G take the constant target. Otherwise
start with the constant G. At each index n³ for n ≥ 2 put
P−λl, and put l at the n neighboring indices on each side.
These blocks are disjoint and their union has density zero.
Thus the arithmetic mean still converges to G.

At a peak the next n entries have value l, so (1) holds up
to O(ρⁿ). At a floor entry the left side is at most

    l + λ(P−λl) = P − (1−λ)(1+λ)(G−l) ≤ P.

At any remaining entry the distance to the next peak tends
to infinity with the index, so the excess over the constant
G test is at most o(1). Apply the sequence theorem. At any
indices approaching the sharp peak, every fixed positive
lag necessarily approaches l by positivity of the weights.

In fact if the means converge to G then the mean absolute
deviation from G tends to zero. Write R_j for P minus the
left side of (1). Its negative part tends to zero. Its mean
tends to zero by summability and invariance of the limiting
mean under each fixed shift. Hence the mean of |R_j| tends
to zero. Subtract the constant equality in (1) and apply the
triangle inequality. The upper mean of |g_j−G| is at most λ
times itself, proving the claim. In particular, for any fixed
excess over G the exceptional indices have density zero.

## 2. Prescribing a frequency

Take 0 < x ≤ 1. Designate a set A of steps with upper density
at least x, using counts in the first n steps divided by n.
How large can the liminf of g_j be **along A**, subject to
the same floor on all steps? Define

    R(x) = Σ_{k≥1} ρ^(⌊k/x⌋−1),       R(0) = 0.

The exact maximum is

    T(x) = l + [P−(1+λ)l]/[1+θ R(x)].                                   (3)

The same maximum holds when A is required to have ordinary
density x. We have T(1) = G. The limit T(0) agrees with (2).

### Necessity even with upper density

Write t for the liminf along A. For any 0 < y < x, arbitrarily
far out one can find a designated step j whose k-th designated
successor occurs within ⌊k/y⌋ steps for each k up to any given
finite bound K. To see this start past an arbitrary cutoff.
The partial sums of 1_A−y on the remaining tail are unbounded
above by the upper density assumption. End a finite segment
at a sum exceeding K+1. Start j just after the last minimum
of the partial sum before this end, including the initial zero.
All nonempty prefixes from j through the end have positive
sum. Thus j is designated. Just before the k-th successor,
the prefix contains k designated indices including j. Its
length d_k therefore satisfies k−y d_k > 0, as required.

At these j use the floor at all future indices and add the
excess t−l at the first K designated successors, allowing
errors tending to zero. From (1),

    t + λl + θ(t−l) Σ_{k=1}^K ρ^(⌊k/y⌋−1) ≤ P.

Let y increase to x. For each fixed k, ⌊k/y⌋ eventually equals
⌊k/x⌋, including when k/x is integral. Now let K go to infinity.
This gives (3) as the upper bound.

### Construction

Designate the indices

    n_j = ⌊j/x⌋,     j = 0,1,2,…

and prescribe T(x) there, l elsewhere. The set has density x.
For all j,k the spacing n_{j+k}−n_j is at least ⌊k/x⌋.
Thus the weighted tail of excesses at each designated index
is at most θ(T(x)−l) R(x), exactly the allowance in (3).
Off the set the floor test in §1 suffices. This target satisfies
(1) without error and gives the claimed liminf after realization.

For x = a/b in lowest terms the word has period b and

    R(a/b) = [Σ_{k=1}^a ρ^(⌊kb/a⌋−1)] / (1−ρᵇ).

For example x = 2/5 uses positions 0,2 modulo 5, with
R(2/5) = (ρ+ρ⁴)/(1−ρ⁵). For one in two use ρ/(1−ρ²).
In this latter case the loss from the sparse peak (2)
is only of order Q⁴ for a floor fixed strictly below the
limiting mean, since θ and ρ are both of order Q².

## 3. Prescribing a size

Suppose l < G. For G < t < T(0), the greatest possible upper
density on which liminf g_j ≥ t is

    X(t) = max { x ∈ [0,1] : T(x) ≥ t }.

Here the liminf is along the designated set. We keep the
global floor l. The formula concerns asymptotic sizes,
permitting errors going to zero at the threshold.

R is strictly increasing, since each summand is nondecreasing
and for any two distinct positive frequencies a sufficiently
large k distinguishes their floors. Its series is dominated
by Σ ρ^(k−1). It is left continuous, continuous at irrational
frequencies and tends to zero at zero. This proves existence
of the maximum in X(t). At an interior reduced rational a/b,

    R((a/b)+) − R(a/b) = (1−ρ) ρ^(b−2)/(1−ρᵇ).                          (4)

Only k divisible by a contributes. For k = ja the exponent
drops from jb−1 to jb−2 immediately on the right. Summation
proves (4). Hence the optimal frequency is exactly a/b
throughout the nondegenerate closed interval
[T((a/b)+), T(a/b)]. Both endpoints are included by strict
decrease of T. The interval widths in R depend only on b.

The sizes with irrational optimal frequency form a set of
Hausdorff dimension zero. Indeed if X(t) is irrational, then
t = T(X(t)) by continuity there. Truncate R by retaining only
terms with ⌊k/x⌋ ≤ n. Every discarded exponent is at least n,
and the exponents are distinct, so the tail is at most
ρⁿ/(1−ρ). The truncation is constant between consecutive
rationals of denominator at most n+1, since only floors with
k ≤ n can occur and entry into the sum happens just after
k/(n+1). There are O(n²) such intervals. Formula (3) is
Lipschitz in R, giving a cover by O(n²) intervals of length
O(ρⁿ). For every positive dimension the sum of the powers
of the lengths tends to zero. Thus almost every size between
the best mean and the sparse peak has a rational optimal
frequency.

## 4. Finite check

The cyclic test in [crest.py](crest.py) checks all 8,178
binary words containing at least one designated step and
having length 1 through 12. For each length and each count
of designated steps it minimizes the largest discounted
number of future designations as viewed from a designation.
For this independent example use ρ = 1/10 and repeat the
word periodically. Clearing the geometric denominator gives
integer comparisons against the floor formula in §2. The
proof above covers arbitrary 0 < ρ < 1 and nonperiodic sets.
