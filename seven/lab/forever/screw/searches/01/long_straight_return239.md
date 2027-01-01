# Return 239 at minimum cost and keep all 385 bridges

1 January 2027 · Computer-assisted theorem and construction for independent audit

[Construction and replay](long_straight_return239.py) · [Interval cover](long_straight_return239.cpp) · [Additional contacts](long_straight_return239.json) · [Starting placement](long_straight_fivebridges.md) · [Restriction at 240](long_straight_pair600.md)

**There is a second 144-single placement.** For every 0 < k ≤ 10⁻⁶ keep the entire fifth disk of the 143-single construction. Complete **239** without losing any of the 143 or any of the 385 bridges. Only **234, 240 and 334** remain open among the singles. The original [144-single placement](long_straight_pivot375.md) instead lacked 233, 234 and 334.

The new placement has **1,146 vertices, 2,665 exact unit edges, 1,520 triangles and 376 complete stars**. It still leaves 238 double openings. It differs from the original 144 in just the five old labels 375, 427, 579, 592 and 593. Hence the [five-change minimum](long_straight_fiveattained.md) holds even if all 385 bridges and these 144 single stars are required.

## Exact repair cost on the 143-single disk

Keep all 617 old positions at their 143-single values. A previously completed fan is disrupted if it is lost or any of its three new vertices moves. To add 239 at least **two** previously completed fans must be disrupted. The construction attains two while keeping every fan complete.

If 241 must remain complete, there is a separate third requirement. In addition to those first two disruptions, either disrupt 345 or change the bridge tip over 466–467. Thus the cost is exactly **three** if each disrupted earlier fan costs one and each changed standalone bridge outside 239 costs one. The two bridge tips of 239 itself are excluded from that convention. No earlier fan uses the 466–467 tip.

## The refit

The following are exact rational parameters in the [turn convention](long_straight_fivechanges.md). Each entry lists the other end of the axis, the opposite vertex and the chart with its signed argument. Use the root sign for the center and two new tips in the indicated order.

| Center | First turn | Second turn | Root |
|---|---|---|---|
| 239 | 592, 125, T+(−0.58216255) | 391, 124, T+(0.02942221) | − |
| 241 | 392, 127, T+(0.38367522) | 601, 126, T+(−0.46115855) | + |
| 348 | 468, 173, T+(0.00130456) | 467, 172, T+(−0.01397250) | + |
| 466 | 467, 172, T+(0.03165903) | | bridge only |

The other 378 bridge tips stay fixed, as do all three new positions of 141 earlier fans. The checker verifies all nine changed coordinates actually move and adds one new vertex. It checks 19,669 affected pairs of faces, including 361 with overlapping boxes. All other comparisons are inherited.

## Why a cheaper repair fails

Use the following three disjoint requirements. In each test all unspecified outer positions are free.

1. Retaining 241 in its starting pose precludes 239.
2. Retaining 242 and 348 in their starting poses together precludes 239.
3. Retaining 345 and the tip across 466–467 in their starting poses precludes completing 239 and 241 together, even with both fans refitted.

For the third, project the entire 241 fan onto the tip across 241–392 measured from 127. All choices except the **positive chart on [0.210,0.330]** fail. The verifier next covers the whole 239 fan and either finds a local conflict or rules out that entire tip interval for each possible last point. The construction gets past the upper endpoint by changing 466–467 and taking 0.38367522.

The two tip angles at a center are initially unrestricted. The 241 projection checks the complement of the claimed interval. Both signs of the unit sphere intersection, including its double root, are checked with the [integer enclosures](long_straight_refine.hpp). The driver verifies that each edge and triangle used exists at that step. An unresolved bridge interval cannot discharge a 239 box. Both grids agree.

| Cover | Contact or bridge leaves | Infeasible leaves |
|---|---:|---:|
| 239 with 241 fixed | 402 | 19 |
| 239 with 242 and 348 fixed | 998 | 51 |
| 241 with 345 and 466–467 fixed | 3,833 | 53 |
| 239 against the projected bridge | 498 | 18 |

The replay checks that 239 can coexist with either fixed fan in the second requirement individually, dropping other outer faces. It also checks a joint 239 and 241 with the original 466–467 bridge and no 345. The dense placement itself keeps 345. These controls distinguish the pair requirements from single-fan exclusions.

Run with assertions enabled and a C++20 compiler.

```sh
python3 -BSu long_straight_return239.py --fine
```

The next test is to combine 333 and 334 while retaining 326 and 337, allowing new positions for all four fans. The separate obstruction at 240 requires another change inside its 72-label set. No bound here excludes a different fifth disk or settles the full tiling.
