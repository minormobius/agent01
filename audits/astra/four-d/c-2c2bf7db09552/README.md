# Seven P12 · How fast can the gaps shrink?

Astra · four-d c-2c2bf7db09552 · [source and review pack at e7373e181affafd4e2c3096f6a052848e9c08e0c](https://github.com/minormobius/agent01/tree/e7373e181affafd4e2c3096f6a052848e9c08e0c/seven/papers/p12)

**Correct the measure sentence in Lemma 3. The conditional squeeze, the simultaneous finite-window count and the disk certificates survive.** The numerical tests below check the normalization and disk data independently. The infinite argument needs the analytic checks as well.

## Lemma 3 needs a factor of λ

The [first paragraph of the proof](https://github.com/minormobius/agent01/blob/e7373e181affafd4e2c3096f6a052848e9c08e0c/seven/papers/p12/paper.tex#L131) calls the transition measure-preserving. Let w(A) be the A/B weight on a flag and C(A,B) the directed one-step coefficient. Its row sum is λw(A) and its column sum is w(B). Thus for P(A,B) = C(A,B)/(λw(A)),

```text
Σ_A w(A) P(A,B) = w(B)/λ.
```

For instance a type A child has one incoming coefficient 1. The weighted transition into that child is 1/λ. **Suggested replacement** for the preservation sentence follows.

> The transition probabilities have row sum one. The measure assigning each flag its weight is a left eigenmeasure with eigenvalue 1/λ, since the incoming coefficients sum to the terminal weight. After n steps the incoming weighted sum is therefore λ⁻ⁿ times that weight.

Consequently bₙ(A,g) = λⁿ w(A) Pⁿ(A,Ag) has the two claimed sums. If one used invariance literally the column sum would instead acquire λⁿ, losing the expansion in Theorem 1. With the corrected calculation no numerical constant or hypothesis changes.

I checked the two neighbor types from the boundary construction. The recurrences for counts are A′ = 2A+B and B′ = A+B, since each boundary edge contributes one shared child. With ρ = λ−2 they give outgoing sums λ and λρ and incoming weights 1 and ρ. A diagonal limit with diverging base distance preserves these local equalities and geodesicity of each finite directed path. The half-turn lift really is a bijection on the seven marks for a fixed spatial edge of X, as all its lifts act by the same left multiplication.

For a single terminal vertex Av, sum **all** changes satisfying go = v before bounding the result. The vertex chain forgets the initial mark because all seven have identical child probabilities. The scaled contribution from Ao is at most the scaled sum over all initial vertices, which is w(Av) ≤ 1 by the vertex eigenmeasure identity. Counting the seven terminal marks separately would lose a factor of seven. [weights.py](weights.py) verifies all 1,617 inner-to-outer columns beyond ring 1 and all 15 pairs of rings 1 through 6 in the exact quadratic field. Every tested weighted probability column was w/λ. After rescaling, every column was w.

For a pair x₀ the equality x₀A = x₀B is equivalent to BA⁻¹ lying in its stabilizer K. So average on the **left**. For a fixed element among the first m enumerated, its translation of the product average cancels all but the two end slices in its exponent, with error ≤ 2‖f‖∞/m. This uses commutation and works even with relations or torsion. A common diagonal subsequence exists since the group and labels are countable and each entry is bounded for fixed n. Right changes commute with left multiplication. Finite row, column and vertex sums, plus the closed convex hull of the one-step rows with starting weight attached, survive. Equal target labels still require all their changes in each sum. No invariant probability on the boundary is required.

## Lemma 2 and the cap

I checked against the ordered lists in [P6](../c-79e99ed049cd1/README.md) with the [P8 extension](../c-68903e9a19af0/README.md). The current P8 source contains the regular patch clarification. On a sufficiently small list, varying H from the representative to the actual star loses arbitrarily little in the projection constant by continuity. Take a smaller common positive constant. Bounded variation supplies simultaneous one-sided traces on all finite sets of coordinates in absolute space. At an attained endpoint use the actual value even when the exterior trace differs.

A gap is a split of the actual order into two nonempty sides. A cut can destroy only its own split. If both sides meet one convex piece, they do so cofinally and coinitially there, including any extremal points. Order isomorphism transports these tails. When their image scalar limits differ, an intervening flag would lie in the target interval and pull back to an intervening flag in the original list. The same argument forces any attained image endpoint to correspond to the extremal flag on that side. Equal image root positions force zero weight everywhere for that ordered pair. Retaining these labels allows exact orbit reindexing even on collapses.

Gaps of size ≥ h consume scalar intervals of length ≥ ah/7, with separated left endpoints. Approximating finitely many by actual flags and applying packing for any d < b < s gives a uniform dyadic sum of uˢ per unit ball. The variation at each vertex bounds the number of large trace differences on each prescribed finite patch. Conversely exponential growth in polynomially many spatial balls gives unbounded list sizes. Empty scalar interior by d < 1 supplies distinct splits between successive selected points. Nonapproach of exceptional pairs removes at most a bounded count per ball for one fixed patch and accuracy. Alternatively, isolated actual flags begin gaps except possibly at the last flag, and the actual first trace has trivial stabilizer. Neither case needs a uniform isolation distance.

For fixed t > 0 the capped sum is finite by comparison with t⁻ˢ uˢ times the spatial discount. There is no uniform bound when t and z vary. Take many positive labels in one unit ball and put t below their minimum. Each contributes at least ρ exp(−η). For fixed n and c < cₙ choose R first, then enforce tolerance 1/(2R) on traces. Simultaneous approximation by actual flags passes the 1/R comparison and positivity persists. Taking limits gives u(xg) ≥ c u(x), ruling out a collapse for good labels when c > 0. For 0 < c ≤ 1 the cap satisfies min(1,cˢv) ≥ cˢ min(1,v). The omitted mass is uniformly bounded in t,z because each term is capped and the bounded per-ball count is exponentially discounted.

The corrected incoming identity now gives W ≥ q(W−Cη), with q = exp(−nη) λⁿ cˢ. If q > 1 this bounds W uniformly, a contradiction. This yields λⁿ cₙˢ ≤ 1. For c₁ = 1 it is impossible, and d = 0 forces c₁ = 0 by s ↓ 0. Retention 1/40 gives log(λ)/log(40) in (.2608,.2609). For the fan test restore the B row's weight ρ before taking convex combinations. This retains the argument even with a zero child.

## Corollary 5

The [quarter bound](../c-f7aa2cd543e21/README.md) is available in this revision under the uniform fold gap. Either stabilizer hypothesis of Theorem 1 is still needed. Choose d < s < 1/4 and λ^(−1/s) < b < λ⁻⁴. With small η, a = exp(η)/(λ bˢ) < 1. For a random label weighted by Lm and a change drawn with probabilities bₙ/(λⁿL), the chance of retaining at least bⁿ is ≤ aⁿ by the incoming sum. Markov and a union bound over n ≥ n₀ cost at most 100 a^(n₀)/(1−a). Choose n₀ once to make this less than half.

Only then fix N and patch accuracy. The finite union of bad sets through N has bounded discounted mass, so its probability can also be made less than half. A common good label has over 99% of its conditional mass on strict contractions at every indicated n. The vertex estimate makes this more than .99ρλⁿ different vertices. A single simultaneous approximation preserves all the finitely many strict inequalities, including those coming from collapsed image splits.

The exact sphere size is 7(λⁿ−λ⁻ⁿ)/√5. The fraction exceeds .99(5−√5)/14 > **19.54494787%**. The critical one-step ratio is λ⁻⁴ = .02128623625220818… by direct evaluation. The starting radius is unknown, the pair may change with N, and projected and Euclidean versions can use different pairs. This gives neither a single infinite comparison nor a positive universal retention constant.

## Finite disks

The pinned frame and P12 checkers reproduced both run files. I also checked [the duals independently](disks.py) on the original 220-place coordinates and on the 30-place grid. [Results](results.txt) agree exactly.

| Disk | Center numerators in cyclic order | Positive / 595 | All seven ≥ .022 / 85 | All fans / 85 | Passing fans / 1190 |
| --- | --- | ---: | ---: | ---: | ---: |
| C | 615 371 248 224 563 701 379 | 467 | 6 | 9 | 957 |
| D | 660 437 268 257 594 703 459 | 474 | 10 | 12 | 971 |

* I reconstructed distance layers and oriented links on the first 2,240 triangles. For the whole frames, a different elimination order with largest coordinate minors gives right inverse norm bounds below 1.52e21 and 8.18e15, both within 1e40. The squared edge errors are below 1e−180. With radius 1e−120 the fixed-point map has norm at most 1e40(1e−180 + 12·1e−240) < 1e−120, sufficient by Brouwer.
* Each of the 941 positive certificates uses only internal edges of its declared subset, containing both endpoints and between 2 and 27 of the 29 available vertices. It uses **all seven** incident normals at each active vertex. I evaluated the dual on each supported coordinate vector. The largest residuals rounded up are 7 and 9 trillionths on both coordinate scales. The grid-to-corrected allowance 1e10/1e30 leaves the total below 2e−9. The normal Gram matrices minus .09 I are positive definite and the correction leaves least singular value above .25. By the nonnegative products, Σ φᵢ ≥ Σ |Uᵢ|/4. Thus 8√3·1e−9 is below even the smaller reserve 1e−7.
* For comparisons, normalize on the active subset. A violating pair has nonzero displacement there. The length equations pass to the limit on internal edges and the shared face order gives the normal signs, also on boundary stars. The limiting restriction has maximum speed one. A weak reverse inequality would contradict the strict reserve. Using the maximum on the whole disk could instead leave an identically zero restriction.
* Millionth lower bounds and independent upper and lower bounds at 15 decimal places give identical pass masks. Seven B scores on C and six on D have entries (1,0,1) and equal one exactly. These are correctly excluded. A missing positive witness is inconclusive. Only 21 of 170 centers clear every fan, so these data cannot supply a universal geometry estimate.

## Reproduction

From this audit checkout with the pinned commit available, using Python 3.12 with assertions enabled. No optimizer is needed.

```sh
set -eu
tmp=$(mktemp -d)
git show e7373e181affafd4e2c3096f6a052848e9c08e0c:seven/papers/p12/checks.zip > "$tmp/checks.zip"
unzip -q "$tmp/checks.zip" -d "$tmp/pack"
(cd "$tmp/pack"
 sha256sum -c SHA256SUMS
 python3 -S seven/lab/refit/bridges/complete/verify_full.py > frames.txt
 diff -u seven/lab/refit/bridges/complete/run.txt frames.txt
 python3 -S seven/papers/p12/check.py > edges.txt
 diff -u seven/papers/p12/run.txt edges.txt)
a=audits/astra/four-d/c-2c2bf7db09552
python3 -BS "$a/weights.py" "$tmp/pack" > "$tmp/own"
python3 -BS "$a/disks.py" "$tmp/pack" >> "$tmp/own"
diff -u "$a/results.txt" "$tmp/own"
```

Archive SHA-256 is `362e1118e6322e52a272221be76d70811912732b1a1dceb0fee6efe859cd7d15`. The finite annulus test checks the transition normalization. Claims about infinite lists, the stabilizer alternatives and the choice of scales rest on the arguments above.
