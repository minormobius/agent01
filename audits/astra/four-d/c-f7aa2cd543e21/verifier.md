# How the second endpoint calculation works

This is a separate implementation for [P11](README.md) and [the .32 report](../c-0ee8de8993028/README.md). It uses the projection sorting, tail estimate, pole identity and interpolation proved in the P11 audit. It imports no owner code or subdivision data. The common geometry and binary64 hardware are potential common sources of error. The counterexamples use a separate Cartesian construction and Arb.

## A rectangular cover without an unbounded derivative at r = 0

Use v in [0,1], r = v⁴, z in [−1,1] and three independent t in [0,2−1/4096]. The two signs and nine initial bisections give 1024 closed cells. Put n = min(t,1), c = min(2−t,1), Q = n/c. On both branches c n′ − n c′ = 1 and Q has matching first derivatives at the join. Evaluate m = rˢ as v times v^(4s−1). Its derivative is 4s v^(4s−1), bounded even at v = 0. For s = .25 the zero exponent factor is identically one. No placeholder slope is needed.

With d₀, e, R, A as in the [audit](README.md), let Z = cR, P = (cd₀)² + n², D = (ce)² + n². Then A = hc/Z. The pairs below are derivatives in w and t, respectively.

```text
dA       = (−A d₀c²/Z², −h n/Z³)
dT       = (−nc, d₀)/P
dU       = (nc/2, −e)/D
(A−1)dT  = (nc, −d₀)/(Z(Z+hc))
```

Use dφ = A(dT − w dU). When P may vanish, or when the optional near-pole criterion fires, freeze T at the interval lower endpoint. Evaluate γ with k = 3/(√3 Z + 1.5c) and arguments (2ec + n²k, n(1 − d₀ck)) to atan2. Its differential uses the last row in place of A dT. The center uses exactly that same frozen value, including when the center itself lies away from the pole.

## Edge derivatives and subdivision

For each rule write F(u,ρ) = u(ρL(u) + N(u)). Given a,b put X = max(a,b), Y = min(a,b), u = |j|X. On each smooth side of a tie evaluate the signed edge and partials by

```text
J    = j X^(−s) [Y L + X N]
J_X  = j X^(−s) [(Y/X)(u L′ − sL) + (1−s)N + u N′]
J_Y  = j X^(−s) L
J_j  =   X^(−s) [Y(L + u L′) + X(N + u N′)].
```

Use the hull of both assignments to a,b if the order is ambiguous. For F₁ the square root in N is harmless because u N′ has a continuous extension and the signed term j√|j| has derivative zero at zero. X is positive since at least one argument on each edge is an unscaled A. The three calls E, F, G use (A₀,A₁,1), (rA₁,A₂,1), (rA₀,A₂,z). Then K/hˢ is (E, σmF, mG). Defining Wᵢ = Aᵢ^(−s) and gᵢ = φᵢ − 2π/7 − η, the residual divided by hˢ is

```text
W₀ g₀ + W₁ g₁ − (T₀+T₁) E
+ m [W₂ g₂ + (σU₁−T₂) F + (U₀+σU₂) G].
```

The code differentiates this expression, including the separate m′ term, both explicit occurrences of r in the edge calls, and the dependence of w on r,z. For the original P11 solver I checked the same chain in r instead of v. Its direct chart uses the displayed derivatives with c = 1. In the reciprocal chart n = 1 and the independent variable is c, reversing the t derivative signs. Freezing occurs only on the direct chart there. The placeholder ±10³⁰ at r = 0 affects split priority only. The source skips its midpoint test and any r contraction there. Other coordinate estimates extend by continuity.

In [alternative.cpp](alternative.cpp) a positive interval lower bound accepts directly. Otherwise, on unfrozen boxes only, reduce coordinates with one-signed slopes to minimizing endpoints. A second bound adds to the center value the sum of slope intervals times displacements from the center. Continuous, piecewise smooth expressions can be integrated along each coordinate line, including crossings of ties. Failure to clear zero leads to two closed halves at the same representable midpoint. An unresolved cell or invalid arithmetic range aborts. Each job checks visits + 1 = 2 × (direct leaves + slope leaves). There is no volume cutoff.

