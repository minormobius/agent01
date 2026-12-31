# Choosing a star with eight bands fixed

31 December 2026 · [Replay](long_straight_options.py) · [Groups of integer guides](long_straight_options.json) · [Fixed inner placement](long_straight_limits.md)

**Of the 233 requested centers, 232 can each be served on demand** while keeping the first eight bands identical and the entire 89-star row complete. The same statement holds independently at infinitely many heights on the translating strip, at any integer spacings of at least eight. The replay checks a family of 14 placements whose sets of full stars cover those 232 labels. The remaining request is 9397. There is no exclusion here for it once band nine is free.

The order of quantifiers matters. For each selected height, first choose one of the covered requests. Then take a placement containing it. A single placement with [178 simultaneous stars](long_straight_more.md) is available separately. These results do not make all 233 stars coexist in one sector.

## How far inward the repairs reach

Use the [169-star input](long_straight_assemble.md). Delete the eleventh band for each supplementary placement. All constructions retain the base at every integer height and all five earlier complete rows at each active height.

| Guides kept fixed | Additional requests witnessed | Cumulative coverage |
|---|---:|---:|
| Original input | 169 | 169 |
| Through band ten | 31 | 200 |
| Through band nine | 12 | 212 |
| Through band eight | 20 | 232 |

The first 200 are [sharp for the fixed tenth band](long_straight_limits.md). The last two counts are lower bounds. For instance, the star at 15179 can be rescued after changing only the tenth-band guide at 9379 and reconstructing its descendants. Among the other repairs is 9432, where the earlier fixed shape forced a crossing of two old face cones. Some witnesses start from [placement A](long_straight89.md), which has the same first eight bands. Its changed ninth band is counted as part of the refit.

The repair at 15207 needed a wider search. Intermediate candidates left vertex 5810 and several dependents missing. Restoring the fan at 5810 moved the remaining defect to the vicinity of 15211. After that closed, the final missing vertex was 15243. The saved state reconstructs all of them. This is a sequence of discrete search states with holes. It gives no continuous motion through valid configurations.

## Verification

Start with the anchor, its truncation through ten, and the corresponding truncation of A. Each supplementary group operates on one of the truncations. Propagate guide changes through every occupied descendant. The [independence test](long_straight_assemble.py) now allows empty outer bands and checks exactly which rim triangles have appeared. Each patch contributes just the requested fan on the eleventh band. At the earlier levels all faces remain present. Every patch has its own dependent vertices. The old and new faces belonging to distinct patches are checked against one another in both orders. Hence any subset of a group can be activated.

There are 16 endpoint states including the two empty choices. The checker tests all 256 ordered combinations at translation offset eight. Every intermediate subset uses only faces of those endpoints. A joint vertical span below nine handles all greater separations. The common base is checked at every relevant translation.

Discovery started with the old vertices actually used by each exclusion. Besides refitting adjacent guides, allow changes near those witnesses, including remote contacts. When that fails, remove a short interval of the inner rim, give the desired star priority, then replace missing triangles. The search also tries previously successful repairs as starting positions. Remove edits one at a time when exact checks still pass. Finally group compatible repairs by their affected vertices and face intersections. The replay uses only the resulting integer guides and the exact geometry tests.

```sh
python3 -BS long_straight_options.py
```

The immediate test is whether 9397 can be recovered, first by itself and then together with its neighbor 15207. The harder induction problem requires a simultaneous repeatable extension at successive depths.
