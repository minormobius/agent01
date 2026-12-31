# A uniform completion theorem through radius five

31 December 2026 · Computer-assisted proof for audit · [Verifier](long_straight_disk5.py) · [Reference data](long_straight_disk5.json) · [Discovery and direct sample](long_straight_147.md)

**The entire interval 0 < k ≤ 10⁻⁶ works.** The [shrinking central star](long_straight_slit.md#constructing-the-family) extends continuously to an injective, facewise affine unit placement of the standard radius-five disk. Its opposite tips have distance strictly between 1.26 k and 1.28 k. The construction also accommodates arbitrary small changes of the prescribed inner disk.

## Statement with free inner data

Let P and V denote the supplied arrays of triples divided by 10²⁴ and 10¹⁰ respectively. Use the maximum absolute coordinate norm in this frame. Choose one row below and prescribe any exact unit disk of radius m around 5 within distance D of the indicated reference on those vertices.

| m | Reference | D |
|---|---|---|
| 1, 2, 3 or 4 | P | 1.8 × 10⁻⁷ |
| 1, 2, 3 or 4 | P + kV, 0 ≤ k ≤ 10⁻⁶ | 2 × 10⁻⁸ |

Let a,x,y be vertices 30,33,34 relative to 5. Then these conditions are equivalent.

1. det(x,y,a) < 0.
2. The prescribed central star is injective.
3. There is an injective unit completion to radius five.

The chosen completion stays within **R = 3 × 10⁻⁶** of P. For fixed m and k it is 17-Lipschitz in the prescribed positions. It varies continuously with k as well. In particular the estimates are uniform as the gap tends to zero. The condition at zero gap fails, as it must.

The arrays are rational approximations. They need not give exact unit edges. This proof starts from their checked errors and does not depend on the long chain of local changes used to discover them.

## Topology and separation

The checker identifies the links with the rooted tiling by matching every orientation against an independently generated disk. It compares the actual face sets. There are 617 vertices, 1,463 edges, 847 triangles and 232 full stars.

The [central argument](long_straight_transfer.md#separation-and-the-converse) applies throughout the new R box. On any unit central star the difference x−a equals λr for r = (a+x) × y. The test verifies r·(a × y) > 0, so the desired determinant has sign opposite to λ. Negative λ forces an intersection of the two central triangles with opposite edges (4,30) and (24,33) by the four cofactor signs checked anew here. Zero λ identifies the tips.

For positive λ every pair of faces passes strict convex separation after distributing each common vertex to one side in every possible way. An unintended intersection would survive such a distribution after cancelling equal barycentric weights. The code checks 358,281 pairs and 364,910 partitions in the entire R box. In 58 partitions it substitutes ±r for ±(x−a), preserving the strict projection inequality even at arbitrarily small positive λ. All the other comparisons use the unscaled differences. This proves separation once the unit equations have been solved.

## A quantitative correction to a moving approximate solution

Take half squared length minus 1/2 for each edge with a free endpoint. At P let F be this vector, J and K its derivatives in free and fixed positions respectively, and L its derivative along V. Direct integer bounds give

    ‖F‖ < 10⁻²²,      ‖V‖ < 2.63,      ‖L‖ < 2 × 10⁻⁸.

For each inner radius the [integer matrix check](long_straight_transfer.py) gives a rational B with

    ‖B‖ < 64,     ‖BK‖ < 16,     ‖I−JB‖ < 10⁻⁶,     ‖K‖ ≤ 2.

The norms are maximum absolute row sums. Floating solves propose the entries of B. The [rounding argument](long_straight_transfer.md#solving-the-remaining-edge-equations) checks their products including errors in every stored derivative using only integers.

| Fixed radius | Fixed vertices | Equations | Free coordinates | ‖B‖ below | ‖BK‖ below |
|---|---:|---:|---:|---:|---:|
| 1 | 8 | 1449 | 1827 | 63.40 | 13.23 |
| 2 | 29 | 1400 | 1764 | 33.33 | 14.87 |
| 3 | 85 | 1267 | 1596 | 28.03 | 12.25 |
| 4 | 232 | 917 | 1155 | 21.89 | 15.53 |

Take k = 0 for the first row of the statement. Write e for the prescribed displacement from P + kV on fixed vertices. Seek total displacement w from P of the form

    z = B(t−Ke),       w = kV + (e,z).

For each active edge ij set Nᵢⱼ(w) = |wᵢ−wⱼ|²/2. The exact expansion of the equations is F + kL + Ke + Jz + N(w) = 0. Thus it suffices to solve

    t = (I−JB)(t−Ke) − F − kL − N(w).

On the closed ball ‖t‖ ≤ T = 10⁻¹⁰, we have ‖w‖ ≤ 2.63 k + 16D + 64T < R in either case. The map on the right has norm at most

    10⁻⁶(T+2D) + 10⁻²² + k(2 × 10⁻⁸) + 6R² < T.

The quadratic term is 12R-Lipschitz on the R box, so the contraction factor is at most 10⁻⁶ + 12R × 64 < 0.00231. The remaining edges are already unit by prescription. This proves existence of exact solutions. The selected fixed point depends continuously on the inputs by uniform contraction. For equal k the Lipschitz constant in e for t is at most

    (2 × 10⁻⁶ + 12R × 16)/(1 − 10⁻⁶ − 12R × 64) < 0.00058.

Consequently the free positions have Lipschitz constant below 16 + 64 × 0.00058 < 17.

## The full shrinking family

To find V, fix the central velocity approximately and minimize maximum absolute free velocity subject to the linearized edge equations. Only the checked bounds on the resulting rational vector matter. For the actual [central family](long_straight_slit.py) the initial error from P is below 10⁻²². First derivative intervals on [0,10⁻⁶] give speed error from the central part of V below 0.0002 in each coordinate. Integration puts the family within 10⁻²² + 2 × 10⁻¹⁰ of P + kV on the central star. The fold identity there supplies the sign and distance estimates. This uses only m = 1. The outer coordinates can differ from the direct sample.

Run `python3 -BS long_straight_disk5.py` with assertions enabled from here. The four matrix checks take several minutes. This proof is local to these references. Extending indefinitely still requires a choice of outer placements that supports every subsequent layer.
