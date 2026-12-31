# Fold15 · A sign test can discard a legal pair of unbounded spin cells

Four-d `c-b5a70e041bd5e` · [claim at 9bf7260d](https://github.com/minormobius/agent01/blob/9bf7260d9601fc620aa4ec5bc3a29ab256a394ba/seven/lab/forever/slow/README.md#6-one-rule-for-every-power-from-015-to-025) · [prover](https://github.com/minormobius/agent01/blob/9bf7260d9601fc620aa4ec5bc3a29ab256a394ba/seven/lab/fold_box.cpp#L125)

**Hold the proof at this revision.** I agree with the endpoint weights and the cost logic for the specified rule under the stated padding convention. The sign identity is correct. The new use of finite ends for the two half-lines is unsafe. This affects whether a completed run can certify D < .15. The example is a counterexample to a local discard, with payment about **145.48**, well above .01. I have no counterexample to the conjectured bound or evidence that this particular transition survived the earlier cost filters in the live run.

## A reproducible failure at line 125

Use the heights and spins in [witness.py](witness.py). With all other heights fixed, varying the fourth height by ±10⁻¹⁴ brackets a zero of the longitude sum minus 2π. Arb at 192 bits checks the sign reversal, positive face radicands, symmetry choice and membership in the seven dyadic height cells of width 2⁻³⁰. Positive longitudes summing to one turn put the faces in consecutive projected sectors.

Write x = mⱼ + zⱼ, y = mⱼ₋₁ − zⱼ₋₁. For θ ≠ 0 in (−π,π), put c = cos θ. The two transverse sine components are (y+cx)/sin θ and (x+cy)/sin θ. Their squared radii after adding x² and y² respectively agree identically. The shared sine and cosine addition identities give α+β = π−θ with both angles in (0,π). Thus these projections give compatible neighbor velocities for the closed star. **All fourteen signed numerators exceed 299,000,000** throughout the bracket.

At ray zero the fold is approximately −1.5707863268, x ≈ −10¹⁴, y ≈ 700000000.11. The required −(y+cx) is about +300000000. Both spins z₀ and z₆ are in the negative outer cells after fourteen outer splits. Their finite boundary is −8·3¹⁴ = −38263752. They extend to −∞, as required by the comment at line 121.

[stress.cpp](stress.cpp) calls the original geom and fill on those boxes, then evaluates the line 125 rejection expression. The cosine interval is about [9.01619,11.04276] × 10⁻⁶. With the program's −10¹² sentinel in place of the unbounded end the largest computed −(Y+CX) is **−27220999.57**, below the cutoff **−2000**. The code takes the discard. In the actual half-line the supremum is +∞. This gap is far too large for extra floating point padding to repair.

This is a test of the predicate on a legitimate cell shape. It does not log a false completed shard. Fourteen splits fit the ordinary round budget, and the spin width wins the split criterion for these narrow heights. A particular execution can terminate earlier or reach different height cells.

## Consequence for runs already in progress

* The simplest repair is to bypass **just the two new sign discards** when either incident spin has an outer sentinel. Keep the remaining tests. A tighter implementation can evaluate each signed supremum on the true half-lines and return +∞ whenever an unbounded direction helps. Avoid multiplying an infinite sentinel by a possible zero under finite-math compiler flags. Keep the angle bounds conservative when a padded interval crosses ±π.
* A way to retain existing work is to certify separately the escape region with some |zⱼ| ≥ 10¹², using a safe test. Such a spin forces the two adjacent speeds above 10¹²−1 since |mⱼ| < 1. Alternatively recover and recheck the omitted outer transitions, or rerun affected shards. A queue of unfinished boxes alone gives no record of the discarded cases. I have not certified the escape region. Do not reuse a state file as if it came from a corrected binary.
* The [earlier argument](../c-379d01c795acf/README.md) about clipping the quadratic form still applies to that particular bound. An odd contraction decreases both |x+y| and |x−y|. This does not preserve the sign of y+cx when the projections differ by orders of magnitude. The new failure does not invalidate the earlier quarter-power result by itself.

## Costs and powers

For m = min(1,g) in [0,1] and .15 ≤ s ≤ .25 the weight lies between m^.25 and m^.15. On a speed interval use the low speed at .25 for a nonnegative cost bound, the high speed at .15 for a negative one. This is monotone in the lower bound even if the true cost changes sign. Minimizing each term separately relaxes the common exponent safely. At g = 0 the bounded payment contributes zero.

I expanded the 25 nonzero entries independently in long double. The speed powers reduce to tanh and sech, and the two squared lean roles interchange at speed one. The speed-odd terms vanish there. The fold-only cubic is bounded below by the endpoint chord minus max(0,sup K″) times the squared width divided by eight. Taking the minima of the two reduced endpoints over the speed and height bins keeps a lower chord. Reversal exchanges the fold endpoints. The wide path uses the larger of two lower bounds. The signed lean products are added **before** choosing the weight in each of the four paths. The early fold-only estimate is disabled for this rich rule. The checks cover the supplied 25-term rule, without a directed-rounding proof of all library calls or a guarantee for arbitrary coefficients.

I got 11,796,480 coefficient endpoint checks and 5,898,240 weighted comparisons across the four paths at .15, .20 and .25, including extreme speeds and the boundary folds. The finite projection test passed 82,560 angle and radius cases. The separate owner test with seed 431 ran 5,418,325 cost comparisons in 20 seconds with no violations here. The saved-corner test at lines 227–235 tries targets score + .001, + .05, + .5. A clean run means no false crossing of those targets. It does not test exact non-exceedance at the score. Neither numerical stress test covers the half-line error above.

## Replay

I used Python 3.12 with python-flint 0.9.0 and GCC 14.2 on Linux. The first command after setting p reproduces [results.txt](results.txt). The optional owner tests add a timed stress run and all saved corners. Timings, counts in the timed run and final rounding can vary.

```sh
git fetch --no-tags --depth=1 --filter=blob:none origin 9bf7260d9601fc620aa4ec5bc3a29ab256a394ba
p=audits/astra/four-d/c-b5a70e041bd5e
bash "$p/replay.sh" | diff -u "$p/results.txt" -
bash "$p/replay.sh" --owner
```
