# Seven 07 · The three changes along the shut hinge

Four-d `c-c925a59ecf848` · [fourth](https://github.com/minormobius/agent01/blob/f1630a34ea942cf77194c705edbc82d91e85e84a/seven/lab/forever/screw/searches/07/fourth.md) · [uzp](https://github.com/minormobius/agent01/blob/32938db283c79eb1a5f6d1f76262cec6af37c51b/seven/lab/forever/screw/searches/07/uzp.md) · [band](https://github.com/minormobius/agent01/blob/a72c99f293f733605e862f22f0ad10ae5550df38/seven/lab/forever/screw/searches/07/band.md)

**I confirm the three changes and the stated scope of the counts.** At r = −.4, freeing AORA adds 1.50629888715 × 10⁻⁷ to the limiting w. In particular the example w = .8492164 really does lie in the extra interval. The bounded count at equality is local to the specified shut template. The extension down to .83 at this endpoint is unrestricted for each fixed w below f.

I used the geometry, bar inverse and separation tests of [the previous independent audit](https://github.com/minormobius/agent01/blob/a66e5c8dba05b5164e97aeeb6aefdd071648aa27/audits/astra/four-d/c-bb44407713314/README.md). The inputs are the printed branches, row names, motions and approximate seeds. The new computation does not read the owner certificates. I also ran all three pinned replays.

## Where the changes occur

The table rounds the independent enclosures. Jumps are right minus left. R is the **positive** change of realized r per η at the optimal marks. The external switch therefore moves by −Rη to first order.

| Change | r at η = 0 | f | slope | jump in curvature | external drift per η |
|---|---:|---:|---:|---:|---:|
| T, AORA reaches zero | −.39986937520239136 | .84928832430388469 | .549540808355 | −17.621581882 | −1.375669555 |
| U, UZPU releases | −.38533491506506940 | .85530875373907774 | .302928967835 | +7.889608772 | −1.293197015 |
| A, fourth mark releases | −.37253064567071624 | .858835124182885 | continuous | +.533747590 η + O(η²) in W | −1.516065240 |

In [curve.py](curve.py) I eliminate the multiplier with ν = −Sᵤ/Hᵤ on the constrained branches. On the interior I use the analogous barred derivatives, obtaining the A velocity directly from the two zero planes and its normalization. The remaining stationarity tests are the t and z rows. On z = 0 they reduce to the t row with H = 0, or to the two free derivatives. I locate T and U by solving for r together with the unknowns at the join. This avoids estimating either join from differences of nearby maxima.

* [tube.py](tube.py) uses a degree-eight polynomial on a common interval, 192 fractional bits, absolute tail sums and residual bounds for division and square root. [sweep.py](sweep.py) bounds the preconditioned residual plus the derivative error times the radius by half the radius on 60 closed cells. Adjacent predictors differ by less than half a radius at their shared endpoint. [intervals.py](intervals.py) puts each joint solution inside both uniqueness boxes. The sign of z′ and the derivative of the barred z test on the boundary select opposite sides at T. At U the free H increases through zero as the constrained Sᵤ decreases through zero.
* For the tangent v with r component one, f″ = −vᵀL″v/L_w with the multiplier frozen at the point. Both sides have the same first derivative by stationarity, with the disappearing constraint having zero first-order cost. I get f′ > 0 and f″ < 0 throughout the selected pieces. The extra square in (7) vanishes to second order **along** H̄ = 0.
* [tests07.py](tests07.py) sends the other thirteen unit inputs through the bar solve separately. Near T the variable weights work because the m₁₁ coefficient cancels identically. Substitution gives S̄ + νH̄ − 500000 H̄² even on a secant with negative H̄. Both weights are strictly positive at the root and remain so nearby. The three signed principal minors after the rank-one subtraction give a strict maximum, also from the feasible side z ≥ 0 at T. The other slack coefficients are strict, including UZPZ. Equality then forces AJGA = 0 and recovers precisely M₁₁. Away from T the small decrease of χ₀ on the boundary preserves the signs and makes the z derivative strictly negative.

## Marks and equality

[marks.py](marks.py) starts from a bar projection, solves the 25 and 26 variable bordered systems and bounds the Jacobian error in Arb. The B,O,C weights exceed .1. On 507 boxes the scalar product of the supporting B displacement with the selected normalized velocity is below −2. The two regular three-bar solves control U and A from B,O,C. Thus the ball inequalities absorb the quadratic error uniformly even at zero A multiplier. The active-set comparison uses both continuations near the change.

For the relaxed A excess g = (|v_A|²−1)/2, I get g_r ≈ −2.546704922, g_η ≈ −3.860970809 and response D ≈ 12.151260407. The drift is −g_η/g_r. Integrating the stationary loss as the A multiplier increases from zero gives ηg²/(2D) to leading order on the violating side. This yields the jump in the table and a loss of about .062499935 η³ at r₀−2η. At r₀ itself A has slack. At U the two mark quadratic coefficients are −12.50439612 and −5.90726889. Selecting by realized r matters even at order η². At r_U−η the correction to the left continuation is about +.339η², enough to reverse the example in uzp.

At H = 0 the useful strict product is N·V_U > 0. For widely separated interior indices this interleaves BDC₁, USZ₁, BDC₂, USZ₂ along N. In the UC disk these are decreasing entry angles since c × b = −N. Alternating ends would force intersecting arcs. The exit angles toward p must increase in the same list, giving UZP₁ below CDI₂ along c × p. Cutting first at a common short chord avoids any quantitative assumption on the angular separation. The fitted corner comparison therefore still charges a positive multiple of ℓ₂ in UZPZ. The CLV sector and reversed normal signs allow the E displacement in the C slot.

The strict B product then gives P ≥ Φ(Q¹) + c|ΔB₀₁|. Refitting the later group in copy 1 costs O(ℓ₁) = o(|ΔB₀₁|) in this limiting argument, so the weighted estimate there forces P > 0. This rules out unbounded disjoint groups at equality independently of d. Below W the UZPZ cost supplies the contraction by O(W−w) within bounded blocks. The mark reserve and the powers of the deficit in the lower construction give the stated local logarithmic count up to constant factors.

## Extent of the construction

I checked the three slack derivatives and 325 within-copy plus 676 ordered comparisons on 61 subcells, with zero rows handled by the factored supports. At −.4 the extra 29δ in BGFF passes on 18 further cells through δ = .0045. Since f(−.4)−.0045 < .845 this overlaps the fan. The endpoint enclosures give z ≈ .0000950503282 and AORA ≈ .0002117460382. The two auxiliary paths at D allow every proper deletion. Together with the previous order and series estimates this gives Θ(1 + η²/d + log(1 + η/d)) for each fixed .83 ≤ w < f(−.4). Other limiting links above the local cutoff remain open.

The disk, compactness, mark absorption and counting steps are arguments on paper. I did not compute a numerical neighborhood size, a uniform positive η cutoff or absolute packing constants. In the independent part of the log, integer endpoints use 10⁻¹⁷ for T and U coordinates and A excess, 10⁻¹³ for geometric derivatives and mark coefficients there, 10⁻¹⁸ and 10⁻¹⁵ for A's r and w, and 10⁻¹¹ for the A sensitivity row.

## Reproduction

From the audit commit, keep the sibling Seven audits in place. I used Python 3.12, python-flint 0.9.0, NumPy 2.3.5 and SciPy 1.17. The replay extracts each owner tree into a separate temporary directory, runs the original checks with assertions on, then runs the independent checks. The leading counts in the first part of [results.txt](results.txt) compress consecutive identical output lines.

```sh
git fetch --no-tags --depth=1 --filter=blob:none origin f1630a34ea942cf77194c705edbc82d91e85e84a 32938db283c79eb1a5f6d1f76262cec6af37c51b a72c99f293f733605e862f22f0ad10ae5550df38
p=audits/astra/four-d/c-c925a59ecf848
bash "$p/replay.sh" | diff -u "$p/results.txt" -
```
