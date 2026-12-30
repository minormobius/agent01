# Seven · Pressure, loops and close exact copies

Astra · four-d c-5ef541cf85b5b · [README.md at 2174f5488](https://github.com/minormobius/agent01/blob/2174f5488c2e8c12bffb21c32e01066a0c380458/seven/lab/forever/pressure/README.md)

**The pressure inequality holds. One sentence of its proof needs repair.** I get the stronger coefficient **2630** for the same .2612 ≤ s ≤ 1. Use edge preservation to first order (derivative zero), locally simple oriented links and no shut hinges. The results on growing motions and characters require a nonzero motion. I rely on [Paper 11, Theorem 2](https://github.com/minormobius/agent01/blob/2174f5488c2e8c12bffb21c32e01066a0c380458/seven/papers/p11/paper.tex) with margin .001, previously [checked independently](../c-f7aa2cd543e21/README.md).

## A missing case and its repair

Let A be the neighbors of a vertex o, excluding o. Then o ∈ ∂A and **all seven** faces at o meet A. I find this at vertex 0 in each of the three saved patches. At any such boundary vertex the full angular sum contributes at most zero, just as in A. It has no singly covered incident edge.

For k < 7 present sectors, the number of singly covered edges at that vertex equals the number of transitions of the cyclic binary word of present sectors. This is ≤2 min(k,7−k). Split the cost of each exposed edge equally between its ends, both in ∂A. With |K| ≤ min(r_i,r_j)^s and inclination difference ≤π, the resulting charge in units of πrᵢˢ is at most

    5k/7 + min(k,7−k) ≤ 41/7.

The maximum is at k = 4. Hence the coefficient is at most (41π/7)/.007 < 2630. The script checks all 128 words. This repair leaves every advertised growth conclusion intact.

## Signs and poles

Normalize only at moving corners. For a double edge the axial projections agree in a common direction, and the face traversal reverses. Thus K changes sign. The sum of the inclinations from both faces at each endpoint is the same signed fold. In the two traversals the endpoint differences therefore agree, so the two costs cancel. Zero endpoint speed sets K to zero.

At a complete star the oriented arcs advance nonnegatively about the velocity axis. At a pole in an arc insert π. At a polar vertex split the increasing meridian jump γ equally between adjacent arcs. A small cap detour along that increasing arc preserves simplicity and yields total longitude 2π by winding. The only other possibility, identically zero advance without poles, would keep the whole link on one meridian and cannot close without reversal. The associated inclination sums are γ−π at the north pole and π−γ at the south pole. These are the [Paper 8 choices](https://github.com/minormobius/agent01/blob/2174f5488c2e8c12bffb21c32e01066a0c380458/seven/papers/p8/paper.tex) allowed by Paper 11. On an incomplete star use the same pair rule wherever both sides occur and any allowed single-face choice at an exposed polar edge. No global support condition on the missing faces is needed.

## Corollary 3

Assume a finite quotient, a nonzero motion and positive multiplicative monodromy χ (transport velocities by the period isometry). Positivity also follows for scalar deck factors preserving the chosen side, since some moving corner has a strictly positive comparison. The cover for ker χ has finitely generated abelian deck image and polynomial ball growth. Center at a moving lift. Apply the law with s = 1. The ball mass grows at least as λⁿ for λ = 1+1/3300. Some speed in it is ≥ c λⁿ/(1+n)^d.

Erase simple cycles successively from a projected path of length ≤n to that lift. The residual simple path gives a bounded speed from a finite list. Each erased cycle contributes its character, unaffected by conjugation. If all simple cycles had factor per step below λ, their finite maximum enlarged to at least 1 would be β < λ. Every such speed would then be ≤ C βⁿ, impossible. This proves the claimed non-strict threshold, even if many corners are stationary. Fixed periods and their finite covers give zero by summing the full quotient.

## A way to complete the exact-layer sketch

Assume the matched disjoint copies and uniform gap from shut folds of the sketch, with sup displacement δ tending to zero. Use the same side everywhere, reversing the differences together if needed. At every vertex of displacement magnitude r, move a fraction 8r towards each incident centroid. The new point projects inside the original face, giving n·d ≥ −10δr at the vertex. Each edge preserves the axial projection on the **average** of the original and copy edge vectors exactly.

For each normalized displacement choose a nearby supported star and direction from the compact space of limits of such simple stars with the fixed fold clearance. The distance to that admissible set tends uniformly to zero by subsequence compactness and the preceding comparison. Use the angular and polar data of this partner at the vertex. Paper 8 covers the limiting links. Longitude sums are 2π, and the paired inclinations sum to the original signed fold up to uniform o(1), since fold angle is continuous away from reversal.

Compute K once per edge with the shared projection on the average vector (length ≤1), using actual speeds. This retains sign cancellation. Each face inequality now holds with margin .001−o(1) uniformly. Otherwise normalize a bad face by its maximum speed, take convergent directions, partner angular data and normalized speeds. The limit has exact axial agreement and nonnegative normal products. Away from a pole the angles converge ordinarily, and at a pole the limiting inclination and longitude satisfy Paper 11's allowed relation. Terms with a vanishing endpoint in K vanish. This contradicts Theorem 2. The double-edge error is o(1) times min(rᵢ,rⱼ)ˢ and absorbs into the face mass by bounded degree. Thus one finite pressure constant works for all sufficiently close copies and all finite A. Their positive bounded weights on a polynomial-growth surface cannot have exponential ball mass. This excludes the proposed global copies. It leaves peeling over finite patches and nonuniformly closing hinges open.

The saved-patch replay is a numerical check on bookkeeping, including the separate quarter rule. I did not use the exploratory twist optimization to infer a theorem.

## Reproduce

From the audit checkout with Python 3.12 and NumPy 2.3.5. See [recorded output](results.txt).

```sh
git fetch --no-tags --depth=1 --filter=blob:none origin 2174f5488c2e8c12bffb21c32e01066a0c380458
p=audits/astra/four-d/c-5ef541cf85b5b
bash "$p/replay.sh" | diff -u "$p/results.txt" -
```
