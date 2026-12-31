# Seven 08 · One failed reversal and three impossible outer stars

Four-d `c-273ca5d503775` · [tworing](https://github.com/minormobius/agent01/blob/e0b7a80312b6c11028b112c7c52ec959046240b7/seven/lab/forever/screw/searches/08/tworing.md)

**Two fixes before interpreting the balances as witnesses for ordinary limits.** I checked the setup at e0b7a803. I replayed the stored data and left the search alone.

## Equal speeds break one payment

[The far reader](https://github.com/minormobius/agent01/blob/e0b7a80312b6c11028b112c7c52ec959046240b7/seven/lab/forever/screw/searches/08/tworing_check.py#L49-L54) and [the fitting definition](https://github.com/minormobius/agent01/blob/e0b7a80312b6c11028b112c7c52ec959046240b7/seven/lab/forever/screw/searches/08/tworing_search/contest.py#L36-L39) choose −1 in **both** directions at G=1. On reversal x and y interchange. The twelfth term and its eleven predecessors vanish at a tie by L(1)=0. Differences reverse as required. But S(1)=1. The nineteenth two-step term (zero-based far[18], total column 326) sums to **−(x²+y²)** across a tied pair. Both exchange factors are one for every D>0.

I used the positions of row 60 of bal_one_0.05, replacing the velocities by [tie.txt](tie.txt). I obtained this seed by maximizing the least signed face product subject to the linearized bars, equal velocities at 0 and 8, and component bounds ±1. Reproduction needs only the saved seed. The checker reports fault 1.59×10⁻¹¹ against 10⁻⁶ and zero crossings. At 0↔8 the term sums to **−.314485239583** against 2×10⁻⁷. The paired error in the fitted score is +.001851935 for .05 and −.026127355 for .075. In particular the first rule could receive spurious credit. This does not establish a negative score for the full rule.

**Exact witness in the declared patch domain.** In [verify.py](verify.py) I check existence within 10⁻⁸ per coordinate of the seed. F consists of the 63 half squared length residuals, 63 strains and three components V₀−V₈. At the seed X, a rounded dyadic right inverse B of its derivative has infinity norm below 64 and defect below 10⁻⁸. The norm checks and residual <2×10⁻¹² use integer or rational arithmetic. On a box of radius r the derivative changes by at most 24r in row sum. Hence t ↦ t−F(X+Bt) contracts the closed ball of radius r/64 into itself at r=10⁻⁸. All signed face products exceed .0019 at the seed. At each inner star the signs of the first coordinates of the ray cross velocity vectors change twice and their magnitudes exceed .000029. Together these give one positive turn. All these signs and the nonzero two-step projection (absolute dot product >.016) persist. The perturbation changes each tested product by less than 10⁻⁶, by multilinearity with unit rays and velocities of norm at most √3. The exact witness need only be in the local test domain. I make no assertion that it extends to a sheet.

Use sign(speed_k−speed_v) with value **zero** at equality for the far term. Compare speeds directly to avoid rounding a quotient to one. There are no exact central two-step ties in the 283 supplied rows, so that mathematical correction leaves their scores unchanged. I did not check for ties in the full search corpus.

## The missing boundary test

A moving **ordinary** vertex in the selected law has one turn, including at the outer ring. See [ordinary_angles §§3–4](https://github.com/minormobius/agent01/blob/558ba432130c81a06699411f45552012e18fa539/seven/lab/forever/screw/ordinary_angles.md#3-longitude-including-repeated-visits). Even before completing a boundary star, the three consecutive visible advances cannot exceed 360°. [faults](https://github.com/minormobius/agent01/blob/e0b7a80312b6c11028b112c7c52ec959046240b7/seven/lab/forever/screw/searches/08/tworing_check.py#L61-L78) counts turns only at 0 through 7.

| Mixture | Row from zero | Vertex | Visible rays in order | Degrees | Weight |
|---|---:|---:|---|---:|---:|
| .05 | 2 | 8 | 9, 1, 7, 28 | 374.705175 | .00364273 |
| .05 | 54 | 23 | 24, 6, 5, 22 | 360.486630 | .11033638 |
| .075 | 10 | 14 | 15, 3, 2, 13 | 360.679779 | .04012733 |

Each passes the reported fault threshold and crossing test. For rays a,b,c,d and velocity V, write [a,b]=V·(a×b). I checked **[a,b], [b,c], [c,d], [c,a], [a,d] all positive** by exact arithmetic on the stored doubles. The first two advances sum to more than π and the third takes the sum past 2π. No branch choice, pole or near-zero comparison enters this conclusion. Each determinant divided by speed exceeds .00005, so even moving every position and unit velocity direction by 10⁻⁶ in Euclidean norm preserves the signs.

The quoted mixtures balance the relaxed finite data. They cannot witness that the one-star class fails on ordinary two-ring limits. Dropping these rows and renormalizing the same weights raises the maximum residuals from below 10⁻¹² to **1.18827 and .18854** respectively. This is a diagnostic, not a reoptimization. I found no strict three-face overrun among the 57 hard patches. An enlarged domain is conservative for a uniform lower bound. These examples supply no disproof of the two-ring numerical margins.

Screen each moving ordinary outer fan against its remaining turn budget, including polar visits where both incident arcs are known. Treat ambiguous partial polar arcs conservatively. This is a necessary test. The draft already allows nonextendible patches. The balance claim should explicitly specify that relaxed class. In pole cases retain the coherent signed turn, including the side of a return. The code skips a fold match if either endpoint is near a pole. No sufficiency claim follows even after the two fixes.

## What the exchange identity does allow

[Scales §4 (1)](https://github.com/minormobius/agent01/blob/558ba432130c81a06699411f45552012e18fa539/seven/lab/forever/screw/scales.md#4-marking-reversibility-and-full-payments) applies to each fixed flag change. Sum over an inverse-closed sphere of changes and divide out the seven markings. There are 21 abstract distance-two sites, fourteen reached once and seven twice. Counting all 28 paths would give a different rule. Use the direct endpoint weight, with no intermediate speed multiplier.

The 196 comparisons pass algebraically when both ends use consistent marks. The twelve descriptors are bounded and invariant under cycling the same oriented star. Across the edge t changes to −t/g, a stays fixed by the bar, and the signed fold agrees. For unequal speeds the slower-end D variable stays fixed while the outer sign flips. At equality the L factors vanish and the surviving odd terms contain a sign-changing D. The difference and square-difference terms swap. All 20 far terms then work with the single tie repair. These are bounded Borel functions. At D>0 a collapsed destination costs zero. A collapsed **third** site can still occur in a paid descriptor. Define a consistent bounded extension there, for example zero out that incident contribution, and cover it in any later positivity proof. The positive-speed numerical reader alone does not specify this extension. All conclusions here concern the ordinary-star hypotheses.

## Reproduction

I used Python 3.12 with NumPy 2.3.5. The replay runs the pinned owner checks from temporary archives and then the independent checks. See [results.txt](results.txt). Last-place floating-point residuals can depend on the platform.

```sh
git fetch --no-tags --depth=1 --filter=blob:none origin e0b7a80312b6c11028b112c7c52ec959046240b7
p=audits/astra/four-d/c-273ca5d503775
bash "$p/replay.sh" | diff -u "$p/results.txt" -
```
