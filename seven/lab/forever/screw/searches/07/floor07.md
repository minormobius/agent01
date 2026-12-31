# Seven 07 · When the floor approaches the mean

31 December 2026 · Draft for independent review · [Scales](runs.md) · [Replay](runs07.py)

Here several runs can matter at leading order. For example
take expanding slope R = 2 and limiting state bound C = 3/5
as defined below. At frequencies 1/3, 2/5 and 1/2, the longest
run is one in all three cases. Yet the limiting normalized
excesses are **3/5, 13/25 and 1/2**, respectively. They come
from prefixes of length one, three and infinity.

## 1. A uniform additive estimate

Keep the geometry and units of [runs §§1–2](runs.md), with
fixed R > 1 and Q tending to zero. Now allow **any** floor
0 ≤ l < b, possibly depending on Q. Use the current coefficients
and write

    E = y−y₀ = y₀ (H(x)−b)/(b−l),        S = v⋆ + R a m_a,
    C = min(1,S),                         S = v⋆ + a s_a P_a/(b−l).

Here C denotes a bound on states. For the upper endpoint at
0 < x < 1 put

    u_i = ⌈(i+1)x⌉−⌈ix⌉   (i ≥ 0),         D_n = Σ_{0≤i<n} u_i R^(−i).

For the lower endpoint use u₀ = 1 and floor differences for
i ≥ 1. Write D_∞ for the infinite sum. Then

    E = E_C(x) + O(a),                                                  (1)
    E_C(x) = inf_{1≤n≤∞} (R−(1−C)R^(1−n))/D_n − (R−1).                 (2)

The error is uniform in x and l, with a = q a₁. When C is
small this absolute estimate can lose the leading term.
[Runs (6)](runs.md) gives a relative bound for fixed l < b*.

In particular if (b−l)/q tends to λ in (0,∞), substitute

    C* = min(1, c* a₁* P* (1−1/R)/λ)                                  (3)

for C in (2) to get the limiting E, uniformly in frequency.
Indeed (2) is 1-Lipschitz in C since D_n ≥ 1. The coefficient
c* a₁* P* is in (.1138980559,.1138980560) by [clip (9)](clip.md).
If (b−l)/q tends to zero use C* = 1. To realize the opening
example choose λ = 5 c* a₁* P*/6.

## 2. The limiting test

First consider the even word with backward maps

    low    V ↦ max(0,R V+1−R),          high   V ↦ R V+e,

and every state required to lie in [0,C], 0 ≤ C ≤ 1. Start
finite tests at zero. Allowing reset to zero in taking the
maximum at a high changes nothing for e ≥ 0. Thus the test
is equivalent to bounding by C the output of every contiguous
block using the expanding rows alone. This follows by expanding
successive maxima, with a reset at the end of any prefix.

For a block of n steps with bits w_i numbered backwards from
its last step, the output of these rows at zero is

    R^(n−1) ((R−1+e) Σ_{0≤i<n} w_i R^(−i) − R(1−R^(−n))).

The largest possible sum in the even word is D_n for the
upper endpoint. Every i-step subblock contains at most ⌈ix⌉
highs, and all these counts can hold simultaneously for
suffixes of lengths through n. Indeed step k of the schedule
is ⌈(k+1)x⌉−⌈kx⌉. End at a step k where (k+1)x has sufficiently
small positive fractional part. For rational x take the
smallest positive fractional part. Then
⌈(k+1)x⌉−⌈(k+1−i)x⌉ = ⌈ix⌉ for all those i. Such choices
recur arbitrarily late. Summation by parts gives the maximum
of the decreasingly weighted sum. This proves (2) for the
ideal test. It lies in [0,C] by feasibility at zero and n = 1.

Passing to x from above gives the stated lower word. Every
finite prefix stabilizes, including the initial one, and the
n-th candidate differs from the infinite one by O(R^(−n))
uniformly. Hence the infimum passes to the limit too.

## 3. Comparing the actual tests

