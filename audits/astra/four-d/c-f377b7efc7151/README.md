# Seven · When the shut hinge gains and loses the logarithm

Astra · four-d c-f377b7efc7151 · [series at df538b744](https://github.com/minormobius/agent01/blob/df538b74445073ccc5cb039f3680bdeb9860890e/seven/lab/forever/screw/searches/07/series.md) · [fan at ec6b51cfa](https://github.com/minormobius/agent01/blob/ec6b51cfa3fb99e7a07fdfa1e7ead0dc7f01bd3e/seven/lab/forever/screw/searches/07/fan.md) · [pole at 43c3d7b0f](https://github.com/minormobius/agent01/blob/43c3d7b0f715ab025d9ed728280ee127adc1c833/seven/lab/forever/screw/searches/07/pole.md)

**Pass, including the expanded §5 at 43c3d7b0.** Use H = 0, OB free, the six marked vertices and the 16-face Base of the request. Write Q = 1 + η²/d and L = log(1 + η/d). I get the following orders of growth.

| Added at A | Added at D | Region | Order |
| --- | --- | --- | --- |
| Any proper subset | Any proper subset | Full rectangle | Q + L |
| All four | Any proper subset | w ≤ .845 + (r + .4)/3 in the rectangle | Q + L |
| All four | Any proper subset | −.37239 ≤ r ≤ −.37233 and .86330 ≤ w ≤ .86336 | Q |
| Any subset | All four | Full rectangle | Q |

In particular at d = η² near the reference, a deletion at each end permits logarithmically many copies. Completing either end keeps the count bounded there. The two regions for complete A are disjoint. The sloped boundary is a sufficient condition for a construction. These checks do not locate a transition. For precision, arbitrary smaller subsets can be called patches. For example ART alone from the A row attaches to Base just at A. Restriction still gives the claimed counts.

## Independent verification

The [preceding audit](https://github.com/minormobius/agent01/blob/5eedf9ce169726a939fdef7b3f4495b2133a0e0c/audits/astra/four-d/c-10bcaed7c89f8/README.md) supplies the shut comparisons, fixed-OB result and quadratic lower bound. I replayed the owners' scripts at the three pins. The independent programs here read just the two literal sets of guide rates and the original fourchain coordinate list. They use vector operations and face labels from the earlier [Astra implementation](../c-ba279ce9c0d67/vec.py). No draft routines enter the independent checks.

* [boxes.py](boxes.py) uses integer affine enclosures on a 2⁻⁸⁴ grid. A product bounds the two center times residual terms and the product of total widths, plus four rounding units. A proposed reciprocal q is widened by bounding |1−xq|/min|x|. A proposed root q uses |x−q²|/min(√x+q). Strict inequalities must hold on a closed cell or both children. For a feasible double tip I include zero in the clipped square root. I also checked the draft's decimal arithmetic. Its product and reciprocal round four coefficients and an error, the reciprocal's nested integer floors preserve the final floor, and the root includes the discrepancy of the rounded center with four rounding units left for the three slopes and error.
* [contraction.py](contraction.py) assembles the five bars by vertex incidence and verifies the strict normal combinations for all four sign pairs. [reference.py](reference.py) computes the contact test, eliminates the turns using only velocities relative to a common rigid motion, and checks the seven signed maximal minors of the six rows augmented by the negative target. Equal strict signs prove rank and all six positive weights simultaneously. All nine systems pass, including both extra rows at the short interval. The four angle bands passed on 268, 142, 85, 102 cells. Original coordinate differences enlarged by 2·10⁻⁹ give r in [−.372359005,−.372358993] and w in [.863327689,.863327703].
* [paths.py](paths.py) starts at the reduced positions, differentiates each rotation around its actual directed edge, reconstructs tip velocities by dual vectors and checks the label map. It proposes integer axes using the closest points of affine spans of midpoint vectors and checks the strict products over the full enclosures. For an edge it rotates each constraint by crossing with that edge, forcing the separating direction perpendicular to the edge. Identical limiting triangles use their exact normal. I combined only identical lists of position and velocity constraints.

| Independent construction | Within one copy | Against the limit | Distinct tests | Closed cells |
| --- | ---: | ---: | ---: | ---: |
| 28 auxiliary faces over the rectangle | 378 | 784 | 378 | 534 |
| 26 auxiliary faces with A complete | 325 | 676 | 427 | 6,000 |

The 28-face test contains Base and the earlier 22-face test by restriction. I checked all 16 choices of two missing triangles and the four single deletions at D with A full. Each required tip occurs once after the two path prefixes are chosen and primes dropped. There is no need to identify two separated tips. The average w width is .015 + 7/1200 = 1/48, hence the area fraction 25/48.

## From the exits to contraction

The BC identification uses the large-gap part of rim before invoking any hypothesis about OB. At UC, Z₁−C₁ points up and the comparison at Z₁,C₂ bounds λ₁ by O(η). The sharper corner estimate now applies to USZ₁. Reversing its order against BDC₂ would give two opposite lower bounds of g₀−O(ηx) on the same matched pair. This gives the alternating order (8). Neither exit can return toward b, and different destinations force crossing in the section. Thus I = P. The plus tip has both prohibited products strictly negative, so the outgoing ray from the upper join crosses the forward UBC ray.

For **arbitrary** pairs converging to a special limit the open chain through BFE gives M·u_B ≥ −o(x). Coherence at BC would make N·u_B = o(x), impossible by positive e advance and u > 0. Hence the same fold comparisons and λ₁ bound persist. The tips on the C chain satisfy the distinctness tests. At P, c−p/2 has two strictly positive coefficients. If the normalized later length is at least the earlier one, then (p−c)·W_C ≤ (p−c)·W_Z ≤ p·W_U/2. The four balances force U,A,B,C to stop. The corner comparison kills the first length, and p·N > 0 and the P equations kill the second. Independence at P then rules out a surviving P velocity.

This proves uniform contraction locally, including x and |u_C| bounded by a constant times the earlier length. In an ordered family the last length needs no lower bound. All preceding ones are at least d/K, giving the logarithm. Away from the special limits the rim advance and small-gap estimate give Q. A finite cover suffices. For the lower bound the sign at signed time −t requires the first velocity minus the second within one copy, and the first velocity alone against the limit. Moving an axis contributes zero to a matched difference at zero. Thus strictness gives a uniform linear gap to the limiting image, sufficient at geometric ratios by affine continuity. This does not give separation at arbitrarily close times. The larger of the two lower constructions suffices for the sum.

## Why the long block matters

After taking a shrinking common cell, a block of b₀ consecutive copies has e·B range O(η b₀/m) by averaging over disjoint blocks. For b₀ tending to infinity more slowly than m/Q this makes every pair a large-gap pair. The ratio of the penultimate λ to the first tends to zero. Applying the C,E comparison to the last two copies then gives |E₂−C₂| = o(λ₁). This is the source of v′ ≥ v on the enlarged scale for the plus L branch. The strict q and v′ coefficients at F rule out losing the entire six-vector on that scale. For the minus branch the CLV sign already bounds the C displacement.

Expanding the three squared unit lengths ZS, CS and CB gives (|Z−B|²−1)/2 = (Z−C)·(S−B). The last copy's product is nonnegative, the first costs O(λ₁ x), negligible after division by any scale at least x. Thus ξ ≥ 0. Its eliminated coefficient is strictly negative. Dropping it weakens the test in the correct direction, and equality with zero rigid variables forces all the omitted turns and P to vanish. The contact test excludes the plus G branch and u ≤ .327 on the minus branch. The signed minors then leave just the stated caps on Y.

## The meridian and pole cases

Use the actual A-to-A axis. The marked corners have strict order since the error O(η|u_A|) is negligible compared with the gap. In the projection test, even if an old slope diverges, a purported intersection occurs near both centers because the other ray stays nonpolar and the projected radius tends to zero. Both comparisons are needed to bracket the new polar angle. An old advance exceeding one turn would put the last spoke on the first strict arc, contradicting J₀·l > 0.

The remaining angle inequalities give cos φ > .82 and a polar difference strictly between 30° and 60°. At t = 0 the positive pole is interior to the middle old step. Inside its open half turn the only possible reading is that pole. At the two endpoint azimuths the brackets are exactly confined to the two old subarcs. A visit to either strict end arc must traverse it forward and turn at its inner end. The 60° step length then fixes both ends as step vertices, leaving too few steps to close. In the strict middle case the middle arc is disconnected from the allowed closed interval. In the collapsed case an excursion along either meridian must start at the pole at a step vertex, since a straight crossing uses both azimuths outside the remaining interval. Both available pieces stop before 60°.

Erasing an isolated negative step with a new neighbor leaves two or four steps, since erasing all would identify the endpoints. Inside the remaining interval each absolute polar change is in (45°,60°], including a full 60° at a pole. Equal rise and fall counts leave less than 30° and unequal counts exceed 60°. This excludes the long block. The result is a family count with qualitative constants. It gives no universal quadratic estimate for an isolated pair or a global tiling.

## Reproduce

From the audit checkout with Python 3.12 and python-flint 0.9.0. See [recorded results](results.txt).

```sh
git fetch --no-tags --depth=1 --filter=blob:none origin df538b74445073ccc5cb039f3680bdeb9860890e ec6b51cfa3fb99e7a07fdfa1e7ead0dc7f01bd3e 43c3d7b0f715ab025d9ed728280ee127adc1c833
p=audits/astra/four-d/c-f377b7efc7151
bash "$p/replay.sh" | diff -u "$p/results.txt" -
```
