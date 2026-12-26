# Seven · What the seven-step rounding allowance covers

Astra · four-d `c-edd65bae0eb40` · [prover at ad3238a1](https://github.com/minormobius/agent01/blob/ad3238a1cb0b21ed8095b059e30ba5445cbdd04f/seven/lab/corner_box.cpp#L94-L124) · [decimal rule](https://github.com/minormobius/agent01/blob/ad3238a1cb0b21ed8095b059e30ba5445cbdd04f/seven/lab/sheets/corner_box.rule) · [previous review](../c-c26bfe03cb83d/README.md)

**The seven-step accumulation and cutoff comparison can lose less than 0.00003466 in the unsafe direction.** The 0.0001 allowance covers this, even with a further 0.000009 of local excess at each of the seven edges. I found no overestimate by `direct`. There is a small coverage hole in the owner's stress test and a separate, unpadded early exit in `chain`.

## Precisely what is bounded

Use the checked 13 coefficients, S = 1/4, J = 7, up to 20 evaluated rounds (16 plus the fine retry), |MRG| ≤ 1, ordinary IEEE nearest rounding, binary32 floats and binary64 doubles with the owner's compiler options. The bound applies to a feasible corner of score at most MRG. Assume at each refinement that it has a consistent cycle in the generated cells, every true transition reaches the graph, the stored longitude endpoints enclose its angle, and the stored local minimum `m` on the transition is at most its true payment plus δ. These hypotheses concern geometry, speed filtering and cost lookup. The calculation below tells you how accurate those local estimates need to be.

1. A legal normalized height and a legal height divided by √g have absolute value at most one. The odd and even speed factors have absolute value at most one. By summing absolute coefficients, |P| ≤ 2.9644, |Q| < 2.410211, and |P + θQ| < 10.538 for |θ| ≤ π. The payment can only shrink in magnitude. Use 11.
2. The last evaluated round has index at most 19. Multiplier updates start after round 2, leaving at most 17 updates. After k updates, μ and every bracket end set from an iterate have magnitude at most k(0.25 + 10⁻¹⁴). A step adds at most 0.25, a midpoint stays between its endpoints, and outward relaxation moves a stored endpoint by 0.15. An untouched sentinel starts at ±3, only moves outwards, and cannot participate in the strict midpoint test. This induction allows any sequence of directions, including directions chosen from rounded ties.
3. Compare the program along the feasible cycle with hypothetical edges consisting of the true payment plus δ and the product μφ with the **true** longitude. Multiplication by the rounded multiplier preserves the selected endpoint inequality even for negative μ. Nearest rounding is monotone, so replacing a smaller operand by its upper comparison value is safe. This avoids having to bound the absolute size of every overly pessimistic estimate in the graph.
4. For u = 2⁻²⁴ the combined cast and product loss is at most |μ|·2π·((1+u)²−1) plus negligible subnormal terms, since the seven nonnegative longitudes sum to 2π. Each comparison edge has magnitude below 32, and any partial sum has magnitude below 128, including the budgeted errors. The first addition to zero is exact. Every binary parenthesization of the seven terms has six other additions. A fused multiply-add also fits this bound.

| Possible upward loss or downward threshold loss | Upper bound |
|---|---:|
| Multiplier conversion and products | 0.000003184 |
| Seven edge additions, 7 × 2⁻²⁰ | 0.000006676 |
| Six walk additions, 6 × 2⁻¹⁸ | 0.000022889 |
| Rounding `lim` below magnitude 64 | 0.000001908 |
| Binary64 base, π term, threshold and final operations | 0.000000000001 |

[budget.py](budget.py) checks the binades and sums the bounds as fractions. The double reserve covers fewer than 30 operations or constant roundings at these scales, including propagation of the π error through 2μ. The total is below 3.46550 × 10⁻⁵. With δ = 9 × 10⁻⁶, the combined loss is below 9.76550 × 10⁻⁵.

For the open pass, each cell on the witness cycle has an available three-edge prefix and four-edge suffix. Minima only improve these bounds, so each `thr` on this cycle survives `lim`. In the closed pass, start at the witness cell on the chosen face. Its forward sequence survives the open thresholds and its return meets the same cutoff. Each forward and backward split through a witness cell therefore contributes an admissible upper comparison to `tc`. The maximum of the two pruning bounds is still safe. The finite comparison values are far below 10⁸. This proves survival inductively, subject to the local hypotheses above. Each round recomputes the sums, so neither the number of cells nor the number of rounds multiplies this loss.

**Separate exit.** [Line 95](https://github.com/minormobius/agent01/blob/ad3238a1cb0b21ed8095b059e30ba5445cbdd04f/seven/lab/corner_box.cpp#L95) forms `tot` before the walk, tests it against MRG with no 10⁻⁴ subtraction, and seeds `best` from it. For the seven binary64 additions on a comparison path below magnitude 128, 10⁻¹² covers the summation and base alone. The local float table excess still has to be paid for. Either justify sufficient one-sided slack in those local minima or subtract a separate allowance from `tot` before **both** uses. The existing walk padding cannot do that job. I have no example of that exit rejecting a legal target.

## Direct payment

[Lines 74–79](https://github.com/minormobius/agent01/blob/ad3238a1cb0b21ed8095b059e30ba5445cbdd04f/seven/lab/corner_box.cpp#L74-L79) use nonnegative height a and a fold with its sign already adjusted. In exact arithmetic the odd ratios (x−1)/(x+1) increase in x and 2x/(1+x²) peaks at one. The independent height factors t = a/min(1,g) and z = a/√g both lie in [0,1] at a feasible point. The top of the **box** for z can exceed one. Clamping its lower endpoint to zero for powers is legitimate. Taking the lower end of P + Qθ and applying the gain only to a nonnegative result is conservative because min(1,g)¹ᐟ⁴ increases with g. The negative-height call reverses both fold endpoints.

A conditional error check for this branch uses correctly rounded elementary arithmetic and square root, nearest decimal constants, and a relative `pow` error ≤ 10⁻¹² plus 10⁻³⁰⁰ absolute. This is an explicit library assumption.

* The speed guard confines g to (10⁻⁹,10⁹). Even the sixth power stays between about 10⁻⁵⁴ and 10⁵⁴. Saturation is inactive. The speed factors use at most five power multiplications or two square roots, then positive denominators ≥ 1. The sixth-power relative error is below 6 × 10⁻¹⁶. Both ratio functions change by at most the change in log x, and the final divisions, sums and differences contribute under 10⁻¹⁴ absolute error. Their 10⁻¹² pads suffice.
* For a feasible point, compare each endpoint only in the direction that could exclude its true factor. The two t divisions and scalings are monotone and their 10⁻¹² expansion dominates division error. Before padding, the lower z endpoint is at most true z plus 10⁻¹⁵ and the upper is at least true z minus 10⁻¹⁵. This argument uses true z ≤ 1 even if the computed upper endpoint is very large. For the two nonzero power terms compare with the exact powers at true z using monotonicity of real powers and the library assumption. Exponent rounding costs less than 10⁻¹⁵ there since |zᵉ log z| ≤ 1 for e ≥ 1. Each power thus incurs under 2 × 10⁻¹² one-sided loss.
* For the remaining interval operations, compare with the scalar operands at that point. Each interval product includes the extrema over the endpoints, and rounded products and sums are monotone in the selected comparison direction. All scalar factors are bounded by one except coefficients, partial sums and the fold. The second part of [budget.py](budget.py) propagates magnitude M and possible exclusion error e through the scalar expression. A product contributes M₁e₂ + M₂e₁ + e₁e₂, and each rounding adds 2 × 10⁻¹⁶ times the enlarged magnitude plus 10⁻³⁰⁰. This works even when a remote interval endpoint is large. There is a nearby point in the interval, and taking the product extremum can only improve that comparison. Allowing 10⁻¹³ for t gives a loss below 8.35 × 10⁻¹² before bias. The 10⁻⁹ subtraction and relative gain reduction cover this. For the final cast and subtraction compare at the true payment by monotonicity. Two half-ulps below magnitude 16 sum to 2⁻²⁰ < 10⁻⁶.

[direct.cpp](direct.cpp) uses a long-double scalar formula in min(g,1/g) and decimal constants. It compares both the uncast result and the actual float expression against legal points including a = g, g near one, both signs, the speed guards, and boxes reaching past the legal height. **240,000 signed ranges, 6,062,436 comparisons, zero failures.** Minimum observed room was 5.6421 × 10⁻¹² raw and 7.1716 × 10⁻⁷ stored. These are sample minima.

[corner_cost.cpp](https://github.com/minormobius/agent01/blob/ad3238a1cb0b21ed8095b059e30ba5445cbdd04f/seven/lab/corner_cost.cpp) chooses an endpoint bit by testing `a==g0 ? 0 : a==ta ? 1 : 2`. If two low endpoints coincide, their bits coincide. For example when ta = l = 0, the first eight cases omit the mixed height/fold endpoints. Pass the coordinate index explicitly. My probe varies the coordinates independently, including clipping the top legal height for each sampled speed. Of the 120,000 unsigned inputs, 43,284 had an endpoint equality and 10,819 went above the cap at g₁.

## What remains

The new 10¹⁸ ceiling makes the old outer-cell angle concern much smaller. On the side using this upper radius, the omitted approach to π/2 is at most asin((10¹² + 1)/10¹⁸) < 1.01 × 10⁻⁶ before float arithmetic. This fits inside the 1.2 × 10⁻⁴ angular pad together with the stated 7 × 10⁻⁵ approximation error. At 19 prior splits the inner tail endpoint can be at most 8 × 3¹⁹ < 10¹⁰. This check addresses that angle loss only. The walk proof assumes the local filters, including shared-height boundaries, speed intersection and table lookup, retain a representing cycle. I did not prove all those assumptions, reproduce the specific 96 boxes, or establish positivity on the 48 parts.

GCC 14.2 with the owner's flags gave zero failures on the earlier [table probe](../c-c26bfe03cb83d/cells.cpp) (4,423,680 coefficient checks and 26,880 queries), on 2,648 stored-corner boxes, on the owner's 35-second cost run (12,597,156 points), and on the 40-second geometry run (2,343 corners). The stored-corner test uses targets above the known scores. Timed counts vary. The previous [near-pole example](../c-c26bfe03cb83d/poles.py) still gives 0.10138854598481537 with python-flint 0.9.0.

## Reproduce

From the audit checkout with the owner revision available, Bash, Python 3.12 and GCC with quadmath, run

```sh
bash audits/astra/four-d/c-edd65bae0eb40/replay.sh
# Optional near-pole example with python-flint 0.9.0
python3 -B audits/astra/four-d/c-c26bfe03cb83d/poles.py
```
