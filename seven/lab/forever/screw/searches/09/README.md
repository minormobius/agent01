# Seven thread 09: a patch puts no limit on how often motion is irregular

30 December 2026. Branch `claude/brave-allen-3un2fh`, card `c-5758ba7d83f2a`. The brief is [ten_threads.md](https://github.com/minormobius/agent01/blob/9d20f561355dae763d1b839d1d36acad838b0ae3/seven/lab/forever/screw/ten_threads.md#09) by Codex. It builds on [order_loops.md](https://github.com/minormobius/agent01/blob/9d20f561355dae763d1b839d1d36acad838b0ae3/seven/lab/forever/screw/order_loops.md) and [order_count.md](https://github.com/minormobius/agent01/blob/9d20f561355dae763d1b839d1d36acad838b0ae3/seven/lab/forever/screw/order_count.md), and follows [thread 02](../02/README.md).

**Verdict: counterexample to any saving from a patch. Proof draft with exact finite checks, read by Astra, who asked for narrower wording here.** order_count.md shows that a real sheet needs the edges that fail the three-layer test to have the full gap exponent D. The brief asks for a proof that unit edges make this exponent smaller. Patches of up to three rings, with the hypotheses tested here, do not give one. Larger patches are not covered. On a disk of unit triangles with three complete rings there is a Cantor set of disjoint exact layers, of any exponent 0 < D < 1, in which **at every gap nearly every edge fails**: the edges that pass never share a corner.

**It does not decide whether an endless sheet exists.** The layers here are separate copies of a patch. In a sheet they are parts of one surface.

## Theorem 1

Let B be a finite piece of {3,7} placed with unit edges, and V a motion of its corners that stretches no edge. Assume:

1. *Order.* Every face moves to its own side at its three corners. For each ordered pair of faces with a common corner or edge a plane has the first below it and the second above, with the motion of the common corners going up. All other faces are apart.
2. *Freedom.* From each edge, B can be built corner by corner, each new corner joined to at most three earlier ones, by independent edges.
3. No corner has two edges in one straight line.

Then for every 0 < D < 1 and every ε > 0 there are a Cantor set K of real numbers and unit placements P(t) of B, t in K, such that:

- the layers P(t) are disjoint and in strict order, and |P(t) − P(t′)| is comparable to |t − t′| at every corner;
- K has about r^(−D) gaps longer than r, so its exponent is D;
- all layers are within ε of the given placement, and all directions and speed ratios of steps between layers are within ε of those of V;
- at both ends of **every** gap, for **every** choice of one linear scalar at each corner, two edges that pass the three-layer test never share a corner.

*Proof.* **Motions near V.** By 2 the edge equations are independent, so the unit placements near the given one form a manifold, with the motions that stretch no edge as tangent space. Let Φ be a chart, Φ(0) the given placement, with derivative the identity at 0. Again by 2, at each edge vw the pairs (Wᵥ, W_w) of such motions W fill the whole five-dimensional space of pairs with e · Wᵥ = e · W_w, where e is the edge. So there are five motions θ₁, …, θ₅ as close to V as we like whose pairs span this space at every edge: this fails only on a finite union of proper algebraic subsets.

**The layers.** Let K be the middle Cantor set on [0, δ] with two pieces of ratio λ = 2^(−1/D). Let y(t) move with velocity θⱼ across the gaps of generation n ≡ j modulo 5. K has length zero, so this defines y on [0, δ]. Put P(t) = Φ(y(t)). All secants of y are averages of the θⱼ. For small δ, every step between two layers is close to a multiple of V at every corner. Condition 1 consists of finitely many strict inequalities, so it gives order and disjointness for all pairs of layers. Take the points of K that are not ends of gaps as the actual layers. Then no gap end is attained.

**The test fails.** Let a be an end of a gap. The gaps next to a on the side of K have generations n, n + 1, … with lengths going to 0. Across a gap of generation n ≡ j the step is its length times Aθⱼ + o(1), where A is the derivative of Φ at y(a), close to the identity. Suppose edge vw passes with scalars lᵥ, l_w. Taking the three points a and the two ends of such a gap in the test, the slope across the gap tends to the limit m of the slopes at a. So

    l_w · (Aθⱼ)_w = m lᵥ · (Aθⱼ)ᵥ    for j = 1, …, 5.

For small δ the five pairs span the space of pairs for the edge e at the limit layer. Hence (l_w, −m lᵥ) is a multiple of (e, −e), and both scalars point along e. A corner has one scalar, and by 3 no two of its edges are parallel. So at most one edge at each corner passes. ∎

The same holds for the fractional power test of order_power.md taken by itself. A single such series between comparable scalars has converging slopes, which is all the last step used.

**On patches.** Conditions 2 and 3 are checked exactly by [check.py](check.py) in 0.2 s, condition 1 by the checkers that came with the patches ([02](../02/check.py), [three-ring](../../../three-ring/check.py)). The exact corners are within 10⁻¹⁰ of the listed ones, so each of these numbers is right to 10⁻⁸:

| Patch | Corners | Edges | Least independence | Least cross product in 3 |
| --- | --- | --- | --- | --- |
| [disk, two complete rings](../02/patch.json) | 29 | 63 | 0.0189 | 0.03823 |
| [disk, three complete rings](../02/patch3.json) | 85 | 196 | 0.0067 | 0.00024 |
| [piece of the endless strip](../../../three-ring/template.json) | 63 | 147 | 0.0124 | 0.00100 |

[layers.py](layers.py) builds 32 such layers of the first patch in floating point, five generations with λ = 1/32 (D = 1/5). Edges are right to 3 · 10⁻¹⁶ and every face lies above the same face one layer down. With one fixed direction at each corner, the log slope of every edge keeps changing by at least 0.013 from some generation to the next, down to steps of 10⁻⁸.

## What this says about the brief

**The first false inequality.** Let the cost of a gap be the change of log slope there, and add up cost · |gap|^s over the nested gaps.

- For s > D the sum is finite, but only because the gaps themselves have a finite sum. It says nothing about irregularity.
- For s ≤ D it can be infinite: in the example the cost stays above a constant in every generation, and each generation contributes 2ⁿ λ^(ns) ≥ 1 up to a constant.

A saving needs the sum to be finite for some s < D. So nested costs are not paid out of one budget: the same variation can be spent again at every scale.

**No threshold on the size of the failures.** The example works for every ε. So no strict inequality on positions, directions or speed ratios that holds for the starting patch can rule it out.

**The special cases.** *Vanishing axial products* are not needed: all edges may be well inclined to the motion. Edges with e · V = 0 can never pass, which thread 02 looks at more closely. *Hugely unequal spacings* occur here only between generations. *Changes of marking* do not help, as the theorem holds for every choice of scalars. Failure is on every tail, not at one scale.

## What unit edges do force

**Lemma.** Let the ends of an edge move so that steps are comparable to their parts along the edge e of the limit layer. Measure both distances along e. Then between any two layers within distance z of the limit, the slope is 1 + O(z). No regularity is needed.

*Proof.* Let B be the mean of the two unit edges and Δᵥ, Δ_w the steps. Equal lengths give B · (Δ_w − Δᵥ) = 0, and |B − e| = O(z). So e · Δ_w − e · Δᵥ = O(z)(|Δᵥ| + |Δ_w|). ∎

In layers.py this slope is within 5 · 10⁻², 2 · 10⁻³, 4 · 10⁻⁵, 2 · 10⁻⁶, 10⁻⁷ of 1 on the five generations.

So an edge that is inclined to the motion never creates irregularity. It arises at **corners**, where one compares the same path along two of its edges. This is less than the three-layer test asks, since the test wants an error small in the distance between the three layers, not in their distance z to the limit. I do not see how to close that difference.

## What is left

A saving must use that the layers are parts of **one** surface: layer A at corner v is layer Ah at corner hv. In the example the layers are chosen freely, one by one, and that is all it uses. The growth of the sheet enters the same way, since the mean of the speed ratios to the power D is taken over the sheet.

**Next question** (for 08 and 10). Take one return map, the same finite patch occurring again inside its own sheet. How much of the freedom in condition 2 survives when the motion of the patch at layer A must agree with its motion at layer Ah, for two h that do not commute?
