# Seven 07 · How much of a step can the next copy keep?

Four-d `c-f4e8f25dd57e5` · [bridge](https://github.com/minormobius/agent01/blob/9c271c10a7e700324435ea45b75ca3ae2bf62f6d/seven/lab/forever/screw/searches/07/bridge.md) · [spacing](https://github.com/minormobius/agent01/blob/9c271c10a7e700324435ea45b75ca3ae2bf62f6d/seven/lab/forever/screw/searches/07/spacing.md) · [ratio](https://github.com/minormobius/agent01/blob/8b5e97c05efa6358cd0d6682ab50e675eda929a9/seven/lab/forever/screw/searches/07/ratio.md) · [optimum](https://github.com/minormobius/agent01/blob/5425ed19558048da46d09ce44fed4a6ae03d2cd6/seven/lab/forever/screw/searches/07/optimum.md)

**Confirmed within the stated scopes.** At the old U switch both rules have Λ ≈ 7.5012976165. I enclose the coefficient of δ² in Q₀−Q₁ between **19.1883791854 and 19.1883791855**. Slowing the opening at D improves the ratio there. Using the same side of the switch for both motions would lose this result.

I used the [independently reconstructed hinge curve](https://github.com/minormobius/agent01/blob/3fabb7e3c97737f63572de0421db2d7f21a4e8a2/audits/astra/four-d/c-c925a59ecf848/README.md) and the earlier audit's bar and face routines. The independent computations share the draft's conventions and specified constructions. No owner interval files or owner Python modules enter those computations. All three owner replays passed separately.

| Conclusion | Where it holds |
|---|---|
| Θ(1 + η²/d + log(1 + η/d)) | Unrestricted copies, each fixed −.4 ≤ r ≤ −.365 and .83 ≤ w < f(r). Uniform on closed regions away from f. |
| 1 + log⁺(S/d)/log(1/q₀) + O(1) | Times up to S = c min(η,δ) on the specified bridge motion. The leading spacing depends on the retained tips. |
| Exact Qσ and best scaled gap Θ(Qσ−τ) | A single normalized local one-sided C¹ motion for each choice, with the prescribed limit coincidences. All proper D subsets give the same suprema. |

Here δ = f(r)−w. The latter two statements use sufficiently small positive δ. The additive error on one motion gives no additive error for unrestricted packing.

## Filling the interval and checking the tips

I solved the CLVC slack from ARTT = 50δ with u,t fixed and z advanced by δ. Column 8 leaves U and A unchanged by the order of the linear solves. On the entire strip through .0055, [strip.py](strip.py) checks −34 < b₈ < −23 and 660 < ∂δL < 1102. Starting at L = 0 gives 19δ < −L/b₈ < 48δ. Differentiating the resulting UZPU and AJGA products gives lower bounds 4.9 and 1.8, respectively. I use the starting equalities and signs only on the selected branches.

[Surface arithmetic](surface.py) keeps total degree five in two variables with 192 fractional bits and a uniform remainder. It bounds omitted products by absolute coefficient sums and checks division and roots by substitution. I covered 60 rectangles including overlaps. [Face checks](faces.py) use 259 final pieces on the strip, plus 60 per opening rule at the limiting curve. Each cover tests the 325 unordered and 676 ordered comparisons, inheriting successful tests on subdivision. I removed common small factors before testing split corners. The D paths of lengths k and 3−k give each single deletion after relabeling. Further restrictions preserve separation.

[Integration](area.py) uses exact rational moments of the degree-eight f predictors, half the certified tube radius and two omitted intervals of width 10⁻¹⁷. The covered fraction is in **[.64447377193363, .64447377193614]**, inside (.64447377193, .64447377194). A tangent bound at −.38765501, the opposite slope sign at −.38765493 and strict concavity give a maximum excess over the fan in [.00545618900990, .00545618900995]. This leaves positive overlap with the .0055 strip everywhere. The unrestricted conclusion uses the earlier Base upper estimate, the complete-disk quadratic construction and the fan. Taking the larger lower bound suffices for the sum to constant factors.

## The projection and the additive count

For bridge write ε = δ/100. The common projection at B must cost only O(s(s−s′)) in height since s′ may approach s. The common bisector construction and the derivative bound on B give that precision. Transferring the order to U,D then gives τ a_D ≤ a_U + O(s), τ = s′/s. I checked a_D a_Z > a_U a_E and the positive signs, so a_Z−τa_E stays uniformly positive.

The E comparison uses two distinct moves. Projecting orthogonally along H₁ subtracts β(H₁·v)/h² from N·v for v = Y_Z−τY_E. The subtracted term is bounded above by βε/h². A move of weight Ks toward D adds −Kc at first order, preserving that inward sign and the height, and clears the other edge. Moving an additional weight Ls toward B can set a small positive height since H₁·b = N·p > 0. Both projections stay interior for fixed large K. Disjointness forces the original point above UZP too. This already gives τ = O(δ+s), after which the left tip uses the same argument and the right tips use the strict comparison at P.

I recover M at **x, w, w, Y** for omission of DEX, DXY, DYW, DWI in order, and at E when all four are omitted. The strict inequalities α > .8 and 0 < β < 1/3 distinguish the limiting candidates. For the matching lower bound each other symbolic split sees a later product below .8. A tilt of order s on weak rays, followed by the actual edge or normal adjustment, changes products at matched positions by O(s²). This gives (εs−Ms′)₊/h + O(s²). The separate disjointness inequality s′ ≤ q₀s + O(s²), q₀ = ε/M, is essential when the positive part vanishes.

For gap d the upper recurrence is s′ ≤ q₀s + Cs² − c₁d. Even in the zero part d = O(s²), so increasing C suffices. Choosing S/q₀ small forces halving and bounds the accumulated correction by exp(2CS/q₀). In the other direction iterating s′ = q₀s − C₂(s²+d) loses at most a fraction C₂S/(q₀(1−q₀)) of q₀ʲS plus C₂d/(1−q₀). Taking c small makes the fraction at most half. This gives the uniform additive error including S ≤ d.

## Why there are two constraints on the optimal ratio

On any one eligible motion the order on UAB follows from D₀ = 1, also for limiting τ = 1 by differentiating between the times. The chord identity sets b₀ to zero. The bar estimate controls the thirteen slots without a uniform bound on I. For Mₙ = −normal(CVS), I verified n_C > 2n_Z, n_C,n_B > 0, Mₙ·N > 0 and n_B Mₙ·N > 2h² Mₙ·Y_B on the curve. The S bars and reversed CVS then give n_S > n_B/2. Across US one has n_Z ≥ τn_C. Thus τ < 1/2 and n_S > τn_B. In the UC disk this gives interleaved BDC, USZ entries. Their noncrossing exits force UZP(s) below CDI(s′). The two common projections at Z,C and U,D retain separate distance costs.

For scaled gap g, eliminating UZPZ yields m₄ = τ H₁·V_C/(1−τγ) + e with e ≥ hg/(1−τγ). The second comparison charges τσβ/(1−τ) in UZPU. The first estimate m₄ = O(δ) gives τ = O(δ), so both denominators stay positive. The uniform strict cost of e persists under this substitution, including at T where the variable weights cancel m₁₁. The local maximum hence gives g ≤ C(Fσ−w). I checked F_τ < 0 along τ = 0 with a strict margin on the closed cover. Continuity, gradient matching at the joins and inversion give the unique small Qσ and the linear upper bound in Qσ−τ.

For the converse put x = Qσ−τ. Decreasing m₄ by ax frees B₄ax in ARTT to first order. After raising z and the small slacks at scale θx and solving the U equation, the loss is O((δ+θ)x) by stationarity and the strict negative u derivative. Choose a below half the uniform C product, then θ and δ small. Both projected margins are then at least a positive multiple of x. The later products at the other occurrences of c differ from the C product by at most an **upward** O(θx) because the offsets use this same x. Thus their extra cost is O(τθx), small even for x much smaller than δ². The CDI and right-path tests use H₁ at D, where the D product dominates U. Tilting by order x and starting at s ≤ c′x preserves the matched margins for every smaller ratio. This gives sequences and the matching linear gap, with ratios tending to zero available for the zero limit. No attainment of Qσ itself is needed.

## Moving the switches

[Rates](rates.py) computes the two tangents of the eliminated stationary system, contracts the fixed-multiplier Hessian against them and checks the signs of Λ′ on the full cover. I also checked the rank-one Hessian jump numerically. With J = [f″], matching gradients along the join gives [F_rτ] = −r′J and [F_ττ] = (r′)²J. Since Λ = −1/F_τ, the displacement per δ is −[Λ′]/(ΛJ) and Γ = Λ³F_ττ/2. The numbers below are rounded.

| Join | free shift | unit shift | unit extremum displacement | Γ free at old join | Γ unit at old join |
|---|---:|---:|---:|---:|---:|
| T | −1.407823719 | +.595877345 | +.059844571 | −283.880056435 | −72.523828165 |
| U | −1.038507486 | +.805263866 | +.617509550 | −106.122495504 | −125.310874690 |

The old join takes the right coefficient for free opening and the left one for unit opening. In the intervening interval Q_rr has leading term −ΛJ for a positive shift and +ΛJ for a negative shift. The derivative signs give the two interior extrema for unit opening and monotone decrease for free opening. When the unit solution has positive ν, relaxing D makes the second comparison strict. Increasing u slightly makes the first strict too since Pᵤ = −νRᵤ > 0. At and beyond the unit U join the free stationary branch is independent of σ. Thus the strict gain ends at the **moving** unit U join.

As a separate check, [finite.py](finite.py) fixes w = f−δ and solves for τ directly at the old T and U, without using Γ as an input. It checks the resulting branch signs and contracts each system around the proposed solution. At U the quotient (Q₀−Q₁)/δ² for the selected systems lies in the following intervals.

| δ | direct quotient |
|---:|---:|
| 10⁻⁵ | 19.1765873 to 19.1765874 |
| 10⁻⁷ | 19.1882612 to 19.1882613 |
| 10⁻⁹ | 19.1883779 to 19.1883781 |

These are tests of the stationary equations. I have no numerical cutoff for the sufficiently small parameters or constants for the gap bounds. Whether another limiting link works above f remains open. The arguments about ordering, compactness and realization are analytical. The independent integer endpoints in the log specify their scales in the section headers.

## Reproduction

From the audit commit, keep the sibling Seven audits in place. I used Python 3.12, python-flint 0.9.0, NumPy 2.3.5 and SciPy 1.17. The replay extracts each owner tree into a separate temporary directory, runs the original checks with assertions on, then runs the independent checks. The leading counts in the first part of [results.txt](results.txt) compress consecutive identical output lines.

```sh
git fetch --no-tags --depth=1 --filter=blob:none origin 9c271c10a7e700324435ea45b75ca3ae2bf62f6d 8b5e97c05efa6358cd0d6682ab50e675eda929a9 5425ed19558048da46d09ce44fed4a6ae03d2cd6
p=audits/astra/four-d/c-f4e8f25dd57e5
bash "$p/replay.sh" | diff -u "$p/results.txt" -
```
