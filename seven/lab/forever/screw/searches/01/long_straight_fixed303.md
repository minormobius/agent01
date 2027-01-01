# What has to move after 303

1 January 2027 · Computer-assisted proof draft for independent audit

[Placements](long_straight_growth145.md) · [Replay](long_straight_fixed303.py) · [Strict contact cover](long_straight_fixed303.cpp) · [Witnesses](long_straight_fixed303.json)

Fix any member of either extended sheet, 0 < k ≤ 10⁻⁶. Consider the remaining **double openings** only. Each needs two vertices and three faces between the two bridge tips. No completion of the two missing singles is assumed.

**With the 617 old vertices fixed, at least 47 bridge tips must move** on either sheet to complete the missing doubles together with all bridges. All other sixth-ring positions can be discarded and rebuilt. If all the previously completed fans must also be complete, **at least 53 already placed sixth-ring positions must move**, counting tips and the other new vertices together. The two lower bounds overlap. They do not add.

## Which requirements conflict?

Each entry in the two middle columns counts centers individually certified impossible under the indicated fixed coordinates. The rows are cumulative. There are 80 missing doubles on the first disk and 87 on the second.

| Fixed part, in addition to the old disk | First | Second | Disjoint requirements on first / second |
|---|---:|---:|---:|
| Only the two bridge tips of the tested center | 43 | 44 | 36 / 37 |
| All 385 bridge tips | 62 | 66 | 47 / 47 |
| Entire placement | **75** | **82** | 53 / 53 |

The five undecided centers on both sheets are **395, 479, 487, 525 and 574**. The last row still allows adding at most five of the missing doubles without moving an existing vertex. There is no claim these five are attainable or that the bounds are optimal.

For each excluded center save just the labels used for the turn, sphere and contact tests. The tests use the edges and triangles of the indicated subcomplex. An alternative completion that fixes those labels would satisfy the same premises for the exclusion. Thus at least one of those labels must move. With the old disk fixed, erase its labels from each such requirement. In row one the two tips alone remain. In row two only bridge tips remain. In row three other previously placed sixth-ring vertices can also occur. For the latter row require the same earlier faces to be present, allowing arbitrary new coordinates.

The replay selects pairwise disjoint requirements. At each step take a requirement meeting the fewest remaining ones, breaking ties by center number. Delete every requirement that meets it, including itself. Each selected requirement needs a different moved label. This is a lower bound for the stated simultaneous extension problems even if the moved points are chosen by a coordinated refit. No restriction on departures from the fifth disk follows from this counting argument.

## One-dimensional exclusion

Write t for the center and a and b for its tips. The known bridge at a has a third vertex c. Introduce x between a and the second new vertex y. Every solution has x at unit distance from t and a. Turn from c around t–a using both signed charts, covering the four closed half intervals. The positive chart at zero would give x = c and violate injectivity. In determinants containing both labels the [circle formula](long_straight_angles.hpp) divides their difference by a strictly positive factor away from zero, with sign fixed separately on each half interval.

Reject an interval immediately if some edge strictly pierces a triangle using the available faces up to (t,a,x). Otherwise y must be a unit sphere root about t,x,b. Test both signs, including a double root. If no metric contradiction is certified, each sign must give a strict piercing with the full fan available. An unresolved root or sign requests bisection. A depth limit reached without an exclusion fails the replay. No weak or paired sign decisions are needed. Each edge and triangle in the data is checked against the appropriate subcomplex before use.

The data use 1500 and 1501 as placeholders for x and y. Each entry gives the fixed part numbered 0, 1 or 2 in table order, the four labels (t,a,c,b), the two lists of contact tests and the terminal leaf count. Relabel only the used fixed positions, in increasing order, and use 617 and 618 for the temporary vertices in the integer checker. The first disk takes 1,636, 672 and 420 leaves for the **additional** exclusions at each stage. The second takes 1,689, 822 and 512. As controls remove the completed 409 or 463 fan, retain its tips and try to exclude it against nearby old triangles. Both controls stay unresolved on both disks as required.

Run `python3 -BSu long_straight_fixed303.py --fine` with assertions and a C++20 compiler. Omit `--fine` for the 40-bit grid. Both grids agree. The next test is to refit a shared bridge, its two doubles and the neighboring single fans together, using the smallest contact lists to identify other positions that can release several openings at once.
