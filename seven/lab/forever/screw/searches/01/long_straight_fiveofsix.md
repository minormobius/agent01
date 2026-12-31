# Two repairs fit together, and either fifth star still fits

31 December 2026 · Computer-assisted proof draft for independent audit

[Construction and checks](long_straight_fiveofsix.py) · [Pair obstructions](long_straight_pair6.md) · [Six-center lower bound](long_straight_pairsix.md)

On each [common fifth disk](long_straight_all147.md), 0 < k ≤ 10⁻⁶, the following minima count changes in labeled old positions. All new positions are free.

| Required complete stars on the fifth ring | Minimum old positions changed |
|---|---:|
| 235, 236 | 2 |
| 291, 345 | 2 |
| 235, 236, 291, 345 | 4 |
| The preceding four and 311 | 4 |
| The same four and 344 | 4 |
| All six | [6 to 12](long_straight_sixjoint.md) |

**The two five-star placements agree on the entire four-star patch.** The last two stars cannot coexist on that repaired fifth disk, even after discarding the other four fans. Indeed the original 311/344 exclusion avoids every changed old label. The six-star lower bound also allows starting over and changing a completely different set of old labels.

## Construction

First use the [two-site repair](long_straight_pairsix.md#a-sharp-repair) at 552 and 553. For the second repair reflect 292 in the plane through 106, 107 and 434. At 106 take the negative last-ray root using the new 292 followed by 291. This gives 385. The only old faces touched by this second pair are (106,107,292), (106,291,385), (106,292,385) and (107,292,434).

Use the [circle convention](long_straight_pair6.md#the-forced-bridges) with signed parameter sz. At each center take the positive last-ray root in the row order given.

| Center | Other end | Old opposite | Chart d | Signed parameter |
|---|---|---|---|---|
| 291 | 385 | 106 | − | 0.3020465 |
| 291 | 551 | 105 | + | 0.0495070 |
| 345 | 566 | 175 | + | −0.7310833 |
| 345 | 569 | 176 | − | 0.0077967 |

To bound the last point more tightly, start with its known sphere-intersection enclosure. Let m be a fixed midpoint vector and e the unknown displacement from m. For each unit neighbor a,

    2(m−a)·e = 1 − |m−a|² − |e|².

Where the determinant of the three rows is bounded away from zero, enclose e by the cross-product inverse using the current enclosure of |e|². Intersect with the previous box. This preserves the already chosen solution. Three iterations suffice at 292, 385 and the last point at 291.

The four fans together have **629 vertices, 1,491 edges, 863 faces and 236 complete stars**. The checker tests 19,573 affected face pairs with 555 overlapping boxes. It also restores 552 and 553, removes the fans at 235 and 236, and checks 10,182 affected pairs for the separate 291/345 construction. For the two alternatives it starts from the four-fan patch each time and uses the two new guides at the indicated center. Each five-fan result has 632 vertices, 1,498 edges, 867 faces and 237 complete stars. There are 3,458 additional pairs per alternative, with 70 and 89 overlapping boxes respectively.

## Necessity and scope

The [pair scopes](long_straight_pair6.md#consequences-for-refitting) and old-edge implications exclude one change for 235/236 in 44 nodes and for 291/345 in 48 nodes. For the four-star calculation add the [extra reflection implications](long_straight_fivepins.json). The enumeration excludes three changes in 1,221 nodes. This also proves necessity for either larger patch.

After the [disk prerequisites](long_straight_disk5.md), run `python3 -BS long_straight_fiveofsix.py`. This is a local repair result. The two alternatives do not assert preservation of all 385 bridges or of the 137 simultaneous single gaps on the unmodified fifth disk.
