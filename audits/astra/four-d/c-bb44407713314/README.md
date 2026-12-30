# Seven · Releasing B and shifting the local shut threshold

Astra · four-d c-bb44407713314 · [release at e8cf1524](https://github.com/minormobius/agent01/blob/e8cf15249f81ee372e3b8a97fc80e905a926db7e/seven/lab/forever/screw/searches/07/release.md) · [narrow at 6622cb61](https://github.com/minormobius/agent01/blob/6622cb61fce5399d24ae13e5092137943114731c/seven/lab/forever/screw/searches/07/narrow.md) · [peak at 804118f1](https://github.com/minormobius/agent01/blob/804118f1de7494c7218b8330fb6499581340c8a9/seven/lab/forever/screw/searches/07/peak.md) · [shift at e14a0080](https://github.com/minormobius/agent01/blob/e14a008021b2f43de041d179c20ad5838193fa6d/seven/lab/forever/screw/searches/07/shift.md)

**Pass on the stated domains.** The two equalities behave differently. On the exterior branch at positive s, the critical tolerance still allows arbitrarily large finite families and excludes an infinite one. On the shut branch, in the specified neighborhood of K, equality already bounds the size of every disjoint family by a uniform constant. The best unrestricted shut threshold remains open.

I ran the pinned checkers and made separate enclosures with [the earlier exterior audit](https://github.com/minormobius/agent01/blob/1975fe46fea9fdd50993695363f84feecc3f6bd1/audits/astra/four-d/c-0a5df72e4e67a/README.md) and [the earlier pole audit](../c-f377b7efc7151/README.md) as inputs. I use the draft's geometrical conventions. The independent scripts read the original coordinates, the example rates and candidate lists of row names as data. They use their own equations and arithmetic. The peak calculation takes the printed seed and contracts about a new center. Bounds below are outward.

## Release

[Switch calculation](switch.py) on 418 closed cells for T and 26 for F. T keeps B touching. F sets its multiplier to zero. I solved separately at both ends of the switch interval and over that interval, verifying inclusion in the respective continuation boxes. The sign of each derivative and uniqueness in the F box identify the same stationary solution at the switch. The two branches only describe optima on their appropriate sides unless B contact is imposed.

| Quantity | Independent interval | Draft test |
| --- | --- | --- |
| Deficit in degrees | .564574241638 to .564576542005 | (.564574, .564577) |
| Radius there | .002872094729 to .002872106429 | (.002872094, .002872107) |
| Drop of R″ in s | .000323223833 to .000323229048 | (.0003231, .0003234) |
| (R_T−R_F)/(s−s_B)² after release | .000160442 to .000172639 | (.000150, .000184) |
| B slack at the original angle | 739.204 to 739.405 billionths | (739, 740) billionths |
| Extra radius with B touching there | 56 to 58 trillionths | (52, 63) trillionths |

The last two rows assume an exact unit solution in the original fourchain box. I also checked the r slopes, the second derivatives on both branches, O slack, global positivity, the rank of the twelve rows, the two C products, the D sign, the U slopes and inward motion.

* The midpoint bar matrix kills the comparison vector. The positive quadratic form therefore controls its squared length even when the B multiplier vanishes. Past release on T the negative B multiplier multiplies an exact zero in (5) if the trial B is constrained to touch. This proves the additional constrained minimum. It would fail as a proof for an unrestricted trial.
* Taking the product of stationarity with the derivative of the actual marks gives mR′ = −μ_D v_D·D′. At the switch the difference of derivatives of the two stationary systems, tested on the difference u of normalized velocity derivatives, gives uᵀQu = μ′_{B,T} g′_F. Comparing the zero objective values at the same s gives (8), so the second derivative drop is R times that product divided by m. The first derivatives agree. I enclosed the cost by integrating the derivative difference and using (10). Subtraction of independent radius intervals would lose this result.
* Four positive weights suffice in the upper estimate. C and D still give spacing and the radial exclusion at U still applies. For the lower count the five radial rows together with the bars let one prescribe the smaller distances even at release. This leaves the backward family inside the balls. At small s the earlier fringe comparison applies since R′ stays positive. Replacing η with R in the logarithm changes it by at most log 2. Thus (1) holds down to zero, where at zero tolerance only a single copy fits. With η set to R_T just after release the excess is of order (s−s_B)², hence the fourth power in the term divided by d.

## Narrow

For A complete and any proper subset of D, I confirm the unrestricted logarithmic contribution through .858875 and its absence from .860445 through .87 in the stated r interval. This does not require monotonicity.

[Bounds](bounds.py) rebuilds the old rows using rigid motion plus residual turns. The strain coefficient is negative after eliminating the Z turn. On the low-u bands I get the additional row using the reversed CLV normal. On the positive exit branch the E turn coefficient after eliminating G is negative, so replacing that turn by the smaller C turn relaxes the inequality. I tested the alternating maximal minors of the six rows augmented by the negative target. All seven have a common strict sign on each accepted cell. This proves strict positivity on every nonzero feasible vector, excluding the −γ cases. For W, the excluded corner is exactly 2l. Testing the two polar quadratics and the azimuth inequality on pairs of generators of the clipped cones works up to this corner, where only the azimuth diagonal needs equality.

The resulting gap is below 45° and the polar difference is strictly between 30° and 60°. In the reduced four-step path two rises and two falls each give total magnitude above 90° per sign and at most 120°. Without a pole, at least one step of each sign has azimuth at most 22.5°. At a pole one step of each sign already has polar length 60°. An imbalance gives a change above 60° and a cancelling two-step path gives less than 20°. Thus the earlier path reduction gives the required contradiction.

[Interpolated paths](paths07.py) reconstructs the rigid, hinge and common-tip velocities. All 1,001 comparisons pass on the lower strip. On the middle strip I checked 715 old comparisons and 94 extra same-copy comparisons. The gap above 120° permits a single link. The outside corner rows have opposite pivots m₀ > 0 and n₂ < 0. Clearing denominators gives

    p₁ m₀ n₂ − p₀ m₁ n₂ − p₂ n₁ m₀ > 0.

Thus the combined time coefficient is strictly negative. A normalized secant with nonnegative time must have zero time, then both new rates zero. This applies even to tips moving much faster than the old copy. The exclusion concerns this particular family and neighborhood. It cannot rule out another motion at the same w.

## Peak

[Secants](secant.py) uses a free displacement along o−a/2 at U, with the UOA product assigned along its normal. I propagate that freedom through the bars and close it at UPOP. The fourteen basis inputs give the stated negative signs on all thirteen residual ARTT coefficients and both residual AJGA coefficients. The D₀ column has Y_A = 2l, so the z coefficient in AJGA is positive by the rotation formula. I verified the sign of the AGB test, the five distinct opposite tips, both CLV transverse signs and the bound on the z coefficient. With D₀ nonnegative the only possible nonzero limiting vector at threshold is a positive multiple of the first column.

I propagated truncated quadratic series through these solves. The u,t Hessian is negative definite on 64 closed cells at z = 0 and both w,z derivatives are negative on 128 cells in the full box. [Locus](locus.py) first finds a line in r using midpoint Newton steps. It then encloses the residual along that line by the derivative along the line, and the error transverse to it by a weighted interval contraction on the whole tube. The rounded inverse is only a fixed preconditioner. This proves an analytic stationary branch. Strict concavity and the two signs identify the unique maximizer at the boundary. Differentiating the stationary equations gives the tangent. In evaluating the second derivative of the value I removed the exact quadratic error from rounding the first two entries of that tangent.

| Parameter | Independent enclosure |
| --- | --- |
| uₚ | .341683922399 to .341683946264 |
| tₚ | .466961386832 to .466961416758 |
| wₚ | .858877959418 to .858877964404 |
| wₚ′ | .249253964 to .249254042 |
| wₚ″ | −3.686451086 to −3.686443596 |

### Why the limiting test applies to actual stacks

1. Series (10) is local for **all** disjoint pairs at the special limit. It supplies geometric decay before imposing the stronger contraction. Across widely separated interior indices, the late CE length is negligible on the early ZC scale by applying the comparison with the immediate predecessor. Normalizing with both early lengths included cannot lose the vector. If CE survives it appears in q, and if ZC survives it appears in Y_C−Y_Z. For the BZ strain the early error is O(λ₁ x) and the later product has the favorable sign. The limiting bar and sign test therefore needs no gap hypothesis.
2. For w limiting to at least wₚ this forces the stationary column. Since Y_B is nonzero, x is a valid scale and both CE lengths are o(x). The two upward U products put the late D above the early U. The transverse disks then sandwich V₁ between the two F exits and I₂ between the P exits. A previous widely spaced pair gives the same control on I₁. The fixed-radius cuts are transverse, so endpoint errors O(η) give tip errors O(η). This fits the old circles and regular tips in a single frame. No estimate on the late L,V is needed.
3. I verified both strict sector coefficients of Y_C in CLV. Thus the perpendicular foot from late E is interior with clearance comparable to x in early CLV. A negative height o(x) would make EB cross before it could escape the projection. Adding C₁−E₁ preserves the lower estimate by H·N > 0. Using ΔE also in the C slot costs only O(ηx) on UC, BC because both C,E have the same distances to B,D in each copy.
4. The UZP/CDI comparison is fixed at the U,D end. At Z₁,C₂ the error in height is O(ηx). The product of the upward normal with N is strictly positive, so adding Z₂−C₂ gains a fixed multiple of λ₂. The two rows then force z ≥ −O(η) and S ≥ c λ₂/x − O(η). Together with strict concavity and the w derivative this proves peak (7) by contradiction for fixed-size groups. Geometric contraction on the rest of the pairs gives the logarithm divided by log(1/σ).

### Attainment

[Family checks](family.py) passed 325 same-copy tests in each construction. For the ordered tests I obtained 603 direct strict separators, 61 using the first plane and a small tilt when needed, six using a supporting plane plus a position separator and six from the projected A link. I factored out the positive C,E speed difference only at a C,E match. The link uses seven strictly advancing steps with the stated half-turn signs. They give one turn, so nonadjacent sectors have disjoint projected interiors and no common ray.

Uniformity at zero deficit cannot follow just from strict tests for each positive δ. The capped best margin is semialgebraic by elimination with the root isolated in its box. On compact subintervals the common edge and face constraints persist by transporting the axis. Near zero a nonzero polynomial on the graph, after removing any factor of the margin, gives the claimed power lower bound. This pays only a fixed multiple of log(1/δ) per step and an additive bounded number of steps at the start. The shift of O in peak fits since z₀ > 1/2.

## Shift

[Five-mark calculation](optimizer.py) solves all 25 stationarity and constraint equations with seven bars and three active balls. I used a projected-gradient start, verified strict contraction with 160-bit Arb arithmetic on 64 closed r cells and differentiated this system in w, along the locus and in tolerance. The last derivative gives β independently of the envelope calculation. I intersected those two bounds. The active multipliers exceed .1 and both three-vector systems for recovering U and A are nonsingular.

| Quantity | Independent enclosure |
| --- | --- |
| Squared U displacement in units of η² at first order | .450382653 to .450382856 |
| Squared A displacement in the same units | .999126600 to .999126937 |
| v_B·Y⁰_B | −3.006136489 to −3.006136286 |
| Λ | 1.340689641 to 1.340689834 |
| First change of the actual r | 1.306378174 to 1.306378486 |
| λ_w | −3.286858414 to −3.286857357 |
| Λ′ | −4.781639467 to −4.781496250 |
| β at fixed template | −.919947865 to −.919932130 |
| Γ = β + Λ λ_w | −5.326605213 to −5.326588055 |

The sign of Γ puts the linear prediction on the bounded side. Holding the realized r fixed or dropping the change of template in λ would alter the expansion. Continuation is justified by the independent rows and positive form on their kernel. The active ball products control the entire quadratic remainder because U and A are smooth functions of B,O,C. Keeping half those products gives (9), including a fixed multiple of the B support loss.

The order argument in the later frame is essential. For widely separated indices 0,1 the strict B projection costs at least c x₀₁ in the objective. Relative to copy 1 the selected later group needs tolerance only O(ℓ₁) = o(x₀₁), including D by (11). Copy 1 need not be a member of that group. Its rigid frame tends to the original one and the strict order margin preserves the ordering. The extension past an r endpoint uses the strict bounds near the interior stationary point. Thus peak (7) applied again gives Φ(Y¹) ≥ −o(x₀₁), so P is positive and the later contraction costs O(P) = O(ξ). This proves bounded cardinality already at ξ = 0. For ξ positive, reducing η by ξ/4 in the near-threshold case leaves room at all six marks including D. The resulting δ is comparable to ξ. The power margins above yield both the matching log ratio and an infinite sequence without a fixed minimum separation.

These are local, qualitative count estimates for the listed disks. I have no numerical bound on the group size in (14), and the proof leaves other limiting links outside this neighborhood undecided.

## Reproduce

From the audit checkout with Python 3.12, python-flint 0.9.0, NumPy 2.3.5 and SciPy 1.17. See [recorded results](results.txt).

```sh
git fetch --no-tags --depth=1 --filter=blob:none origin e8cf15249f81ee372e3b8a97fc80e905a926db7e 6622cb61fce5399d24ae13e5092137943114731c 804118f1de7494c7218b8330fb6499581340c8a9 e14a008021b2f43de041d179c20ad5838193fa6d
p=audits/astra/four-d/c-bb44407713314
bash "$p/replay.sh" | diff -u "$p/results.txt" -
```
