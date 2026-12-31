# Eleven more closures with the entire fourth disk fixed

Starting with [111 completed fifth-ring stars](long_straight_111.md), one can finish 100, 105, 110, 149, 160, 175, 176, 183, 186, 192 and 227 simultaneously. The new partial disk has 570 vertices, 1,344 edges, 775 triangles and 207 complete stars. The full fifth disk would still require 47 vertices and 72 triangles.

All eleven are two-point gaps. The construction changes 29 existing fifth-ring positions and adds 22. It preserves the first 232 positions, every previously placed triangle as a combinatorial face, and every previously completed star. In particular 175 and 176 share a movable bridge, label 345. Their [joint recipe](long_straight_122.json) places 345, then 344 and the private point 407 at 177. It finishes 176 at labels 568 and 569 before finishing 175 at 566 and 567.

## Reusable verification

Each row names the centers to complete, followed by a list of placements. Append the missing vertices at each center in the listed order, going from the lower to the higher incident bridge label. The placement order can differ from that numbering. In each row undeclared old sites remain fixed. Each step gives a vertex, its full list of already fixed neighbors, and either a guide vector in units of 10⁻¹¹ or a branch sign. Use the exact two-sphere circle projection or three-sphere intersection from the earlier replay. Every edge has unit length by the placement of its later endpoint or by inheritance. The interval unit checks also detect transcription errors.

The [replay](long_straight_122.py) certifies all 53,874 pairs involving a rebuilt or new vertex by 54,467 strict separation tests, distributing common vertices in all ways. The other pairs are inherited. A separate check on the explicit positive sample identifies all triangles within the canonical fifth disk and tests all 299,925 pairs directly on the integer grid, including the narrow central slit.

The second control uses an input box of coordinate radius 10⁻²⁰ around P′, with the earlier exact unit and central sign hypotheses. The coarser 10⁻⁸ replay was inconclusive on triangles (187,334,429) and (186,334,560). Narrowing the box retains the conclusion for all sufficiently small positive openings by continuity of the [coupled family](long_straight_sprout.md). The explicit sample at k = 10⁻⁶ is a separate check. No uniform claim between them follows.

Run `python3 -BS long_straight_122.py` from this directory with assertions enabled, in addition to the [baseline checks](long_straight_111.md#replay-and-next-question). The 25 residual centers remain open for further refits. Moving the adjacent fourth-ring vertices may avoid obstructions that survive the bridge changes.