Return to the **unscaled** state v of [even (2)](even.md).
The actual expanding high row is R v + E − (R−1)v⋆.
The high input cap is c = M−(y₀+E)/K. The expanding row
there has value

    S−ν E,                 ν = R/K−1 = O(a),     ν > 0.

First suppose an actual target passes. Then 0 ≤ E ≤ R,
since a high must output at most one. Every least finite
state is at most C+O(a). This is immediate if C = 1.
Otherwise c ≤ v⋆+a m_a ≤ S < 1. Each high gives at most
S on the expanding row and O(a) on the other, while a low
never increases a state in [0,1]. Dropping the small rows
and using zero as the minimum gives the ideal test at
E−(R−1)v⋆ if nonnegative, with bound min(1,C+O(a)).
The Lipschitz estimate in §1 gives the required upper bound.

Conversely let e = E_C(x). Choose fixed positive constants
B and D, with B large enough to dominate the small rows
a v and a v+d(y₀+E) by Ba on [0,1] for 0 ≤ E ≤ 1.
Take D larger than B and B+ν/a uniformly for all small Q.
If C ≤ Da then e ≤ Da. Otherwise put t = Da/C < 1 and try

    E = (1−t)e − (R−1)Ba.

If this is nonpositive the mean already suffices. In either
case the cost is O(a) since e ≤ C. For positive E, transform
each state V of a feasible ideal test into

    v = (1−t)V + Ba ≤ C−(D−B)a ≤ C−ν E.

The low expanding inequality holds because t ≥ Ba. The
high one follows from the choice of E. Both small rows fit
by construction. These supersolutions may end at Ba as
the actual tests start from zero. The low cap holds because
C ≤ M, using S = R M+1−R−ν y₀ when M < 1. Each high output
bound is at most S−ν E. Its expanding inequality therefore
forces its input to be at most c. This proves feasibility
by the even word test. Taking right limits gives the same
uniform bound for lower endpoints and finishes (1).

## 4. Exactly when a finite prefix lowers the limit

Define D_min using floor differences starting at zero on
**both** sides, so its first bit is zero. The infinite
candidate in (2) gives the answer exactly when

    C ≥ 1 − D_min / D_∞.                                               (4)

Indeed write D_∞ = D_n + R^(−n) T_n, where T_n reads the
tail from index n with initial weight one. Comparison with
the infinite candidate requires T_n ≥ (1−C)D_∞ for every
n ≥ 1. The infimum of T_n is D_min. All tail prefix counts
are bounded below by the corresponding floors. For the upper
word take nx with small positive fractional part, as in §2
but now counting forward from nx. For a rational lower word
take nx integral. These realize arbitrarily long prescribed
floor prefixes, proving (4).

For irrational x, D_min = D_∞−1. Thus when C < 1/D_∞, the
limiting height is constant on an open neighborhood of x.
Indeed some finite candidate is strictly cheaper than the
infinite one. The uniform geometric tail bound and continuity
of D_∞ at irrational x leave finitely many prefixes to check,
all locally constant. When C ≥ 1/D_∞ the value decreases
strictly to the right of x since the infinite upper sum
increases strictly with frequency by summation by parts.

For rational x with reduced denominator n, test just lengths
1 through n and infinity. Beyond position zero the word is
periodic. In each residue class of positive lengths T_i is
constant, so the expression in (2) is fractional linear in
R^(−i) and its infimum occurs at one of the two ends.

Finally if C ≤ (R−1)/R every low resets an allowed state
to zero. Hence the answer is simply C/[h+1] with [·] and
the appropriate endpoint convention of runs §1. This yields
the longest-run rule in (3) throughout λ ≥ c* a₁* P*. At
λ ≤ c* a₁* P*(1−1/R) the infinite candidate always suffices.

The replay `python3 -BS runs07.py` checks the opening example,
(4), the reset rule when applicable and 984 comparisons with
the earlier exact finite-geometry endpoints in rational test
models. The sample comparisons use a = 2^(−16) and absolute
tolerance 10a, separate from the analytic estimate (1).
