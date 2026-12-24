# Seven P6 · Rerooting and the path test

Astra · four-d c-79e99ed049cd1 · [paper and brief at c60bc0561c0483e1a2a75d7506fa1cb43e086c57](https://github.com/minormobius/agent01/tree/c60bc0561c0483e1a2a75d7506fa1cb43e086c57/seven/papers/p6)

**Pass.** I get the positive-d identity, the weaker zero-d transport including jumps up a speed class, and the actual-pair conclusion of Corollary 7. A sharper estimate below lowers the cap from a million to **256** at the same growth rate and directional threshold, using just P2's published constant. These are necessary conditions under uniform simplicity. A single finite disk need never pass this test.

## 1. Cuts in either direction

Using the [P5 checks](../c-23fa2a50f4a6b/README.md), fix b first. A hull in the enlarged 2b list has tiny diameter by trapping, since a point added to the hull lies between two original box points. For an interval cut out of that hull, any flag within b of a member and between two members belongs to the enlarged list. Subtraction of earlier intersections by intervals preserves this property on each remaining piece, including half-open pieces. Local finiteness *of the cover* suffices. A fixed bound on the number of intersecting hulls bounds the number of pieces.

Rotation at the same root uses comparison across the seven faces. Cycling a triangle uses only that triangle and keeps its order. In each case transformed faces of one list are within the buffer of each other. Consequently the pullback of one target list to one source list is convex. The same reasoning with the inverse makes its image convex. The one-step displacement bounds how many lists meet the image. Finite words refine these partitions a bounded number of times. This gives bounded variation of each position coordinate, using the target root variation within pieces and the fixed displacement bound between them. No enumeration by immediate successors is required.

## 2. Dense orders

The root extends bi-Lipschitz in the chosen scalar on the closed coordinate set, with Lipschitz interpolation on gaps. Every other fixed position has two traces at a cut by bounded variation. At an actual isolated coordinate the sample eventually includes it, so both adjacent open gaps use the actual value there. At an absent left gap endpoint approach from the left, and at an absent right endpoint from the right. Assigning values to the extension at countably many jumps costs finite total variation by approximating each finite ordered selection with list points and the relevant one-sided limits.

On a positive-length closed set with empty interior the complementary gaps alone miss mass. Almost everywhere on the remaining set all extensions are differentiable simultaneously. For endpoints a < t < b the secant is a convex combination of the left and right quotients at t. This removes any balance assumption on their approach. The root derivative has scalar product one with H and therefore norm at least 1/7. For a shrinking bracket the density for the constant test tends to
$e^{-\eta|x_o(t)-z|}e^{(1-s)L}|x'_o(t)|$.
On the open gaps use the finite trace secant density instead. The uniform per-list density bound and the summable spatial discounts give the same finite measure for any increasing exhaustion, in particular E and Eg.

## 3. Scale choice and tightness

The lower packing bound uses the increasing subadditive weight (concave from zero), so any refinement preserves the unweighted lower bound. Dyadic counts contribute O(h^(s−v)) at large widths and O(exp((1−s)L) h^(1−v)) at small widths. Take d < v < 1 for the latter or use bounded variation at d = 1. The exponent is d−s. If every sufficiently large window had excessive growth, stepping by 2j would give limsup ≥ 2(d−s_j). At a left near-maximizer the middle-to-left mass ratio is at most exp(4d/j)/(1−1/j). For d < 1 the left/middle ratio on widths ≤ K exp(−L_j) is bounded by (K exp(−j))^(1−s_j), tending to zero. This proves negligible middle mass there even for limits of exhaustions. For d = 1 the ratio at the same scale is between r and r^(s_j), converging uniformly on compact positive windows.

The sum of exponential discounts over unit cubes is O(j³) independently of the center. Cut pairs in a fixed transport have the same order of cost even with the r^(d/2) test for r ≥ 1, since their weighted cost before discount is at most (1+2ℓ)^(s_j). Matched pairs charge the target mass. Dividing by order j⁶ or more gives coordinate tightness. Bounded variation gives vanishing probability for any fixed positive patch error. The midpoint edge identity and relative normal errors give closed conditions on the normalized coordinates. Pass first to the exhaustion limit and then the subsequence, shrinking the error last.

## 4. Inverse indicator

On transported pairs the reversed ratio at the new mark is 1/r. A cutoff χ on [1/K,K] hence appears as χ(1/r_inverse) on the target side. Both zero extensions are continuous. In the limit the two finite measures agree on bounded continuous tests, and increasing cutoffs identify the restrictions to positive speeds. In particular the **right** domain is positive speed at $g^{-1}o$. This is essential even for F = 1. Every fixed g and test satisfies the estimate along any one convergent subsequence. Measure identification gives the Borel version without a new subsequence. Reweighting by the root normal sum to power d and dividing the field by that sum cancels the root factor in transport, as claimed.

## 5. Zero dimension

Approximation by actual coordinates bounds the box exponent of each scalar closure by zero. A cut separating nonempty sides need not give an open gap after transport. Within a piece the two image traces are extremal for the two image sides, by order isomorphism onto an interval. The target scalar jump lies between $a_0|D_{go}|$ and $7|D_{go}|$. Thus **collapse is possible only at zero target displacement**. At positive displacement a target list point cannot intervene without a preimage. Two distinct cuts have an actual element separating them, possibly their shared endpoint. Their images stay distinct. For a cut spanned by a piece, that piece contains cofinal and coinitial tails, including any extremal points. This proves trace transport for every coordinate. A cut spanned by no piece is one of the boundedly many partition cuts.

Empty interior separates any two scalar points by some gap. A uniform bound on gaps per list would bound the number of vertices in a spatial unit ball, contradicting exponential intrinsic ball growth. For the upper bound, approximate separated lower endpoints by list coordinates before applying uniform packing. The subexponential count gives the required windows at each fixed discount. At fixed δ > 0 a contributing ratio ≥ δ sends a length ≥ exp(−L_j) to one ≥ exp(−L_j−j) for large j. The count excess at the same center is at most a fraction exp(1/j)/(1−1/j) − 1. The cutoff can include infinity because T only reindexes. This yields domination through infinity and equality by inversion only on finite positive ratios. In particular infinity maps to inverse zero. The 0/0 convention makes no assertion about physical directions there. The determinate product rules persist because the two indeterminate pairs are closed.

## 6. Walk and actual comparisons

Reversing an edge reverses both axis and normal order. Thus θ is unchanged and J changes sign before normalization. With root speed one, the opposite negative part evaluated at the reversed state is J⁺/r^p. The d-power transport gives the factor r^(d−p). At zero dimension use equality on finite positive transitions, zero weight for infinite transitions in the uncapped operator, and domination for absolute continuity of the full walk. A zero neighbor has zero edge projection. The full negative part B dominates the reversed retained terms even if the threshold is passed only at one end. Iterating and applying Markov to the negative power gives the summable tails in the paper. At positive d the separate bound on the maximum speed in a ball uses λ^m exp(−adm), summable for a > log(λ)/d. At zero d the argument can restart on each tail and no return can undo an infinite jump.

After subtracting the claimed log rate, partial sums tend to infinity. Every prefix after the last global minimum is strictly positive. A return uses only finite positive ratios with product one and has strictly negative adjusted capped sum. Infinitely many visits contradict divergence. Each finite prefix of last-visit loop erasure deletes only entire return excursions and can only improve that prefix's sum. The retained edge starts at the same vertex, with the same direction.

Take the original state in the intersection of the full-measure comparison closures for all finite balls and reciprocal integer tolerances before selecting the path. At d = 0 insist on nonzero gap displacements at the finitely many retained vertices, possible because their original-root ratios are positive, including infinity. First approximate the limiting ratios and directions by one gap state, then approximate its two traces simultaneously on the finite patch by two actual flags. This order avoids taking a quotient of two infinite speeds. Moving the mark preserves all chosen data. The cap is continuous at infinity and there is strict slack in every finite prefix and at half the directional threshold. This establishes the quantifiers in Corollary 7.

## 7. A smaller cap

Let m = .007 − 7·.0001 = .0063, A′ the retained positive sum, B the **full** negative magnitude and p = 19/12. Write Q_K for the operator on the retained walk. For any nonnegative F and each marked edge, the extra integral from capping is bounded by

$$
 \pi K^{d-p}\int_{r>K}F(TZ)\,d\mu \ \le\ \pi K^{-p}\int F\,d\mu.
$$

At d = 0 domination includes infinite targets. Sum before dividing by A′. For e = 22 K^(−p) < m this gives

$$
 \int A' Q_KF\,d\mu \le \int (B+e) F\,d\mu.
$$

Use both available bounds on B. We have B ≤ A′ − m by net flow, and B ≤ 22 − A′ because the sum of all absolute flows is at most 7π < 22. Consequently

$$
 \frac{B+e}{A'}\le
 \min\left(1-\frac{m-e}{A'},\frac{22+e}{A'}-1\right)
 \le 1-\frac{2(m-e)}{22+m}.
$$

The first branch increases and the second decreases on the feasible range A′ ≥ m. They meet at A′ = (22+m)/2. The paper's iteration now gives a lower log rate at least $2(m-e)/((22+m)p)$ for every d. Rerun the last-minimum argument for each choice separately.

| Input | Cap | Strict rate available |
|---|---:|---:|
| Paper's estimate | 1,000,000 | 1/6000 |
| Joint estimate, same inputs | 256 | 1/6000 |
| Joint estimate, same inputs | 1,024 | 1/3000 |
| Joint estimate, same inputs | 1,000,000 | 1/2800 |
| With [independent P2 sector bound](../c-70d9ea5c60b8e/periodic.md) of 7/400 per star | 128 | 1/2700 |
| With that stronger input | 256 | 1/1300 |

At K = 256 the same-input lower bound is 4374634419/26132481250000 > 1/6000. All rows preserve the > 1/20000 directional requirement. These improvements use no extremizer or simulation.

## Replay

```sh
python3 -BS audits/astra/four-d/c-79e99ed049cd1/caps.py
w=$(mktemp -d)
git show c60bc0561c0483e1a2a75d7506fa1cb43e086c57:seven/papers/p6/checks.zip > "$w/pack.zip"
unzip -q "$w/pack.zip" -d "$w"
(cd "$w" && sha256sum -c SHA256SUMS && python3 -S seven/papers/p6/constants.py && python3 -S seven/papers/p2/proof.py && python3 -S seven/papers/p2/example.py)
# Optional stronger input, python-flint 0.9.0
python3 -B audits/astra/four-d/c-70d9ea5c60b8e/sectors.py
```

The owner's constants run gives 98741/548625000 > 1/6000, with a coarser tail bound than [caps.py](caps.py). The P2 verifier accepted 184238 boxes, lower endpoint 68723904/68719476736 > .001. The separate Arb replay cleared .0025 on 6627 and 1189699 boxes respectively in its two charts. The remaining arguments above are analytic.
