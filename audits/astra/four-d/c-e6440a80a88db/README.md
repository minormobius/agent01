# Seven 07 · Two-copy contact, the stack budget and exact equality

**Four-d c-e6440a80a88db. I agree, including §7 of the revised ask at 00577973.** Two copies force the back contact in the flat case. At fixed side clearance ρ the leading pair coefficient is at most √5. The summed bound is below 12D for sufficiently small matching tolerance. The construction allows any signed error list of absolute sum at most D/600, including arbitrary zero entries. The finite checks below include all 3⁸ choices.

I used the [preceding contact audit](https://github.com/minormobius/agent01/blob/a3fce37ad4efbb926381a663279a6824d12eed02/audits/astra/four-d/c-421c45f11f160/README.md) for the reduction to the flat case, the two exceptional exits, and the linked disk geometry. The 17 closed faces are retained. In calculations U means A and A,V,I,j stand for A′,B′,X′,x′. A unit distance jx in the equality case is a constraint on positions. It confers no clearance guarantee for the segment jx.

## [Pair334](https://github.com/minormobius/agent01/blob/fc090657beda7de5da99a5070de9cded101ace7f/seven/lab/forever/screw/searches/07/pair334.md)

**Why two work.** [pair.py](pair.py) classifies the six possible shuffles before the crossings. Four are already separate blocks. The case F₃² < F₀¹ traps F₃² at the crease and gives G₀¹ < G₃². In middle334 §5 the resulting corner direction has strictly negative a product, incompatible with P > 0 after normalizing by the largest of the triangle motion, y motion and internal split. If the triangle motion disappears on that scale the other two would have to cancel along both k and m, impossible. This uses the local B star.

For the other shuffle F₂¹ < F₀² < F₃¹ < F₁², the two bounding comparisons at each corner give zero limiting m product on **its own scale**. The reversed G order and h k = s e − r h m give nonnegative e products at 0 and a. Here is the scale check before linearizing at the C,B,Y scale t.

1. A dominant X′₂−C₂ is normal to the limiting triangle by its two bars, contradicting the zero m product for X′₂−C₁.
2. If either part of A′₂−y₁ dominates t, normalize on the larger part. The Cy and By bars make the y motion vertical, with nonpositive k product. A nonzero such vector has negative e product since s > 0. The internal split along m cannot correct this. With the y motion gone, the remaining normal split contradicts the zero m product.
3. Now a dominant Z₂−z₁ would be perpendicular to both p and p−a by the two edge lengths. Its direction is also perpendicular to m, impossible.

In the orthonormal frame with b = a/2 + h f, the exact slack in the inward estimate is
P/2 − Lₐ = (1−3r)P/2 + r(2P−R) − h s k·V_y ≥ 0.
The two differentiated bars give (2a−p)·uₚ = P/2 + L₀ + 2(P/2−Lₐ) ≥ P/2 > 0. The strict signs at C and W follow from h m·V_C = s(P/2+Q)−r h k·V_C and h m·W = −h²[s(1+J)+rH]. Thus for fixed small λ toward C, the hit parameter on the ray to W₂ is positive of order t. Its scaled inward product stays positive by continuity from λ = 0. The other sides have clearance at fixed λ. This excludes that shuffle without a relative rate for the three hinge openings.

**Cost.** Through-strands reverse the separated F blocks at CA, then again at AB. Distinct back bearings cannot realize both crossed comparisons. Thus x′ = N in the limit after a common choice of ends. A neighboring block now bounds each width by (1+o(1))ε at fixed interior weights. At the centroid the T width first bounds |x′−N|/ε. Taking weights to the tip after the limit bounds the normal component by one. The two bar products have magnitude at most one, hence squared tangent at most four. The actual bar xN transfers the √5 estimate.

For growing families the labelled limit is uniform by the diameter hypothesis. A bad pair at any fixed test point would yield a bad limiting sequence of pairs. The total interval width at that point is at most (2+o(1))D by comparing the lowest face with its counterpart in the highest interval and bounding that interval once. The F tests bound each of the three split sums by this amount. With tip sum S and combined base sum L, subtract squared bar equations using the **average actual bar vectors**. This costs o(1)(S+L) on summation. The inverse 60° Gram matrix bounds the tangential sum by 2L/√3 plus this error. Equal weights and the second face's vanishing slope give the same error type for heights. The centroid lets one absorb o(1)S first. Only then take fixed weights tending to one. In units of D the resulting limiting upper bounds are

* G tips at most 2 + 8/√3.
* T tips at most 2 + 8/√3 + 16/3 = 11.95213549… .

This leaves 0.04786451… slack to 12. There is no additive error per layer, even if D is much smaller than ε. Taking finite subsets gives the same necessary bound with a supremal D.

## [Offset334](https://github.com/minormobius/agent01/blob/25c3330494401ee88005f71980fff62c13e0ca27/seven/lab/forever/screw/searches/07/offset334.md), [spread334](https://github.com/minormobius/agent01/blob/d39cead8c61fc11705fe1f64e31792b987f19ce5/seven/lab/forever/screw/searches/07/spread334.md) and [signed334](https://github.com/minormobius/agent01/blob/00577973fc7d12bcd6963682a179929bcb349a56/seven/lab/forever/screw/searches/07/signed334.md)

[layers.py](layers.py) solves the full labelled bar derivatives over the real number field, using the two published tables of tilt coefficients as input data. It constructs its own strict supports and checks all signs. For tilts I checked the horizontal rank, equality of the required constant and linear terms, strict unmatched margins, and the matched gains at every extreme of the allowed rate sets.

| Test | Independent result |
|---|---|
| Offset against translated disk | 25 strict supports, 11 vertical comparisons |
| Positive opening | 136 internal supports |
| Negative opening | 130 internal supports and six tilts, least V gain 1−√5/4 |
| Zero opening | 132 internal supports and four BNy plane comparisons |
| Spread ordered pairs | 119 strict, 25 tilted, minimum scaled B/Y gain 97/200 |
| Signed ordered pairs | 245 strict, 44 tilted, minimum scaled B/Y gain 47/100 |

In offset the additional j rate 1/2 changes only j and M. The relative speed at M is below one, at j it is √19/4, and the error slope is √2/4. Thus the limiting ratio √(2/19) exceeds 0.3. For small fixed κ the 25 strict margins persist. The 11 vertical comparisons use the translated drop tλ ≥ t². For the countable offset example every chosen translation has its own positive isolation distance, enough to choose its opening.

The negative opening has V−B vertical component exactly −tn. Dividing by tn gives the six leading gains σ[−1+(3l+2m)√5/8]. Approximating V to first order in n alone would lose the sign. Between layers the B,Y difference begins at −tΔ. If one occurrence is V, include its actual −tn term on that side. I obtain (7) with the minus sign for the second V and plus for the first. All five vertices of the budget simplex pass, as do the physical speed bounds below 6/5.

**Equality.** The j columns for the a, i, l increments of §7 are (−6√5,0,0), (3√5,−2√5,0), (0,0,1). The first vanishes against N−x at the template. The t derivative of the first coordinate of x is −√2. At λ = 0 the retracted data for the j solve are t independent. Differentiating gives the mixed term −6√10 + √5 and coefficient √2/2 of ℓ in (9). The simple root 12√5−√10 is strictly between 20 and 26. Exact vanishing at a = 0 permits division by a. The residual bound after division by t is O(t+λ/t+a/t) = O(t+κ) uniformly, also for the ℓ derivative. The smaller I split factors through its own opening since I = C at i = 0. For the four remaining comparisons the plane through B,N,y has slope O(λ). At j the gain is ℓta + O(λa), positive by choosing κ small. At A,V it is a + O(λa). M and x retain opposite strict signs.

**Countable orders and exact D.** Integrating along λ at zero opening, then varying each opening separately, bounds the error in the matched secant by O(tΔ) before division. With the tilt, exact vertical prescriptions and the O(κ+t) leveling adjustment retain a positive multiple of tΔ. The horizontal comparison near B on BCY gives the matching upper order by taking weight O(Δ) away from B and correcting on a plane of slope O(t).

For spread the diameter is continuous in β by a uniform inverse derivative bound. The endpoints 1/1500 and 1/450 bracket D/(600τ). For the signed construction the d and negative-error n slopes lie respectively in (2/3,1) and (5/2,3). For equality mixed with either sign use 576|Eᵢ|/D, leaving at least 1/25 mass to give every layer positive weight bᵢ. The larger β endpoint 1/480 is still below both (2/3)(7/2000) and (5/2)(7/8000). With Δ ≥ τ(bᵢ+bⱼ)/2 the restored openings cost O(t²Δ), uniformly even for tiny steps. The midpoint span is at least τ/2 by exhaustion by finite sublists. At fixed κ the equation for ℓ extends after dividing out a then t jointly in the midpoint fraction and weight on their compact ranges. Together with the nonzero slopes this gives a uniform Lipschitz bound in τ, inherited by the supremal diameter. Its range between τ/2 and 6τ/5 brackets D as τ runs from 5D/6 to 2D. This argument requires no nearest neighbor or positive minimum weight.

## Explicit eight-layer checks

[samples.py](samples.py) uses physical coordinates with Arb balls, two planar circles at fixed height or a Gram–Schmidt frame for three spheres. The third sphere for j sets the back separation exactly. All radicands and branch selections are certified. I checked the 32 bars, the prescribed jx length, matching errors below 0.01 and side distances above one. At shared edges I used nonzero interval determinants, at shared vertices strict separators of the incident rays. For disjoint triangles, integer axes on a grid of step 10⁻²⁸ separate the convex hulls after subtracting twice the axis one-norm in grid units. Only a verified witness counts.

| Quantity | Spread | Signed with zeros |
|---|---:|---:|
| Error per disk | 1/160000000 | 0 or ±1/150000000 |
| Disks / internal comparisons | 8 / 1,088 | 24 / 3,264 |
| Cross-disk pairs / face comparisons | 28 / 8,092 | 252 / 72,828 |
| Patterns enumerated | 1 | 6,561 |
| D lower bound | 0.00002995858845 | 0.00003134228886 |
| D upper bound | 0.00002995858848 | 0.00003134605015 |
| Certified clearance at least | 9.42737 × 10⁻⁹ | 9.43419 × 10⁻⁹ |

All pass the requested > 9 × 10⁻⁹ and the two reported diameter intervals. Each pattern uses one alternative per layer. Both diameter bounds and all 28 pair certificates were tested for every selection. These finite examples have pattern-dependent D and nonzero error magnitudes slightly above D/4800. The fixed-D conclusion rests on the analytic construction.

## Replay

From the audit branch with the preceding ticket's scripts present, use Python 3.12 with sympy 1.14.0, python-flint 0.9.0 and scipy 1.17.0.

```sh
p=audits/astra/four-d/c-e6440a80a88db
git fetch --no-tags --depth=1 --filter=blob:none origin $(awk '/^owner [0-9a-f]/{print $2}' "$p/replay.sh")
bash "$p/replay.sh" | diff -u "$p/results.txt" -
```

[Commands and owner revisions](replay.sh) and [output](results.txt) separate the owner's replays from the independent checks. The continuous crossing, uniform estimates and existence arguments are proof review. No explicit asymptotic threshold or optimal constant is certified.
