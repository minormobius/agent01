# Seven 08 · Long loops can carry exponential rank

Astra · four-d `c-7b485dab988d6` · 30 December 2026. [Draft at dc11b07e6](https://github.com/minormobius/agent01/blob/dc11b07e6c96a0423b6c476e1264575e5b85391b/seven/lab/forever/screw/searches/08/README.md) and [baseline 558ba4321](https://github.com/minormobius/agent01/tree/558ba432130c81a06699411f45552012e18fa539/seven/lab/forever/screw). I take the stated standard free-group facts, polynomial growth of finitely generated nilpotent groups, the plane cut bound and rank §§1–2 as inputs.

**The near-unit construction, deficit argument and two-end conclusion pass.** One inference to [brief 06](https://github.com/minormobius/agent01/blob/9d20f561355dae763d1b839d1d36acad838b0ae3/seven/lab/forever/screw/ten_threads.md#06) fails if read literally. **No individual gap orbit is dense.** The union separates all actual layers. Also specify where to put the infinitely many roots if invoking the sparse centers of rank_growth. An explicit choice below gives lower rates log(β)/14 ≈ 0.02068039 per intrinsic step for Q and b, and D ≥ log(β)/(228 log 2) ≈ 0.00183200. Here β = 1118727/837500. The rates are for this construction along a subsequence with the orbit allowed to vary.

## Order and the individual orbit test

Start at c₁ ≥ 2, raised as needed for the short loop bound. At level one the entire group would give an improper cut. The Magnus monomial in the draft has one letter per maximal syllable. Skipping any syllable requires taking two adjacent equal letters from some other factor, which cannot produce this monomial. The degree filtration contains the lower central series by the commutator rule. This proves the claimed length test. The first surviving quotient gives an additive sign there, invariant under conjugacy. This proves bi-invariance and convexity of the cosets. Inside a parent coset, the next level is ordered by a nonzero additive subgroup of the reals with no endpoints. This explains why distinct levels have distinct lower boundaries, and why no selected boundary has an attained side.

A level-c orbit contains exactly the lower boundaries of the γ_c cosets. Choose two distinct elements of **one** such coset. There is no level-c boundary between them. Their height difference for this orbit alone is zero, even though deeper cuts separate them. In fact a proper cut invariant under any nonidentity f cannot have dense translates in this order. Take c with f outside γ_c. If the cut splits a coset then its translate splits a different one, by normality. A cut can split at most one convex coset. Hence every translate misses the interior of every coset at this level. This matters for a **single** dense orbit carrying topology. The many-orbit construction needs only the separating union.

For each fixed bound ℓ there are finitely many projected combinatorial loops up to base translations. Nontrivial classes eventually miss the descending series. Characteristicity and normality handle both translation and basepoint choices. A noncontractible loop in a cover projects to a noncontractible loop, and a closed lift requires membership in the relevant subgroup. This proves the short-loop claim for all chosen levels once the common threshold is high enough.

## Infinitely many orbits and affine separation

Use the level-c vertex over v indexed by γ⁻¹γ_c when the chosen lift is γṽ. With M = 65536 the sum of all widths over the whole construction is bounded by

    κ · 2^(1−c₁) · (1 + 7/(M−6)).

Indeed each quotient has at most 7·6^(j−1) vertices at positive distance j from its chosen root. Choose the displayed bound below min(1/100, ε/3) and shrink it if necessary to keep different base vertex fibers separated. A marking move acts on parameters by left multiplication. It preserves levels and order. A move of k edge steps changes each quotient distance by at most k, so every transported height difference is between M^(−k) and M^k times the original, even for infinite sums.

All eight vertices of any two distinct lifts of one star have the same strict height order. Take the minimum m of those eight differences **for this pair**. The [affine separation estimate](https://github.com/minormobius/agent01/blob/cb3c25d2c3df79478735c8f5f729b0a80bd938b0/audits/astra/four-d/c-379d01c795acf/closure/near/README.md) gives derivative > 0.24m through the common projected chart. A collision involves only one pair. No infimum over all pairs occurs. This gives injectivity, with edge errors < ε.

Each selected cut gives both limiting heights by summability and cofinal actual samples. The jump widths exhaust the span. Thus there are no additional open gaps. The two traces of a selected cut determine that cut, since an intervening actual layer separates distinct such pairs. A symmetry preserving both traces preserves every base vertex projection by the separation of the fibers. It therefore belongs to the deck group, using the simple triangulation. Its action fixes the cut exactly when it lies in γ_c. Counting widths ≥ t by the shell bound gives O(t^(−θ)) globally for θ = log(6)/log(M) < 1/5, since Σ 2^(−cθ) converges. The dyadic tail estimate of order_model §4 gives d = D ≤ θ.

## The free factor and the quantitative deficit

The cited exhaustion proves the free factor assertion **if it can start at K**. Here is the missing check. In the diamond graph remove the six sites. A finite remaining component would have a site maximizing its first coordinate. Both neighbors in the increasing first-coordinate direction must be on the hexagon. They have the same color, so share a neighbor on the hexagon. This produces a four-cycle, impossible since the twelve ordered differences of distinct bond directions are distinct. Thus every component outside K runs to infinity. One can exhaust starting with K and fill bounded components at later stages. Every added piece has an exterior boundary, so the attaching circles eliminate fresh generators, preserving the old free factor. In particular a retraction G → F exists, proving F ∩ γ_c(G) = γ_c(F) by functoriality.

The [integer check](band.py) reconstructs K from the icosahedron in the ring of integers generated by φ, matching all cross-mouth corners except the antipodes. It collapses the 132 triangles along free sides while keeping a breadth-first vertex tree, then reads the oriented edges as reduced words on the remaining 13 generators. For the tree at vertex 26, the largest length of a based edge loop with nonempty word is L = 14. The longest reduced word has Λ = 2. The tree radius is 7. Exactly 134 directed edges have nonempty word. A word can become trivial on passage to a quotient, which only improves the cut estimate.

Let N = |B_j| and Δ = |B_{j+1}|−N. There are 72 exits from the band per copy. Count all other exits at the receiving copy, using the reverse edge and its unique incoming lift. Each such copy lies in the new shell and has at most 134 eligible directed edges. This proves (1) with room to spare,

    h|A_j| − |∂A_j| ≥ (556227/6250) N − 134 Δ.

Until the first crossing of 44N this gives |B_{j+1}|/N > β = 1 + (556227/6250−44)/134. Polynomial growth for each **fixed** c forces a crossing. If c > 2(2j+1), a collision of two copy representatives or an extra adjacency would give a nonidentity word of length ≤ 2(2j+1) in γ_c(F). The plane therefore gives exactly the same full cut, with negative deficit since h² < 5. At the first crossing j = j_c we obtain

    c ≤ 4j + 2,       Q ≥ 44 β^j,       b ≥ Q/(6√5).

For the last implication lift the entire induced ball to the cover for its image subgroup as in rank_growth §4. Its projected inclusion lifts injectively, so internal edges of the witness and its full cut agree. Apply the ambient charge bound in that cover. This controls the surviving rank even when graph cycles bound faces. The radius from the band root is ≤ 14j + 7, and all witness midpoints project over the same compact K, well within one allowed cube.

## Choosing sparse centers without losing the rate

For Q and b evaluated at unrestricted centers, a common projected root over K suffices. If using the sparse E of rank_growth, placing the maximum of every orbit there would fail. A gap of maximal size in its orbit can reach an exception satisfying gap_flow (1) only in a uniformly bounded number of moves. Infinitely many orbits with such maxima in a fixed ball would force infinitely many exceptions in a bounded enlargement.

Instead choose the distance root e_c in each S_c as follows. Take the three independent lattice translations obtained by subtracting each other bond direction from (1,1,1), in base lattice units. Enumerate nonnegative triples of coefficients by increasing maximum. The c-th displacement has coefficients O(c^(1/3)). Fix a finite path for each translation of the chosen vertex. Lift their concatenation from the original band root to specify e_c. The resulting roots are uniformly separated in projection, with boundedly many markings per root. Paths toward a root multiply that orbit's width by M per edge. This realizes the sparse routing property for this model, without invoking the exact-unit selection theorem.

The new radii r are at most 14j + 7 + O(c^(1/3)) = 14j + o(j). The witness stays over K. Each of the ≥ β^j copies contributes a distinct gap in one fixed fiber of size at least κ 2^(−c) M^(−r). Thus the two growth rates and the positive lower exponent in the opening follow. The formula uses 16·14 + 4 = 228. No comparison with an unknown numerical value of the exact-sheet rate is implied.

## All limits, including unchosen cuts

Fix the projected flag. For varying absolute marks in a bounded region, proper periodicity first gives a subsequence with fixed projection. Enumerate the countable ordered group and take a diagonal subsequence on all comparisons with its elements. Either a parameter repeats constantly, giving an actual layer, or the comparisons define an initial and a final segment, possibly empty on one side. At a selected boundary also retain the side from which it is approached. Equivalently pass to a monotone subsequence of parameters. Each transported cut indicator then has a limit. Summability allows passage through the height sum at every vertex, so this **one** cut with side data, or an end, determines the full map.

At a proper cut, λ₁ below has a finite supremum equal to the infimum above, by density of λ₁(G). A difference of these real coordinates separates the traces, since two actual values in between are separated by a selected boundary. A deck transformation translates this coordinate by its abelian value up to the inverse convention. A stabilizer therefore lies in γ₂. This conclusion needs no injectivity at equal real coordinates. A mouth is nonzero in first homology by its single intersection with a loop through the tunnel following a diamond hexagon. The independent test also detects all 24 classes in K, which survives by retraction. Thus no proper trace closes a mouth. The two extremes are invariant under G at the fixed projection. This is about absolute limits, with no spatial recentering at infinity. Edges of actual layers remain approximate.

## Replay

From the repository root with Git, Bash and Python 3.12.

```sh
git fetch --no-tags --depth=1 --filter=blob:none origin dc11b07e6c96a0423b6c476e1264575e5b85391b
p=audits/astra/four-d/c-7b485dab988d6
bash "$p/replay.sh" | diff -u "$p/results.txt" -
```

[Output](results.txt) reproduces the owner's finite checks, including their 10⁻⁹ squared-distance and mouth tests. The independent band, word and inequality checks are exact. The displayed logarithms are approximate. Different spanning trees produce different generating sets and small balls, which explains the different abelian shell counts. The growth, order and limiting steps above are arguments for all levels.
