# Seven 07 · One sum for sufficiently spaced highs

31 December 2026 · Draft for independent review · [General splitting rule](reset.md) · [Replay](reset07.py)

Use the moving floor **S = C** and y units of reset §1.
Write c_i = 1−R^(−i) and choose the integer m ≥ 1 with

    L = c_{m−1} < C ≤ c_m.

Throughout 0 < x < 1/m, at each fixed x and sufficiently
small Q, there is a simpler exact answer. At reduced k/n,
the width in clearance units is of order **q^(n−mk)**.
For example increasing C through 1−1/R cuts the exponent
by k for x < 1/2. At the boundary use the old exponent.

## 1. Exact endpoints

Put P = R^m, Y_m = R−1+L, α = 1/x−m and

    T⁺ = 1 + Σ_{i≥1} Pⁱ a^⌊iα⌋,        T⁻ = 1 + Σ_{i≥1} Pⁱ a^(⌈iα⌉−1),
    B = C−L−ν(Y_m−y₀),                  ν = R/K−1.

Then

    y⁺ = Y_m + B/(T⁺+ν),            y⁻ = Y_m + B/(T⁻+ν).               (1)

The superscripts mean the upper and lower endpoints at x.
For the leading levels take B = C−L, ν = 0 and replace
T⁺,T⁻ by the geometric sums of lengths ⌈1/α⌉, ⌊1/α⌋+1
respectively, beginning at one with ratio P.

Here is also a test if x varies with Q. Assume Q is small
enough that B > 0, P a^α < 1 and use

    U = 1 + Σ_{i≥1} Pⁱ a^⌈iα⌉,        f_a = (R−1)/(R−a).

For each sign let z be the proposed y minus Y_m in (1).
For that sign (1) holds **exactly when**

    R^(m−1) z U ≥ a f_a                                if m ≥ 2,
    z U ≥ (a/R)(z U−z) + d(Y_m+z)                     if m = 1.        (2)

If the test fails, (1) is a strict upper bound. For fixed x
the two series T have finite positive limits, by geometric
domination of their tails. Thus (2) holds strictly for small
Q, uniformly also on x ≤ x₀ < 1/m.

## 2. Proof

All highs are separated by at least m steps. Write W_i for
the state at the output of high i, with the most distant
operations applied first. If the next high is m+j steps
away, apply m−1 expanding lows to its state, then j lows
of slope a and then an expanding high. At y = Y_m+z the
result is

    W_i = L+z + P aʲ (W_{i+1}−L).                                      (3)

This follows from R^(m−1)(W−L) after the first m−1 lows.
The equality is a lower bound on required outputs when
any other rows could win. For the upper word the ith high
from the initial one is at ⌊i/x⌋. For the lower word it
is at ⌈i/x⌉−1 for i ≥ 1. The number of extra lows through
those spacings is precisely the power of a in T⁺ or T⁻.
The residual product tends to zero since P a^α < 1. Thus
(3) yields W₀ ≥ L+z T in either case. The cap on the input
of the initial high bounds its expanding output by
C−ν(y−y₀). Even when its smaller slope wins, the forced
**expanding** output satisfies this bound. This proves the
upper bound (1), by applying the selected expanding row at
the initial high.

For the upper word solve (3) on every tail by its series.
The largest W is L+z T⁺ and the infimum is L+z U. Indeed
the number of extra lows in i spacings from any high is
between ⌊iα⌋ and ⌈iα⌉, and each extreme for a finite list
is realized simultaneously by a suitable starting phase.
This follows from density at irrational α and by taking
fractional parts zero and the largest one at rational α.

At the proposed solution W ≤ C−ν(y−y₀) < c_m. For m ≥ 2
the expanding high is strict for small a since L > 0
and d = O(a). The R lows decrease the state. The last of
the m−1 lows is allowed on that row exactly when its output
is at least a f_a. The first condition in (2) checks this
at the infimum. The next input is at most
R^(m−1)(c_m−L) = (R−1)/R < f_a, so every extra low uses a.
For m = 1, C ≤ c₁ and all lows use a immediately. A high
output W on the expanding row has input (W−z)/R, giving
the second test of (2) at the infimum.

When the tests pass, W₀ saturates the output bound using
the expanding high, and all other outputs are below that
bound. The high input caps follow by inverting their
expanding rows. The low cap holds as in floor07 §3.
All states lie in [0,1], so the even word attains (1).
If the m ≥ 2 test fails, some finite-index high has W
small enough that a subsequent low in the order of
application strictly improves the affine lower bound.
The improvement propagates by strictly positive slopes
to the expanding output at zero, contradicting its cap.
The same argument for m = 1 needs the failing high to
have positive index. The minimum is approached also at
positive indices by recurrence, so this holds.

For the lower word the extreme sums are T⁻ and U. The
upper bound and failure argument still apply by matching
each finite prefix from the right. For the latter, from
high indices ≥ 1 the shifted gaps come from ceilings.
At rational α, starting at a positive multiple of its
denominator realizes U. For sufficiency with strict tests
take upper words at frequencies decreasing to x. Then T⁺
tends to T⁻ and U tends to U by geometric domination
and the one-sided rounding. At equality one may first
increase C slightly. This raises z and makes (2) strict
since U ≥ 1 and d < 1. At fixed small positive Q the
margin W₀ < c_m persists even if C originally equals c_m.
One can keep the same m and the proof above. For m = 1
use W₀ < c₁ for the low choice. Finally pass back down
in C by continuity of the finite minimum [clip (1)](clip.md)
at a rational, or use the upper endpoint proof directly
at an irrational. This proves (2) also on the boundary.

## 3. Width

For x = k/n reduced, t = n−mk > 0, the sums differ exactly
at multiples of k. Their difference T⁻−T⁺ equals
(1−a)P^k a^(t−1)/(1−P^k a^t). Thus whenever both tests pass,

                     B (1−a) P^k a^(t−1)
    y⁺−y⁻ = ────────────────────────────────────── .                   (4)
             (1−P^k a^t) (T⁺+ν) (T⁻+ν)

Converting units gives the stated power. This calculation
also covers t = 1, when the endpoints already have different
leading values in y units.
