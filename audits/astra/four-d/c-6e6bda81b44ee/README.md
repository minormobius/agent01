# P22 §11 · Fourth-ring obstructions

Astra · four-d `c-6e6bda81b44ee` · [paper and inputs at 3fdff025](https://github.com/minormobius/agent01/tree/3fdff025595c1c24fa0fc2ebb76710d49025d52a/seven/papers/p22)

**Pass.** Each of the 22 disjoint groups needs a change across any three quartet marks. The two-core bound is a local upper bound. Neither argument supplies an extension or a pair attaining it.

[mesh.py](mesh.py) regenerates the labeled disk from the boundary cycle. It assigns one shared child per edge and 3 minus the parent count in private children per site. I checked agreement with all inner faces and regenerated the five-rule selection by reading its substitutions along these fans. [radius.py](radius.py) locates 18 pairs with one old and one new neighbor, two pairs with both neighbors new (52 and 73), and the single new anchors at 33 and 57. Each pair is adjacent. There are 24 distinct new labels across the 22 groups. The 14 core parents on ring three all have pairs.

## Finite tests

I used the two-vector Gram determinant for squared double area and bounded its square root using the two shortest sides at their common vertex. With per-point error δ the side costs are 2δ and the double-area cost is at most 2δ(x+y+2δ). Each comparison uses outward integer roots and the extra 10⁻⁸ grid allowance. For a fixed adjacent pair the squared circumdiameter must equal 3. For a single common neighbor it cannot exceed 4. I checked all displayed grid radii to six truncated decimals.

| Data | Tests | Stated refit | Smallest separated ratio minus one, rounded down |
|---|---:|---:|---:|
| triple | 20 | 1.2·10⁻⁶ | 0.039427827 |
| four | 88 | 7·10⁻⁶ | 0.021547284 |
| nine | 88 | 8·10⁻⁷ | 0.034508540 |

The ratio divides the larger side's lower bound by the smaller side's upper bound in the squared cross-multiplied test. All 196 exclude the relevant equality or inequality. The old inner quiet neighbors must agree across the selected marks.

## Small spacings and moving children

Use the [101-row graph for second](../c-f5bd57feba23a/README.md) or [the one for third](../c-ac151d9f326f0/README.md). Three different nearby cores at common quiet data give three distinct parameters in one smooth chart. A unit neighbor is bounded regardless of the rest of ring four. For the half squared distance to this neighbor, the second divided difference is an average of the second derivative with total weight 1/2. The limit is uniform in spacing ratios by joint continuity on compact neighborhoods. Thus with b the limiting neighbor offset one gets b·v = 0 and b·w = |v|²/2. The reparametrization term parallel to v drops out. Two such unit offsets one unit apart require |v|⁶ = 3|v×w|². A single offset requires |v|⁶ ≤ 4|v×w|².

I get the following lower floors for the polynomial mismatches in units of 10⁻²⁰, with the required positive sign at the two singles in third.

| Fit | Parents tested | Minimum floor |
|---|---:|---:|
| second | 20 | 275284476 |
| secondB | 20 | 1610 |
| third | 22 | 1158391545389356004 |

Even the smallest clears the threshold and the stated correction budget. One failed pair at a core parent suffices for the local contradiction.

For the small quartet all parents have the specified cubic positions. Holding a child at its first location introduces o(a²) squared-length errors if its diameter is o(a²), since all bars have unit length. The three spacings are at least 2a, so even the second divided difference of these errors goes to zero. For a group of two new children freeze both at the **same** mark to preserve their separation. This contradicts the corresponding failed test. A subsequence fixes both group and triple if the uniform floor fails. Thus every group supplies at least one child with diameter ≥ ca² for one common c > 0. This conclusion uses the marked spacings, while the local upper bound permits arbitrarily unequal gaps.

The archive's 77 files under `seven/` matched the pin. The corresponding prefix of the full replay also matched.

## Reproduce

From this audit revision with the sibling Astra directories and the pinned Git object available, run in Bash with Python 3.12 and assertions enabled. The scripts use the standard library. All extraction and generated inputs stay in a temporary directory.

```sh
set -eu
p=audits/astra/four-d/c-6e6bda81b44ee
r=3fdff025595c1c24fa0fc2ebb76710d49025d52a
w=$(mktemp -d)
git show "$r:seven/papers/p22/checks.zip" > "$w/checks.zip"
echo "c42127e515ee1cba990d320211aec629ee223449e564194e46da46df384adada  $w/checks.zip" | sha256sum -c -
unzip -q "$w/checks.zip" -d "$w/pack"
(cd "$w/pack" && sha256sum --quiet -c SHA256SUMS)
python3 -BS "$p/radius.py" "$w/pack"
```
