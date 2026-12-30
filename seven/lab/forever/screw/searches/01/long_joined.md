# 65 complete sixth-band fans with all 89 outside triangles

30 December 2026 · [Verification and regeneration](long_joined.py) · [65 fans](long_joined.json) · [All rim edges](long_rim65.json) · [24 exclusions](long_rim65_cells.json)

**The union of the two previous 64-center lists is realizable.** In particular 81 and 120 close together. The [41-center run](long_rejoin.md) from 66 through 84 survives. Every remaining edge on the fifth rim also has its outside unit triangle. The full strip is proper, has 120 complete-star orbits per screw step and contains the five-ring ball at every spine vertex. This leaves 24 of 89 fans open in the sixth band.

| Placement | Completed fans | Vertex / edge / face orbits | Last relative index | Tested pairs |
|---|---:|---|---:|---:|
| Joined | 65 | 323 / 766 / 443 | 10 | 2,060,393 |
| Rim65 | 65 | 337 / 794 / 457 | 10 | 2,192,686 |

In both cases all nonincident faces are disjoint and incident faces intersect precisely as specified. The [recursive construction](long_five.md) enforces unit edges, and the positive rise separates the remaining offsets. Both records also pass an independent clearance test for injectivity under Euclidean displacements of .00000004 per vertex. This is a sufficient tolerance, smaller than for the [previous 64-fan rim](long_rim.md). Deforming the first record to the second changes positions. Their completed lists agree.

## Replay

Use Python 3.10 or later with assertions enabled. The standard library suffices for the first command. It checks both records, including the 14 additional tips in the second, and all the exclusions. The second command checks just the first placement.

    python3 -BS long_joined.py
    python3 -BS long_six.py long_joined.json

With NumPy, SciPy and a C++ compiler, optionally regenerate the choices. This reproduced every integer guide and sign in both records here. The last command independently generates the exclusion trees with a common coordinate tolerance of 1/10¹¹. Use a fresh output path.

    g++ -std=c++17 -O3 -Wall -Wextra -fPIC -shared long_contact.cpp -o /tmp/joined.so
    OPENBLAS_NUM_THREADS=1 python3 -B long_joined.py --refit /tmp/joined.so
    OPENBLAS_NUM_THREADS=1 python3 -B long_cover.py long_rim65.json /tmp/verify65.json --den 100000000000

## Getting past the trade

The [earlier 64](long_pair.json) has 120 and lacks 81. The [other 64](long_run.json) has 81 and lacks 120. Start with the latter. Align the former's neighborhood of 120 using the two rim neighbors 58 and 121. Transfer only the four missing positions, fit the graph neighborhood of radius two around them, then release all nonspine variables.

The last step was sensitive to the target contact margin. Two trials at .0000004 and .0000001 failed exact reconstruction. Reducing the target to .00000002 finally produced an exact placement. Rebuild the points from the integer guides and increase the margin gradually to obtain joined. Only exact replay determines acceptance.

Adding the other 14 tips at once initially sent 174 and 227 almost onto 52. Instead, transfer their angles from the earlier rim relative to 52 on their respective circles. The other twelve start from individual 4,096-point circle scans. Refit jointly and increase the margin again. The saved rim uses every edge tip 144 through 232.

## Why one more fan requires a change

Keep the full rim65 placement. Even without requiring any screw symmetry in the extension, **none of the 24 missing fans can close individually**. The [gap checker](long_rim.py) uses the [same one- and two-circle proof](long_rim.md#all-remaining-fans-with-edge-tips-retained) as on the old rim.

* At 62 the two edge tips are farther apart than √3. At the other seven one-private-tip centers, both sphere-intersection choices have forced piercings.
* At the sixteen two-private-tip centers, the 256 initial chart products and 183 four-way subdivisions give 805 terminal boxes. In 402 the two private tips cannot be a unit apart. In 403 a proposed face necessarily intersects a retained one.

The old points used by each exclusion may move independently within the following coordinate bounds in its marked frame, maintaining the required unit edges.

| Centers | Allowed change per coordinate |
|---|---:|
| 103, 112 | 10⁻⁷ |
| 121 | 10⁻⁸ |
| 127 | 10⁻¹¹ |
| Other twenty | 10⁻⁶ |

These are local obstruction tolerances. They do not bound the changes needed by a different choice of inner geometry. The next test is to release the entire sixth band, check both ends of the long run and determine which gaps still force a change of the first five rings. Infinite width remains open.
