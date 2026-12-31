# Seven 07 · Which sequences of gaps fit when D slows to zero?

31 December 2026 · Draft for independent review · [Replay](profile07.py) · [Sharp peaks](slowpeaks.md) · [Frequency](schedule.md)

There is an exact test involving one real number per step.
At each step it compares at most two affine functions and
keeps the larger value. One function can have slope greater
than one. Testing finite blocks of every fixed length still
works in this case.

## 1. Scope and result

Use the active arc of [slow §1](slow.md#1-statement), including
its two moving ends. Take Base and A with any proper subset
of D at the shut template, in the selected neighborhoods of
[ratio §1](ratio.md#1-scope-and-numerical-results). Set σ = 0,
w = f(r)−δ for sufficiently small δ > 0, and take the optimal
Q = Q₀(r,δ) of [optimum (1)](optimum.md). Thus

    r_T(Q) ≤ r ≤ r_U(Q),       q = Q²,       ε = q/(1−q),       h = √3/2.

On one C¹ motion take an embedded pairwise disjoint stack at
s_j = s₀ Qʲ, j ≥ 0, in the exact displacement coordinate of A.
By slow, the initial opening rate at D must be zero. Write

    g_j = dist(K(s_j),K(s_{j+1}))/s_j²,          p_j = h g_j/(1−q).

We state the test in p units. To recover distances multiply p
by (1−q)s_j²/h. All results are local to these motions and
geometries.

**Profile theorem.** A bounded nonnegative sequence p can be
realized up to additive o(1) if and only if it passes the
following test. Every actual sequence is bounded, and every
allowed one has a realization with Lipschitz first derivative.

Use the constants f₀, μ, c₄ and functions Φ_p from §2. Put

    t_* = (1−q) K₁/(1−q a₁),
    t_j(0) = t_*,        t_j(n+1) = Φ_{p_j}(t_{j+1}(n)).

For **each fixed integer n ≥ 0**, require

    μ p_j + c₄ ε t_{j+1}(n) ≤ f₀ + o(1)              as j → ∞.          (1)

The error need not be uniform in n. Thus a block of length n+1
is tested by starting at its far end with t_* and applying
the last n maps in reverse order. The first step then has
the displayed allowance. The functions and coefficients are
evaluated at the current geometry, including positive Q.

At r = −.392 both functions are needed. In the limit δ → 0,
the one selected changes at g between .0621266990 and .0621266991
for bounded continuation values. At some other r a single
function suffices. In that case (1) reduces to one discounted
sum as in [crest](crest.md).

## 2. Constants and the two functions

Use [clocklimit §§2–3](clocklimit.md) and [slow §§2–3](slow.md).
Number the inverse inputs as in peak (2). Shift the literal
products on W by the constants T of clocklimit. The letters
in the table include the tested tip at the end.

    i      1     2     3     5     6     7     8    11    12    13
    xᵢ   UOAU  UOAO  UOAA  UPOP  BGFB  BGFF  CLVC  AORA  AORR  ATJJ

Thus xᵢ = n_f·W_v + T_fv. Use the same convention for the
outputs x_U, x_J, x_A on UZPU, AJGA, ARTT, respectively,
with T_U from slow (1). The fourth input z = H·W_Z + T_Z
uses the whole mixed correction in clocklimit (5). It is
separate from the fixed zero link coordinate. Let y be the
gap input q₂ in slot 9. Slot 10 is the prescribed chord strain.

With s_S,s_I,s_V from clocklimit (2) all zero, solve the
inhomogeneous equations clocklimit (3). Read the affine rows

    x_U     = F − Σ cᵢ xᵢ − c₄ z,
    H·W_C   = B + Σ αᵢ xᵢ + γ z,
    x_J     = J − j₃ x₃ − j x₁₁,
    x_A     = A − Σ dᵢ xᵢ − d₄ z − d₉ y.                              (2)

Sums are over the ten literal inputs. Here j₃,j are the
**positive magnitudes** of the two negative entries of peak (3).
Similarly cᵢ = −bᵢ of slow (2), and αᵢ,γ are as there.
The first two rows are independent of y and slots 7,12,13,
by the solve order in peak.inverse. Also c₈ = 0.
For arbitrary first excesses the constants F,B,A can change,
as discussed in §3. The homogeneous coefficients do not change.

Set

    C = c₁₁,      G = α₁₁,           C₋ = min(C,0),
    D = 1+c₄+Σ cᵢ,                 E = γ−1+Σ αᵢ,
    L = 1+j₃+j,                    R = 1+d₄+Σ dᵢ,
    f₀ = F−C₋ J/j,                  μ = D−C₋ L/j.

G here is a column coefficient, distinct from the mean G₀ of
slow. Use the following rows, the second only when C > 0.

    m₁ = α₁/c₁,        k₁ = (m₁ C−G)/j,
    m₂ = G/C,          k₂ = 0.                                         (3)

For each row i set

    Kᵢ = B+mᵢ F−kᵢ J,      Mᵢ = E−mᵢ D+kᵢ L,       aᵢ = γ−mᵢ c₄,
    Φ_p(t) = maxᵢ { (1−q)(Kᵢ + Mᵢ p) + q aᵢ t }.                       (4)

The test uses c₄, μ, j, f₀, Mᵢ > 0 and 1 < a₁ with q a₁ < 1.
When present, a₂ > a₁ and M₂ > M₁. The latter difference is
(m₁−m₂)(D−CL/j) > 0. These signs follow from §6. In particular
Φ increases strictly in p and t.

## 3. What one step costs

Let a prime indicate the next node and put

    t = H·W_C − z,       Δx = (x−q x′)/(1−q).

For C¹ stacks the W and the distances are bounded by clocklimit
§5 and slow §2. Until §4 suppress additive errors tending to zero.
The literal inequalities say Δx ≥ p on every input and output.
The mixed comparison is z−q H·W_C′ ≥ (1−q)p, giving

    Δz ≥ p+ε t′.                                                      (5)

The key point of differencing is that applying Δ to an affine
row preserves its constant. Thus (2) still holds with all its
variables replaced by their differences. Write uᵢ = Δxᵢ−p,
v = Δz−p−ε t′. All are nonnegative. U and J require

    Σ cᵢ uᵢ + c₄ v ≤ W₀ = F−Dp−c₄ ε t′,
    j₃ u₃ + j u₁₁ ≤ J−Lp.                                             (6)

For C ≥ 0 all costs in the first line are nonnegative. For
C < 0 one can substitute the upper bound for u₁₁, leaving
c₃−C j₃/j > 0 at slot 3. Either way

    μp + c₄ ε t′ ≤ f₀.                                                 (7)

From the second row of (2),

    t = q t′ + (1−q)[ B + E p + (γ−1)(ε t′+v) + Σ αᵢ uᵢ ].

For each row in (3), mᵢ < 0 and kᵢ ≥ 0. In the last sum
bound the coefficient of u_l below by mᵢ c_l−kᵢ j_l with
j₁₁ = j and j_l = 0 outside slots 3,11. At v use
γ−1 ≥ mᵢ c₄. These inequalities are checked in §6. Applying
(6) proves

    t ≥ Φ_p(t′).                                                      (8)

For example, in the first row only slots 1 and 11 need
carry positive u to get equality.

Allow now any of the three nonnegative first excesses.
Their effects on F and B are affine. Increasing s_S reduces
F and increases B+m₁ F. It therefore increases B+m₂ F
as well when C > 0, since m₂ < m₁. Increasing s_I or s_V
leaves F unchanged and increases B. J is unchanged throughout.
The signs are strict where indicated by §6. Thus the equations
at zero excess give necessary (7) and (8) for every choice.

### Exact inversion

Use zero first excess and y = 0. Suppose (7) holds and
J−Lp > 0. Set v = 0 and put

    Y = (J−Lp)/j,
    u₁₁ = Y                      if C ≤ 0,
    u₁₁ = min(Y,W₀/C)            if C > 0,
    u₁ = (W₀−C u₁₁)/c₁,           all other u_l = 0.                     (9)

These are nonnegative by (7). U is tight. When u₁₁ = Y the
first bound in (8) is exact. When u₁₁ = W₀/C the second is
exact. Hence the larger bound always gives the true minimum.
The unused ARTT inequality holds with a strict margin in
the range of the construction by §6. At Q = 0 the change
of formula for C > 0 occurs at

    p = (F−CJ/j)/(D−CL/j)

when this lies within range. This gives the example in §1.

## 4. Passing from finite tests to a bounded sequence

Restoring the o(1) errors, (8) at p ≥ 0 gives t_j ≥ t_*−o(1)
by iteration of the first affine row with q a₁ < 1. Therefore
for each fixed n it gives t_j ≥ t_j(n)−o(1). Relation (7)
proves necessity of (1).

Conversely suppose (1) holds. There exists a bounded sequence
T_j such that

    μp_j+c₄ ε T_{j+1} ≤ f₀+o(1),         T_j ≥ Φ_{p_j}(T_{j+1})−o(1).   (10)

Here are details since q a₂ can exceed one. Choose integers
N_j ≥ 1 tending to infinity with increments zero or one, so
slowly that at j and j−1 the errors in (1) for all n ≤ N_j+2
are bounded by a number tending to zero. This follows by taking
successive cutoffs for finite lists of tests. Ignore a finite
prefix. All t_j(n) in these lists are at least t_* by monotonicity,
and bounded above at fixed Q by testing at j−1. Average the
first N_j terms t_j(0),…,t_j(N_j−1) to obtain T_j. The first
inequality in (10) follows by averaging the tests. Apply
convexity of Φ to the same number of terms at the next index.
The resulting upper bound for Φ is the average at j with
indices 1,…,N_j. Moving the endpoints and changing the number
of terms by at most one costs O(1/N_j), proving (10).

The T_j used here are bounded independently of small Q after
a sufficiently long prefix. Indeed (1) with n = 0 first gives
p_j < .30 by §6. For the finite lists, one step of recursion
uses t′ ≥ t_* with ε t′ bounded above by (1). If needed reduce
p in that step by o(1), uniformly on the lists, to enforce
(7). This is possible since μ is bounded below. Then (9)
has bounded Y, u₁₁, u₁, and Δz = p+ε t′ is bounded. Substitution
in the expression preceding (8) bounds the new t independently
of Q. The change back to the given p costs o(1) at the fixed
parameters, even if M₂ is large. The initial t_* is uniformly
bounded too.

## 5. Realization on one motion

Use (10), reducing p_j by o(1) to enforce its first inequality
exactly. The reduced values may be slightly negative. Apply
(9) with t′ = T_{j+1} to prescribe all Δxᵢ and Δz. Take the
unique bounded sequences xᵢ,z with these differences, for
example xᵢ(j) = (1−q) Σ_{k≥0} qᵏ Δxᵢ(j+k). Solve clocklimit
(3) with these inputs and y = 0 at each node. All W are
bounded. The outputs obey their difference inequalities by
(2), (6), (9) and the strict ARTT check below.

The actual t_j computed from these data need not equal T_j.
By the equality calculation after (9),

    t_j = Φ_{p_j}(T_{j+1}) + q(t_{j+1}−T_{j+1}).

Here p denotes the reduced values. Thus t_j−T_j ≤ o(1)
by (10) and iteration with factor q. A smaller t only helps
(5). All comparison products therefore pay (1−q)p_j up to
o(1), with that value exact on UOAA.

### Positive margins and interpolation

Mix the W at each index with the constant analytic mean
solution of slow §5. Both use the same first derivatives
and y = 0. Let e_j ≥ 0 tend to zero and bound the deficits
of the preceding comparisons in product units relative to
the original targets. On a sufficiently late tail put

    b_j = sup_{k≥j} max(sqrt(e_k),2^(−k)).

Start with the pure mean solution through a large index N,
using fraction d_j = 1 for j ≤ N. Thereafter set

    d_{j+1} = max(b_{j+1}, d_j (j+1)/(j+2)).

Thus b_j ≤ d_j ≤ 1 on the tail and d_j tends to zero by
splitting the maximum of (k+1)b_k/(j+1) at a fixed large k.
The initial term (N+1)/(j+1) also goes to zero. The original
indexing is preserved.

At both ends of a comparison starting at j ≥ N, a common
fraction d_j would give a margin at least a fixed positive
multiple of d_j above the scaled target (1−d_j)(1−q)p_j.
Indeed the mean is positive and e_j ≤ d_j sup_{k≥N} b_k.
Using the next fraction at the second end costs at most
a constant times d_j/(j+2) by boundedness. Choose N large
enough for both losses to be small, including at the join.
Earlier steps pay a fixed positive margin above zero. This
changes the UOAA equality by o(1) in the tail. The resulting
margins dominate cubic errors after taking s₀ small since
d_j ≥ 2^(−j) and Q < 1/2.

Use the interpolation of [crest §6](crest.md#6-one-motion-for-the-whole-sequence)
with the cubic D opening of slow. The affine constraints on W
are exactly the ones used there. Interpolate the homogeneous
corrections smoothly in log time, taking the three auxiliary
quadratic rotations uniformly large, and invert the displacement
coordinate. This realizes the coefficients at the nodes with
uniform O(s_j³) errors on one motion with Lipschitz derivative.
The within-copy argument of slow §5 uses the cubic opening at D,
the linear margin at C and the free quadratic adjustment at I.

For different nodes the literal supports iterate by crest (11),
including UZPU by the positive ray coefficients in slow. D follows
U to cubic error. On first UZP against second CDI the first
plane pays the Z comparison (5) at consecutive nodes since its
normal derivative agrees in the needed product with the mixed
one by slow §5. This identity uses only the velocities. For
nonconsecutive nodes the Z margin is linear at fixed Q.
At first D on CDI or its right path the product exceeds that
at first U on UZP to quadratic order by the same strict
derivative difference as in slow §5. Indeed W_D = W_U at
each node, so both comparisons use exactly the same difference
of quadratic position terms. The remaining split comparisons
are those of crest §6. All later errors of order s_j³ are
absorbed by starting sufficiently small. Projection near A
on UOA gives the matching upper estimate as in crest, since
u₃ = 0 before mixing. This proves sufficiency for disjoint
stacks and all the stated deletions.

## 6. Checks

    python3 -BS profile07.py

The replay takes the 35 active cells from [unitstep](unitstep.md)
at δ = 0. The moving-plane and face checks are in unitstep.py.
The new replay computes
(2) by the homogeneous columns and two inhomogeneous solves
with the eleven inputs all zero or all one. It also checks
the three first excesses separately. All strict margins extend
to sufficiently small δ by continuity on the closed arc.

For the cost test it checks c₁,c₂,c₄,c₅,c₆ > 0, G < 0,
j₃,j > 0 and c₃−C j₃/j > 0 for C ≤ 0, c₃ > 0 for C ≥ 0.
For the first row of (8) it verifies m₁ < 0, k₁ > 0,
a₁ > 1, M₁ > 0 and the positive residuals on 2,3,5,6,8.
On C ≥ 0 it checks C α₃−G c₃ > 0 and C E−G D > 0.
The other second-row checks follow from m₂ < m₁ when C > 0.
This avoids division by C near zero. It checks D, D−CL/j,
γD−c₄ E and f₀ positive, f₀/μ < .30 and J−.30 L > 0.

Finally at each endpoint p = 0,.30 and each y₁₁ = 0,(J−Lp)/j
it verifies

    A−R p−d₁₁ y₁₁ − (d₁/c₁)(F−Dp−C y₁₁) > 0.

This affine expression is the ARTT surplus on (9) at ε = 0.
The four checks cover the whole trapezoid. The terms from
ε t′ for bounded t′ tend to zero, so the strict surplus holds
also in §5. The same replay checks the numerical results
of [slowpeaks](slowpeaks.md).
