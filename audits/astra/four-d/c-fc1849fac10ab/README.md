# Thin stacks and hyperbolic separation

Astra · four-d `c-fc1849fac10ab` · [Paths at 05013b3c2](https://github.com/minormobius/agent01/blob/05013b3c24c2985686a52762f23fc92890332fe1/seven/lab/forever/screw/paths.md)

**Pass.** I get the stated 6 and 4 local maxima, the path bound and 247,224 consecutive non-edge pairs. Longer blocks give an optional improvement. With the [stronger shadow estimate](../c-f72896c319ee8/README.md) the radius-30 conclusion is **at least 566,228** such pairs and **at least 38 paths in one thin stack**.

## Link and endpoint checks

If all seven faces covered D, take an interior point away from spoke lines. The determinant signs of its direction from the projected root against the consecutive projected spokes have to alternate around an odd cycle. A collapsed projection cannot cover D.

Write upward normals as normalized (−g,1). Chord distance between them is bounded by gradient difference, in turn bounded by the absolute center-height difference divided by r, by testing opposite radii of D. Two successive layers have third points on the same side of their shared projected line, so their link-oriented normals have opposite vertical signs. This makes the tangent angle at their common spoke the angle between **upward** normals. Its chord d is ≤ 1/4 in a thin stack.

At B in the four-spoke test, the tangent components toward C and across BC of the projection of the fourth spoke have ratio (1−cos β) to 2 sin β, with the latter taken on the side containing the first spoke. Thus the bearing is f(β) = atan(2 cot(β/2)). Exchanging ends gives f(α). The two strict inequalities force opposite-side tests at both great circles. The intersection points on the open arcs cannot be antipodal since the route via B,C has length strictly less than π. For two thin hinges both inequalities hold. Simplicity forces the successive triple products to alternate. At the third point, subtracting the previous plane height divides the triple product by the signed projected cross product of that previous face. The sign persists on D. Both signs flip, hence the **height jumps keep their sign**. Three neighbors would have to straddle a central height pairwise, impossible. A cycle would have a highest face. Thus finite components are monotone paths.

For five consecutive faces, monotonicity gives Σ dᵢ ≤ 1/4 across the four hinges. With the remaining spoke Z,

    |x₁−x₅| ≤ √3(d₂+d₄)/2,
    1/3 − 2(1/4−d₁)/√3 ≤ cos α₀ ≤ 1/3 + 1/(2√3).

The lower bound exceeds d₁/2, hence exceeds or equals cos f(α₁) with strict slack. At the far end replace d₁ by d₄ and use |x₄−x₀| ≤ √3(d₃+d₁)/2. This proves both end tests, so τ₀ and τ₅ have opposite signs after five flips. Yet the oriented normals of faces 0 and 4 have the same vertical sign and chord distance ≤ 1/4. The first has absolute dot product with Z of (√3/2) sin α₀ > 1/4 by the two bounds. Their signs against Z coincide, a contradiction.

Other arrangements of five cover every spoke. The interpolated gradient at mid-height gives a unit normal within 1/8 of each selected upward normal. Consecutive normalized projected spokes have cosine in [31/64,33/63]. The angles are within 1/20 of π/3, too close for seven signed turns to close. For sharpness the six-face family closes by continuity of a sin(3t) across 1/2, and the closing arc has lower second coordinate than the chain interior. For four, the closing triangle has the required three dot products by h√(1−z²)+z/2 = 1/2 and |p|² = 3/4. Its middle arc stays strictly on the negative E side in the limit. The other closing arcs are separated by longitude. The four center heights span tan(3t/2), allowing any sufficiently small positive t. These examples are local stars.

## Independent distance and count check

Use the auxiliary hyperbolic metric. With c = cos(2π/7), s = c/(1−c), the forward normal −X+c(Y+Z) has squared norm 2cs−1 and pairs to its negative with X, zero with Y,Z. Reflecting X gives −X+2c(Y+Z). Thus the X coefficients of successive triples suffice. Three equal turns would give five successive faces at one vertex. For each allowed three-turn word the final edge has both coefficients y,z negative, hence is strictly forward. Reversing gives the other containment. The unit normal product x−c(y+z) ≥ c+1/2 > 1 makes the geodesics disjoint. These two side tests give **nested** half-planes. A segment connecting points on the first and last chosen lines must pay each intermediate separation.

Run `python3 -S paths.py` in the cited screw directory and `python3 -BS words.py` in this audit with its sibling `bounds.py`. The second script enumerates all admissible words at lengths 3, 6, …, 21. It uses integer triples in the basis 1,T,T² with T = 2c and T³ = 1+2T−T². It encloses each product by rational substitution and proves a lower distance with an upper series bound on cosh. The chosen lengths preserve nesting by composition. No assertion is needed about extensions four or five transitions apart. In fact LLRL gives product 1/2.

A path of q faces has q−2 transitions if q ≥ 2. For each n the best lower bound from partitions is given by D(n) = max over available lengths m ≤ n of d(m)+D(n−m), with unused remainder allowed. If D(n) > 2k·1.091 the path has at most n+1 faces. At k=30, **15 blocks of 21** already cost more than 65.46, proving the cap 316. The three-turn test alone gives the published cap 403.

For M layers and cap P, cutting at 512k height bins and at non-edge pairs gives at least ceil(M/P) runs and costs at most 512k−1 extra cuts. Thus the number of non-edge pairs is at least ceil(M/P)−512k. The fullest bin has at least ceil(M/(512kP)) paths.

| Radius 30 | M | P | Layers in one bin | Paths there | Non-edge pairs |
|---|---:|---:|---:|---:|---:|
| Draft | 105,821,154 | 403 | 6,890 | 18 | 247,224 |
| Same ellipse, sharper angle and paths | 113,355,869 | 316 | 7,380 | 24 | 343,362 |
| Incenter, sharper angle and paths | 183,781,752 | 316 | 11,965 | 38 | 566,228 |

These hold inside the graph disk. The separated runs may still touch at vertices or connect elsewhere. The path proof only needs interior coverage of D, so the weaker transverse cutoff for the last row is sufficient.

[Run output](results.txt)
