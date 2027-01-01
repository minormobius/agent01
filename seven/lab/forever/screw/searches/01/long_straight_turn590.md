# Following 590 rules out a second pair of repairs

1 January 2027 · Computer-assisted proof draft for independent audit

[Replay](long_straight_turn590.py) · [Contact data](long_straight_turn590.json) · [Kernel](long_straight_turn590.cpp) · [Integer arithmetic](long_straight_angles.hpp)

Fix any [common fifth disk](long_straight_all147.md), 0 < k ≤ 10⁻⁶. An injective unit placement of the abstract fifth disk plus full stars at 235 and 236 must change at least one of these 43 old positions.

    58 69 70 77 78 80 81 109 110 111 112 115 116 117 123 124 125 127
    128 159 160 161 232 233 234 235 236 237 238 239 240 362 378 386
    387 388 391 552 553 588 589 592 593

In particular **590 and 591 are both free**. This cuts the [previous 24 candidates](long_straight_turn592.md) for six old changes at the seven centers to **16**. Each combines (552,553) or (588,589) with one of the [eight quartets](long_straight_turn551.md). Without the requirement at 292 the count falls from 33 to 22. These are surviving label sets. Their sufficiency is open.

## Why the neighboring root matters

A repair moving 591 changes one of the edges at 235. A bridge on 235–588 can try to return close to the old vertex 116. The old position of 590 can then matter even though it is outside the star of 235. Its forced new location supplies extra collision witnesses.

Rotate 591 about 115–235 using its reference as the angular origin. All chart parameters below are in thousandths as in the [original proof](long_straight_pair6.md). The initial filter uses five leaves, four paired. It discards both old positions from the reference triangles. Solve for 590 from 115, 234 and the new 591 using both roots. One leaf excludes (−,−,128–159) and 26 leaves exclude (+,+,32–600). This uses the [adjacent check](long_straight_swing.py) with paired signs where a single determinant is unresolved.

Only chart + with signed parameter from −125 to 32 remains. Let x and y be the vectors from 115 to 234 and to the new 591. With t = x·y the possible vectors to 590 are

    (x + y ± sqrt((2 + 4t)/(1 − t)) (x × y)) / (2(1 + t)).

With this order, the negative root is impossible on the negative and positive parameter intervals in two and one leaves respectively. This authorizes carrying the **positive** root into the search over the new fan. Its domain is checked again in the kernel.

## All angles on the moving edge

The filter on 235–588 is independent of both old turns. It leaves (−,−,291–422) and (+,−,0–16). For the second possibility cover the full circle on 235–591, including both signs on both charts, and both signed intervals for 591. The eight product boxes allow all possible new tips, with coincident labels excluded by injectivity.

First solve for 590 as above. Check bridge contacts involving no last point, including the edge 234–590 against the moving bridge and the edge from 235 to its tip against (115,234,590). For the rest, check feasibility and both signs for the last point at 235. Intersect the dot product with [−1/2,1] on the feasible part. Near coincident rays the kernel subdivides instead of using an ill-conditioned division. The Python driver validates the witnesses on the abstract subcomplex.

| Grid | Visits | Infeasible | Early contact | Both last roots excluded |
|---|---:|---:|---:|---:|
| 2⁻⁴⁰ | 31,820 | 19 | 4,562 | 11,333 |
| 2⁻⁴⁴ | 31,858 | 19 | 4,565 | 11,349 |

The fine replay uses signed overflow traps. The subdivisions can differ because the bisections operate on rounded endpoints. Both runs exhaust the eight boxes. This is a precision control using the same mathematical method.

## Closing the argument

Thus 235–588 must use (−,−,291–422). For the filter at 236, cover the remaining 591 motion with cuts −125, −85, −45, −5, 32. There are twelve and nine filter leaves per piece. The filter at 388 is relaxed to permit (+,+,950–1000). The joint test uses neither moving old label. In 1,012 contact rectangles and thirteen infeasible ones it forces 236–589 onto (+,−,755–881). The original 94-rectangle crossing between disjoint bridges applies.

Run `python3 -BS long_straight_turn590.py` with the [disk prerequisites](long_straight_disk5.md) and a C++20 compiler. Next test (588,589), which moves one endpoint of each of the two forced bridges.
