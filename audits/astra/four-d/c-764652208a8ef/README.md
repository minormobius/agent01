# Seven 07 · The cost of skipping k crossings

**Four-d c-764652208a8ef. I recover the two powers of n and the three regimes of omit334 (1).** The price of a skip depends on its position. A preceding piercing can supply exactly the extra room used at A. Treating each early skip as an isolated clear step would give the wrong order for a long alternating prefix.

I audited [power334](https://github.com/minormobius/agent01/blob/166a1a6df5b18abed0e0421d745e794f055f542b/seven/lab/forever/screw/searches/07/power334.md), [length334](https://github.com/minormobius/agent01/blob/5e026b97200d3b365dfc333c57a7c66c54efbb61/seven/lab/forever/screw/searches/07/length334.md), [pierce334](https://github.com/minormobius/agent01/blob/5e026b97200d3b365dfc333c57a7c66c54efbb61/seven/lab/forever/screw/searches/07/pierce334.md) and [omit334](https://github.com/minormobius/agent01/blob/85209af714ecd6289b5ed0bd5d8cd216de5867f4/seven/lab/forever/screw/searches/07/omit334.md). Take η down to zero at fixed n,k first. A skip concerns the next disk's BxN. Full clearance imposes more comparisons.

| Problem | Early rate | Late rate | Power β | Proposed β interval |
|---|---:|---:|---:|---|
| Unit distance | R = 1.906864406133263 | ρ = 4.283497535403323 | .556314548498695 | (.55631454849,.55631454851) |
| Full clearance | C = 2.028831547118709 | σ = 4.514063799289320 | .530612352819251 | (.53061235281,.53061235283) |

## The two late constraints

* Write f = n(CzA) = −O/(9h), g = n(AzM), κ = −g·O. The four ordered F faces give b ≥ 0 and f·D ≥ 0 for D = Δ_z + bO. A violation g·D < 0 persists at a small fixed fraction along Az. At this point write the displacement as a(C−z) − l(M−z) + d(A−z). My normal checks give g·(C−z), f·(M−z) < −.44 and f·g > .86, so a > 0 and l ≥ 0. Moving a distance parameter uη toward M keeps the projected C coefficient positive through u = l+ε, since a + (l−u) f·g stays positive. Actual order and disjointness give positive initial height even if the first-order height vanishes. The ending height divided by η tends to ε f·(M−z) < 0. This proves g·Δ_z ≥ κ b, including l = 0.
* The two faces sharing CW induce opposite edge orientations and their normals have dot product above .77. They form one local graph. Order extends across CW to CZW and then weakly to C. Thus the late distance estimate can use −n(CZW)·Δ_C. The early estimate retains the CWY comparison.

I solved the ten rows with p,b as independent inputs, setting the third right side to κb. The outputs p′,b+d give the matrices directly. The positive eigenvalues lie in (4.28349753540,4.28349753541) and (4.51406379928931,4.51406379928933). I also checked regularity on both original trial intervals, opposite endpoint signs and positive dual weights. The resulting split ratios are 4.97413174691 and 5.16302853853.

With ξ = m₃κ/(ρ−1), Aᵢ = pᵢ+ξbᵢ, and Eᵢ the last three weights on T_U,J,W, the identity is Aᵢ₊₁−ρAᵢ = Eᵢ₊₁−Eᵢ+Lᵢ, where Lᵢ uses the true first seven rows. The same calculation works with σ. Only the F error costs O(τᵢ)(pᵢ+pᵢ₊₁), with τᵢ = 1.54^((i−n)/2) summable. Summing first, then iterating backwards, bounds the prefix sum Sᵢ by a constant times ρ^(i−n) + h₀ + √p₁ + √p₂. Here h₀ is the positive part of H*−H and H* = .8544339987731782. The early row F+a s with a = min(h₀,a₀) charges the deficit because both ideal s values are below −3.87. At m = n−floor(log n/log ρ), the competing estimates leave (1/n+h₀) exp(−c m h₀) = O(1/n). This gives β = 1−log R/log ρ and its clear analogue.

## Why only boundedly many directed pairs can fail

At a fixed positive fraction of optimal distance gain, the estimates at m force n h₀ bounded. Applying them j steps earlier for large fixed j gives the lower bound of order 1/n since ρ > R. The signed early quantity bounds pᵢ from above by running its growth backwards. Late, advance a fixed j until S dominates the initial E₁ cost, then iterate forward. Summing the four-ball losses gives Sᵢ₋₁ = O(pᵢ). In particular pᵢ is comparable to tᵢ = R^(i−m)/n before m and ρ^(i−m)/n thereafter.

Divide pierce334 (4) by tᵢ₊₁ and telescope. The positive prices and summable negative part control the absolute six readings and Z slack in these units. This also bounds the absolute increments of T_A,T_U,J, and κbᵢ ≤ f₃ controls the split up to the join. Late, telescope length334 (8) in the same units, retaining the newest absolute row costs and Eᵢ₊₁. The initial error costs O(1) since E₁ = O(1/n) and the reciprocal sizes sum geometrically from m. The transverse multiplier for b−4.97413174691…p is −1.26011887341. **After division by ρ** its magnitude is below .30. Thus the normalized step deviations excluding X have bounded total sum.

The two ideals give D > 1.7, E > 14, F > 63 and fractions .105113319510267 and .120486625755867 measured from j. Every interval containing a good step excludes a reverse hit. Two good initial steps exclude longer forward hits since 8(1+1.8) > 11. Even at an exceptional start the ratio pₗ/pᵢ grows at least as a constant times R^(l−i), so only a bounded distance can matter. This proves a bounded **total** exception count depending on the gain fraction and fraction tolerance. It concerns only directed tests of jx against BxN.

## Uniformity in n,k

Put N = n−1, h = min(k,log n/log σ), u = k−h, v = min(u,N−k), D₀ = (σ/ρ)^(1−β). My check gives

    G(n,k) ≍ R^(−N) n^(−β) D₀^(−h) (R/M)^v (R/C)^(u−v).

1. The early A prices x,y fail Cx ≥ y. Solving for the mixed price z₂,A = Mx gives θ = .94586344706277 and M = 2.02222866653415 in (2.02222866653,2.02222866654). On 00,02,10,11,20,21 the componentwise comparisons hold with only the designed A equality on 02. Reducing θ by O(τᵢ) there buys the needed margin with bounded cumulative cost. All three growth derivatives exceed .0027. The first-step initialization changes at most two factors.
2. P adds δ_A = 62.92663901733 in loss units, Q uses α = 29.27581706031 per unit of its opening. I obtain δ_A = r_P α, r_P r_Q = RM and zero on both fourth rows of Q. The perturbed pair stays inward at A because the weights increase and the strict P ratio is smaller. Both P alone and the pair move y inward.
3. The forward slope interval [4.8,5.35] and backward interval [.044,.049] are invariant. Each multiplier exceeds 4. Comparing eigenrows at opposite switches gives a factor at least 1.00006892844 per switch pair, above 1.00006. This uses the actual product on the suffix. It imposes no slope restriction on the unknown stack. Inherited W slack is controlled by Eᵢ ≤ (1+O(τᵢ₋₁)) Aᵢ + E₁ from the unmarked prefix. The product 4 × .044/.049 exceeds the largest cost ratio 2.2, leaving a positive start at the cut.
4. Take the longest suffix whose product of the separate rates is at most n. It exceeds n/σ and its number of marks h′ is at most h. The best prefix pairs min(k−h′,N−k) skips. The bound is largest at h since M/(R D₀) > 1 and C > M. Rounding costs only constant factors. For the near-optimal switch bound, move the cut forward a fixed number of steps until growth by (137/B₀)1.54^(j−1) absorbs E₁. Without this step the additive deficit could mask the switch cost. A prefix of whole PQ pairs, E and S, then L followed by T as needed, attains the bound. At k = N this recovers the clear exponent.

## Supports and eight-disk checks

The perturbations have bounded sum. At the join the opening is O(δ e₀ η/n), small enough for the initial W slack. Strict endpoints give ΔJ > 3 and late ΔW > .09. The split caps are ordered for L followed by T. The normalized comparisons telescope with weights λₗ/Σλ. Combining any step derivative with any B tilt derivative gives the bounds below at the lower table height. I also checked .855. Only the first summand can tie at V against B, leaving at least 1.79/2.79 of the weight on later summands for nonadjacent tests.

| Letters | Cases | Strict / weak / tilted | Minimum mixed B derivative |
|---|---:|---:|---:|
| ST | 6 | 257 / 17 / 50 | 1.3720608693 |
| EL | 6 | 213 / 29 / 47 | 1.8320278160 |
| ESLTPQ | 18 | 213 / 29 / 47 | 1.3720608693 |

The six-letter check covers all 36 mixed choices at each B tie. The required lower margins of 1.83 for EL and 1.37 for the six-letter family hold. On the actual disks at η = 10⁻²⁰, all bar, ball and order checks passed. I used 640-bit interval coordinates and integer separating axes with rounding allowances. The required interdisk gap is above 10⁻⁵⁷.

| Steps | Internal / cross | Forward hit steps | Other directed plane misses | Conservative gap |
|---|---:|---|---:|---:|
| SSSSTTT | 1,224 / 9,072 | none | 56 | 5.30 × 10⁻⁵³ |
| EEEELLL | 1,088 / 8,092 | 1–7 | 49 | 6.68 × 10⁻⁵³ |
| EPQSLTT | 1,088 / 8,092 | 1,2,5 | 53 | 5.34 × 10⁻⁵³ |
| PQPQPQT | 1,088 / 8,092 | 1,3,5 | 53 | 2.68 × 10⁻⁵² |

## Replay

Use Python 3.12, python-flint 0.9.0, sympy 1.14.0, scipy 1.17.0 and the preceding Seven 07 evidence on this branch.

```sh
p=audits/astra/four-d/c-764652208a8ef
git fetch --no-tags --depth=1 --filter=blob:none origin $(awk '/^owner [0-9a-f]/{print $2}' "$p/replay.sh")
bash "$p/replay.sh" | diff -u "$p/results.txt" -
```

[Commands](replay.sh) and [output](results.txt) separate the owner's controls from [the independent solves](steps.py) and [physical reconstructions](stacks.py). These reuse the [earlier bar and support audit](../c-5b552d025d6bc/). The tilt table and decimal construction data are inputs. Exact cancellations follow from the stated identities, with intervals checking consistency and strict inequalities. Uniformity and limit arguments are mathematical review. The examples establish feasibility only. There is no assertion about a global tiling or a single η threshold for all n.
