# Seven 07 · Which disks must the unit segments pierce?

Draft for independent review · [Power law](length334.md) · [Replay](length334.py) · [Example](lengthsample.py)

**The next disk, up to a bounded number of exceptions.** This
holds for every stack attaining a fixed fraction of the best
gain with the unit distance constraint. It follows from stability
of the two estimates in [length334](length334.md).

## 1. Statement

Order the n disks from highest to lowest on ByC. Test each
segment jx against the face BxN of every **other** disk. Use
the unit-distance problem and constants of length334 (1).
Fix c > 0 and require

    q/η − L ≥ c R^(−n) n^(−β).                                           (1)

For all sufficiently large n and sufficiently small η depending
on n,c, the following description holds except on at most K(c)
**ordered pairs in total**, independently of n.

* For i = 1,…,n−1, segment jx of disk i pierces the relative
  interior of BxN of disk i+1 at an interior point of the segment.
* For all remaining ordered pairs with different indices, the
  segment misses the entire plane of the tested face.

The piercing fractions measured from j are near .10511332 for
i < m and .12048663 for i ≥ m, where m = n−floor(log n / log ρ).
More precisely, for any fixed tolerance on the fraction around
the exact values in §5, the exception count is still bounded,
now depending also on that tolerance.

Only the BxN faces are tested. The conclusion allows an arbitrary
fixed positive fraction of the optimal gain by length334 (1).
It concerns the local 17-face disks. It does not assume they
occur in a whole tiling.

## 2. The sizes of the openings

