# 508 complete stars and five remaining one-vertex obstructions

31 December 2026 · Computer-assisted proof draft · [Placement replay](long_straight_276.py) · [Seed and 142 individual openings](long_straight_double6.py) · [Twelve-position bound](long_straight_five6.py)

The [sixteen-repair disk](long_straight_271.md) had seven individual obstructions. **234 and 319 now close simultaneously with all sixteen earlier seed stars and all 385 bridges.** The fourth disk is unchanged. The construction works on the entire interval 0 < k ≤ 10⁻⁶. With further closures the resulting rooted patch has 1,447 vertices, 3,399 unit edges, 1,953 triangles and **508 complete stars**. A full sixth disk would add 178 vertices and 287 triangles.

| Seed | Single gaps closed together | Double gaps closed together | Total | Single gaps possible individually |
|---|---:|---:|---:|---:|
| Sixteen repairs | 103 | 168 | 271 | 140 of 147 |
| Eighteen repairs | 107 | 169 | 276 | 142 of 147 |

Only **251, 268, 278, 312 and 345** are individually impossible among the 147 single gaps on this fifth disk. Each of the 142 positive tests frees all sixth-ring positions except for the tested star. Of the 109 gaps still open in the joint placement, 40 are single gaps and 69 are double gaps. No exhaustive classification of the double gaps is claimed.

## Rebuilding both conflicting fans

An initial search dropped the other sixth-ring faces and allowed each short segment of the fifth ring to move. Solving 234 this way disrupted 233. At 319 the new triangles crossed the old closure at 321. The successful search rebuilt the obstructed fan and its competitor in the same trial, then regrew the other affected bridge tips. Trials that preserved an individual opening at 318 were especially useful.

| Paired centers | Fifth-ring labels released in the last search | Bridge tips resampled |
|---|---|---:|
| 319 and 321 | 318, 418, 320, 319, 529, 528, 585, 584 | 10 |
| 234 and 233 | 553, 591, 590, 234, 233, 386 | 7 |

The [stored seed](long_straight_double6.json) gives a single simultaneous refit relative to the [385-bridge placement](long_straight_385.md). It changes 87 fifth-ring positions and uses 222 active labels, 506 equations and 91 fixed anchors. The [weighted inverse check](long_straight_unlock6.md) gives maximum input error below 0.000037 and maximum output bound below 0.000337. Rechecking all 319,642 affected pairs requires the detailed separation test on 6,400 overlapping boxes.

For the [joint continuation](long_straight_276.json) reproject 96 otherwise free tips and add 89 single and 169 double fans. In particular the search refits 298 with 562 and 608, 574 with 575, and 466 with 347. The final verifier reconstructs the patch, checks its rooted incidence and tests 1,219,922 affected pairs, with 13,339 overlapping boxes. The result is a lower bound for simultaneous growth.

## What still has to change

The individual replay adds 124 positive witnesses to the eighteen seed stars. Four guides at 297, 298, 318 and 320 replace old choices. The other 120 witnesses and the five negative certificates use earlier data, with every sign checked again. The separate [repair bound](long_straight_five6.py) rechecks the two [moving-end exclusions](long_straight_swing.md), nine additional angular proofs, 8,240 noncoplanar pins and 668 reflection implications. It drops seventeen earlier reflection witnesses.

Any injective unit placement completing the five remaining fans must change **at least twelve of these 617 positions**, even allowing changes to all inner layers. At twelve the necessary conditions leave 1,343 candidates. Of these, 1,264 stay on the rim and 79 reach layer four. The latter all change 205, 311, 312, 532 and 533, with 205 the only site inside the fifth ring. There is no assertion that any candidate is feasible. The [sixteen-position result](long_straight_swing.md) uses different starting coordinates and requires all seven earlier fans.

## Replay

After the [fifth-disk prerequisites](long_straight_disk5.md) run `python3 -BS long_straight_276.py` for the construction and all 147 individual decisions. Run `python3 -BS long_straight_five6.py` for the necessary repair count. Use the same directory and keep assertions enabled. Neither finite construction settles extension to all rings.
