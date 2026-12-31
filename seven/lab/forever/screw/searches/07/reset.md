# Seven 07 · How equal leading clearances separate

31 December 2026 · Draft for independent review · [Replay](reset07.py) · [Widths](powers.md) · [Spaced highs](sparse.md)

At a moving floor, count the low steps where the limiting
calculation returns to zero. Each such step before two schedules
first disagree contributes one power of q to the difference.
A tie at a low counts as a return. This last convention uses the
actual cap and the direction in which it moves.

## 1. Result

Use [floor07](floor07.md) on the shut hinge with Base and A and
any proper subset of D, at the optimal displacement ratio Q = Q₀
on the selected active arc with zero D rate. Take q = Q² down
to zero, fix R > 1 and now keep **S = C fixed in (0,1)**.
Thus in the notation of [runs (2)](runs.md) choose

    b−l = a s_a P_a/(C−v⋆),       a = q a₁,         ν = R/K−1 > 0.

This gives 0 < l < b for small Q and ν = O(a). Use the actual y
units of [width §1](width.md). To convert a difference to the
clearance units there multiply by (b−l)/y₀, of order q.

At frequency 0 < x < 1 take either endpoint of its optimal y
interval. The upper end is the maximum y at x. The lower end
is its right limit. Write u for the corresponding word in floor07
§1, beginning at index zero. So u₀ = 1 and the sum of the first
n bits is ⌈nx⌉ for an upper end, ⌊nx⌋+1 for a lower end. Use

    Y = R−1+E_C(x),             y = Y+O(a),

where E_C uses that endpoint in floor07 (2). Call an endpoint
finite here if a **finite length** minimizes that formula,
including in a tie with infinity. Let N be the first such length.

Compute the limiting states V_i by reading the bits backwards,
starting arbitrarily far out with zero and taking the increasing
limit of the finite computations. The rule is

    V_i = max(0, R V_{i+1}+1−R+u_i Y).                                 (1)

For a finite endpoint, V₀ = C and N is the first index with
V_N = 0. Call any index with V_i = 0 a reset. Only lows reset.
A bounded number of bits suffices for each state, even for
irrational x.

**Exact series.** At a finite endpoint use

    λ_i = a if V_i = 0,     λ_i = R otherwise,
    w_i = ∏_{t<i} λ_t,       D = Σ_i w_i u_i,       B = Σ_{i:V_i>0} w_i.

Then for sufficiently small Q,

    y = [C+ν y₀+(R−1)B] / (ν+D).                                       (2)

The same slopes give every tail, using the intercept
1−R+u_i y on expanding steps and zero on resets. Denote
the resulting actual states by v_i. At first order, with
A = Σ_{i<N} Rⁱ u_i,

    Y−y = [ν(Y−y₀) + a Rᴺ V_{N+1}]/A + O(a²).                          (3)

**Splitting rule.** Take any two distinct endpoints with the
same Y. Order by increasing frequency, upper end before lower
at a rational. Denote them by L and H in that order. Both
are finite. Let j be their first differing bit and set

    r = #{ i < j : V_i(H) = 0 },         k = last such i.

Then r ≥ 1 and

    y(L)−y(H) = aʳ R^(k+1−r)
               × ((V_{k+1}(H)−V_{k+1}(L))/A + O(a)).                    (4)

The coefficient is positive. A and N are common to the two
words. The error in parentheses is uniform over the entire
level Y at fixed R,C, even for unbounded j. Keep the actual
a in the power. In clearance units the order for a fixed
pair is q^(r+1). For different leading levels no splitting
test is needed.

## 2. Which endpoints can share a level?

Write D_n and D_∞ for the sums in floor07, T_n for the tail
starting at n with initial weight one, and D_min for the
floor sum starting at zero. These are separate from D in (2).
The infinite candidate in y units is R/D_∞. It decreases
strictly in the above endpoint order by summation by parts
of prefix counts. By floor07 (4) it wins exactly for

    C ≥ C₀ = 1−D_min/D_∞.

At equality there is a finite minimizer exactly at rational
frequencies. Indeed that requires T_n = D_min. At rational x
a suitable shift attains the floor word. At irrational x
the intercept of any shift differs from that of the floor
word, so by density a prefix count is strictly larger.
Every candidate converges to the infinite one with error
O(R^(−n)), so if infinity loses there is a finite minimum.

Always D_∞ ≤ 1+D_min, with equality except at rational upper
ends. In particular C₀ ≤ 1/D_∞. If C < C₀ then Y > RC.
In fact D_n = D_∞−R^(−n)T_n, so for the nth candidate
subtracting RC in the numerator gives

    R(1−C D_∞) − R^(1−n)(1−C−C T_n)
       ≥ (R−R^(1−n))(1−C D_∞) > 0.

If two endpoints have the same Y, infinity must lose at the
earlier one, so Y > RC. Any finite length giving Y there
must give the same value at the later one, since prefix sums
only increase. Thus both are finite. A finite end with
Y = RC is possible only at a rational lower end with C = C₀.

## 3. The first minimizing block is a palindrome

