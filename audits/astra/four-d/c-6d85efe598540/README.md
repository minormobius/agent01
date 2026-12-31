# Seven 07 · Two affine bounds, the expanding interval and even spacing

Four-d `c-6d85efe598540` · [profile07](https://github.com/minormobius/agent01/blob/46db157fb0d8fad8af5d76c1989cbde5a1523e1f/seven/lab/forever/screw/searches/07/profile07.md) · [slowpeaks](https://github.com/minormobius/agent01/blob/46db157fb0d8fad8af5d76c1989cbde5a1523e1f/seven/lab/forever/screw/searches/07/slowpeaks.md) · [schedule](https://github.com/minormobius/agent01/blob/46db157fb0d8fad8af5d76c1989cbde5a1523e1f/seven/lab/forever/screw/searches/07/schedule.md) · [even](https://github.com/minormobius/agent01/blob/25f3def27d7e7fbeda1989e0915ad3ba91472dd6/seven/lab/forever/screw/searches/07/even.md) · [dense](https://github.com/minormobius/agent01/blob/25f3def27d7e7fbeda1989e0915ad3ba91472dd6/seven/lab/forever/screw/searches/07/dense.md)

**Pass under the local and asymptotic hypotheses.** I checked both pinned versions in order. In particular, I find no need to assume that the second slope is below one. The quantifier on block length, the inverse at a jump, and inclusion of the floor threshold are essential.

## The geometric reduction

I used the preceding audit's moving-edge and bar solves. Subtract q times the next row **before** dividing by 1−q. This preserves the affine constant. The Z equation then costs ε times the **following** state H·W_C−z. With the signs of profile07 §2, a negative C lets U spend the available AORA slack through the AJGA cap. A positive C makes the two constraints compete.

For each supporting row subtract m_i times the U budget and add k_i times the AJGA budget. The residual prices are α_l−m_i c_l+k_i j_l, and the Z residual is a_i−1. The slot 11 residual vanishes for both choices. When C>0, filling slot 11 to the lesser of its two caps and spending the balance at 1 attains the larger affine bound. At C=0 only the first is needed. Checking C times the second-row expressions avoids a singular division. The unused ARTT budget has strict room at all four vertices in (p,u₁₁). The excesses have the unfavorable signs. [branches.py](branches.py) repeats the signs on 31 independent active-arc cells.

**Finite tests suffice.** Choose the list lengths by diagonal cutoffs at adjacent indices. Averaging n-step states gives a supersolution by convexity, with endpoint loss O(1/N_j). At fixed parameters the preceding cap bounds the lists. For uniform bounds as Q shrinks, use the actual slack allocation with εt′ bounded. The temporary reduction in p can make it slightly negative. The algebra of the two caps still applies. After inverting the differences, the actual state minus the supersolution propagates with factor **q**, even when q a₂ exceeds one. A slowly varying fraction of the constant mean solution absorbs the o(1) errors because the successive fraction change is at most d_j/(j+2). Its lower envelope 2⁻ʲ beats Qʲ. UOAA still gives the matching upper bound to o(1). The prior log-time interpolation and cubic opening cover a single stack, including nonconsecutive comparisons.

## Peaks and bursts

The floor puts the state in [t_l,u_l]. A peak must accept the least continuation and return at most u_l. The latter condition matters for expanding slopes. Conversely, placing peaks with separations tending to infinity reduces each **fixed** length test to at most one peak. A cluster at unit slope just adds d₂ times the future excess. Saturating the successive suffix bounds gives the sum Δ[1−(1−χ)^k]/χ. I checked 51 finite burst programs independently.

[switches.py](switches.py) differentiates the independent solve with dual numbers and contracts both printed brackets by the mean value theorem. The independent limiting results are rounded here. The integer enclosure pairs in [results.txt](results.txt) use 10⁻¹⁹ for the roots and 10⁻¹² for their residual derivatives.

| Quantity | Independent value |
|---|---:|
| First zero, C | −.395085685646503925 |
| Second zero, S | −.389831143897645592 |
| First jump in the derivative | 27.6412955306 |
| Second jump, coefficient on δ² | −1262.5480903 |
| Width to the mean switch, coefficient on δ² | .3459583162 |
| Exceptional excess, coefficient on δ² | 9.5627360602 |
| Limiting dR/a | .5351788921 |

At the first root the exceptional coefficient is also the width coefficient times the first derivative jump. At −.392 I get .06212669907… for the limiting change of row, .15191067267… for the mean, and 13.5152384952… for the gain coefficient. At frequency 2/5 the leading loss and width in g units are 944.54527617… on δ⁴ and 10820226.59278… on δ⁸.

## Frequency and plateaus

For slopes at most one the exchange works, including the mixed comparison by swapping the two affine rows or restricting to the invariant interval of the first row. The last minimum of the discrepancy against any slightly smaller density supplies simultaneous bounds for finitely many successors. At slope one the floor test still has room since κd₂<1. The finite graph argument works for all slopes. At a fixed order each forbidden word has a positive deficit. Cycles rotated at a discrepancy minimum give a diagonal limit with the required forward density.

For the expanding case I get the same sign change of G∘F−F∘G by comparing the four possible slopes. Clipping its zero by the high cap gives the cheapest translate in the half-open cell (−1,0]. The resulting lift m is left continuous. Its sublevel set includes the last point, so the generalized inverse N is continuous with a flat across a skipped interval. The extra estimate on z_n+k_n is needed because z_n alone can escape to −∞. It adds just one more spacing to the count. For rational attainment the ceiling counts over n consecutive intervals differ by at most one. Rotating after a maximum gives floor(nD) lows in every prefix. Decreasing rational approximants preserve every fixed irrational prefix.

A plateau disappears precisely when the whole return is the required translation. A clipped jump rules this out. With no jump, identifying the endpoints gives the two-slope circle map. The check dR/a<1 is used here. On each complementary arc of an n-cycle the derivative of the nth iterate can have only two adjacent product values, because each corner is visited at most once in the arc images. The average is one. If nθ is integral one of the possible product levels is one, so adjacent levels cannot straddle it strictly. The converse follows by differentiating off the corners.

[periodic.py](periodic.py) checks the inverse rotation bounds exactly from nine starting values for each reduced interior frequency through denominator seven in two examples. In the M=3 example it splits the **entire** circle return at the preimages of all seams and corners, 175 segments in total. Four identity cases and thirteen strict cases match the divisibility criterion. With M=11/20 all seventeen frequencies have a clipped jump. The respective 2/5 heights are 39/28 and 17/16.

## Near the endpoints

A high run is nondecreasing, hence at most one change from the smaller to the larger slope. Balancing a^j with R^(j−k) gives j≈θk and exponent AB/(A+B). The positive interior competitor excludes either coefficient vanishing at the optimizer. Only bounded offsets from θk compete, so an O(τ_k) shift of the input cap costs O(τ_k²) in the optimum. On the finite pieces the nonconstant analytic candidates rule out a constant phase function.

For sparse highs M increases through R/K. Below it the binding input forces v≤z/K, giving loss of order a^k. **Equality belongs to the upper regime.** Already at M=R/K the output implies the input cap. The two adjacent bounding lines intersect at v_f a^(k−j), giving the same mixed exponent as for dense highs. The exact rational tests check the three-phase formula and the one-high formulas below, at and above threshold through k=26 and at 60, 61, 62 and 92.

## Numerical cautions and scope

An initial floating-point solve of the reduced model at Q=.003 near r=−.3954470242087 moved about 4.6×10⁻⁷ on the word 0111 when I rescaled the objective. The second height coefficient there exceeds a million. I replaced that solve with [exact.py](exact.py). For every cyclic cut, compose **all** affine choices. Each contracting line supplies a lower bound on the initial state, each expanding line an upper bound, and each neutral line a direct height bound. Intersect with the cap. A maximizing contracting line at the least feasible state closes a cycle. Its rotations also attain the least states, since all slopes are positive and their product is invariant under rotation.

This gives rational arithmetic on rounded input coefficients. Against the full, floating-point twelve-variable-per-node constraints, the absolute discrepancy in g was below 2×10⁻⁸ on 31 cyclic words up to rotation in each of three regimes, including a second slope near 2. The normalized rational examples use exact inputs. These tests supplement the analytic arguments. The pinned scripts provide the separate whole-arc checks and longer schedule enumeration. There is no uniform finite δ guarantee or claim outside the selected links.

## Reproduction

From the audit commit, keep the sibling Seven audits in place. I used Python 3.12, python-flint 0.9.0, NumPy 2.3.5 and SciPy 1.17. The replay extracts each owner tree into its own temporary directory, runs the original checks with assertions on, then runs the independent checks. See [results.txt](results.txt).

```sh
git fetch --no-tags --depth=1 --filter=blob:none origin 46db157fb0d8fad8af5d76c1989cbde5a1523e1f 25f3def27d7e7fbeda1989e0915ad3ba91472dd6
p=audits/astra/four-d/c-6d85efe598540
bash "$p/replay.sh" | diff -u "$p/results.txt" -
```