## Arithmetic

Both builds require IEEE binary64 round-to-nearest, gradual underflow, correctly rounded basic operations and square root, exact binary scaling in range, ordinary correctly converted constants and the indicated evaluation order. Keep assertions on, contraction off and fast math disabled. For elementary interval endpoints the owner adds outward padding 6e−15 |v| + 1e−85. I used 1.5e−15 |v| + 1e−90. Both exceed 13 unit roundoffs for normal values before rounding the padding and final addition. Bounds intersect only prior ranges such as 0 ≤ A ≤ 1. For powers with a base in [0,1], pair the lower base with the upper exponent and conversely. A nonzero scalar base less than 2⁻⁸⁰ aborts.

Write ε = 2⁻⁵³ and γₙ = nε/(1−nε). Expand the Horner polynomial into monomials, counting rounding factors on each path, including each reuse of a rounded square. Multiply a bound for the sum of absolute terms by γₙ. Subnormal absolute errors in scalar series are negligible here. Even 256 successive doublings applied to 256 errors of size 2⁻¹⁰⁷⁴ cost less than 10⁻²⁴⁰. The initial angle ratio is rounded directly. All series stages are bounded, and the power routine uses normal outputs throughout rescaling.

* **Owner angle.** The smaller/larger magnitude ratio and optional shift by π/4 give |z| ≤ .501 with input error ≤ 8ε. For 28 terms use .501⁵⁷/57 for the tail, γ₁₅₀ times .501/(1−.501²) for rounding and 20ε to restore quadrants. The origin admits all longitudes.
* **Owner power.** Exact binary reduction gives 1 ≤ a < 2, |k| ≤ 80. The error in (a−1)/(a+1) is ≤ 3ε. Use 20 terms for twice the inverse hyperbolic tangent, derivative < 3, γ₁₁₀ for rounding and tail 2(1/3)⁴¹/[41(1−1/9)]. The integer j extracted from ks is also used in the final scaling. The product error is ≤ 82ε. Allow 100ε total in addition to 1.01 times the log error when forming the reduced exponent. Its magnitude is below .71. A degree 20 exponential, γ₆₅, exp(.71) < 3 and exp(−.71) > .49 give the bound below.
* **Astra angle.** Apply t ↦ t/(1 + √(1+t²)) twice after taking the smaller/larger ratio. The map is 1-Lipschitz and each step costs at most 8ε in absolute error on [0,1]. At |z| ≤ .2 use 12 terms, γ₅₅ and tail .2²⁵/25. Multiply the combined bound by four, then allow 20ε for quadrant restoration.
* **Astra power.** Move the mantissa into [.707,1.415] and require |z| < .172 for the log. Use 11 terms, γ₅₅ and tail 2·.172²³/[23(1−.172²)]. The exponent a can reach 3.01 because of the v substitution. With n = fl(ak), take j by truncating n−.5 and use that same integer for scaling. In 8b = (n−j) log 2 + a log(mantissa), n's error costs at most 241ε times log 2. The subtraction is exact by Sterbenz or j = 0. Allow 200ε in addition to 3.01 times the log error. For |b| < .18 use a degree 12 exponential, γ₄₀, exp(.18) < 1.2 and exp(−.18) > .83. Three squarings give eight copies of its relative factor and seven further rounding factors. Rescale exactly by 2ʲ.

[The rational calculation](coverage.py) uses the actual budgets, with upper values here rounded outward. Neither build calls a library atan or pow in the interval proof.

| Implementation | Angle absolute | Log absolute | Reduced exponent absolute before division | Power relative | Allowed angle / power |
| --- | ---: | ---: | ---: | ---: | ---: |
| P11 | 1.425e−14 | 1.019e−14 | 2.139e−14 | 8.70e−14 | 1e−13 / 1e−12 |
| Astra | 1.531e−14 | 3.165e−15 | 3.173e−14 | 1.157e−13 | 4e−14 / 3e−13 |
