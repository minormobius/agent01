# Seven 07 · Which lengths determine the leading clearance?

31 December 2026 · Draft for independent review · [Layer](layer.md) · [Replay](layer07.py)

Use the hypotheses and symbols of [layer §§1–2](layer.md).
The relevant growth per group is g = λ P^θ. We determine
when the answer needs arbitrarily long blocks and describe
the limiting graph at g = 1. [Resonance](resonance.md)
resolves the loss of the leading width there.

## 1. When infinity wins

For the chosen sign define the convergent sum

    S = Σ_{i≥1} B_i        if g < 1,
    T = Σ_{i≥1} 1/B_i      if g > 1.

A minus superscript denotes the sum with the **lower**
powers, regardless of which sign is being studied. The
optimum is given by the limit along arbitrarily long blocks
exactly for D ≥ D_c. The table lists its value in that case.

    growth     value for D ≥ D_c          D_c
    g < 1      1 + D/S                    S/(P−1+S⁻)
    g = 1      1                          sup_i B_i / P
    g > 1      PT/(1+PT)                  (1+PT⁻)/(1+PT)                (1)

In particular 0 < D_c ≤ 1. For irrational θ the two sums
of each kind coincide. At g = 1, D_c = 1 except at the
upper end of a rational θ = p/r, where it is P^(−1/r).

For g < 1 and U < 1 the candidates in layer (2) tend to one,
so infinity cannot win. If g < 1 and U ≥ 1, compare (1) of
layer at n with the infinite value. This requires

    D ≥ S / (P Σ_{j≥0} B_{n+j}/B_n − 1).

If this holds for all n then U ≥ 1 is automatic, since the
same comparisons force B_n ≤ PD. For g > 1 comparison in
layer (2) requires

    D ≥ (Σ_{j≥0} B_n/B_{n+j}) / (1+PT).

The smallest possible successive ratios B_{n+j}/B_n at
each fixed j ≥ 1 are λʲ P^⌊jθ⌋ = B_j⁻/P. They are realized
simultaneously through any finite length, by taking nθ
just above an integer for ceiling differences, just at or
above for floor differences. At a rational use the smallest
positive fractional part in the former case, or zero if
θ = 0. The geometric tails are uniform in n. This proves
both thresholds. At g = 1 the products are between 1 and
P and the sums in the denominators diverge. The choice of
test gives (1) directly.

Below the threshold some finite n is strictly cheaper
than infinity. For irrational θ the leading value is then
locally constant as a function of θ. Indeed the large n
candidates stay above a fixed finite winner by the same
tail estimates as in layer §6, using the reciprocal sums
on both sides of g = 1 when the winner is below one.
Only finitely many roundings remain. If instead U = 1
at a finite winner with g < 1, the maximum product is PD.
It stays exactly PD nearby since the tail products decay
uniformly. This also gives a constant interval.

## 2. One extra low per period

For θ = 0, x = h/(mh+1), and (1) together with the first
finite test gives

    U⁺ = min(PD/λ,  1+D(1/λ−1) if λ ≤ 1, else P/(P−1+λ)),
    U⁻ = min( D/λ,  1+D(1/λ−1)/P ).

Here the conditional in the first minimum applies to the
second argument only. For example with R = 2, m = 2 and
C = 3/5 one has D = 2/5. At λ = 1/2 the interval in U is
[4/5,7/5]. At λ = 1 it is [2/5,1]. For the latter λ, both
endpoints have U = 2/5 at every 0 < θ < 1. Indeed B₁ = P
on both sides, and the constant state X = D passes layer (7)
at u = 2/5 since the second argument u/P dominates X+u−1.

## 3. Crossing g = 1 at the top floor parameter

Take D = 1. At any fixed rational θ the leading width U⁺−U⁻
is positive for g ≠ 1 and zero for g = 1. In fact (1)
always applies and the two B sequences differ precisely at
multiples of the denominator. At an irrational θ the leading
width is always zero.

Here is a derivative in the **frequency variable**, keeping
λ fixed. Suppose g = 1 at θ₀ in (0,1). The common value
there is one. The left and right derivatives agree, including
using either endpoint at nearby rationals. Their value is

    −(log P)²/(P−1)                         if θ₀ is irrational,
    −r²(1−d)²/[d(P−1)],   d = P^(−1/r)     if θ₀ = p/r reduced.          (2)

To see this, let ε > 0. At θ₀−ε consider ε S and at
θ₀+ε consider ε P T. Both have the same limit.
For irrational θ₀ the phase averages of P^(1−{iθ}) and
P^{ {iθ} } tend to (P−1)/log P on any block of indices
with i ε in a fixed interval of positive length.
Indeed each fixed nonconstant Fourier mode has bounded
sum on those blocks, uniformly for θ close to θ₀, by
the finite geometric sum. Approximate the bounded phase
functions above and below by continuous periodic functions
then trigonometric polynomials. This covers either convention
at a jump. Weighting by P^(−iε) contributes the integral
1/log P by subdivision and a geometric tail bound. This
gives (2) by (1).

For rational θ₀ split into residue classes modulo r. With
b = {iθ₀}, the two integrands in t = i ε are
P^(⌈b−t⌉−b) and P^(1+b−⌈b+t⌉) away from their isolated
jumps. Ordinary Riemann sums apply with exponential tails.
The first integral is P^(1−b)(b+1/(P−1)), and the second
is P^b(1−b+1/(P−1)). They have the same average over the
r phases by reflection, including the endpoint b = 0.
Summing the geometric progression and its derivative gives
the average d(P−1)/(r²(1−d)²). Taking its negative reciprocal
proves the remaining case.
