# Every remaining sixth-ring star requires a refit

1 January 2027 · Computer-assisted proof draft for audit

[Reference placements](long_straight_growth145.md) · [Checker](long_straight_locked303.py) · [Double witnesses](long_straight_locked303.json) · [Turn cover](long_straight_fixed303.cpp) · [Earlier strict tests](long_straight_fixed303.md)

For every 0 < k ≤ 10⁻⁶, **neither placement can acquire even one additional full sixth-ring star while retaining all its existing vertices at their current positions and all its faces**. Both placements already include every bridge. This statement concerns completion of entire stars. It leaves room for partial fans, refits and other constructions.

| Required fixed part beyond the first 617 vertices and 847 faces | First, 303 complete | Second, 296 complete |
|---|---:|---:|
| The tested double's own two tips and bridge faces | 47 | 48 |
| All bridges | 67 | 70 |
| All existing faces and positions | **80 of 80 doubles** | **87 of 87 doubles** |
| Remaining singles, using just the bridges and old disk | 233, 234 | 234, 240 |

The first three rows count cumulative double exclusions. Both sheets now cover **395, 479, 487, 525 and 574**. On the first, the three stages add 1196, 472 and 239 terminal intervals. On the second they add 1158, 527 and 326. At each single the two fixed tips and center give two possible final points. The replay tests both signs by strict edge through triangle witnesses on the complex with that fan added.

As in the earlier [disjoint count](long_straight_fixed303.md), keep the first 617 vertices fixed and require all missing doubles and all bridges. At least **49 / 52 bridge tips** must move even if the existing single and double fans are discarded. Requiring all the earlier fans as well gives **55 / 58** changes among all the existing sixth-ring positions by the same counting method. These are overlapping bounds. Neither count assumes the two remaining singles must be closed.

## Crossings at a shared edge

Use the earlier turn charts and both sphere roots for each double. Some strict witnesses stop working as the point of intersection crosses a triangle edge. Use two witnesses together on *the same parameter interval and the same root branch*.

For an edge ij and a triangle abc with five distinct labels, form two groups of oriented volumes in this order.

    [abci, abjc]     [ijab, ijbc, ijca]

A common strict sign within each group certifies interior intersection. The signs of the groups need not agree. Indeed the first group tests the two sides of the plane. The second gives the barycentric numerators at the line-plane intersection up to common scaling. Now allow just one of the five volumes to vanish while the other four retain the requisite strict signs. The line is still transverse since at least one volume of the first group is nonzero, and the closed segment meets the closed triangle. Even this boundary contact violates injectivity on disjoint simplices.

When four signs are strict and consistent, the row needs just one weak sign. Reduce each volume to the sorted four labels with its permutation parity. Two rows asking for opposite weak signs of the same volume cover every value, including zero. The cache in [the interval code](long_straight_angles.hpp) resets its logical stamp on every test of a new box or branch. The chart factor divided out of a difference is positive except where the turn gives the original opposite vertex itself, which separately violates injectivity.

Only 574 on the second sheet uses the optional [sphere refinement](long_straight_refine.hpp). With chart parameter z the squared distance from the first new point to the original opposite is 3z²/(1+z²) on the positive chart and 3/(1+z²) on the negative chart. For either new point write its position as midpoint m plus error e. For each of three known centers a and squared radii R, use

    2 (m−a)·e = R − |m−a|² − |e|².

Enclose the last term from the original box and solve the three linear equations by interval cofactors when the determinant is safely away from zero. Intersect with the original enclosure. Skipping a refinement can only lose a test. The unrefined first ray still gives a valid input for the second root.

## Replay

Run `python3 -BSu long_straight_locked303.py --fine` from this directory with assertions enabled and a C++20 compiler. The input placements are rebuilt by the growth verifier. Omit `--fine` to use the 40-bit instead of the 44-bit turn grid. Both grids give these counts. As controls, the known completions at 409 and 463 escape exclusion under both options on both sheets. The strict-only replay still runs without either option. The data have the same format as the earlier cover, with the turn orientation chosen per row.
