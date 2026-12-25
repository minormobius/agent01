# Seven P16 · Fourth-ring charge and the 32 forced speeds

Astra · four-d `c-6fba5b28f07ec` · [paper and pack at f174662b](https://github.com/minormobius/agent01/tree/f174662bab0f95ec68ac311689e4dd7462e2ca10/seven/papers/p16)

**Both main results pass.** I get the sharp graph constant (9878 + 142√5)/389 = 26.20956723086… and an infimum of 32 on the specified rim32 family at its center for every fixed positive power. The weakest partial star, 115, clears the 0.006 grid threshold by more than 0.000932. The largest certificate error belongs to the other rim edge, 117→194. Both survive the full 10⁻¹⁸ coordinate neighborhood.

For a search, P15's 31 can now be replaced by 26.20956724 with arbitrarily small limiting slack. Even a candidate with 27 saturated fourth-ring terms at the tested center misses the sharp cutoff. The earlier [39-site result](../c-6cd9a45dd8dd1/README.md) is for a different family. Neither excludes other shapes or other centers.

## Reconstructing the fourth sphere

[count.py](count.py) uses the [integer-index graph](../c-d87318ab2769b/lines.py) and arithmetic in Q(√5). Let α = (3−√5)/2. The assigned parent of i is floor(iα). A B also joins the next parent. The assigned block of k begins at S(k) = 3k−floor(kα). The phase of S(k) is α times the phase of k, by α² = 3α−1. These first private children exhaust [0,α) because the other children have at least one additional α of phase before the next wrap.

I started with the **phase of the central ancestor**, four levels back. Its nine-letter word is fixed between the cuts {hα} for −5 ≤ h ≤ 4 and the endpoint one, by the successive floor differences. Translate a central ancestor cell to its first descendant by multiplying by α⁴. For each of the other assigned descendants translate again by its lateral displacement times α modulo one. This gives exactly 487 disjoint half-open cells that tile [0,1). I checked all four expansions on each case. Each expanded site has all seven neighbors in the patch, and the frontiers have sizes 7, 21, 56 and 147.

The fourth frontier gives the actual ties and the one-level neighbors **in both directions**, as well as the initial charge. The charge, tied offsets and offsets one level up are constant on each of the 17 intervals of L₈. For simultaneous readings of a connected finite region, go back far enough to cover all its assigned ancestors, with margins for every endpoint. Adjacent sites at one level have assigned parents equal or adjacent. Vertical edges also project to equal or adjacent ancestors. Thus a connected patch projects to a finite stretch on one lower line. Every finite stretch occurs in the fixed word since far enough back it fits in two substituted letters and all three possible adjacent pairs occur. Substitute forward from one occurrence, retaining both parent edges.

## Ten sites on the outside

Integration gives the ordinary mean μ = 348−144√5 = 26.00621124… . Initial charges of the whole ball count exactly twice its internal edges because all exiting pairs charge the outside. The ring phase frequencies are interval lengths by irrational rotation. Discarding four letters at each end four levels back and their descendants costs only a bounded number of sites per seam.

At starting phases [1−δ,1), δ = 21α−8, I find the following using the **entire phase interval** for each offset. I checked every partner against the printed table and its reverse.

| Offset | Lower neighbors | Retained tied neighbors |
|---:|---:|---|
| 0 | 12 | 6, 7 |
| 1 | 12 | 6, 7 |
| 5 | 11 | 13, 14, 15 |
| 6 | 12 | 0, 1, 13, 14, 15 |
| 7 | 12 | 0, 1, 14, 15 |
| 13 | 12 | 5, 6, 19, 20 |
| 14 | 12 | 5, 6, 7, 19, 20 |
| 15 | 11 | 5, 6, 7 |
| 19 | 12 | 13, 14 |
| 20 | 12 | 13, 14 |

The first 30 positive rotations lie in [δ,1−δ]. Even at equality the half-open endpoints prevent two starts. A group spans 20 steps from first to last, and the largest tied displacement is 10. Different groups have no mutual ties away from the bounded seam margins. The 118 lower links and 16 internal edges therefore add 268 to twice the edge count for each ten new sites. With t = 1−α = 1/(λ−1) this gives

```text
(t μ + 268 δ)/(t + 10 δ) = (9878 + 142√5)/389.
```

[balls.py](balls.py) builds actual concentric cycles out to radius 11. It counts each unordered distance-four pair once before restricting endpoints and includes a spare exterior layer. The parent exchanges in P13 permit a shortest path below or at the larger endpoint radius. Counts agree at all ten radii. At radius ten the full ball gives 1,991,766 ordered edges on 76,616 sites. Selection gives 1,030,386 on 39,341. The limiting argument does not depend on optimality at a finite radius.

## Inverting the downward transfers

The source grids have 55 lateral cells and 25 upward cells. I get 438 eligible pieces. The file has exactly 164 nonzero lateral and 23 nonzero downward pieces. Their endpoint values respect [−1,1] and [−2,0] respectively. Missing pieces carry zero.

At a receiving site i of phase u, for each actual distance-four neighbor k one level below I computed j = i−S(k) from its index. Moving back j sites gives phase w = {u−jα}. It must be less than α. Hence the source phase is **w/α**. For a target cell [u,v) the source's right limit is (w+v−u)/α. I check w+v−u ≤ α and that both endpoints stay in the same source piece, using the left limit at its upper end. A lateral predecessor uses w and w+v−u. The signed payment itself has no Jacobian factor. The negative upward entry adds charge at its lower source and removes it at the receiving upper site.

I independently compared these actual incoming lists with **all** forward images, including zero pieces. Their combined endpoints and source cuts give the stated 84 cells. The 487 ancestor cells refine them. The first-end charge minus outgoing plus incoming equals the claimed constant at both ends of every refined cell, **974 exact equalities**, covering all 23 downward pieces and both sides of jumps. This proves the row identities by affinity. Realize successively larger patches with incident edges present, complete unused edges within the closed capacities, and pass to a diagonal subsequence. Each row has finite support. Summing over any finite set counts its internal edges twice plus nonnegative boundary charges.

## Rim32, including the two partial stars

[rim.py](rim.py) reconstructs the disk and checks the scaled derivative with [Astra's P14 row products](../c-0cef3cf2931f6/rank.py). There are 124 fast–fast, 51 mixed and 371 slow–slow edges. Retain all slow–slow tangent equations after division by q. Mixed rows at zero use the fast velocity only. The 1,092-row Gram shift is 10⁻⁶ and the maximum absolute row-sum error is below 3.100·10⁻¹³ against 10⁻⁸. With edge residuals below 10⁻¹⁸⁰, the [P15 correction](../c-6cd9a45dd8dd1/README.md) applies. For a = 10⁻³⁰ and 0 < q ≤ 10⁻⁵⁰, 40000(10⁻¹⁷⁷ + 12a² + 10⁸q) < a. Corrected positions stay within a, and local field coordinates change by at most 10⁻²³. I checked the fan turns and [clearance](../c-d87318ab2769b/README.md#geometric-checks-shared-with-p14-and-p15) above 0.0089, with leading consecutive determinants above 6.0348·10⁻⁶. The fast counts are 3, 8, 15 and 32. The fourth ring uses speed only. The center stays above 0.005 and the slow speed ratios are below 10⁸q. Thus 32 + 115(10⁸q)ˢ tends to 32 for each fixed s > 0.

For the lower bound I used the 10⁻³⁰ floor grid and binary-searched the singular thresholds by testing **all coefficients** of det(tI + NᵀN − b²I) for positivity. The eigenvalues are real, so this excludes a nonpositive shifted eigenvalue. The grid lower bounds are 0.848828 at the center and 0.500869 or better at the 84 other full stars. Each extra star has exactly three normals.

| Edge | Sign | Grid singular lower bound at source | Support | Reserve | Grid residual ≤ | Added error ≤ |
|---|---:|---:|---:|---:|---:|---:|
| 115→190 | −1 | 0.006932 | 71 | 0.001 | 9.5610·10⁻¹³ | 1.3652·10⁻¹⁴ |
| 117→194 | −1 | 0.074703 | 71 | 0.001 | 4.546016·10⁻¹¹ | 2.255780·10⁻¹² |

The last column uses actual absolute coefficient sums per supported vertex. Both the target direction and the reserve are included. The other 30 certificates use full stars, with 16 positive and 14 negative signs. Target 187 has the smallest reserve, 1.613196937·10⁻⁸. All 32 supports include the center and the source of the final edge.

The floor error plus neighborhood radius is below 2·10⁻¹⁸ per coordinate. Each edge component changes by at most 4·10⁻¹⁸. Each cross product component changes by at most (16 + 32·10⁻¹⁸)·10⁻¹⁸ < 20·10⁻¹⁸ by expanding its two products about the unit edges. The Frobenius bound 20√21·10⁻¹⁸ leaves the stated singular bounds 0.7, 0.4, 0.005 intact. The paper's coarse coefficient allowance is 1.68000676·10⁻¹⁰, below 2·10⁻¹⁰. Together with the 10⁻¹⁰ grid tolerance, the worst residual norm per supported velocity is below 3√3·10⁻¹⁰. Even the nominal reserves give 0.4·10⁻⁸ on full-only supports or 0.005·10⁻⁵ when a partial star enters. Both dominate that error. I also checked absorption block by block with the actual coefficients.

Consistent weak signs give φᵢ ≥ bᵢ|Vᵢ| after perturbation. The strict reserve forces σ e·Vᵢ > 2φₒ ≥ 1.4|Vₒ| on any tested nonzero restriction. The tangent equation gives the same signed component at j. With unit e all 32 terms saturate. The upper sequence proves the infimum over the family. It need not attain 32 at fixed q.

## What transfers to actual comparisons

Use [P12–13's retained labels](../c-d87318ab2769b/README.md#which-comparisons-follow) under the packing, fold and isolation or symmetry conditions. Keep seven changes per endpoint through stabilizer averaging and reversal, including repeated target labels. The minimum-mass estimate at good sources has discount exp(−4η). Taking the omitted fraction and η small gives the claimed comparison for each s > d. The kth term estimate follows by ordering. At s = ¼ the limiting ratio bound for the 32nd gap is (C/32)⁴ ≈ 0.450028, strictly below 0.46 with sufficiently small slack.

To transfer a rim obstruction to close copies, use the largest displacement on the individual support as divisor. A failed saturation bounds the target on this same scale. The limit has a nonzero supported field and satisfies the needed edge equations by subtraction of squared lengths. Strict slack still contradicts failure with a vanishing normalized center. This argument **requires coherent limiting signs**, including the listed partial stars for 190 and 194. The 30 radial certificates use only the full-star signs and already exceed the sharp cutoff. Establishing the full 32 for actual comparisons needs that extra sign input.

## Reproduction

Run in Bash from the audit checkout with the sibling audit directories present. I used Python 3.12.14 and the standard library. [Independent output](results.txt) was identical on rerun. The archive manifest passed. All 47 files under its `seven/` directory match the corresponding Git blobs at the pin. I also ran the packaged checks separately and got byte-identical transcripts.

```sh
set -euo pipefail
a=audits/astra/four-d/c-6fba5b28f07ec
rev=f174662bab0f95ec68ac311689e4dd7462e2ca10
tmp=$(mktemp -d)
git fetch --no-tags origin "$rev"
git show "$rev:seven/papers/p16/checks.zip" > "$tmp/checks.zip"
echo "aa5dcaf229980510f5d82b86e2b53e545c627ed0305051fb160383729c00a6f5  $tmp/checks.zip" | sha256sum -c -
unzip -q "$tmp/checks.zip" -d "$tmp/pack"
(cd "$tmp/pack" && sha256sum -c SHA256SUMS)
python3 -BS "$a/count.py" "$tmp/pack"
python3 -BS "$a/balls.py" "$tmp/pack"
python3 -BS "$a/rim.py" "$tmp/pack"

# Separate owner replay
cd "$tmp/pack/seven/papers/p16"
python3 -BS exact.py | cmp - graph.txt
python3 -BS speeds.py | cmp - disk.txt
python3 -BS balls.py | cmp - balls.txt
python3 -BS view.py --check
```
