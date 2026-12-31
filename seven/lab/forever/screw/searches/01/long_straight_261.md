# Closing 261 stars of the sixth ring

31 December 2026 · Computer-assisted proof draft · [Full verifier](long_straight_261.py) · [Angles and signs](long_straight_261.json)

**There is a continuous exact unit placement of a rooted patch with 493 complete stars**, including the complete fifth disk, all 385 bridges and 261 of their intervening fans. The inner motion is the same for every 0 < k ≤ 10⁻⁶. This improves the [193 simultaneous fans](long_straight_193.md) by 68 after changing the underlying fifth ring. Twelve of the new fans occur where the former fifth disk precluded closure for every bridge angle.

| Gaps | Present | Still missing |
|---|---:|---:|
| One vertex | 99 | 48 |
| Two vertices | 162 | 76 |
| Total | 261 | 124 |

## Why reconsider a completed star?

I started with the [twelve jointly repaired stars](long_straight_unlock6.md). Choosing mutually compatible fans over those bridges gave a total of 199. Turning a bridge shared by two open centers raised this to 227. A bridge with a completed neighbor had seemed unavailable, since changing it destroys the old neighbor's unit fan. But removing that fan temporarily lets us rotate the bridge and solve for both fans together. This gave 253 and then 257. Opening both neighbors at once and re-closing all three gave four more, at 255, 284, 377 and 538.

These intermediate counts describe discovery. Only the final selection is needed by the proof. The replacement procedure is a search over placements. There is no claim of a path between consecutive search states.

## Direct verification

Start on the twelve-star patch. Each of 76 selected tips is incident to exactly one triangle there. Replace each by the projection of the stored guide onto its unit circle. Then add 249 fans (87 one-vertex and 162 two-vertex), by the [same sphere and circle formulas](long_straight_193.md). The stored integers use billionths, with the two tips in face order. All projections and root signs are verified on the full incoming enclosures.

The rooted identification finds 1,425 vertices, 3,340 edges and 1,916 distinct triangles. The complete stars are precisely the old 232 and the specified 261. Of 1,138,960 pairs involving changed triangles, 12,217 have overlapping coordinate boxes. All their common-vertex partitions pass strict separation. The unchanged pairs inherit injectivity.

Run `python3 -BS long_straight_261.py` after the [fifth-disk proof](long_straight_disk5.md). This includes the 385 bridges and the twelve-star refit. The full sixth disk would need 200 more vertices and 324 more triangles. The next test is to free all bridge positions and count which of the 48 remaining one-vertex gaps are genuinely blocked by the new fifth disk. No optimality or infinite extension follows from the count here.