Every finite block of u satisfies the limiting test of
floor07 §2 at Y. For lower ends this follows by matching any
fixed prefix from the right. The same applies to actual finite
tests at y. In particular all limiting states lie in [0,C].

The reversed first n bits of u also occur as a block of the
even word, or as a limit from the right. This is the suffix
count argument of floor07 §2. The reversal matters. For a
block b₀,…,b_{n−1} read from its outermost operation, the
coefficient of y in the expanding output is Σ Rⁱ b_i. On
the reversed prefix it is exactly R^(n−1) D_n.

Suppose first Y > RC and n is a finite minimizer. The
expanding output on the reversed prefix is C. The unreversed
prefix is lexicographically greatest among all length n
blocks by the prefix count bounds. If the two differ, at
the first discrepancy the unreversed bit is high and the
reversed bit low. Even the smallest ideal high output
Y+1−R exceeds the greatest low output max(0,RC+1−R).
Here Y > R−1 since x < 1 and C > 0, by floor07 (2).
The outer common expanding operations preserve the strict
difference. More explicitly the reversed suffix starting
at the discrepancy has expanding output at most the low
bound, and (1) on the unreversed word gives at least the
high bound. This forces an output above C, impossible.
Thus the prefix is a palindrome.

The first minimizer N still gives a palindrome when Y = RC.
Decrease C slightly. Its candidate has strictly larger slope
in C than every longer candidate since R^(n−1)D_n increases
strictly. Shorter ones have a positive margin. Hence N
remains minimizing, now strictly below infinity.

Expansion on the first N bits thus gives C from zero. This
forces V₀ = C and V_N = 0. Any earlier zero would give
the same output on a shorter expanding prefix (stop at the
first zero). Its weighted sum is at most that of the reversed
prefix, forcing a shorter minimizer. This also proves
A = R^(N−1)D_N.

## 4. Bounded time to a reset

We give details of uniformity since using a different bound
for each period could lose the first term in (4).

For an endpoint with a strict gap to infinity, every
sufficiently long all-expanding block at zero has negative
output. Indeed its coefficient is bounded by R^(n−1)D_n,
giving the claim from Y D_∞ < R. This holds uniformly for
a common positive gap. At a rational endpoint the tails
from index one are periodic. At each phase a full period
acts in (1) by max(b, Rⁿ v+c) for some b ≥ 0, with n the
period. Bounded iteration from zero must stabilize in one
period. Otherwise a second strict increase forces divergence
on the expanding row. Some phase has state zero, since a
strictly positive orbit could be lowered slightly and still
be a supersolution, contradicting minimality. Thus in either
case the states come from finite prefixes and every positive
stretch is bounded. For the strict case, expand (1) as a
maximum over prefixes ending at zero. A maximizing prefix
of bounded length must end at a zero state, since a positive
continuation would strictly improve it.

For a common finite level Y > RC this bound is uniform.
If the gaps to infinity are not bounded below, pass to a
limit of words on that level. Such a limit at an interior
frequency is one of its two words, by the prefix counts.
The sums and minima are continuous in prefixes by the
uniform O(R^(−n)) tail estimate. A limit at zero frequency
would have Y = R−1+C < R and a strict gap, and a limit at
one would have Y = R−1. Therefore at the limit infinity
wins, necessarily at a rational upper end since Y > RC.

There is then a return from zero to zero by expanding
operations in [0,C]. Indeed the reversed period gives
output zero since Y D_∞ = R. It is a cyclic shift of the
period (reversal of the ceiling word gives the floor word).
If an intermediate expanding value were negative, allowing
a reset would give positive output, and repetition would
diverge since the full expanding row multiplies by Rⁿ.
Now from any state there is **at most one** expanding
operation staying in [0,C], as their outputs differ by
Y > C. Starting at zero the positive stretch is therefore
bounded by this return length on the whole level.

Truncating at zero can only lower states, so the bound
on positive stretches holds also in finite calculations. In particular the possible V_i form a finite
set, and the first N bits and N itself are common at a
shared level. Indeed from C inward, at a positive state
the bit is determined by the strict separation in §3, and
the next state is obtained by inverting that expanding row.
Continue up to the first zero.

## 5. Why even an exact tie resets

Compute actual states v_i by the same least finite tests
with the actual maps at y. The high always expands for
small Q since Y > R−1. Every high output is at most
C−ν(y−y₀), and lows never increase the state. Thus
v_i ≤ C−ν(y−y₀) < C. The first N expanding rows, always
available, give C+A(y−Y) at zero. Hence y < Y.

We first check v_i = V_i + O(a) uniformly. The lower bound
follows using the bounded prefix that gives V_i in (1).
For a uniform strict gap to infinity the upper bound follows
by stopping at the first actual reset or terminal zero in
a finite calculation. The input to the preceding expanding
stretch is at most aC. A long stretch still gives negative
output since after division by R^(n−1) the added amount is
at most RaC. Thus all these stretches are bounded. What
follows gives the upper bound also in the return case of §4
and resolves ties in both cases.

