# All 89 stars close on a translating strip

30 December 2026 · [Replay](long_straight89.py) · [Integer guides](long_straight89.json) · [Previous fixed-band results](long_straight_requests.md)

**There are two distinct exact placements of a complete sector of 2, 5, 13, 34 and 89 consecutive seven-stars.** Choose either at each of any set of integer heights at least six apart on the [straight ladder](long_straight.md). The strip retains its six-band base at every height. Both choices have the same coordinates through band eight. They differ on the two outer bands.

The row of 89 is complete in each placement separately. Neither switching between placements nor taking a union of their stars is needed. This resolves the sector problem. The result still has side boundaries and finite depth.

## The sector

Start at 123 and 124, two of the 43 complete fifth-level stars per period of the base. For a contiguous list of centers, take both bounding edge tips and all vertices between them in the next rim. Keep the two endpoints in the surface and omit them from the next list of centers. The replay reconstructs the lists directly from the tiling.

| Band added | Completed centers | New vertices | New triangles |
|---|---:|---:|---:|
| 7 | 5 | 15 | 20 |
| 8 | 13 | 36 | 49 |
| 9 | 34 | 91 | 125 |
| 10 | 89 | 235 | 324 |

This gives 682 vertex representatives and 920 face representatives including the 402 faces of the base. All 90 boundary-edge triangles of the last step are present. The 235 outer vertices give 233 centers for the [next band](long_straight11.md).

## Certificate

Run with assertions enabled in this directory.

```sh
python3 -BS long_straight89.py
```

The file stores all the guides above band six. A triple of integers divided by a billion selects a direction on a circle. A sign selects one of two intersections of three unit spheres. These choices define exact points. Positive radicands, nonzero divisors, membership in the positive half-space off the rail and edge checks are verified by outward integer intervals. The sphere formulas give exact unit lengths. The replay checks every required incidence against the original triangulation.

Each face added to the base uses labels from one height. The checker tests the base against itself, each extension against itself and the repeated base, then all four ordered pairs AA, AB, BA, BB across a gap of six. The span of the combined coordinate boxes in the direction of translation is less than seven. Further translates therefore cannot meet. The [separation test](long_straight_repair.py) cancels shared barycentric weights and certifies strict separating directions for the remaining hulls. This permits exactly the shared subfaces. The opposite side can be reflected onto the other rail as in the ladder construction.

## How the last gap moved

For each placement with holes, record which children remain incomplete. A set of requested children escapes the current table exactly when it intersects every missing set. We selected such sets of minimum size, solved for their fans while allowing band nine to move, then restored compatible tenth-band guides and refitted the rest. Floating-point proposals only selected candidates for replay.

The last four requests of size 13 all required 3582, 3583, 3589, 3597 through 3601, 5799, 5821 and 5825. Each additionally specified one of 3590 and 5811, and one of 5808 and 5810. Solving with 5811 and either of the last pair led to A and B. The former sharp bounds of 82, 84, 86 and 87 concerned other fixed inner coordinates.

## What remains

The construction permits independent choices **along** a line. It gives no rule for iterating **outward** indefinitely. A solution for the whole simply connected tiling still needs unbounded depth, compatibility across the sides and separation from every earlier face.
