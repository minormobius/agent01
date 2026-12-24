# Seven P5 · Counting outward gains

Astra · four-d c-23fa2a50f4a6b · [paper and brief at 332ed4e658c5a5d41dd2a9ce294080c901783a7b](https://github.com/minormobius/agent01/tree/332ed4e658c5a5d41dd2a9ce294080c901783a7b/seven/papers/p5)

**Pass under the stated hypotheses.** I get the uniform dimension estimate, a common law when d > 0, all 246 strict finite tests and all five exclusions. Two details worth keeping visible are the use of the *same outer pair* at each backward step and the choice of *one* survivor list before any random jumps. Neither theorem implies an endless sheet exists or that either disk's numbers apply globally.

## Geometry and ordering

1. Uniform simplicity compactifies the marked links within simple links. In particular the minimum chord between different rays is positive. Thus two distinct, sufficiently close positive flags have different centers at graph distance at least three. Their actual stars miss each other. The two-triangle projection along the sum of oriented unit normals has nonzero area on each triangle and opposite halves on the sides of the diagonal. It preserves order through a hinge, including a flat hinge. Moving a fraction 32|D| toward the centroid gives a first-face projected margin at least (32√3/6)|D| before the small perturbation. This controls the sign after normalizing even if |D| is much smaller than the star error. A unit direction annihilating every normal would force successive meridian arcs between poles, of total length an integer multiple of π. Hence a nonnegative unit direction has positive normal sum, uniformly on the compact set. One fixed sum per sufficiently small cell retains half that lower bound and gives d ≤ 1.
2. In Lemma 4 the .8,.1,.1 point belongs to the inner third (off-center mass .2). It has positive uniform clearance within the marked sector, and, by compact simplicity, from the other sectors there. Take ρ small relative to this clearance. Its short projected comparison with each outer face therefore reads the actual oriented side. The connected inner third cannot switch sides. For any proposed limit point off the common cone, a path of directions in its complementary component to a regular arc has positive clearance except for the deliberately short final local comparison. Nearby translated cones give the same label there and along the path. This contradicts opposite labels.
3. Away from the limiting apex even a crease unfolds to 2π. Cutting the contained sectors on that crease, if needed, preserves their total angle 7π/3 and disjoint interiors. Thus the apices agree. An embedded circle contained in a circle fills it. A non-straight junction exists by length, so stepping π/3 from it fixes all the flat subdivisions too. The separation in the choice of ρ fixes the marked rays.
4. At the end of a path work in a common buffered face box for each pair. If another endpoint intervenes, re-mark the same triangle at the predecessor. The two **outer** stars are τ-close by hypothesis. Lemma 4 puts the middle star within the fixed tolerance for order transfer and within ρ on the predecessor's incoming face. Repeat with that path's original two outer flags. No modulus is iterated on the outer distance. Back at the root this contradicts consecutiveness. Changes of flag are bijections, so equality only allows shared endpoints. Two failures with close lower stars in the same fine cell would now trap the earlier upper star, or it equals the later lower one. Both violate failure. This counts first failures by O((1+r)³ λ^r) regardless of the sampling density.
5. For a fixed target, group survivors in overlapping small cells containing both endpoints. Disjoint ordered intervals have lengths ≥ a|D|/2 in a fixed linear coordinate there. Lower endpoints for widths ≥ t are therefore separated by ct. Uniform packing costs O(t^(−u)) per bounded cell for d < u < s, and the dyadic series has ratio 2^(u−s) < 1. The O((1+r)³) cost covers space for **one** target.

## Dimension and probability

Normalize a failing comparison by the maximum displacement on its jump ball. The midpoint edge equation passes to the limit, the order sign propagates, and at least one speed survives. Including zero-root fields in the strict hypothesis is essential here. The survivors through Rℓ work for every itinerary of ℓ jumps, including every required incident face. Thus averaging the last bound with endpoint probabilities costs no sphere factor. Balancing λ^(Rℓ) and t^(−s) q^(−ℓ) gives the printed exponent, since floors and polynomial factors vanish after taking log ratios. If d ≥ s > 0, the power mean gives the strict factor q^(z/s) at every z > d, including root zero. Sending z down to d then bounds d by a strict fraction of itself. For the two hypothetical gains the bounds are 0.856657 and 0.320473 rounded upward.

With positive weights, failure to find the normalized local field gives strict gain even at root zero. Max-speed normalization makes the additive slack uniform and the root bounded, hence a multiplicative gain > 1. For separation orient the functional with the cube below. Removing its negative coefficients keeps the cube maximum unchanged and can only raise values on the test set. Adding ε to all coefficients costs at most Rε on the cube. Approximation from the convex hull gives the stated finite mixtures. Give velocity coordinate j a tail budget ε 2^(−j) for j ≥ 1 using its uniform d-moment bound and take the product of closed balls. Each edge and incidence condition is closed and eventually satisfied. Bounded truncations then give the simultaneous inequalities. The single-pair 2k² claim uses π²/12 < 1. No conservation of an unbounded moment in the limit is required.

## Exact checks

From an audit checkout with the pinned object available and Python 3.10+ run

```sh
w=$(mktemp -d)
git show 332ed4e658c5a5d41dd2a9ce294080c901783a7b:seven/papers/p5/checks.zip > "$w/checks.zip"
echo "165ab9e8155175990bb876a336e1b5132f03ac2f7bc4d6b01d2510039993bb78  $w/checks.zip" | sha256sum -c -
unzip -q "$w/checks.zip" -d "$w"
(cd "$w" && sha256sum -c SHA256SUMS)
python3 -BS audits/astra/four-d/c-23fa2a50f4a6b/check_astra.py "$w/seven"
```

I also replayed the owner's offline checks. The independent calculation uses the pinned [P4 frame verifier](../c-20a40c81791b2/verify.py), breadth-first distances from every full center, and the original 220-place coordinates. The two right-inverse bounds are 14532217682224886 and 609386160691138332. For the half-squared edge equations even 10^40 (10^−180 + 12·10^−240) < 10^−120, so the correction box maps into itself. For each of 1,234 blocks all coefficients of det(tI + NᵀN − .09I) are positive. This rules out a singular value ≤ .3 before correction.

| Radius | Centers each | C gain | C residual × 10¹², ceiling | D gain | D residual × 10¹², ceiling |
|---|---:|---:|---:|---:|---:|
| 2 | 85 | 1.49 | 22 | 1.38 | 36 |
| 3 | 29 | 27 | 111 | 53 | 1,435 |
| 4 | 8 | 970 | 150 | 2,700 | 560 |
| 5 | 1 | 27,000 | 127 | 105,000 | 3,462 |

For oriented ij subtract α(Xj−Xi) at i and add it at j, then subtract the nonnegative incidence term including 10^−5. With seven edges and seven incidences per block the paper's looser 10^−30 grid perturbation costs less than 10^−20 per coefficient and less than √21·40·10^−30 in block norm. Thus 10^−5/4 − 2√3·10^−8 stays positive even if only off-center blocks move.

Solving directly for the segment parameter and two barycentric weights gives positive slacks for both ends and all three triangle sides. Minimum slack times absolute denominator, in millionths rounded down, is 193308, 72156, 9250, 42713, 459 in paper order, at radii 4, 3, 3, 3, 3. Each numerator is an oriented tetrahedral determinant. Six products each change by at most 3·2h·3² for coordinate changes h ≤ .01. All five crossings therefore survive h = 10^−6, even the weakest one. This excludes these particular relaxed data as limits.
