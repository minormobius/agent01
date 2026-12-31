# Seven 07 · Large clearances at a prescribed frequency

31 December 2026 · Draft for independent review · [Replay](schedule07.py) · [Sequence test](profile07.md)

In most of the active arc a direct spacing rule optimizes the
size of the gaps that can occur at a given frequency. Two
different slopes now enter that rule. At r = −.392, for
example, requiring the largest possible gaps twice per five
steps costs only fourth order in δ relative to the best sparse
peak. The range of sizes for which that exact frequency is
best has width of order δ⁸.

## 1. Setup and result

Use [profile07 §1](profile07.md#1-scope-and-result) and the p units
and notation of [slowpeaks](slowpeaks.md). In particular b is
the best mean, and we impose a floor liminf p_j ≥ l with
0 ≤ l ≤ b. Let x be a frequency in (0,1]. We maximize the
liminf along a set of steps with upper density at least x.
Denote the answer in p units by H(x).

First suppose the second affine row is absent or ρ₂ ≤ 1.
This includes the exceptional point of slowpeaks §4.
The maximum is attained by designating steps

    n_j = ⌊j/x⌋,      j = 0,1,2,…                                      (1)

and requiring H(x) there, l elsewhere. Thus ordinary density
x gives the same answer. As always the construction allows
errors tending to zero.

To calculate H(x), try any H ≥ b. Starting just after index
zero, let the future entries be H at n₁,n₂,…, l elsewhere.
Compute the continuation t_x(H) by applying the maps Φ at
steps N,N−1,…,1 to the terminal value t_l of slowpeaks §1
and letting N increase. This is an increasing limit, possibly
infinite. Then H(x) is the greatest H satisfying

    H + κ t_x(H) ≤ f₀/μ,              κ = c₄ ε/μ.                       (2)

If both slopes in use are below one, equality in (2) gives
the unique answer. In the thin interval with ρ₂ > 1, §5
gives an alternative exact test without any spacing assumption.

## 2. Exchanging two positions

Write F = Φ_l, G = Φ_H in this section. Each map is increasing,
and F(t_l) = t_l. For t ≥ t_l we have F(t) ≤ t, since every
slope is at most one. We claim

    G(F(t)) ≥ F(G(t))                                                   (3)

on all states reached from t_l by finite words. This means
that moving a high step one place earlier can only raise the
required state. With strict contraction and H > l the inequality
is strict.

Here are the details for H > l. Write each affine row as
Iᵢ(p,t) = ρᵢ t + vᵢ + dᵢ p, with vᵢ = (1−q)Kᵢ.
Compare any outer row i and inner row j in F(G(t)) with the
same rows in G(F(t)). The gain is

    (dᵢ−ρᵢ dⱼ)(H−l).

This suffices for equal rows and for i = 2, j = 1 since
d₂ > d₁. For i = 1, j = 2 compare instead with the outer
row 2 and inner row 1 in G(F(t)). The gain is

    (1−ρ₁)(v₂+d₂ H) − (1−ρ₂)(v₁+d₁ l).

At ρ₂ = 1 this is positive because v₂+d₂ b = 0 and H > b,
or zero if H = b. When ρ₂ < 1 it is positive if S₂(H) > S₁(l).
Otherwise S₂(l) < S₂(H) ≤ S₁(l) = t_l. On the entire interval
[t_l,S₁(H)] the second high row is at most t and the first
high row is at least t, with strict dominance of the first.
Both maps preserve this interval. Hence the problematic inner
row is never needed in the latter case. This proves (3).

## 3. Necessity and attainment

In any allowed sequence with designated liminf at least H,
replace the designated entries by H and the others by l.
The finite tests of profile07 remain necessary by continuity
and monotonicity, allowing errors tending to zero. In each
fixed test we can also replace the terminal t_* by t_l by
first appending a fixed number of floor steps, taking the
limit along the sequence, and then increasing that number.

For each finite K there are arbitrarily late designated
positions whose first K designated successors have offsets
at most n₁,…,n_K. Indeed choose y < x close enough that the
first K floors in (1) agree for x and y. The partial sums of
the indicator minus y on any tail are unbounded above. Stop
after a sum greater than K+1 and start just after the last
minimum before this stop, counting the initial zero. Every
nonempty prefix from the new start has positive sum. The
start is designated, and immediately before successor k the
prefix length d satisfies k−yd > 0.

Drop any extra designations and move those K successors later
to n₁,…,n_K, starting with the last. By (3) this cannot
increase the required state. The finite test at the starting
position therefore implies (2) truncated at n_K. Let K
increase to prove necessity.

For (1) itself, the k-th successor of any designation has
offset at least n_k. By moving these successors earlier
and adding missing ones, (3) and monotonicity bound every
required tail at a designation by t_x(H). Thus (2) covers
every high step.

The floor steps are safe too. Their tails either contain no
high entry, or are bounded by G(t_x(H)), since initial floor
steps can only decrease the state toward t_l. We have

    G(t_x(H)) ≤ t_x(H) + maxᵢ dᵢ (H−l),          κ maxᵢ dᵢ < 1.

Indeed with just row 1 the product is O(q). With two rows
it is ρ₂−q(γ−c₄ E/D) < 1 by profile07 §6. These facts with
(2) give the floor tests. The profile theorem now realizes
the entire word.

The set of H in (2) is closed by the finite tests and
bounded. It contains b because the constant mean solution
works. In the strictly contracting case t_x(H) is continuous
and nondecreasing in H by uniform convergence on bounded
intervals. Thus the maximum occurs at equality.

## 4. Explicit sizes at r = −.392

Here take l = 0 and sufficiently small δ > 0. Put
p_s = h P₀/(1−q), the sharp sparse peak in p units. At zero
input the first row is active and at all high inputs between
b and p_s the second is active, throughout the required range
of states. Indeed both slopes are O(q), so the states are
uniformly bounded. The switch in the limit is strictly between
zero and the mean by profile07 §1. Compactness makes the
choice uniform in x. Write

    R(x) = Σ_{k≥1} ρ₁^(⌊k/x⌋−k) ρ₂^(k−1).

Subtract the fixed point t₀ of the low row. A low step now
just multiplies by ρ₁. Each high step contributes
Φ_H(t₀)−t₀ and multiplies the remaining tail by ρ₂.
There are n_k−k low and k−1 high steps before successor k.
Consequently (2) gives

    p_s−H(x) = κ [Φ_{p_s}(t₀)−t₀] R(x) / [1+κ d₂ R(x)].                (4)

For x = a/d in lowest terms, sum through k = a and divide
by 1−ρ₁^(d−a)ρ₂^a. Thus for two in five the spacing alternates
between two and three, and

    R(2/5) = (ρ₁+ρ₁³ρ₂)/(1−ρ₁³ρ₂²).

As x increases through an interior rational a/d, the right
limit of R exceeds its value by

    (1−ρ₁) ρ₁^(d−a−1) ρ₂^(a−1) / (1−ρ₁^(d−a)ρ₂^a).                   (5)

Only multiples of a change their exponents in this limit.
The series is left continuous and strictly increasing by the
floor formula and summable domination. Therefore each rational
a/d is the **greatest** possible upper density on the entire
nondegenerate closed interval of requested sizes from H((a/d)+)
to H(a/d). At either endpoint a larger frequency already gives
a smaller size. As in cadence §3, the sizes with irrational
optimal frequency have Hausdorff dimension zero. Truncate at
n_k ≤ n. There are O(n²) intervals of constancy and the tail
is O(max(ρ₁,ρ₂)ⁿ) since the n_k are distinct.

### Numerical consequences

Write Wᵢ = aᵢ(r,0) Λ₀², using the ratio coefficient of ratio (1).
Let A be the coefficient 13.5152384952… in slowpeaks (4).
The first factor κ[Φ_{p_s}(t₀)−t₀], converted to g units,
equals A δ² + O(δ³). This follows also from (4) at x = 1,
where H(1) = b and R(1) = 1/(1−ρ₂). Since
ρᵢ = Wᵢ δ² + O(δ³), for every fixed x with m = ⌊1/x⌋,

    P₀ − (1−q) H(x)/h = A W₁^(m−1) δ^(2m) + O_x(δ^(2m+1)).

The open bounds below come from [schedule07.py](schedule07.py).

| Coefficient | Lower | Upper |
| --- | ---: | ---: |
| W₁ | 69.8874294012 | 69.8874294013 |
| W₂ | 163.9134188483 | 163.9134188484 |
| Loss from sparse peak at 2/5, on δ⁴ | 944.54527617 | 944.54527618 |
| Size interval width at 2/5, on δ⁸ | 10820226.59278 | 10820226.59279 |

The last two rows are in g units. The width coefficient is
A W₁² W₂ by (5).

## 5. A finite graph limit for all slopes

For completeness there is an exact frequency formula even
when the second row expands. It can cost exponentially many
vertices in the block length. It makes no use of (3).

For a trial H ≥ b encode l,H by 0,1. At order n use the graph
on length n binary words, with a directed edge for each word
of length n+1 from its prefix to its suffix of length n.
Give it weight equal to the first bit. Keep only edges passing
profile07 (1) **without error** at every suffix of this word
with its own length, including the whole word. Let x_n(H)
be the maximum cycle mean of the retained graph. Then

    greatest upper density at H = inf_{n≥1} x_n(H),
    H(x) = max { H ≥ b : x_n(H) ≥ x for every n }.                     (6)

Indeed at fixed n, only finitely many words can fail, and
each failure has positive size. Thus any allowed target
eventually walks in this graph. Decomposing a finite walk
into cycles and a bounded remaining path proves the upper
bound. The cycle means are nonincreasing with n by projection.

Conversely repeat a maximizing cycle at each n, rotating
the word so every prefix has density at least x_n(H).
Such a rotation starts just after a minimum of the partial
sums of the bits minus the cycle mean over a period. Pass
to a subsequence converging on every finite prefix. Every
prefix of the limit has density at least the infimum and
every finite block passes the required tests exactly, since
it occurs in arbitrarily high order walks. The sequence
theorem gives a stack, and the upper bound shows the density
actually converges to the infimum. A subset of any smaller
density can be selected by taking the corresponding fraction
of these designations in order. Finally each finite cycle
test is closed in H, the size is bounded by slowpeaks, and b
always works. This proves attainment in (6).

## 6. Replay

    python3 -BS schedule07.py

For a separate finite check of the exchange argument, use
the two maps max(2t,15t−40)/20 and max(2t+2,15t+20)/20.
They are an example with two active slopes, independent of
the geometric enclosures. For every nonempty binary schedule
of length 1 through 12, repeat it cyclically and compute the
largest continuation at a designated step in rational arithmetic.
The replay verifies that (1) minimizes this quantity for every
length and number of designations. The fixed point solve jumps
from zero to the fixed point of an active affine composition,
repeating until it stops. Each strict improvement eliminates
that composition from future improvements, and there are
at most 2ⁿ of them. The geometric part separately evaluates
the reference bounds by the same contracted root solve as
profile07.
