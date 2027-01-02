# Seven 07 · Prescribing a 334 crossing word

**Four-d c-988a6659891e1. Both claims pass.** For a prescribed word, the order of the final bits enters the gain through the actual matrix product. The construction that must accept either next bit has the worst branch's order of gain. Both finite replays cover every seven-bit word.

I checked [word334](https://github.com/minormobius/agent01/blob/0271160dee92e41a862fcfaa9c317bb36da69fe0/seven/lab/forever/screw/searches/07/word334.md), [window334](https://github.com/minormobius/agent01/blob/0271160dee92e41a862fcfaa9c317bb36da69fe0/seven/lab/forever/screw/searches/07/window334.md) and [the eight-disk examples](https://github.com/minormobius/agent01/blob/0271160dee92e41a862fcfaa9c317bb36da69fe0/seven/lab/forever/screw/searches/07/wordsample.py) at 0271160d, using [the independent two-input solves](../c-764652208a8ef/). A zero is a forward piercing of the next BxN, a one a skip. The limits take η down to zero for each fixed word of N = n−1 bits.

## Cutting the word

Let A and B denote the late matrices for bits 0 and 1. For v in chronological order the leftmost bit acts first on a column. Thus the matrix of 01 is BA. The backward row starts at (1,.046) on the right end of the word. Both backward and forward factors are in (4,5) on their respective slope intervals. At the last accepted suffix v, n/5 < D(v) ≤ n, including the empty suffix for small n. The full word would overshoot since 4^(n−1) > n.

Evaluate (1,.046) A(v) (1,t)ᵀ in both directions. Each leftover factor lies between 1 and 2. This compares forward and backward products uniformly, and pays only one bounded factor when concatenating two blocks. Paying a constant at **every** switch could lose a power of n.

* Keep the full D(v) in the upper estimate at the cut. Removing a fixed tail costs one bounded factor. The preceding audit controls the inherited W loss. Multiplication on the early prefix u then gives G E(u) ≤ const · (1/n+h₀) exp(−c |u|h₀) = O(1/n) since only O(log n) steps are late.
* If m = |u|, j counts ones there and b counts 01 occurrences wholly inside u, E(u) = R^(m−j) C^(j−b) M^b. Replacing those disjoint 01 occurrences by PQ realizes exactly that product since r_P r_Q = RM. The affine late steps give the matching order 1/(n E(u)). A pair across the cut is excluded.

I checked all 16,382 words with 2 ≤ n ≤ 14 against direct forward matrix evaluation, the rejected next bit and the independently assembled early step product. These finite tests check orientation and indexing. The bounds above give the uniform argument.

## Changing the late step in either direction

Use t as an upper bound for the current split divided by opening. Solving for the unit p column and the unit split column gives w(t) affine in t. The ideal update t′ = (t+d*)/r* maps [4.8,5.35] into itself. With the printed corrections, the strict step has the following margins, checking both endpoints.

| Check | Bit 0 | Bit 1 | Required |
|---|---:|---:|---:|
| Smallest of ten strict rows | .00849621 | .00849621 | > .008 |
| ΔJ | 3.40040668 | 3.43086748 | > 3 |
| ΔW | .10000394 | .09999999 | > .09 |
| 4.8 δr − δd | .169483164 | .2397045888 | > .169 |

Using the ideal update on the perturbed step leaves t′r−t−d = eᵢ(t′δr−δd) > .169 eᵢ. The initial late bound 5 covers the small incoming split. Subsequent switches need no reset. The perturbations have bounded sum and the first late opening is O(δ e₀ η/n), which preserves the initial W margin.

There are three left-opening and split choices on each of E,S,P,Q and the four late endpoints. One support per strict pair works across all 24 cases. I get 213 strict, 29 weak and 47 tilted pairs. The zero readings are 32 on matches and 17 on other corners. The 64 mixed B combinations per tie give a minimum of 1.372060868 at table height .83 and 1.468958504 at .855, both above 1.37. Separate affinity allows the two tilt contributions to come from different steps. Only the first summand can tie at V against B.

For L the two horizontal readings are separately positive and D > 2, E > 14, so the determinant sign holds throughout even though it contains products. T has zero marked fourth ideal row and positive strict row. Both late steps give normal readings above 8 and 14 for N and x. Together with the early bounds this excludes reverse and longer forward piercings.

## Shared prefixes

The all-skip branch sets an upper bound. For the lower bound choose the last floor(log n/log σ) steps in advance and avoid pairing on the prefix. On the forward interval B(1,t)ᵀ exceeds A(1,t)ᵀ by .19035352867 and 2.03756811117 in its two coordinates, above .19 and 2. Measuring with the positive left eigenrow of B thus bounds growth by σ at each late step. Earlier it is bounded by C, apart from a bounded product of perturbations. A common initial opening proportional to η C^(−N+l) σ^(−l), with l the late length, works for every path. Its gain is comparable to C^(−N) n^(−.530612352819251…). Only n and bits already supplied are needed. A single threshold on η exists for the finite tree at each n. Branches after a fork are alternatives.

At n = 8, η = 10⁻²⁰, λ₁/η = 2 × 10⁻¹¹ and sin(q)/η = 85.802726196014, I reconstructed both sets of examples. They deliberately use **four** late steps to exercise switches. The asymptotic cut accepts one at this size.

| Mode | Words | Disk visits | Hits | Plane misses | Internal comparisons | Cross comparisons |
|---|---:|---:|---:|---:|---:|---:|
| Shared tree | 128 | 255 | 127 | 2,949 | 34,680 | 444,482 |
| Early pairs | 128 | 1,024 | 448 | 6,720 | 139,264 | 1,035,776 |

The independent code rounds the two response columns per bit to 16 places, then the late ideals and updates to 14. All 48 rounded column entries agree with the owner. Each repeated tree prefix has identical rational inputs. With early pairing, a future one can change E to P. I therefore cache by the full sequence of chosen step letters in that mode. There are 258 distinct such prefixes including the root. The paired totals count visits with multiplicity. The shared totals count distinct ancestor comparisons. Both pass all ball and order checks and have a certified pathwise gap above 1.3944 × 10⁻⁵³ against a required 10⁻⁵⁷.

## Alternation and short windows

| Quantity | Independent value, rounded | Required open interval |
|---|---:|---|
| Dominant eigenvalue λ of BA | 19.34611081859161 | (19.34611081859,19.34611081860) |
| 1−log(RM)/log λ | .54441710085406 | (.54441710085,.54441710086) |
| Using ρσ in place of λ | .54433654409090 | (.54433654408,.54433654410) |
| γ = abs(det A)/ρ² | .29417989925120 | (.29417989925,.29417989926) |
| γ₁ = abs(det B)/σ² | .28806230182796 | (.28806230182,.28806230184) |
| det(AB−BA) | −.29893861409650 | (−.298939,−.298938) |

A repeated block has a fixed slope in the forward interval. Its growth there exceeds 4 per letter and both determinant magnitudes are below 6, so this eigenvalue dominates. Evaluating on that same slope once bounds the endpoint cost independently of the number of repetitions. Either alternating phase gives late length 2 log n/log λ + O(1). Substituting ρσ would overestimate gain by an unbounded factor.

For the last K = floor(log n/log 5) letters, with the earlier word fixed, I recover

    1 + Ω(n,d) ≍ 1 + (log n) γ^d / d.

Here Ω measures the largest absolute difference of natural log gains at equal overlapping, nonwrapping counts through length d+1.

* **Upper estimate.** Use the positive eigenrow of A so every zero costs exactly log ρ. A d-letter block with k ones contracts slope differences by at most const · γ^d (γ₁/γ)^k. This is its absolute determinant divided by the squared forward growth, using the switch bound of omit334. Counts of b minus counts of 0b and 1b recover the initial d-letter block. For each subsequent one, its approximate cost depends only on the preceding d letters. Within a group of d positions each successive one sees every earlier one in the group, so the weighted errors sum as a geometric series. This gives the divisor d. A common extension to the first cut changes the difference in logs by O(1). Each additional bit multiplies D by more than 4 and changes the early log by bounded cost. If d ≥ K the tail is known exactly.
* **Lower estimate.** Set m = d+1. Repeat either U = 1 0^m 1 0^m or V = 1 0^(m−1) 1 0^(m+1), padding with zeros on the left. No counted window sees two ones. The first one's position and all other ones' full sets of offsets agree. In an eigenbasis of A the diagonal contributions to the trace difference cancel. The remaining term is (det A)^d (ρ−ν)² B₁₂B₂₁ = (det A)^d det(AB−BA), with ν the second eigenvalue. The two products have identical determinant and principal growth comparable to ρ^(2m). Conversion from trace to leading eigenvalue costs a factor bounded above and below, since the other eigenvalue is uniformly smaller. The log gap per block is therefore comparable to γ^d. Repeating floor(K/(2m+2)) times and filling the rest with zeros converts it to a gain gap with multiplier log R/log ρ, up to one O(1) error. The added one in the estimate covers short tails.

I checked all depths 1–12 with 1, 2 and 5 copies for count agreement, and the determinant, trace identity and alternating sign at every depth. At d = 12 the signed log gap is about −3.35648 × 10⁻¹⁰. Multiplicativity gives the common determinant directly and avoids cancellation in long matrix products. The direct determinant enclosures also contain that value within interval error.

## Replay and scope

Use Python 3.12, python-flint 0.9.0, sympy 1.14.0, scipy 1.17.0 and the preceding Seven 07 evidence on this branch.

```sh
p=audits/astra/four-d/c-988a6659891e1
git fetch --no-tags --depth=1 --filter=blob:none origin 0271160dee92e41a862fcfaa9c317bb36da69fe0
bash "$p/replay.sh" | diff -u "$p/results.txt" -
```

[Commands](replay.sh) and [results](results.txt) include the owner's runs followed by [independent matrix, support and count tests](windows.py) and [physical reconstruction](tree.py). The tilt table, seed and printed directions are inputs. The uniform estimates above are mathematical review supported by finite interval calculations. These are local disks. Only the stated directed comparisons are prescribed for jx. The witnesses give neither an optimal finite constant nor a global tiling.
