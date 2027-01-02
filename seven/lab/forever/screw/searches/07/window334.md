# Seven 07 · How much of the crossing order matters?

Draft for independent review · [Prescribed words](word334.md) · [Replay](window334.py)

Even if all but the last few dozen letters are known, replacing
the last part by counts can change the predicted gain. We give
the alternating exponent first, then quantify the worst error
for counts of **all** short strings, including overlaps.

## 1. Alternating hits and skips

Use the notation and local hypotheses of [word334 §1](word334.md#1-the-estimate).
Write A = A₀ and B = A₁. For a nonempty block u the matrix
A(u) applies its letters in chronological order, the first
letter acting first. Its forward slope map sends the closed
interval I strictly inside itself, so it has a fixed point.
At this slope the eigenvalue λ(u) exceeds 4^|u|. Both letter
determinants have magnitude below 6. Thus the other eigenvalue
has magnitude below (6/4)^|u|. Testing at this fixed slope in
word334 §2 gives, **uniformly** in the block and repeat count s,

    D(u^s) ≍ λ(u)^s.                                                     (1)

In particular λ(0) = ρ, λ(1) = σ. For an alternating word of
length N = n−1, either phase, the early product on m letters
is comparable to (RM)^(m/2). The late product on l letters is
comparable to λ^(l/2), where λ = λ(01) = λ(10) is the larger
eigenvalue of BA. One leftover letter costs a bounded factor.
At the cut, l = 2 log n / log λ + O(1). So word334 (1) gives

    G(w) ≍ (RM)^(−N/2) n^(−β_alt),         β_alt = 1 − log(RM)/log λ,
    19.34611081859 < λ < 19.34611081860,
    .54441710085 < β_alt < .54441710086.

Substituting ρσ for λ gives an exponent between .54433654408
and .54433654410. This small difference would overestimate the
gain by an unbounded factor.

## 2. Counts of overlapping windows

Let K = floor(log n / log 5). The last K letters are always
in the late part because each backward multiplier is below 5.
Suppose we know the entire string **before** these K letters.
Within the K-letter tail we know how often each binary string
of lengths 1 through d+1 occurs, counted with overlaps and
without wrapping. Take integer d ≥ 1.

Let Ω(n,d) be the largest absolute difference in log G between
two words with identical information. Use natural logs. Put

    γ  = |det A|/ρ²,                 .29417989925 < γ  < .29417989926,
    γ₁ = |det B|/σ²,                 .28806230182 < γ₁ < .28806230184.

Then with absolute constants,

    1 + Ω(n,d) ≍ 1 + (log n) γ^d / d.                                  (2)

Thus for any fixed window length, matching **all** these counts
can still leave a polynomial factor in n between gains. The
threshold for keeping the worst ratio bounded is, up to an
additive constant in d,

    (log log n − log log log n) / log(1/γ).

Indeed substituting this value makes the second term on the
right of (2) comparable to one. Decreasing d from there by an
unbounded amount makes it diverge. This is a worst-case result
for the stated information. It imposes no restriction on other
ways of summarizing a word, such as retaining the matrix itself.

## 3. Upper bound

Start the forward slope at 5. If a block b of length d contains
k ones, the absolute derivative of its slope map at t in I is

    |det A(b)| / (first component of A(b)(1,t)ᵗ)²
        ≤ const · γ^d (γ₁/γ)^k.                                         (3)

The denominator before squaring is comparable to D(b) by
word334 §2. Use [omit334 (6)](omit334.md#products-of-the-two-matrices)
to bound it below by a constant times ρ^(d−k) σ^k.
The constant in (3) is independent of the block.

Measure forward vectors by the positive left eigenrow e of A
with first entry 1 from omit334 §3. Each zero multiplies this
measurement by ρ. For a tail z of length K this gives

    log D(z) = K log ρ + Σ_{i with z_i=1} φ(t_i) + O(1),
    φ(t) = log( e B(1,t)ᵗ / (ρ e (1,t)ᵗ) ),

where t_i is the slope just before letter i. The endpoint
measurement factors are bounded above and below on I.
The function φ is Lipschitz there.

If d ≥ K the string is determined. Otherwise the counts recover
its first d letters. For each d-letter string b, subtract the
counts of 0b and 1b from that of b to get its prefix indicator.
Use the exact terms up through position d. At each later one,
restart the slope at 5 just before the previous d letters and
apply those letters. The sum of these approximate terms depends
only on the counts of length d+1 ending in one. By (3) the error
at that one is at most a constant times γ^d θ^k, with θ = γ₁/γ
strictly below one and k the preceding d letters' count of ones.

Group the positions into consecutive groups of d, allowing a
short last group. Each one sees at least all earlier ones in
its group. The sum of θ^k per group is at most 1/(1−θ). This
gives the factor 1/d in the bound

    |log D(z) − log D(z')| = O(1 + K γ^d / d)                           (4)

for tails with the same counts.

To return to the gain, prepend the same letters of the known
prefix to both tails until the shorter extension reaches its
cut. The difference in logs still satisfies (4) by the single
concatenation estimate D(vz) ≍ D(v)D(z). The product there on
one word exceeds n/5, and each further multiplier on the other
exceeds 4. So cut positions differ by O(1 + K γ^d / d). Each
extra prefix letter multiplies E by R, C or M. Applying
word334 (1) proves the upper bound in (2).

## 4. Words attaining this error

Put m = d+1 and form the equal-length blocks

    U = 1 0^m     1 0^m,
    V = 1 0^(m−1) 1 0^(m+1).

Use s = floor(K/(2m+2)) copies of U or of V at the end of the
word and fill all earlier positions with zeros. These tails
have identical counts through length d+1. No such window can
contain two ones. The first one is at the same position, and
every other one is at least d places from either end of the
tail. Thus every possible offset of a single one contributes
equally. The counts of all-zero windows then agree as well.

The matrices A(U) = A^m B A^m B and A(V) = A^(m+1) B A^(m−1) B
have equal determinants. Their traces satisfy the exact identity

    tr A(V) − tr A(U) = (det A)^(m−1) det(AB−BA),
    −.298939 < det(AB−BA) < −.298938.                                   (5)

Indeed in an eigenbasis of A with eigenvalues ρ and ν the
diagonal contributions cancel. The difference of the mixed
terms is (ρν)^(m−1) (ρ−ν)² B₁₂ B₂₁, giving (5).

Both dominant eigenvalues are comparable to ρ^(2m) by (1)
and a bounded number of concatenations. The trace difference
is the eigenvalue difference times

    1 − det A(U)/(λ(U) λ(V)),

which is bounded away from zero by the determinant and growth
bounds of §1. Taking logs now gives

    |log λ(V) − log λ(U)| ≍ γ^d.                                        (6)

The sign alternates with d. In particular, repetition preserves
a difference of order s γ^d in the logs of the two late growth
factors up to an additive O(1), by (1).

For either block W, the entire repeated portion is in the late
part. If the cut accepts l further zeros then

    n ≍ ρ^l λ(W)^s,              E(early part) = R^(N−s(2m+2)−l).

Thus the absolute difference of log gains is at least

    (log R / log ρ) s |log λ(V) − log λ(U)| − O(1).

Together with (6) and Ω ≥ 0 this proves the lower bound of
(2), including short tails via the additive one.

Run `python3 -BS window334.py` for the interval bounds, six
examples of (5)'s sign change and the two alternating phases.