Work outward from the terminal zero in any finite calculation.
The ideal outputs of positive stretches come from a finite
list. A strictly negative ideal expanding result at a low
stays negative under sufficiently small perturbations. At
an ideal tie the low takes f = (R−1)/R to zero. Trace back
from the preceding zero in order of application. The tied
step completes a return from zero to zero, with all
intermediate states positive. Its length must exceed N.
Indeed the unique expanding path from zero reaches C at
step N by §3 without an earlier zero. Thus the intermediate
stretch contains C. The actual state at that place is at
most C, and all remaining positive steps up to the tie
expand with y < Y. The actual input to the tied step is
therefore at most f, strictly below (R−1)/(R−a). It uses
the a row strictly.

For precision, induct over successive ideal stretches in
this finite calculation. Start each stretch with actual
state in [0,aC], including the terminal zero. Up to the
bounded length in §4, substituting expanding rows changes
the values by at most a fixed multiple of a, by floor07 (1).
This retains every positive choice and every strict negative
test by the finite list. At a tie the preceding comparison
through C applies. Thus the induction starts again in
[0,aC], with constants independent of the truncation.
For the single rational case Y = RC, use the periodic
tail from position one. It has a strict infinite gap on
every block there by D_∞ for the upper word being strictly
smaller. Position zero is a high. This also bounds all
finite stretches in that case. Passing to the limit proves
the assertion, including strict choice of the a row at all
zeros. The expanding path used here is unique also at
Y = RC since R > 1 and C > 0.

## 6. Saturation and splitting

At the actual endpoint the initial high attains the output
bound C−ν(y−y₀). By [clip §§2–4](clip.md) it suffices to
check that the endpoint is strictly below its uncapped
counterpart. The strict gap to infinity implies this by
floor07 (1) applied also at a redundant cap (C = 1 there).
At rational upper contact the periodic actual states use
a strict reset by §5. The period product is below one
for small a, and all states are below one. Thus the same
periodic solve works uncapped at a slightly larger y.

At rational lower contact put C = Y/R. For fixed reduced
denominator n and small a the integer m of [width §3](width.md)
is zero. Its lower translation ω₋ is constant since the
slopes of width (3) are then independent of a. Write y_f
for the uncapped lower endpoint. With f = (R−1)/R,
width (1) and y_f → Y give

    y_f = Y (1−a)/(1−a(f C+1/R)).

By [approach §3](approach.md) the least low input there
is the cut u = (R−1)(1−y_f/R)/(R−a). Testing that input
as a high gives

    G(u) = a u + y_f/R = C + a f (1−C)²/(1−a(f C+1/R)) > C.

It fails the cap. Uniformly on a shared level Y > RC,
a rational lower end cannot equal its uncapped value since
that would require G(u) ≥ y/R > C for small Q. At upper
ends the strict resets and bounded stretches give the
period argument uniformly for rational words. For irrational
ends with a possibly small gap, each finite calculation in
§5 has a strict reset every bounded number of steps. Its
strict choices persist at a slightly higher y uniformly in
the truncation. Indeed the ideal strict comparisons have a
uniform margin, ties have input at most f, and for fixed
small a the products over a bounded stretch followed by a
reset are at most 1/2. Perturbing y by ε therefore changes
all outputs by O(ε) as long as the rows are retained, by
summing a geometric series. Take ε small relative to the
margins. This works for every finite block of the even
schedule by the same proof as for u. It gives uncapped room.

Now expand the affine rows. Their products tend to zero by
the bounded stretches, proving (2). Stopping at the first
reset gives the exact identity

    A(Y−y) = ν(y−y₀) + Rᴺ a v_{N+1},

which proves (3). For (4) the first differing bit is zero
on L and one on H. Thus V_j(H) > V_j(L) by §3. Propagate
the weak order outwards through the common prefix. Every
zero on H is a zero on L, and at the last such index k
the two inputs are strictly ordered since there was no
intervening reset on H. At least one common zero occurs
because the two outputs are equal. Subtracting through
index k, using the same slopes on both sides, gives

    (ν + Σ_{i≤k} w_i u_i) (y(L)−y(H))
               = aʳ R^(k+1−r) (v_{k+1}(H)−v_{k+1}(L)).

The factor on the left is A+O(a) by bounded stretches,
uniformly in k. The limiting input difference belongs to
a finite positive list by §4. This proves (4).

## 7. Replay

Run `python3 -BS reset07.py`. The rational models take
R = 3/2, 2 or 3, d = .53a/R and K = R−a. They test the
scalar results independently of the geometric enclosures
in runs07. At a = 2^(−64) the script compares the affine
solve (2) with the separate endpoint algorithm of width07,
including the exact cut values C₀ for denominators through
eight. In 981 finite endpoint tests there are 171 contacts
with the infinite candidate and 383 cases with an ideal low
tie. For 8061 same-level pairs, including 296 widths, the
script checks the exact difference identity and compares
the first term to relative tolerance 10^(−6). These counts
include repeated parameters between test groups.

For [sparse](sparse.md) the replay also tests a = 2^(−32)
and 1/256, including m through four. Its row criterion
predicts 3123 exact endpoints and 33 strict upper bounds.
All comparisons here use fractions. The finite examples
supplement the proofs.
