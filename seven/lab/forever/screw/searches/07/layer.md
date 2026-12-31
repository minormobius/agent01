# Seven 07 · The change near one high in m

31 December 2026 · Draft for independent review · [Replay](layer07.py) · [Thresholds](phase.md) · [Resonance](resonance.md)

At a fixed frequency below 1/m, the series in [sparse](sparse.md)
eventually works. Here the frequency can increase as the step
ratio shrinks. The series can fail. Two lengths of groups
suffice, and the leading answer comes from a scalar test even
when arbitrarily many successive groups amplify perturbations.

## 1. Scales

Use the shut hinge and [reset §1](reset.md). Thus take Base
and A with any proper subset of D on the selected active arc,
with zero initial opening rate at D and optimal steps Q = Q₀
in actual displacement at A. Write q = Q² and a = q a₁.
Use [even §§1–2](even.md) for the disjoint C¹ stack, floor l
and designated clearance in y units. At a fixed frequency x,
y⁺ is the maximum and y⁻ its right limit. These are the two
ends of the interval where x is the greatest attainable
frequency. A difference in y converts to clearance in p units
by multiplication by (b−l)/y₀, with b the best mean.

Fix R > 1 and an integer m ≥ 2. Use the moving floor S = C
of reset, with

    P = R^m,        L = 1−R/P,       w = (R−1)/P,      C = L+wD,
    0 < D ≤ 1,      Y_m = R−1+L,     ν = R/K−1 = O(a) > 0.

In particular C ≤ 1−1/P. Write

    f_a = (R−1)/(R−a),      e = a/R,      τ = a f_a/R^(m−1) = aw/(1−e),
    t = x/(1−mx) = h+θ,     h = ⌊t⌋,     0 ≤ θ < 1,      λ = a P^h.

Let Q go to zero with λ in any fixed compact subinterval of
(0,∞). So h tends to infinity and x tends to 1/m from below.
Every fixed λ can be used along a sequence of geometries by
[runs §2](runs.md), since a increases from zero with leading
term a₁* Q². The estimates are uniform in θ and in D bounded
away from zero, including the top D = 1.

## 2. Both endpoints

For i ≥ 1 define

    B_i⁺ = λⁱ P^⌈iθ⌉,          B_i⁻ = λⁱ P^(⌊iθ⌋+1).

For each sign use B_i of that sign. Define U by the following
two alternatives, taking infima over positive integer n.

    If sup_i B_i ≤ PD,

               D + Σ_{i<n} B_i
      U = inf ─────────────────────── .                                (1)
               B_n/P + Σ_{i<n} B_i

    Otherwise,

               D/B_n + Σ_{i<n} 1/B_i
      U = inf ────────────────────────── .                             (2)
               1/P + Σ_{i<n} 1/B_i

The sums start at one. The answer in the actual geometry is

    y^± = Y_m + τ (P−1) (U^±−1) + O(a²).                                (3)

In clearance units the width is of order q² if the U values
stay separated. They can agree. [Resonance](resonance.md)
gives an exact solve and a q³ width in one such case.

For rational θ = p/r in lowest terms, including 0/1, it suffices
to test n = 1,…,r and the limit at infinity. Indeed B_{i+r}
equals J B_i with J = λ^r P^p, so along each residue class
the candidate is fractional linear in J to the number of
periods, or in the period count for J = 1. The limit is common
to all classes. See [phase](phase.md) for the explicit test of
when that limit wins, including for irrational θ.

## 3. From high steps to two group lengths

Write y = Y_m + τ Z and put

    u = 1 + Z/(P−1),          s = (1−a)(u−1).

First keep u bounded and bounded away from zero. At the
output W of a high write T = (W−L)/τ. All highs expand
because the R row exceeds the a row on [0,1]. Its intercept
tends to L > 0 and d = O(a). A high then has output bound
C−ν(y−y₀) by [floor07 §3](floor07.md). This also enforces
the low cap, since C ≤ M and lows decrease their input.
Every required high output is at least L+τ Z.

Read the maps from the far end of the word. If two highs
are m+j steps apart, j = 0 or 1, the update on T is

    T ↦ Z + P aʲ H(T),        H(T) = max(T,1−e+eT).                     (4)

Indeed the first m−2 lows use slope R, with strict margins
at W = L and above. After them the state is
(R−1)/R + e f_a T. The next low gives exactly a f_a H(T).
This is at most f_a, since W ≤ L+w and the expanding choice
there would give at most (R−1)/R. Thus the extra low, if
present, uses slope a. The next high gives (4). A trial
solution respecting the high bounds and (4) also respects
the intervening tests, by the same calculation.

At the upper end the ith high has position ⌊i/x⌋ starting
with i = 0. The extra lows therefore follow the highs with
indices ⌈kt⌉−1 for k ≥ 1. A group consists of highs through
the next such index, inclusive. Its length at position i is

    n_i = h+δ_i,       δ_i = ⌈(i+1)θ⌉−⌈iθ⌉,          i ≥ 0.

At the lower end the first group has length h+1 and the
rest use floor differences instead, starting at i = 1.
This follows by letting the frequency decrease to x from
above. In particular θ = 0 permits an initial longer group
on that side.

## 4. An exact grouped test

At the first high of each group put X = a(T+u−1). In this
variable the cap is

    X ≤ d₀+d₁(u−1),      d₀ = (1−e)(C−L−ν(Y_m−y₀))/w,
                         d₁ = a(1−ν(P−1)).                             (5)

