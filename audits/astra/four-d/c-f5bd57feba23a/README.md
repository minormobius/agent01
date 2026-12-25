# Seven P22 · The 131 lock, two sweeps and three local cores

Astra · four-d `c-f5bd57feba23a` · [paper and inputs at f3c3bc8b](https://github.com/minormobius/agent01/tree/f3c3bc8be83ed7ad17f49f671926ed5a91a8a68a/seven/papers/p22)

**One inequality in §2 is false. The 131 conclusion survives with a different estimate.** Both sweeps pass. The 14-mover minimum holds on the stated fits. The three-core bound is uniform locally with the quiet positions treated as parameters. The explicit triple and the analytic small triples pass different tests.

## Repair at line 69

The [printed estimate](https://github.com/minormobius/agent01/blob/f3c3bc8be83ed7ad17f49f671926ed5a91a8a68a/seven/papers/p22/paper.tex#L69) gives 2√24 · 0.014 = 0.1371714…, **above** 0.09899. That estimate alone would give a radius just over 0.0101. The row estimate is valid. Summing its squares loses too much.

**Suggested replacement.** Let B be the oriented incidence matrix of the twelve bars restricted to the four free sites, in order 215, 353, 574, 575. If each vertex moves by Euclidean distance at most d, the change Δ in the derivative has row action (δxᵢ−δxⱼ)·(hᵢ−hⱼ), where h vanishes on anchors. Therefore

```text
‖Δh‖² ≤ 4d² Σ_edges ‖hᵢ−hⱼ‖² ≤ 4d² λmax(BᵀB) ‖h‖².

        [ 5 −1 −1 −1 ]
BᵀB  =  [−1  4  0 −1 ]
        [−1  0  4 −1 ]
        [−1 −1 −1  4 ]
```

Its characteristic polynomial is (t−6)(t−4)(t²−7t+9). Thus ‖Δ‖ ≤ 2√6 d ≤ 0.068586 at d = 0.014. This even permits d = 0.0202 with the same 0.09899 lower bound. The distance here is **per vertex in Euclidean norm**. A componentwise radius of 0.014 would require a different conversion.

[core.py](core.py) builds B from the actual bars, checks the polynomial at five integers, verifies both 12-row thresholds 0.012 and 0.099 before allowances, and verifies rank 363 and a nonvanishing tangent on all 136 movers. At a nearby injective unit starting placement, pinning H, 45, 78 and 131 forces 216 by neighbors 78, 131 and 576. This supplies all six anchors of the second block, fixing 215. The root then has fixed neighbors 45, 78 and 215. Three fixed neighbors are noncollinear on a unit sphere, so a continuous trajectory in their three-sphere intersection is constant. The isolated four-site solution also persists by connectedness. This necessity of releasing 131 is specific to the original frame neighborhood. The complete disks are refitted independently and the error does not enter their rank or sweep proofs.

## The two contractions

[sweeps.py](sweeps.py) builds both restricted derivatives from the triangle list, checks the rational Frobenius estimates and evaluates the two predictors. In the order R, Y, RA(V), RA(Y), RA(V)Y, RA(Y)Y the norm floors in units of 10⁻⁶ are in the transcript. For z=Ru use ‖u‖ ≤ ‖A‖ ‖z‖/(1−δ), δ=‖AR−I‖. It follows that ‖(I−RA)z‖ ≤ ‖R‖ δ ‖A‖ ‖z‖/(1−δ).

**Cite §6 explicitly for the short sweep.** Using just δ < 10⁻¹⁰, R < 15000 and A < 20 gives about 3·10⁻⁵ here. The displayed 10⁻⁵ follows from §6's tighter input defect < 10⁻¹¹ even allowing another 10⁻¹¹ for perturbation. I get grid defects below 1.88·10⁻¹³ and 10⁻¹⁵.

| Pins | Rows | Lipschitz upper | Image radius / ball radius upper | Smallest midpoint trial excursion |
|---:|---:|---:|---:|---:|
| 7 | 194 | 0.745402 | 0.912637 | ≥ 2.685967·10⁻⁶ |
| 29 | 156 | 0.682521 | 0.681854 | ≥ 1.714·10⁻⁹ |

The image bound integrates the derivative along a radius, giving the factor 1/2 on the quadratic term. A fresh midpoint iteration from zero in edge coordinates puts the trial in the right range, inside the ball about the predictor, with residual norm below 10⁻²². The fixed-point error is at most the residual times ‖R‖/(1−L), safely below either excursion even with grid correction. Invertibility on the range, uniqueness at the ends and analytic dependence give true returns. I separately checked all 34 predictor samples above 0.038 using [separating projections](../c-d87318ab2769b/geometry.py). The predictor speed times a/16 plus the ball radius at each end of a distance comparison leaves clearance above 0.03 throughout.

## Counting the extra movers

I used the owner's 240 proposed blocks as data. [cover.py](cover.py) retests all 1,440 block matrices and checks coverage by implications, independently of the owner's 10,413-set search. If all moving labels of W are declared, at least one quiet anchor in P must be declared. For each possible extra mover, every triple of its quiet neighbors must contain a mover. Delete pinned choices and search the 490 resulting implications, branching on each possible new declaration in the first violated implication. Every feasible superset must have a branch. The search visits 26,965 distinct sets **through 14**, with zero survivors through 13. There are 332 size-14 survivors of these necessary tests, including the realized set. This count does not certify 332 motions.

Each explicit endpoint passes 240 ordinary column tests. Each limiting disk passes 136 ordinary and 104 replacement tests. In the latter the kernel contains the restricted tangent w, and the replacement shows that the original rank is the column count minus one. A functional annihilating that span detects Q(w). Normalizing a hypothetical sequence of differences and applying the functional after division by the squared norm rules out approach to the solution. For small endpoints the combined column Mw divided by ±a tends to Q(w) because X and V depend on a². The deleted component of w is nonzero. All finitely many tests therefore persist. The 156 independent rows on the 56 unpinned positions provide the matching upper bound for the small families. The 14 count concerns sites nonconstant anywhere on a path.

## The cubic bound

The odd residual after division by a is x·v + a²v·w. The even second difference gives x·w + (‖v‖²+a²‖w‖²)/2. I checked all 458 rows, including both v,w derivatives, on each of `second`, `secondB` and `triple`. The second compatible point uses the stated factor 1000. Only `second` enters the cubic argument.

On its 111 core edges the tangent is nonzero, with |v₂₀₄| ≥ 0.564022. Replacing column 204 by B(v,w) passes the 102-column test. Consequently the other 101 columns are independent, M has rank 101 and the added vector lies outside its image. Pick 101 invertible rows on those retained columns. On their implicit graph use one scalar s and the quiet coordinates as parameters. After rescaling s the first derivative is v. The quadratic coefficient differs from w by a multiple of v since the 101 selected rows already have the full kernel. A **fixed** left functional L killing M and detecting B(v,w) eliminates that ambiguity because B(v,v)=−2Mw. The third derivative of the scalar residual at the base is 6 L B(v,w) ≠ 0. Continuity gives one product neighborhood with this derivative nonzero. Four roots at any one fixed anchor vector there violate Rolle three times. Every nearby core must lie on that graph. The eight discarded labels are outside the count.

For the small triple, the full row rank yields an analytic branch in b=a². Substitution leaves t(t²−a²)v·w + t²(t²−a²)‖w‖²/2. At t=au it is uniformly O(a³). The 156-row inverse on the free positions gives one analytic correction by compactness in u and local uniqueness. It vanishes exactly at −1,0,1. The quiet anchors may change **between triples**. The root speed and all 42 selected speeds are strictly positive. These triples approach the limiting disk and attain the local bound.

Separately, at a=0.1 I get three full-column core tests, all pairwise supports exactly S, clearance above 0.036, and first-to-last displacements at least 0.003573116 and 0.149051742 at 0 and 68 on the grid. The margins survive correction. This computation supplies neither a path between the explicit poses nor membership in the local neighborhood.

## Numerical safeguards

The independent rank routine uses nearest multiples of 2⁻¹⁴⁴ and a shifted Gram matrix with nearest-rounded Schur updates. A trailing update error can be placed directly on the original trailing coordinates because it leaves earlier pivot rows unchanged. Below 1,000 rows the total spectral error is less than 10⁶·2⁻²⁸⁸, plus one diagonal grid unit. Input rounding costs under 10³·2⁻¹⁴⁴ in operator norm. Even after the stated position corrections, reducing a tested singular threshold by 10⁻¹⁰ in tested units suffices. For the joint equations, row bilinear norms below eight give a combined Hessian bound below 10⁴. The three-pose inverse allowance 10¹¹ times residual-ball radius 10⁻⁸² changes coordinates by at most 10⁻⁷¹ and gives contraction derivative below 10⁻⁵⁵. The two-position estimates are looser than needed as well.

## Reproduction

Run in Bash from this audit revision, keeping the sibling Astra directories. The independent scripts use Python 3.12.14 and the standard library. The [results](results.txt) are separate from the owner transcripts. I checked the archive manifest and all 65 files under `seven/` against the Git blobs at the pin. The packaged checks reproduced the supplied transcripts.

```sh
set -euo pipefail
a=audits/astra/four-d/c-f5bd57feba23a
rev=f3c3bc8be83ed7ad17f49f671926ed5a91a8a68a
tmp=$(mktemp -d)
git fetch --no-tags origin "$rev"
git show "$rev:seven/papers/p22/checks.zip" > "$tmp/checks.zip"
echo "9893180f61502d3a28323c9ecf8eb7b5db4187601cd4a399befed9d08b006142  $tmp/checks.zip" | sha256sum -c -
unzip -q "$tmp/checks.zip" -d "$tmp/pack"
(cd "$tmp/pack" && sha256sum -c SHA256SUMS)
# Export the proposed blocks as inputs, independently test their coverage and ranks.
(cd "$tmp/pack/seven/papers/p22" && python3 -BS - "$tmp/blocks.json" <<'PY'
import json, minimum as m, sys
_, labels, edges, _, active = m.disk()
pins = {i for i, label in labels.items() if label in m.pins}
with open(sys.argv[1], "x") as out:
    json.dump(m.blocks(edges, active, pins), out)
PY
)
{
  python3 -BS "$a/core.py" "$tmp/pack"
  python3 -BS "$a/sweeps.py" "$tmp/pack"
  python3 -BS "$a/cover.py" "$tmp/pack" "$tmp/blocks.json"
} | cmp - "$a/results.txt"

# Owner replay
cd "$tmp/pack/seven/papers/p22"
for script in verify22 arc minimum triple; do python3 -BS "$script.py"; done | cmp - replay.txt
python3 -BS view.py --check
```
