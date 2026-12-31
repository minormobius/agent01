# Twelve of the seventeen obstructions can be escaped together

31 December 2026 · Computer-assisted proof draft · [Joint check](long_straight_unlock6.py) · [Rational grids](long_straight_unlock6.json) · [The seventeen exclusions](long_straight_locks6.md)

**Keep the whole fourth disk.** Starting from the [385-bridge placement](long_straight_385.md), change 53 more fifth-ring positions, refit 78 tips and close twelve of the stars that were impossible at every pair of bridge angles. The twelve stars coexist with all 385 bridges. This holds continuously throughout the same shrinking family, for every 0 < k ≤ 10⁻⁶. The full sixth disk and a repeatable extension remain open.

The twelve centers are listed below with the segments used in discovery. The final check solves all changes together. The fifth-ring sites in this table are disjoint from the earlier 30 changes, giving 83 changes from the input fifth disk. This construction starts over at the bridges, so the earlier 193 extra stars are not assumed to survive.

| Center | Fifth-ring positions changed in its search |
|---|---|
| 233 | 378, 387, 479 |
| 236 | 235, 588, 589, 591 |
| 245 | 498, 499 |
| 252 | 268, 269, 423, 454, 564, 565 |
| 279 | 280, 281, 282, 383, 438, 439, 548, 599 |
| 287 | 440, 441 |
| 292 | 292, 385, 434 |
| 315 | 526, 527 |
| 321 | 320, 418, 529 |
| 325 | 325, 326, 420, 510, 516, 517 |
| 334 | 334, 335, 429, 520, 521, 560, 561 |
| 375 | 375, 376, 377, 427, 480, 481, 579 |

In particular the change associated with 315 is away from its own boundary edges 315–416 and 315–537. One can release a collision by moving the obstructing triangles. The first attempts to combine 233 and 236 crossed. Replacing the 233 choice let both close. Combining 325 and 334 also needed a new angle across 326–420, where tip 620 blocked the new fan of 334. The five other centers from the exclusion list are 251, 268, 278, 319 and 345. Their old exclusions do not automatically apply after the refit.

## Exact correction with unequal anchor errors

Use the [same contraction](long_straight_385.md) on the 326 affected half-squared edge equations, with 143 free vertices (53 + 78 + 12) and 67 input anchors. At the stored grid with denominator 10²⁴ the squared edge residuals are below 10⁻²². Write J and K for the active and anchor derivatives. The checker verifies a matrix B with maximum absolute row sums below 54 for B, 48 for BK and 10⁻⁶ for I−JB.

The input displacements e have separate bounds |eᵢ| ≤ dᵢ obtained directly from the incoming enclosures. Let D = max dᵢ ≤ 0.000037, T = 0.00000075, R = 0.00035. For any auxiliary variable t of sup norm at most T the free displacements z = B(t−Ke) satisfy

    |zⱼ| ≤ T ∑ᵣ |Bⱼᵣ| + ∑ᵢ |(BK)ⱼᵢ| dᵢ ≤ R.

The largest verified bound is below 0.000337. Using D for every column in the second term would lose this estimate. For the rounded K the product error is bounded by three times the row norm bound of B times D divided by 10¹², since each equation contains at most three nonzero anchor entries.

The fixed point map has norm at most 10⁻⁶(T+2D) + 10⁻²² + 6R² < T and Lipschitz constant at most 10⁻⁶ + 12 × 54 × R < 1. Thus it gives exact unit lengths and continuous dependence. All 53 fifth-ring positions are provably displaced. The verifier checks the canonical sixth-disk labels and 213,012 affected triangle pairs, including 4,074 with overlapping boxes. It finds 1,014 vertices, 2,269 edges, 1,256 triangles and 244 complete stars. All other pairs inherit separation.

After the fifth-disk result run `python3 -BS long_straight_unlock6.py`. The separate `python3 -BS long_straight_cost6.py` proves the original obstruction and the lower bound for all seventeen. The bound of 19 does not assert optimality of any of these repairs.
