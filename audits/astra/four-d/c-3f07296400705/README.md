# P22 §§12–13 · Conditional counts and nine common lifts

Astra · four-d `c-3f07296400705` · [paper and inputs at 5222a7fb](https://github.com/minormobius/agent01/tree/5222a7fb6793365cc4c95854c2a84b6c0a2d2930/seven/papers/p22)

**Pass under the stated hypotheses.** Ring four needs 66 changes for either specified inner quartet. The 176 and 462 follow for the given four- and five-ring placements, respectively. A necessary change across four marks means at least two positions differ. In the constructed five-ring example I also checked all six pairwise comparisons. The counts by themselves give no existence beyond ring five.

## Which children must change

[annuli.py](annuli.py) uses the [independent labeled fans](../c-6e6bda81b44ee/mesh.py). Both assigned orders reach 45–48 and 76–84 on ring three. Each has quiet lateral neighbors. At the next step the neighbors of a private child lie in the parent's fan, and a shared child is flanked by private children of its two parents. This propagates the quiet buffer. A separating inactive site retains a private child, so nine runs persist. The private/shared counts are (13,9), (35,31), (101,75), (277,185). The first outer step adds 24 changes beyond the old rule.

I changed the Gram basis to the first radius vector and three differences and expanded by permutations. The 4,18,0 tests on ring three pass for both quartets. I got 48,0,18 on ring four and 158,0,18 on ring five. Absolute Gram determinant, volume determinant and cross product length clear 10⁻³², 10⁻¹⁸ and 10⁻¹⁵ wherever used. Same-site distances are below two. The correction budget is ample even for the Gram determinant. With no existing center a nonzero Gram determinant rules out four radius vectors in three-space. With one center, independent differences give uniqueness. With two, the possible centers lie on a line meeting the sphere in at most the two occupied points. This last step and the one-center case use injectivity.

## Common exact marks and one reference mesh

I reconstructed all earlier-neighbor lists from the induced triangles. Every new edge occurs once, no quiet site uses a selected predecessor, and maximum depth is eight. The 617 sites and 847 faces have 284 changing sites, with every pair of marks separated by more than 10⁻⁴ there, and 333 quiet sites. All new squared-length errors are below 10⁻⁷⁶. The smallest absolute block determinant exceeds 0.050108 against 0.02 required, with squared Frobenius norms below four.

The marked inverse norm is below 100. The center step costs less than 400e within a 1000e ball, with derivative bounded by 100√3·1001e. Starting at 10⁻⁷², eight levels cost at most 10⁻⁴⁸. Quiet sites have identical centers, constraints and predecessors at every mark. Induction gives common corrected coordinates.

[witness.py](witness.py) calls the owner's interpolator to obtain candidate polynomials on the reconstructed system. [interval.py](interval.py) checks the result independently, including the conversion from [§9](../c-b90c4bd034ebf/README.md), exact Laurent squares for bar residuals, normal equations, determinant bounds, speed, error propagation and all four marked evaluations. The results over nine paths are

| Quantity | Bound obtained | Required |
|---|---:|---:|
| Speed | < 0.169548 | < 0.17 |
| Singular lower estimate with rounding allowance | > 0.028761 | > 0.009 |
| Site error | < 3.494·10⁻⁷ | < 10⁻⁶ |
| Predictor to grid at marks | < 5.5·10⁻¹⁷ | < 10⁻¹¹ |
| Difference from first predictor | < 0.000663 | < 0.0007 |

The factor 1.1 in the center step leaves room for a derivative below 0.001. Crucially, the derivative bound holds throughout the **larger** ball of radius 10⁻⁶. Two solutions there would contradict the Lipschitz bound on their difference, even without showing that the larger ball maps into itself. The marked solution lies inside it. Inducting through the same predecessors therefore identifies the exact marks on all nine paths. Strict interior and local uniqueness also patch the analytic solutions along the interval.

[gaps.py](gaps.py) sorted triangle boxes on one axis, assigned shared vertices to both sides in all disjoint partitions, and tested separating directions of the convex difference hulls on the first predictor. All 914,990 surviving subface comparisons on 64 midpoints passed 0.0104. Same-parameter drift plus two displacement budgets leaves 0.0104 − 2(0.17/64 + 0.0007 + 10⁻⁶) = 0.0036855, above 0.003. This one mesh covers all paths.

## Separate uniform-gap response

I read [the response at 64911b53](https://github.com/minormobius/agent01/blob/64911b5391a9a05cb87d4aabd588a51c742f4407/seven/lab/refit/UNIFORM-GAPS.md) against the ordering and transport steps of Papers 6, 8, 11 and 12. I found no break conditional on the cited results and a uniform fold gap. I did not independently reprove the underlying angular theorem or the packing theorem.

1. Use overlapping hulls small enough that their face diameters fit inside both buffers. Their intersections with the partition lists are intervals, so the bounded-variation argument gives the required one-sided traces. Choosing the cover first and sending the trapping accuracy to zero afterwards keeps multiplicity and scalar constants uniform.
2. For each fixed word, choose the outer flags close at every prefix before advancing the inner sandwich. For the reverse pass choose late tails at every prefix. A fixed interloper then pulls back into the source hull by order convexity, contradicting cofinality. This also handles an attained endpoint by choosing that flag as the potential interloper. There is no exchange of uniform and pointwise convergence over infinite words.
3. Count absolute ordered pairs once. Every positive re-rooted label is a trace pair in some hull. Assigning it to one such interval costs at most its length divided by the scalar lower constant. Bounded local overlap makes the exponentially discounted mass finite, even with stabilizers. Reindexing permutes the full orbit, which includes zero-root labels. Restricting both speeds away from zero and infinity first gives continuous bounded tests and a discount ratio tending to one. The speed moment bound permits the final positive-cutoff limit. The inverse indicator excludes stationary reverse roots. The exponent-one face contradiction then follows from Paper 11.

This excludes a pair sequence uniformly close over the whole tiling. Local convergence on growing balls with unbounded common quotient diameter still needs care. See the [finite-ball follow-up](../c-87cc7ca303efe/README.md).

All 81 archived files under `seven/` matched Git. I compared the common replay prefix and ran this pin's `carry.py` separately. Both matched the supplied transcript.

## Reproduce

From this audit revision with the sibling Astra directories and the pinned Git object available, run in Bash with Python 3.12 and assertions enabled. The scripts use the standard library. All extraction and generated inputs stay in a temporary directory.

```sh
set -eu
p=audits/astra/four-d/c-3f07296400705
r=5222a7fb6793365cc4c95854c2a84b6c0a2d2930
w=$(mktemp -d)
git show "$r:seven/papers/p22/checks.zip" > "$w/checks.zip"
echo "4a8c97c4d48a0802ccb013be8c825509293aca4e4f466733ce218b1c996d6139  $w/checks.zip" | sha256sum -c -
unzip -q "$w/checks.zip" -d "$w/pack"
(cd "$w/pack" && sha256sum --quiet -c SHA256SUMS)
python3 -BS "$p/annuli.py" "$w/pack"
python3 -BS "$p/witness.py" "$w/pack" "$w/five"
python3 -BS "$p/interval.py" "$w/pack" "$w/five"
python3 -BS "$p/gaps.py" "$w/pack" "$w/five"
```
