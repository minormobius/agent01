# All 234 edge triangles with the same 147 full stars

30 December 2026 · [Replay](long_straight_restore.py) · [Guides and cuts](long_straight_restore.json) · [The original 147](long_straight11.md)

**The 147 complete stars of 160123 survive the two reopened edges.** With further refitting all 234 boundary edges receive a triangle, including all five that were missing. The earlier rows of 2, 5, 13, 34 and 89 remain complete. On the infinite ladder the four new placements can be chosen independently at integer heights at least eight apart.

| Placement | Vertices | Faces | Edge triangles | Full stars in the new row |
|---|---:|---:|---:|---:|
| 160123, control | 1,198 | 1,583 | 229 | 147 |
| 13 | 1,199 | 1,584 | 230 | 147 |
| 20 | 1,202 | 1,587 | 233 | 147 |
| 21 | 1,202 | 1,587 | 233 | 147 |
| 32 | 1,203 | 1,588 | 234 | 147 |

The counts include the repeated six-band base. The replay checks equality of the **sets** of completed centers. State 13 uses exactly the seven inner guide edits of the [two-edge repair](long_straight_exit.py). It adds 24538 and 24566 but omits 24540. The other three states keep every vertex label present in 160123. All four keep the coordinates through band nine.

## The last triangle forces a change 55 edges away

Both 20 and 21 lack only the triangle with tip 24663 over the edge from 15243 to 9420. They differ in what has to move.

* **20.** Delete all of band eleven. The retained faces through band ten exclude 24663 on the entire apex circle. Thus 233 of 234 edge triangles is sharp for this placement through band ten.
* **21.** Keep the first ten bands and just one more triangle, (15209,9399,24608). This already excludes 24663. The edges carrying 24608 and 24663 are 55 steps apart in the same rim order. Even if every other outer coordinate is free, completing both requires moving 24608 when the first ten bands are fixed.
* **32.** Keep those very same first ten bands of 21. Change four existing guides at 24608, 24609, 39817 and 39819 and add 24663. Reconstruct their descendants, including tips defined by three spheres. The 147 stars and all previous edge triangles survive. The displacement of 24608 exceeds 10⁻⁴ in at least one coordinate.

For each exclusion the [edge verifier](long_28.py) checks both semicircles by signed-volume tests with 13 strict cells and one paired cell. The original apex would duplicate a retained face. There is no allowed arc. The checks enlarge the old coordinate intervals by 10⁻⁴ per coordinate, subject to unit edges. The forced change in 21 concerns a particular input. It does not imply every intermediate vertex must move or a general limit on future rows.

## Replay

```sh
python3 -BS long_straight_restore.py
```

The records are differences from 160123, except for 32 which is relative to 21. As in the [89-star proof](long_straight89.md), the checker uses the integer guides to reconstruct exact unit vertices, tests all face pairs and the translated base, and verifies all 16 ordered products at offset eight. The combined vertical span is below nine. The control is checked separately by `long_straight11.py`.

The remaining 86 stars need private tips. The next test is to refit individual fans with all 234 edge triangles retained and compose the successful changes.
