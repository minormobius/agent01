# Any two consecutive requests can share a rim triangle

31 December 2026 · [Replay](long_straight_neighbors.py) · [Integer guide changes](long_straight_neighbors.json) · [Individual requests](long_straight_options.md)

**Every one of the 232 adjacent pairs in the 233-center interval admits both complete seven-stars together.** The placements have exact unit edges, retain the earlier rows of 2, 5, 13, 34 and 89 full stars and keep identical coordinates through band eight. At each of any set of integer heights spaced at least eight apart on the [translating strip](long_straight.md), choose an adjacent pair independently.

The two stars share a triangle across their common rim edge. They must use the same new apex, with a compatible choice of the rest of each fan. Individual solvability alone gives no such compatibility.

## The finite family

1. The [178-star placement](long_straight_more.md) contains 159 adjacent pairs. We count them directly using the intrinsic rim order.
2. The remaining 73 pairs are assigned to 24 further placements. Each starts from the inner sector of the 169-star state or from A, with band eleven erased. Every change is at band nine or later. Each entry names the first center of its pair. The second is its successor in rim order. Each pair gets the union of its two lists of required vertices, so the common tip has just one guide.
3. Reconstruct each entire placement from its guides. Check all old stars, all requested new stars, the number of distinct new rim triangles and the actual adjacent pairs. The 25 placements cover the 232 pairs. The checker tests all 625 ordered products at offset eight, and a vertical span below nine covers larger offsets. It also tests the repeated base at all relevant translations.

Each group in the data file is used as a complete placement. The result does not require independent editing of that group. The first group supplies 9397 and 15207 with common apex 24604. In discovery, an intermediate state left vertex 15209 missing. Its two candidate positions collided with different parts of the sector. One interfered with the private triangles of 15207. Temporarily removing those triangles and searching again with 15209 included led to the final refit. The exact proof depends only on the saved placement.

```sh
python3 -BS long_straight_neighbors.py
```

This closes the local compatibility question for one prescribed consecutive pair. Independently chosen placements along the strip need not agree on their ninth and tenth bands at the same height. Extending this result to a longer prescribed interval, and ultimately to the complete boundary in a repeatable way, requires simultaneous compatibility.
