# Four bridges fit, either star closes, and every joint closure fails

1 January 2027 · Computer-assisted proof draft for independent audit

[Checker](long_straight_last311.py) · [Contact lists](long_straight_last311.json) · [The two motions](long_straight_threeangles.md) · [Coupled integer cover](long_straight_mirror314.cpp)

**Theorem.** For each 0 < k ≤ 10⁻⁶ there is an injective exact unit placement of the [common fifth disk](long_straight_all147.md) with ten old positions changed and with stars 235, 236, 291 and 345 complete. On the same placement,

* the four bridges required by stars 311 and 344 fit simultaneously, with 344 complete,
* 311 can be completed on exactly the same pair of tips at 311 if we remove 344's four new faces,
* no choices of any sixth-ring vertices can complete 311 and 344 together.

This is a finite obstruction at specified old coordinates. The third statement holds even after freeing every old position outside the 47 printed by the checker. Those positions omit 292, 385, 552 and 553. The result gives no global obstruction to the tiling.

## Witnesses

Start from the [four-star construction](long_straight_fiveofsix.py). Take the turns at 311 and 343 from the [two-parameter family](long_straight_threeangles.md) at 0.042 and 0.152 respectively. Refit the 345–569 bridge to parameter 0.0115 in the negative chart, with positive root for the last vertex from 345, 626, 627. The ten old changes are 292, 311, 343, 385, 407, 465, 531, 532, 552 and 553. All coordinates are rebuilt from their unit constraints and checked against the original old positions.

For the next tips use the negative chart with exactly the following signed parameters. Use positive final roots, with the center followed by the tips in row order.

| Center | Other bridge end | Old opposite | Parameter |
|---|---:|---:|---:|
| 311 | 531 | 204 | 0.080000 |
| 311 | 532 | 205 | −0.633000 |
| 344 | 568 | 176 | 0.862822 |
| 344 | 407 | 177 | −0.266916 |

| Additional faces | Vertices | Edges | Faces | Affected pairs | Overlapping boxes |
|---|---:|---:|---:|---:|---:|
| 311 complete | 632 | 1,498 | 867 | 31,376 | 795 |
| 344 complete and both 311 bridges | 634 | 1,502 | 869 | 33,111 | 863 |

On the combined labeling the positive last root at 311 makes edge 311–631 pierce the opposite bridge (344,407,633). The negative root makes edge 531–629 pierce (311,630,631) within its own fan.

## Freeing every new vertex

Reset to the 617 old vertices. Use the [circle and contact conventions](long_straight_pair6.md) for all four bridges. First project the full star at 344. The two filters take 14 and 9 terminal intervals. The left tip on 344–568 is in (−,+) 820–963 or (+,−) 0–24 in thousandths. The right tip on 344–407 is in (−,−) 7–1000, (+,−) 0–114 or (+,+) 626–1000.

The 344 joint calculation removes the first right range from 600 up using 807 contact rectangles and one distance failure. Against the first left arc both other right ranges fail in 941 rectangles. Against the second left arc 24 ordinary rectangles and the [rescaled corner](long_straight_corner344.py) with 8 and 17 rectangles on its two sides suffice. Thus the tip on **344–407 must be on (−,−) 7–600**.

At 311 the filters take 10 and 13 intervals. The remaining seven left arcs and two right arcs give 14 jobs. On each product, solve both possible final roots at 311. For a root that survives the local checks, require a contact with some face of this fan for **every** position of the 344–407 bridge on the projected interval. The contact may vary across subdivisions of that interval. Testing only the two bridge triangles at 311 would miss the obstruction in the explicit controls.

The integer proof took 786 visits. Of the 400 leaves, 8 were infeasible by distance, 238 failed locally for both roots and 154 used the projected bridge. The same counts held at 40 and 44 fractional bits, with signed overflow trapping on the second run.

Run `python3 -BS long_straight_last311.py` after the [disk prerequisites](long_straight_disk5.md) with a C++20 compiler. The open step is to cover continuous old turns or find a compatible refit elsewhere. This check alone eliminates no entire one-parameter family.