Work first with the limiting displacements for fixed n as
in [length334 §§2–4](length334.md#2-two-comparisons-at-c).
All constants below can depend on c. Write G = lim q/η − L
and keep the definitions of p_i, b_i, h₀, A_i, S_i, E_i, L_i
and τ_i from there. In particular S_i = Σ_{j≤i}(p_j+ξ b_j).
Define a reference size

    t_i = R^(i−m)/n    for i ≤ m,          t_i = ρ^(i−m)/n    for i ≥ m.

Then

    H*−H ≍ 1/n,                      p_i ≍ t_i     (1 ≤ i ≤ n).          (2)

To prove this, (1) and length334 (10) at m give
S_m ≥ c₁ exp(c₂ m h₀)/n. Its upper bound in length334 (9)
is O(1/n+h₀), since p₁,p₂ are exponentially small. Thus
n h₀ is bounded. At m−j, with j fixed, the same estimates give

    c₃ R^(−j)/n ≤ S_{m−j} ≤ C (ρ^(1−j)/n + h₀ + √p₁ + √p₂).

Choose j large enough that the first term on the right with
its coefficient costs at most half the left side, using ρ > R.
This gives the lower bound on h₀ and hence the assertion on H.

For i ≤ m we already have p_i ≥ c₄ t_i by length334 (10)
and p₁ ≥ G/B₀. For the upper bound take the signed quantity
of [rate334 (9)](rate334.md#4-a-signed-loss-and-the-exact-rate)
including the summable error allowance. At m it is O(1/n).
It is positive from index 2, grows by factors ≥ R−O(τ_i)
with bounded cumulative relative loss, and its value at i+1
is at least a fixed positive multiple of p_i. The last claim
uses the starting bound at 2 and the increment bound thereafter.
Iterate backwards to get p_i = O(t_i) for i < m. Use p_m ≤ S_m.

For i ≥ m, length334 (9) gives S_i = O(t_i). We show also
S_i ≥ c₅ t_i. In fact

    (1+K τ_i) S_{i+1} ≥ ρ S_i − E₁,                E₁ = O(1/n).

Starting at m+j, iteration gives a lower bound at i ≥ m+j of

    ρ^(i−m−j) (S_{m+j} − C E₁) / ∏_{l=m+j}^{i−1}(1+K τ_l).

Here C is absolute by the geometric sum and bounded products.
By length334 (10), S_{m+j} ≥ c₆ R^j/n for any fixed j and
large enough n. Choose j fixed so this dominates 2C E₁.
For the first j indices use monotonicity from m.

Finally S_{i−1} = O(p_i) for i > 1. Indeed rate334 (3)
summed to i−1 bounds Σ_{l<i} p_l by a constant times the
four-ball loss at i, hence by O(p_i). Also b_l = O(p_l+p_{l+1})
by length334 (2) and rate334 §2. This proves (2) on the late
part as well. In particular p_{i+1}/p_i is bounded above and
away from zero uniformly.

## 3. The early steps

Write w_i for the actual step divided by p_i, keeping the
coordinates of length334 §2 **except X**. Thus its p entry is
1, its p' entry is p_{i+1}/p_i and its d entry is
(b_{i+1}−b_i)/p_i. Write w_E,w_L for the two ideal steps
with X omitted. We show

    Σ_{i<m} |w_i−w_E| + Σ_{m≤i<n} |w_i−w_L| = O(1).                     (3)

Use any fixed norm. We first treat i < m. Write U_i for the
signed quantity of rate334 (9) **without** its error allowance,

    U_i = S̃_i + G − b' p_i,      Z_i = (B₀−b')p_i − U_i
        so Z_i = J_i + (1−d_A) T_A + (1−d_U) T_U ≥ 0.

Here b' is the fixed early coefficient in rate334 (8), unrelated
to the Z split b_i. By that identity, using the original six
early rows f_j on the unscaled step,

    U_{i+1}−R U_i = Σ λ_j f_j + (R−1) Z_i.                              (4)

Divide by t_{i+1} and sum to m−1. The left side telescopes
to a bounded quantity by (2) and |U_i| = O(p_i). All coefficients
on the right are positive. The possible negative part from
f₆ = F divided by t_{i+1} is O(τ_i), with bounded sum. Thus

    Σ_{i<m} (Σ |f_j| + Z_i)/t_i = O(1).

Also Z_m = O(t_m). Consequently the normalized absolute
increments of T_A,T_U,J have bounded sum as well. At fixed
p = 1 these three increments and the six rows determine the
eight step variables and p' by the nonsingular system of
rate334 §5. All nine readings vanish on the ideal. Since
p_i ≍ t_i this proves the first sum of (3) apart from d.
For that coordinate, κ b_i ≤ f₃ on early steps, and
b_m ≤ S_m/ξ = O(t_m). This adds only O(1).

## 4. The late steps

Use length334 (8) on i = m,…,n−1. Recall that L_l is the sum
of the first seven late rows with positive weights, using
g·Δ_z−κ b_l at row 3. Let M_l be the same weighted sum of
absolute values. Only row 6 can be negative, so

    Σ_{l≤i} L_l ≥ Σ_{l≤i} M_l − K τ_i S_{i+1}.

Divide (8) by t_{i+1} and sum. Again the left side telescopes
and is bounded. The normalized errors have bounded sum since
S_{i+1} = O(t_{i+1}), Σ τ_i = O(1) and
E₁ Σ_{i≥m} 1/t_{i+1} = O(1). Keeping just the most recent
M_i gives

    Σ_{m≤i<n} (E_{i+1} + M_i)/t_{i+1} = O(1).

Moreover E_m = O(t_m) by the same inequality in (8) at m−1.
The three quantities T_U,J,W have positive weights in E_i,
so their absolute increments divided by t_i have bounded sum.

To recover the split, define D_i = b_i−B p_i, with B from
length334 §3. Write ε_i for the sum of M_i and the absolute
increments of T_U,J,W. The nine-row solve in length334 (5)
and the remaining true row give, with d = b_{i+1}−b_i,

    p_{i+1} = P p_i + T d + O(ε_i),
    κ b_i = u p_i + v d + O(ε_i).

Since κ B = u + v d* and P + T d* = ρ, we have

    d = d* p_i + (κ/v) D_i + O(ε_i),
    D_{i+1} = [1+(1−B T)κ/v] D_i + O(ε_i).

The multiplier lies between −1.27 and −1.25 by
[length334.py](length334.py). Dividing by t_{i+1} makes this
a contraction in absolute value by a factor below 1.27/ρ.
We have D_m = O(t_m) and Σ ε_i/t_i = O(1). Summing the
geometric bound gives Σ_{i=m}^n |D_i|/t_i = O(1).
Substituting back into the nine-row solve proves the late
sum of (3).

## 5. From stability to crossings

Put n₀ = −n(BxN), a unit normal, and O_j = [−6√5,0,0].
For a normalized step put

    J = Δ_N/p_i + O_j,            K = Δ_x/p_i,
    D = −n₀·J,        E = n₀·K,        F = E r(J)+D r(K),

where r extracts the first physical coordinate. These are
continuous functions of the retained step variables. The
linearized solves for N,x do not need X. The replay gives
D > 1.7, E > 14 and F > 63 on both ideals. The exact fractions
are D/(D+E) on those steps, approximately .10511331951 early
and .12048662576 late. By the [crossing test](clear334.md#the-crossing-test),
strict positivity of all three forces a piercing. In particular
the barycentric weight at B divided by η p_i tends to
2F/(D+E) > 0, so the hit is inside even near the edge.

Call a step good when w_i is sufficiently close to its own
ideal for these signs and the requested fraction tolerance
to hold strictly. Require also, as is possible by the same
replay and continuity,

    p_{i+1}/p_i > 1.8,             n₀·Δ_N > 8 p_i.

Equation (3) leaves only a bounded number of bad steps.
Every good step gives the prescribed forward crossing.

To exclude extra crossings let a_l = n₀·Δ_N and h_l = n₀·Δ_x
on unscaled step l. Both are nonnegative on **every** step by
the BxN order at N,x in finite334 §3. Write K₀ = −n₀·O_j,
so 10 < K₀ < 11. For i < j the two plane readings from segment
i to face j divided by η have limits

    Σ_{i≤l<j} a_l − K₀ p_i,             Σ_{i≤l<j} h_l.

Use N_j and x_j respectively as reference points in the moving
plane. In the reverse direction the limits are the negatives
of the sums with the additional term −K₀ p_j on the first.
Thus any good step in the interval excludes the reverse hit.
In the forward direction two good steps at i and i+1 already
exclude a hit at any j ≥ i+2, since 8(1+1.8) > 11.

There are only boundedly many starts i lacking these two good
steps. For each such start, (2) implies p_l/p_i ≥ c₇ R^(l−i)
for l ≥ i since ρ > R. Thus after a fixed number of steps
any good l has 8 p_l > 11 p_i. There must be such a step
within a bounded distance or the stack ends first. Hence
even these starts give only boundedly many extra forward hits.
Intervals containing no good step also number only O(1).
This accounts for all directed pairs.

These strict decisions on limiting data pass to actual stacks
for each fixed n and sufficiently small η. Otherwise take a
violating sequence at that n, extract its first-order limit and
apply the proof. There are only finitely many pairs at this n
and the bound on exceptions in the limit is independent of n.
The same reasoning applies to a strict fraction tolerance
by choosing the good neighborhoods with half that tolerance.

The [eight-disk replay](lengthsample.py) verifies seven hits
and 49 misses of the plane by interval arithmetic. For these
data the directed graph is exactly the successive path.
