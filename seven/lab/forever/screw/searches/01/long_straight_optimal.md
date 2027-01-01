# Sharp repair costs with all 385 bridge triangles

1 January 2027 · Computer-assisted proof draft for independent audit

[Construction and full separation checks](long_straight_optimal.py) · [Two-star lower bound](long_straight_four311.md) · [Four- and six-star lower bounds](long_straight_squeeze407.md) · [Earlier twelve-change construction](long_straight_sixrim.md)

**Theorem.** For every member of the [common fifth-disk family](long_straight_all147.md), 0 < k ≤ 10⁻⁶, the following are the exact minimum numbers of old labeled positions that must change, allowing any rigid alignment. The minima are the same whether or not one requires **every boundary edge to carry its sixth-ring triangle**. The placements are injective and affine on each face with every edge of unit length.

| Full stars added to the original 232 | Minimum | Changed old labels in a witness |
|---|---:|---|
| 311, 344 | **4** | 311, 531, 532, 533 |
| 291, 311, 344, 345 | **6** | the four above and 292, 385 |
| 235, 236, 291, 311, 344, 345 | **8** | the six above and 552, 553 |

The lower bounds hold even if every other new triangle is discarded. The first follows from the local 96-position test. The other two use the [five- and seven-change enumeration](long_straight_sevenedits.md) followed by the [last eight cases](long_straight_eight.md), the [311 turn](long_straight_squeeze311.md) and the [407 turns](long_straight_squeeze407.md). The counts are joint minima. They cannot be obtained by simply adding pairwise bounds because the necessary sets of labels can overlap.

## How the fourth position makes the two stars fit

The old motion of 311 forces its two wings when their outside neighbors stay fixed. Freeing **533** gives the right wing at 532 a second angular parameter. This changes where the final triangle at 311 passes the bridge at 344.

Use the [circle coordinates](long_straight_pair6.md) with the original position as reference and chart +. The decimals below are exact rationals giving signed tangents of half angles.

1. Turn 311 about 204–205 by 0.04520785 and 533 about 205–312 by −0.01210181.
2. Solve 531 from 204, 311, 530 and 532 from 205, 311, 533. Use the positive three-sphere root in each listed order.
3. Add the two tips at each center in row order, then take the positive last root from the center and its two tips.

| Center | Other bridge end | Old opposite | Chart | Signed parameter |
|---|---:|---:|---:|---:|
| 311 | 531 | 204 | + | −0.78444368 |
| 311 | 532 | 205 | − | −0.66055642 |
| 344 | 568 | 176 | − | 0.83961379 |
| 344 | 407 | 177 | − | −0.28134214 |

All six old faces affected by the quartet are listed in the checker. For short turns about an ordered edge based at t with edge ray u and original opposite ray v, the displacement from the original position is

    z ((u − 2v) z + 2 u × v) / (1 + z²).

Grouping it this way avoids losing precision in the enclosure of the old positions. Unit lengths follow from the rotation and the three-sphere construction. A numerical residual test alone would not establish them.

## Adding the other stars

For the six-change repair also reflect 292 and reconstruct 385 as in the [earlier patch](long_straight_fiveofsix.md). Use its 291 fan and its 345–566 tip. Retune the 345–569 tip to 0.011 on chart − and use the positive final root. For eight changes add the [552 and 553 repair](long_straight_sixrim.md) and its two fans at 235 and 236. The checker tests each of the three constructions separately.

For the eight-change placement retain the parameters of the earlier bridge filling except for three bridges outside these six fans.

| Edge | Old opposite | Chart | Signed parameter |
|---|---:|---:|---:|
| 346–567 | 175 | − | −0.2456666 |
| 346–405 | 171 | − | −0.7250058 |
| 313–415 | 206 | − | 0.5395000 |

In particular the former short turn at 313–415 intersects the new 311 fan. Switching charts puts the triangle on the other side of the edge. For the two smaller repairs the script restores selected original bridge tips at unchanged anchors and rebuilds the others at the appropriate old positions. The four-change placement uses 0.3856268 on chart + at 292–385.

## Replay and limits

With the [disk prerequisites](long_straight_disk5.md), run `python3 -BS long_straight_optimal.py`. The upper bounds can be checked without the lower-bound searches. The checker identifies every face in the sixth disk, verifies the changed labels and complete stars, and accounts once for every old boundary edge. It tests all face pairs affected by a move or addition, first with just the specified fans and then with the rest of the bridges.

| Changes | Final vertices | Edges | Faces | Pairs in first test | Additional pairs | Overlapping boxes in both tests |
|---|---:|---:|---:|---:|---:|---:|
| 4 | 1,004 | 2,239 | 1,236 | 11,865 | 398,145 | 282 + 6,910 |
| 6 | 1,006 | 2,245 | 1,240 | 22,087 | 396,227 | 525 + 6,767 |
| 8 | 1,008 | 2,251 | 1,244 | 31,524 | 394,261 | 834 + 6,711 |

The eight-change placement lacks 996 faces of the sixth disk. Both larger witnesses trigger the [twenty-position obstruction at 292](long_straight_mirror292.md) even if all new faces are discarded. This proves neither that every optimal repair fails at 292 nor that ring six is impossible. A next construction should keep the four-position repair, avoid the forced reflection of 292 and test 291, 292 and 345 jointly.
