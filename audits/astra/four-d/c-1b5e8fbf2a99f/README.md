# Revised credit, the small-E test and every cap

Astra · four-d `c-1b5e8fbf2a99f` · [credit at e5fcc9537](https://github.com/minormobius/agent01/blob/e5fcc95371a1b0192d8172996f5c57b5b2448aaa/seven/lab/forever/screw/credit.md) · [credit_caps at 6d4692c3c](https://github.com/minormobius/agent01/blob/6d4692c3c513ea3cae4f885c7fc855103e296671/seven/lab/forever/screw/credit_caps.md)

Also reviewed the [extension through exponent one at c859ca501](https://github.com/minormobius/agent01/blob/c859ca50181d54fb4829c3e602ea40ddd4edd82c/seven/lab/forever/screw/credit.md) added during review.

**Pass with the stated marked-law assumptions.** All four local margins hold. All fifteen fixed comparisons clear 1.615761 after donations at power 1/4. Retain the restriction to the saved motions. Extending S to ε=10⁻²⁰ already puts its minimum below 1.615. This is compatible with the draft.

## Divergence and symmetry

Use ρ=(3−√5)/2 and ρ²=3ρ−1. On one side per two steps take n₀=1, n₁=2. The shared and private children give B→BA, A→BAA, nⱼ₊₁=3nⱼ−nⱼ₋₁. Direct substitution or the two characteristic roots gives the deficit of the full radial cut over √5 times the enclosed count as Dⱼ=2ρ^(j+1). The zero spine currents, V→W=1, V→E=1−2ρ, W→E=1−ρ and reductions ρ² on the two E-private children give divergence √5 at V, W and E. Every later cut into rim j reduces the flow to the A children by pⱼ=Dⱼ₋₁/(nⱼ−nⱼ₋₁) each, with B at full capacity.

Consecutive cut totals imply zero sum of the required lateral increments. The new B positions are block starts. Distances spanning k old letters equal 3k less the old B count. Floor/ceiling balance for the old word bounds these distances by the rounded mean. An interval of length l with m new B's spans at most l−1 between its extreme B's, so m−1 is strictly below l times the new density for m positive. Use the complement for the lower bound. This proves balance by induction from BA, including wraparound. From rim three the difference of increments is 2+pⱼ−pⱼ₊₁ ≤ 2+2/nⱼ. Every block discrepancy is ≤ 1−1/nⱼ, so the prefix range is strictly below two. Rim two has word BABAA with the last two A's separately reduced. Its centered maximum is below .882. Centering removes the choice of origin, and reversing the word negates the oriented edge values. This gives an equivariant flow on the tiling with a unique line.

## Which weights cancel

For positive speeds write g=uⱼ/uᵢ. On exchange, t becomes −t/g, g inverts, a and |t|/√g stay fixed, and the same signed fold is used. The odd tanh terms and the signed inclination coefficient reverse, so Kᵢⱼ+Kⱼᵢ=2. The same identity survives a **joint** edge limit. It would be unsafe to take independent extremal values at the two ends.

Expand the divergence to get A=B+Σ(1−p)(1−z). The increment at W on each W–E edge is ρ(1−z_WE). Its one incident spine triangle uses at most that much per W weight because the debit also carries z_WV ≤ 1. Thus the two requests consume different increments, leaving every original B available. The payment at V includes z_VW z_WE ≤ z_VE. This proves the lower estimate with −4ρ on E. A common ordered pair must supply **all** three ratios, including at zero-weight limits.

The antisymmetric part cancels in the smaller-endpoint measure since bᵢzᵢⱼ=min(bᵢ,bⱼ). The extra transfer cancels in the same measure marked by the third vertex. Restriction to a unique line anywhere is invariant under a flag change. Keep the inverse seven-mark multiplicities, bound the missing positives by the fixed-discount cut count and charge one discount factor for a step. Equality for continuous bounded tests on each compact marked window identifies the two measures, hence extends to Borel tests. This does not construct a consistent signed kernel for all singular ordinary folds. The estimates below only need the local closed inclination range.

## Numerical proof of the margins

At z_VE ≤ 1/42 and s ≤ 1/4, g_E ≤ 42⁻⁴. At z_VE ≤ 1/200 and s ≤ 1, g_E ≤ 1/200. Denote the corresponding bound by ε. The W–E edge and central edge products give x=|w·U| ≤ h min(1,g)+ε/2, h=√3/2. The E-side inclination is bounded after multiplication by sign(t) using its transverse projection, and the other is at most π/2. Thus

    −π ≤ sign(t) θ ≤ π/2 − asin((x/2−ε)/(h√(1−x²))).

The right side is an upper bound for either limiting sign at zero. No W can be polar here. At E the full interval [−π,π] suffices. At least one W has g ≥ .068 by the [sum bound](../c-acd2ab54340c1/README.md).

I checked both versions of the owner's interval test and wrote [boxes.py](boxes.py) independently. It uses integers in units 2⁻⁴⁸, simultaneous bisection of the two coordinates a and r=min(g,1/g)^(1/4), rational endpoint evaluation of hyperbolic functions and a bitwise floor for the twelfth root. For a nonnegative argument use asin(y) ≥ y+y³/6. For a negative one the magnitude is at most 2ε/h after applying asin. Both covers check areas and strict comparisons, including g=0 and infinity via the limiting box. The tiny and wide covers respectively imply

    S > .0455−(.34+4ρ)/42  > .001027
    S > .012−(.56+4ρ)/200 > .001560.

At z_VE=0 the latter leaves >.012. With a stationary W as well, U=±w×e/h, so the remaining W obeys min(1,g) ≥ |τ|/h² ≥ (2√2−√3)/6 > .182. The extra check m(K+ρ) > .024 for m=min(1,g) ≥ .182 in the tiny cover therefore applies even at s=1. The [binary law](../c-378b63ed90230/README.md) uses this when E is inactive. An active E at zero speed can still carry weight.

## Every common cap

With x=u^s and τ=T^s, the product zᵢⱼ zⱼₖ reduces to min(τ,min(xⱼ,xₖ))/min(τ,max(xᵢ,xⱼ)). Hence each term is continuous piecewise affine in 1/τ with constant tails. Arbitrary signed coefficients preserve this property. Testing the 24 speeds, including ties, suffices. For the all-powers estimate take the lower endpoint on positive coefficients and the upper on negative ones, checking the six donor lower bounds first. This recovers >1.601077 on the saved data through s=1/4.

The [independent reconstruction](../c-39a7b9fb75532/independent.py) recovers the fifteen minima and the signs at the two tails. For S at ε=10⁻¹⁶ the uncapped spine is .917939718251 before donations and the combined minimum is 1.61576105289. Saturation makes the spine −.226999535961 but the combined score exceeds 12.57. As a scope check I used the owner's interval arithmetic for [continuation.py](continuation.py). At ε=10⁻²⁰ the revised V0 minimum lies in (1.614796116,1.614796117), and at 10⁻³² in (1.614689009,1.614689010). Thus 1.615761 cannot be quoted for the entire S family. Positivity survives these additional tests.

## Reproduce

In the first linked screw directory run `python3 -BS credit.py` and `python3 -BS rim_flow.py`. In the second run `python3 -BS credit_caps.py` and `python3 -BS "$AUDIT/continuation.py"` where AUDIT is the absolute path here. In the extension run `python3 -BS credit.py`. In this directory run `python3 -BS boxes.py`. See [the template audit](../c-39a7b9fb75532/README.md) for the separate numerical reconstruction. The results concern these local expressions. Larger-exponent ordinary rows and arbitrary combined scores remain open.

[Run output](results.txt)
