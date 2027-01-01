# Ten stars cost exactly twelve old moves

1 January 2027 · Computer-assisted proof draft for independent audit

[Enumeration and restoration](long_straight_twelve.py) · [Geometric checkpoint](long_straight_twelve.json) · [Twelve-move construction](long_straight_ten.py) · [Eleven-move lower bound](long_straight_eleven.md) · [Four-star theorem used below](long_straight_squeeze407.md)

**Theorem.** For each member of the [common fifth-disk family](long_straight_all147.md), 0 < k ≤ 10⁻⁶, the minimum number of its 617 old labeled positions that must change to complete the stars at

    235, 236, 291, 311, 344, 345, 354, 355, 375, 376

is **twelve**. The placement must be injective, affine on each face, with unit edge lengths. The comparison allows any rigid alignment. Every new vertex is free. The only required faces are those of the old disk and the ten stars.

Consequently any full ring six requires **at least twelve old changes** from this family. The witness for the ten stars has 242 complete stars, 647 vertices and 887 faces. Two more bridges are individually impossible on that witness. A full ring six, and the unrestricted infinite tiling problem, remain open.

## Why eleven cannot work

Use the two groups from the [preceding computation](long_straight_eleven.md). Group A consists of 291, 311, 344 and 345. Group B consists of the other six centers. Their local lower bounds use 120 and 166 old labels respectively. These sets overlap on seven labels. A further distinction matters here. The earlier [six-change bound for A](long_straight_squeeze407.md) counts changes in the **whole** old disk. To apply it we must actually restore the other changes without losing injectivity.

First exclude budgets through ten as before. For budget eleven take all sixteen necessary sets, now using the implications for all 617 old labels. The same exhaustive branching rule visits 5,940,905 nodes and returns **73,200 distinct supports**. Each has exactly five sites in the A region and six in the B region. None is in their overlap or outside their union.

Impose three further necessary sets for 235/236. These are the earlier checks allowing motion at [588](long_straight_turn588.py), [592](long_straight_turn592.py) and [593](long_straight_turn593.py). Also use the old-face reflection implications for 175, 176, 204 and 205. The 36,040 survivors are the Cartesian product of **53 five-site sets and 680 six-site sets**. This count concerns necessary conditions. It does not assert feasibility. A second run imposed those extra conditions before branching and reversed the order of the other requirements. It returned the same count in 5,806,781 nodes. The proof uses the first run.

### Restoring the six sites

Suppose an eleven-change solution exists. Delete all new faces except the four A fans, and return the six B changes to their reference positions. There are only 48 labels in the union of all surviving B sets. No old triangle contains both one of those labels and a possible A change. None of the four A centers or their old neighbors is among the 48. Thus every old or retained edge still has unit length.

Every face belongs to one of two already injective placements. Only contacts between a restored face and a face affected by the five A changes or a retained new face need to be excluded. We check against **all 73** old reference triangles incident to the 48 possible B labels. This stronger check is independent of which six were changed.

* For old faces the 53 supports give 85 distinct combinations of a triangle and the subset of its vertices still fixed. For every combination and each restored triangle, at least one fixed vertex is strictly farther than one from the restored triangle. The entire unit face lies in that vertex's closed unit ball.
* Each retained new triangle lies in the closed unit ball of its star center. For a fixed center check distance greater than one directly. For a moving center other than 344, for each restored triangle some fixed old neighbor is strictly farther than two. The center lies one unit from that neighbor.
* When 344 moves, the fixed edge 176–177 places it on a circle. Use the reference point 344 as the chart origin and the [signed half-angle convention](long_straight_eleven.md). In the six A supports containing 344, a common list of eight edge–face tests uses only fixed anchors and the moving triangle. It excludes all but the positive chart with parameter in **[−0.266, 0.006] or [0.728, 0.731]**. The original point itself is excluded by the assumption that it moved. Each of the three signed pieces has distance strictly greater than one from every restored triangle, even with the entire piece enclosed at once.

The distance test uses the variance identity. If y is a convex combination with weights λᵢ of the vertices vᵢ of an equilateral triangle of side h, then

    |x − y|² = Σ λᵢ |x − vᵢ|² − h² Σ_{i<j} λᵢ λⱼ
             ≥ min_i |x − vᵢ|² − h²/3.

The checker uses lower interval endpoints for the vertex distances. When necessary it quarters the triangle by joining midpoints and repeats with side h/2. The decision always requires strict separation. Exhausting the subdivision budget cannot certify a separation.

This gives an injective realization of the old disk with all four A stars and just five old changes. It contradicts the [four-star lower bound](long_straight_squeeze407.md). The step relies on that earlier computer-assisted theorem, whose proof chain is separate from the new checker.

## Construction and the next obstruction

Start with the [eight-move realization](long_straight_optimal.md) of 235, 236, 291, 311, 344 and 345. Keep its six full fans. Change 518/519 and 478/479 as in the [construction](long_straight_ten.py). Add the four remaining full fans and check the affected pairs, including contacts with the first six. This last step checks 19,261 pairs, including 429 with overlapping boxes. The twelve changed old labels are

    292, 311, 385, 478, 479, 518, 519, 531, 532, 533, 552, 553.

The existing ten-star assignment blocks both 377–481 and 378–387. There is a stronger obstruction for **378–387**. Keep the old contact anchors at the values used in the construction. Move 478 around 112–377 using its original position as chart origin. These two closed parameter ranges independently block every tip on the 378–387 bridge.

| Chart | Signed parameter | Outer intervals | Bridge leaves | Paired leaves |
|---|---|---:|---:|---:|
| − | [0.698, 1] | 22 | 256 | 44 |
| + | [−1, −0.720] | 8 | 96 | 16 |

Only one contact uses the moving edge 112–478. None requires 479 or a sixth-ring position. Thus the obstruction survives discarding all ten new fans. The witness has chart − and parameter 0.71003. The next construction test is to vary the 552/553 repair or look below 0.698 on the negative chart while carrying both bridges as constraints. A numerical control started with the earlier eight-move six-star seed, leaving 518 and 519 at their original positions. Sampling 500 turns in [0.52, 0.70) and both sphere signs for 479 gave 1,000 trials in total. The old-face screen retained 500. In 476 trials each requested piece had a sampled pose, but none had a joint sampled pose for both fans and both bridges. This scan is exploratory only. It gives no exclusion outside the certified ranges.

## Reproduction

Run from this directory with assertions enabled, Python 3.11+ and a C++20 compiler named g++.

```sh
python3 -BSu long_straight_twelve.py --fine
```

This recomputes the fifth disk, the ten-star witness, the two new pair obstructions, the sixteen necessary sets, the eleven-site enumeration, the additional filters and the restoration check. The saved support projection is checked for equality with the recomputed projection. The earlier four-star theorem is invoked as a lemma. See its [separate replay notes](long_straight_squeeze407.md).

For a shorter audit of the geometric argument alone, run

```sh
python3 -BSu long_straight_twelve.py --restoration-only
```

That mode reconstructs the old disk and checks the saved 53 left supports against the union of the right supports. It assumes the projection and skips the enumeration. No research scratch files are inputs to either mode.