Its right side is D+O(a). With w_i = λ P^δ_i for the
chosen group lengths, the exact grouped maps are

    X_i = w_i max(X_{i+1}+s, e(X_{i+1}+s)+(1−e)u/P).                    (6)

To see this, a group of length n applies j = 1 first and
then j = 0 another n−1 times. After the first update the
state is at least Z. After the second it is at least
Z+P−O(a) = 1+(P−1)u−O(a), strictly above one. Subsequent
updates use slope P, multiplying T+u−1 by P. Thus every
group output X is bounded away from zero since a P^n is.
The input T from the next group consequently exceeds one.
The first update gives Z+P(X_{i+1}−a(u−1)). Substitute it
in the second and translate by u−1. Multiplication through
the remaining steps gives (6).

The largest high output within a group is its first high
in word order because the j = 0 update strictly increases T.
On T ≥ 1 this follows from (P−1)u > 0 at one, and below one
from P e < 1. Hence it suffices to enforce (5) at group
outputs. Conversely bounded positive supersolutions of
(6), bounded away from zero and satisfying (5), give
feasible tests by filling each group from the next supplied
state, leaving slack at the first high. Formula (4) holds
throughout by the bound on the largest state. More explicitly
one can first fill formally by (4), observe that every state
lies between Z and the allowed maximum in T units, and
then check each original row.

For the upper word we may use infinite states in these
arguments. Finite tests from zero increase to the least
solution on every tail, and bounded supersolutions imply
all finite tests. This is [even](even.md) and the finite
block criterion of [profile07](profile07.md). For the lower
word we will pass to the right limit. At rational frequency
its periodic tail is also the one in [clip §§2–3](clip.md).

## 5. Solving the limiting maps

First take the upper word. Set a to zero in (5)–(6),
retaining λ. This gives the limiting test

    X_i ≥ w_i max(X_{i+1}+u−1, u/P),            0 ≤ X_i ≤ D.            (7)

Start finite compositions at zero. For any block let A_j
be the product of its first j weights in word order.
Expanding (7) to the constant choice at the nth step gives

    (u−1) Σ_{i<n} A_i + (u/P) A_n ≤ D.                                 (8)

For positive u near or below one this is the whole test. More
generally, if u−1 > u/P the terminal zero may contribute
more than the constant choice. Nevertheless (8) for **all**
lengths suffices. Indeed the expanding contribution through
n steps at zero is (u−1) Σ_{i≤n} A_i, dominated by (8)
extended one more step. Thus all finite tests pass.

Every block of length i contains at most ⌈iθ⌉ long groups.
Every prefix of the initial word realizes these maxima.
For any prescribed finite length one can also realize them
simultaneously on all **suffixes** of a block of that length.
End at an index with the next index times θ having sufficiently
small positive fractional part, the smallest positive one
in the rational case. This is the same ceiling subtraction
as [floor07 §2](floor07.md). For θ = 0 all groups are short.

At u = 1 condition (8) is exactly sup_i B_i ≤ PD. If
it holds, maximize on u ≥ 1. The worst block maximizes all
prefix products, giving (1). Otherwise the optimum is less
than one. Divide (8) by A_n to obtain

    u/P ≤ D/A_n + (1−u) Σ_{i<n} 1/(product of the last i weights).

The worst block now maximizes all suffix products. This
gives (2). In particular U is attained. It is bounded above
and bounded away from zero uniformly. The first test gives
an upper bound, and for small positive u a sufficiently
small constant state, say min(D/2,1/4), satisfies (7).

## 6. Error independent of the number of groups

On bounded states and compact positive u ranges the maps in
(6) differ from (7) by O(a). Both branches in (6) have
u slope bounded below by a positive constant, as do both
branches in (7). This allows a comparison without summing
errors over an expanding stretch.

For a lower bound, take feasible states of (7) at U. They
are bounded below by λ U/P. Subtract a constant times a
from every state, enough to fit (5) throughout the chosen
range. Decrease u by a larger constant times a to cover
both this change and the map error. These states now give
a supersolution in §4. Conversely if a trial u in this
range passes, take the actual states, lower them by O(a)
to fit D, and decrease u by O(a) to pass (7). Hence
u ≤ U+O(a). It suffices to apply this argument between
half the uniform lower bound on U and twice its uniform
upper bound. The endpoints of this range bracket the
optimum by monotonicity. This proves (3) at the upper end.

Finally take θ tending down to the requested fraction from
above at fixed h and a. For each finite i the upper powers
become the lower powers. Put g = λ P^θ. When g < 1 the
products decay geometrically, uniformly nearby. When g > 1
their reciprocals do. In the respective tests the large n
candidates thus either converge uniformly to their infinite
value or are irrelevant. Specifically for g < 1 the candidates
in (2) tend uniformly to one, and for g > 1 only (2) occurs.
When g = 1 the right approach has g > 1. Large n candidates
in (2) cannot stay below one by a fixed amount because
the sum of reciprocal products can be made arbitrarily
large by retaining sufficiently many initial terms, since
at the limit 1 ≤ B_i ≤ P. At g = 1 the answer is at
most one. At a change of test for g < 1, equality in
the product test makes both infima one. These facts give
the stated lower convention and preserve the uniform error.
