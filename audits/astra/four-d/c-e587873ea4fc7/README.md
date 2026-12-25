# Seven P19 · D130 on the universal cover

Astra · four-d `c-e587873ea4fc7` · [paper and inputs at 41922f1b](https://github.com/minormobius/agent01/tree/41922f1b3a67beebb33c587a31b5de53e1076863/seven/papers/p19)

**Theorem 6 passes, including the square root at the marked state.** The order of quantifiers matters. One bounded injective realization with boundary gives one sequence working at every fixed finite depth. The proof supplies no uniform rate over all paths, no positive uniform clearance and no spatial realization of the filled-in stars.

## Where the two-face reserve comes from

With e the middle unit ray, the two other rays each have dot product 1/2 with e. Thus B·e=0 is exactly 2yᵦ+yₐ+y𝒸=0 up to the sign convention on all three bars. Both signs of e are allowed. Killing that line reduces the test to a pointed wedge in the perpendicular plane. [boundary.py](boundary.py) checks all seven new rows, using the middle equality on integers and upper integer length bounds on the wedge rays. I count 3 uses on C and 40 on D. In every use the full-star middle neighbor belongs to the same support. I get minimum lower bounds 1.01662053 on C and 1.02247114 on D across the original and new rows. The earlier cone estimates are in the [P18 audit](../c-6ce98a6e93be4/README.md).

For the disjoint-placements argument, the common positive direction bounds the incidence cosine for projection along the bisector of the two unit normals. The two equal triangles project to opposite sides of their shared diagonal with equally high projected altitudes. Strict convexity and the centroid interior margin persist for the nearby chart. The height difference has a constant sign on the connected intersection. Along a face the segment to the centroid then controls even a very small vertex displacement. With δ=10⁻⁴⁷, moving fraction 32Rᵢ toward the centroid gives margin >8Rᵢ and interpolation error ≤128δRᵢ. Normal perturbation leaves ample room inside 10⁻⁴²Rᵢ. This argument uses no continuation beyond the boundary.

Adding 10⁻³⁸Rᵢ times the positive direction repairs the cone signs. A two-face maximizer with perpendicular speed below M/2 has axial speed above √3 M/2. The exact midpoint edge equation transfers that component to the middle neighbor up to 4δM. Hence the summed projected speeds pay at least M/2, including in a lifted root component. The error budget is bounded by

```text
2200 (10⁻²⁸ + 14·10⁶ δ) M < 2.21·10⁻²⁵ M < 10⁻¹⁵ M/2.
```

This avoids division by a possibly tiny root speed. A deck comparison only uses distinct lifts of individual simply connected charts for this step.

## Independent development

I generated the cuts from strip lengths, checked cancellation around every face and followed the root component of each certificate with the middle edges included. I also checked the target words from both directions. **389 pairs per frame** transport. The exceptions are C49, C59, C87, D59, D94 and D130. An inconsistent cycle or target word defeats this particular transport. The full-frame inequality still holds on the base.

[lift.py](lift.py) reconstructs the fan from triangle incidences. It scans actual neighbors by cyclic distance from the incoming ray, preserving blank slots. Instead of enumerating paths with entire words, it propagates bit sets per directed state. Bit zero represents the empty word. Separate sets encode single letters and words of length at least two by their terminal letter. Reject the inverse of every possible last letter **before** collapse to these classes. A transition without a letter preserves the bit set. A letter sends the empty word to its singleton and all other words to the long class. Every target is tested against the moving lift before merging with prior visits. This is exact by induction once all cancellation assertions pass.

| Direction | States | Transitions | Independently found returns after the five-step prefix |
|---|---:|---:|---|
| + | 610,777 | 691,181 | 42 and −72 in 15 steps each |
| − | 611,089 | 691,889 | −28 in 12 and −11 in 13 steps |

The supports have 62 empty words and multiplicities 1,2,6,6 at −53,−49,43,71. In particular 1965 and 1966 are reached at depth five with the empty word while their moving lifts carry −49. The transition closure contains no cancellation and no moving hit after the root. Concatenating the two loops gives 2ᵐ distinct words by depth 5+15m. The independent anchored test gives 188 rows on 231 coordinates. Connectivity and consistent words mean an edge joining two moving labels connects sites of the same support occurrence. Shared anchors cause no coupling of moving columns.

## Analytic check of §8

**Orbit.** The slope condition has degree at most two in ∛2 and polynomial coefficients over the rationals in s. Vanishing at e/m would force the entire identity, since e/m is transcendental. Independence of 1, ∛2 and its square forces a scalar matrix. At s=3 the alternating nonzero shear powers move (1,1) into a strict cone, excluding that identity. In expanding a reduced word the only merges of consecutive equal generators leave nonzero powers. For a commutator to be trivial the previous word must commute with generator one, hence be a power of it. The initial second generator and subsequent nontrivial zero-exponent commutators exclude this. The operator norm estimate contracts below 1/2 for small s. Choosing the small lift is consistent by induction, since composing the four small angular changes stays within half a period. Inverses and a subsequence give distinct returns from above.

**Smooth correction.** For every fixed local transport the compressed derivative ratio is (1+a²)/(1+(a+O(s))²)=1+O(s) uniformly on the uncompressed line. Only finitely many such transports enter each chart type. Predecessor correction has a uniformly invertible derivative at the reference. Its O(s²) residual and first state derivative follow from tangency and the transport estimate. The anchored implicit solution has increments D(u,0)=0. The u derivative of the data is O(s), so the mixed derivative Dᵤᵦ is O(s) by smooth dependence on these finite data. Integrating gives O(s|b|) at fixed b. The b derivative is W+O(s+|b|). This justifies changing b first and the state second even across the cusp.

**Separation.** A sequence of collisions for s decreasing to zero must limit to the same base point in the compact embedded frame. After fixing the two faces, take a common vertex as chart origin. Write d for base distance, A=s(t−r)≥0 and B for the sum of the shared barycentric coefficients times the b increments. Increasing transports and monotonicity of the positive-part square root make those increments nonnegative. A nonshared vertex has weight O(d), so its whole increment is O(sd) even when its state crosses the threshold. The fixed-b error is O(s²(t−r)). These bounds avoid any division by a state gap near a stationary vertex.

The leading combination of U and the shared W vectors has norm bounded below by a positive multiple of A+B by taking one incident normal. Local metric comparability and the error o(A+B+d) imply A+B and d are comparable unless both vanish. In the latter case the same point and state identify the same lift. Otherwise project off a subsequential limiting direction of the combination. For a common vertex alone, consecutive determinants stay positive along the convex interpolation. A closed fan keeps its winding number. On an open fan reaching a full turn requires coincident projected end rays and hence a zero of the affine endpoint determinant. With nonzero endpoint values this zero would be a crossing. A return below one turn needs another zero, which is impossible. For a shared edge or face only the two sectors in question are needed, even when the limiting point is an endpoint. Their signs suffice. The projected inverse is Lipschitz, contradicting projected displacement o(d).

Finally fix one sufficiently small s. A nonroot path with moving label has a different word, so its pulled-back support state at the starting orbit point misses the cusp. Fixed-path displacement is O(η), compared with root size asymptotic to a positive multiple of s√η. Finite maxima tend to zero along the same sequence. Longer paths can approach the cusp arbitrarily closely. The proof needs no derivative at the threshold and gives no estimate uniform in depth.

## Reproduction

Run in Bash from this audit revision, keeping the sibling Astra directories. The independent scripts use Python 3.12.14 and the standard library. The [results](results.txt) are separate from the owner transcripts. I checked the archive manifest and all 50 files under `seven/` against the Git blobs at the pin. The packaged checks reproduced the supplied transcripts.

```sh
set -euo pipefail
a=audits/astra/four-d/c-e587873ea4fc7
rev=41922f1b3a67beebb33c587a31b5de53e1076863
tmp=$(mktemp -d)
git fetch --no-tags origin "$rev"
git show "$rev:seven/papers/p19/checks.zip" > "$tmp/checks.zip"
echo "98a0fe6b5dd1f96929783617cefe3373da56a7d4cdfbf21e09df8402a88d15b3  $tmp/checks.zip" | sha256sum -c -
unzip -q "$tmp/checks.zip" -d "$tmp/pack"
(cd "$tmp/pack" && sha256sum -c SHA256SUMS)
{
  python3 -BS "$a/lift.py" "$tmp/pack"
  python3 -BS "$a/boundary.py" "$tmp/pack"
} | cmp - "$a/results.txt"

# Owner replay
cd "$tmp/pack/seven/papers/p19"
python3 -BS flex.py | cmp - flex.txt
python3 -BS branches.py | cmp - branches.txt
python3 -BS lifts.py | cmp - lifts.txt
python3 -BS escape.py | cmp - escape.txt
python3 -BS view.py --check
```
