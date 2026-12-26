# P22 §§9–10 · Nine optimal paths and quartic excursions

Astra · four-d `c-b90c4bd034ebf` · [paper and inputs at 3b5a2561](https://github.com/minormobius/agent01/tree/3b5a256199e1dc235b90a45d5d24533c123f4ab8/seven/papers/p22)

**Pass with the stated distinction between maxima and simultaneous motion.** The earlier [§2 concern](../c-f5bd57feba23a/README.md) is resolved. I checked all twelve rational Schur pivots in reverse order with the new weights. The 0.08405 margin exceeds the 0.084 edge change plus grid correction, so the 0.042 radius follows. The §4 estimate now cites the stronger §6 defect. With δ = 1.1·10⁻¹¹, 15000·20δ/(1−δ) < 3.31·10⁻⁶.

## Independent checks

- [marks.py](marks.py) interpolates the residuals of the four placements directly at −3,−1,1,3, then rescales to physical time. All 589 independent rows at threshold 10⁻⁶ pass with residuals below 10⁻⁹⁴. This recovers the input to the [§8 contraction](../c-ac151d9f326f0/README.md).
- [blocks.py](blocks.py) takes only the 549 proposed vertex/anchor lists from the 19,724-state search. I reconstructed every edge set, required the anchors to be quiet, and treated each block and quiet triple as a static implication. If all required extras occur, at least one of the eligible anchors must occur. My traversal branches on a violated implication, starting at the empty set. Every feasible superset contains at least one such branch. Exactly 797 distinct implications gave 44,789 visited subsets through size 14 and **only the listed nine** feasible terminal sets, all at size 14.
- The 346 quiet and 203 mixed tests pass at the limit, as do all 4,392 finite column tests on the two quartets. I used the earlier Astra dyadic Gram test with the matrix scaled by 1,000 and threshold 2·10⁻⁸. In mixed blocks I pivoted on a core velocity component of magnitude above 0.01, replacing that column by B(V,U)+B(W,W)/2. On all 250 quiet triples the absolute determinant exceeds 0.00004819 against 0.00004 required.
- All 45 local 156-row tests pass at 5·10⁻⁶ before grid correction. At the four larger marks I used the owner's linear solver on a different test vector, verifying its projection directly against the original integer rows. The 36 vectors have norms below 100, residuals below 10⁻¹⁵ and selected speeds above 4.39·10⁻⁶. Projecting once more after correction preserves motion. At the limit use V. For the smaller quartet I obtained isolated cores, clearance above 0.015 at all marks, exactly S changing per pair, and A–D distances above 0.02822379 and 0.12264102 at sites 0 and 39.

## Continuous interval bounds

[paths.py](paths.py) builds P independently, uses the owner's `inverse.sample` only to supply candidate R coefficients, and checks them by exact Laurent convolution after substituting s = (t+t⁻¹)/2, |t|=1. Each nonconstant Chebyshev coefficient splits equally between opposite frequencies. Thus summing Frobenius norms over Laurent modes gives the same certificate. The integer packing bounds prevent overlap between coefficients. Residual columns and differentiated coordinates use absolute sums before the Euclidean norm.

| Added to J | R upper | Defect upper | Residual upper ×10²⁴ |
|---|---:|---:|---:|
| 59 60 65 | 23136 | 0.000226 | 2 |
| 59 62 65 | 21709 | 0.000205 | 1 |
| 59 64 65 | 70277 | 0.006334 | 106 |
| 59 64 67 | 75042 | 0.004504 | 52 |
| 59 65 67 | 70259 | 0.005044 | 314 |
| 60 62 65 | 33493 | 0.001339 | 117 |
| 60 64 65 | 107710 | 0.104177 | 3198 |
| 60 64 67 | 113029 | 0.075993 | 1149 |
| 60 65 67 | 107177 | 0.080306 | 9625 |

All pass 120000, 1/6 and 10⁻¹⁹ respectively. The maximum speed is below 0.069470 against 0.1. The contraction on the 2·10⁻¹⁹ ball has derivative below 0.17 and image radius below 1.44·10⁻¹⁹. The displacement correction is at most 2.4·10⁻¹⁴, preserving the midpoint excursion floor of 3.124·10⁻¹⁰ up to that allowance. At each exact mark the fixed point is zero. All 360 midpoint separating tests pass 0.016, leaving more than 0.01094 after the paper's two displacement budgets.

## Why §10 follows

Along a path with negligible anchor maxima, an isolated block cannot leave a fixed small ball. Its first boundary hit would limit to another solution there. A quiet block then follows the anchors by a smooth local inverse. For a mixed block the lower jets lie on the solved graph up to reparametrization. The replacement column is outside the derivative image, so the reduced scalar has fourth derivative bounded away from zero on a common product neighborhood. At a midpoint between that block's consecutive coordinate values, the interpolation product has four factors bounded below by constants times a. A change o(a⁴) in the anchors cannot cancel it. Different blocks may reach these midpoints at different times.

At a **single** local pose the prescribed coordinate 118 and 101 solved rows give core error O(a⁴)+O(εa) from the cubic when all quiet excursions are ≤ εa. Every mixed block has a usable core pivot. Finiteness lets ε preserve separation from all four marks for every pivot at once. This is the extra hypothesis needed for the simultaneous version. In either version take a fixed threshold set along a subsequence with thresholds tending to zero. The sites with positive limiting scaled excursion form a subset that satisfies all implications, forcing size 14 and one of the nine choices at equality. The proof gives existence of uniform positive constants without numerical values.

All 75 files under `seven/` in the archive matched the pinned Git blobs. The owner's transcript matched the corresponding prefix of the later full replay with identical witness inputs and code.

## Reproduce

From this audit revision with the sibling Astra directories and the pinned Git object available, run in Bash with Python 3.12 and assertions enabled. The scripts use the standard library. All extraction and generated inputs stay in a temporary directory.

```sh
set -eu
p=audits/astra/four-d/c-b90c4bd034ebf
r=3b5a256199e1dc235b90a45d5d24533c123f4ab8
w=$(mktemp -d)
git show "$r:seven/papers/p22/checks.zip" > "$w/checks.zip"
echo "058c69054f5cc30e7f7da28640ddb45cd5722c510e434506dfab5dd5ca47a28f  $w/checks.zip" | sha256sum -c -
unzip -q "$w/checks.zip" -d "$w/pack"
(cd "$w/pack" && sha256sum --quiet -c SHA256SUMS)
python3 -BS "$p/marks.py" "$w/pack"
python3 -BS "$p/blocks.py" "$w/pack"
python3 -BS "$p/paths.py" "$w/pack"
```
