# Choosing a star with eight bands fixed

31 December 2026 · [Replay](long_straight_options.py) · [Groups of integer guides](long_straight_options.json) · [Fixed inner placement](long_straight_limits.md)

**Any one of the 233 requested centers can be completed while keeping the same first eight bands and the whole earlier 89-star row.** At each selected height of the [infinite strip](long_straight.md), choose a request independently. Any set of integer heights spaced at least eight apart works, including infinite sets. At each height one can instead choose the [placement with 178 simultaneous stars](long_straight_more.md).

This is a statement about the order of choices. For every label there exists a placement completing it. Fifteen placements suffice to cover all labels. It remains open whether one placement can complete the entire row. The result eliminates a specific kind of obstruction. With these eight bands fixed, no single missing star can obstruct the extension through eleven if bands nine and ten are allowed to refit.

## How far inward the repairs reach

Use the [169-star input](long_straight_assemble.md). Delete the eleventh band for each supplementary placement. All constructions retain the base at every integer height and all five earlier complete rows at each active height.

| Guides kept fixed | Additional requests witnessed | Cumulative coverage |
|---|---:|---:|
| Original input | 169 | 169 |
| Through band ten | 31 | 200 |
| Through band nine | 12 | 212 |
| Through band eight | 21 | 233 |

The first 200 are [sharp for the fixed tenth band](long_straight_limits.md). The count of 212 is a lower bound. Reaching 233 accounts for every label. For instance, the star at 15179 can be rescued after changing only the tenth-band guide at 9379 and reconstructing its descendants. Among the other repairs is 9432, where the earlier fixed shape forced a crossing of two old face cones. Some witnesses start from [placement A](long_straight89.md), which has the same first eight bands. Its changed ninth band is counted as part of the refit.

The repair at 15207 needed a wider search. Intermediate candidates left vertex 5810 and several dependents missing. Restoring the fan at 5810 moved the remaining defect to the vicinity of 15211. After that closed, the final missing vertex was 15243. The saved state reconstructs all of them. This is a sequence of discrete search states with holes. It gives no continuous motion through valid configurations.

The last request, 9397, adjoins 15207. A candidate for 9397 was based on the repaired 15207 interior. It left a group of holes near 5823 and 5824. Restoring those left 15251 missing. Requiring that vertex and the fan at 9397 together yielded the final individual witness. The replay works directly from the saved guides, without relying on this search history.

## Verification

Start with the anchor, its truncation through ten, and the corresponding truncation of A. Each supplementary group operates on one of the truncations. Propagate guide changes through every occupied descendant. The [independence test](long_straight_assemble.py) now allows empty outer bands and checks exactly which rim triangles have appeared. Each patch contributes just the requested fan on the eleventh band. At the earlier levels all faces remain present. Every patch has its own dependent vertices. The old and new faces belonging to distinct patches are checked against one another in both orders. Hence any subset of a group can be activated.

There are 18 endpoint states, comprising the 169 and 178 anchors, the two truncated choices and the 14 groups. The checker tests all 324 ordered combinations at translation offset eight. Every intermediate subset uses only faces of those endpoints. A joint vertical span below nine handles all greater separations. The common base is checked at every relevant translation.

Discovery started with the old vertices actually used by each exclusion. Besides refitting adjacent guides, allow changes near those witnesses, including remote contacts. When that fails, remove a short interval of the inner rim, give the desired star priority, then replace missing triangles. The search also tries previously successful repairs as starting positions. Remove edits one at a time when exact checks still pass. Finally group compatible repairs by their affected vertices and face intersections. The replay uses only the resulting integer guides and the exact geometry tests.

```sh
python3 -BS long_straight_options.py
```

The next question is whether two requests can always be served together, especially neighboring ones sharing a rim triangle. The harder induction problem requires a simultaneous repeatable extension at successive depths.
