# Both four-site paths have fixed sphere signs

1 January 2027 · Computer-assisted proof draft for independent audit

[Two paths at entry](long_straight_endturn.md) · [Replay](long_straight_endbands.py) · [Two-angle cover](long_straight_endbands.cpp) · [Contacts](long_straight_endbands.json)

Keep the assumptions of the [two paths theorem](long_straight_endturn.md). Compare with any 144-single reference, 0 < k ≤ 10⁻⁶, allowing at most four changes inside the same 97 old labels, arbitrary changes elsewhere, and all new positions free. Require the fifth disk, full stars at 233, 235, 236, 378 and a bridge on 232–387.

**Result.** Both surviving paths use only the negative chart for both independent old turns. These are necessary enclosures in the signed tangent half-angle parameter. The last sign uses the ordered sphere centers shown.

| Center turn | End turn | End axis and opposite | Final old root |
|---|---|---|---|
| 233 in [0.532, 0.553] | 552 in [−0.920, −0.270] | 110–232 from 111 | 553 positive about (110,233,552) |
| 234 in [−0.401, −0.264] | 591 in [0.003, 0.190] | 115–235 from 116 | 590 positive about (115,234,591) |

The center angles, 386 signs and 553 sign are inherited. The new cover does not use 386. For each center box take the entire endpoint circle, split into four signed half charts. Test old contacts, then both signs still under consideration. Outside the stated bands all signs must be excluded. Inside, the positive sign can stay unresolved. Split the longer interval if necessary.

## Why the apparent negative branch at 590 disappears

Almost coplanar endpoints defeat separate strict crossing checks. Keep the contact between 235–591 and (109,115,234) available **after** placing 590 as well as before. The adjacent face (115,234,590) gives a second test on that same edge. The two rows can require opposite weak signs of the determinant on (235,591,115,234). When their other four signs each hold strictly, one face must meet the edge. At zero the common edge of the faces can meet 235–591, also forbidden. The [sign cache](long_straight_angles.hpp) pairs these rows only within one call on one box.

| Endpoint | Early contact leaves | Further exclusion leaves | Retained leaves |
|---|---:|---:|---:|
| 552 | 10 | 155 | 21 |
| 591 | 353 | 257 | 67 |

The two [old disk controls](long_straight_endturn.md) remain inside the respective boxes. No new face has been used for these restrictions.

## Recovering the 236 cut when 591 moves

On the 234 path the [earlier filter](long_straight_hinge386.md) for the tip across 236–388 used a fixed triangle (115,235,591). Delete all faces incident to any of the four movers. With new contact rows the positive chart must now include [0.064,0.099] and [0.408,1] as well as the two old intervals. Enlarge the negative chart down to −1.

Restore the single face (115,235,591) with one interval enclosure for 591 spanning [0,0.190]. Give the 235–588 tip all its remaining angles. Test the full fan at 236 and both signs of its last vertex for each of eight subintervals of [−0.278,0.040] on the negative chart of the 233–553 tip. The [native cover](long_straight_fourfans.cpp) closes 144 starting rectangles in 10,601 leaves. Thus the **233–553 tip** from 110 is restricted to the negative chart (0.040,0.149] or the positive chart [0,0.047] or [0.218,0.649]. The neighbor 591 can move throughout its allowed band.

The 40 and 44 bit runs agree. Run with assertions and g++ supporting C++20. The second command includes the preceding exclusions and controls.

```sh
python3 -BSu long_straight_endbands.py
python3 -BSu long_straight_endbands.py --fine --chain
```

The remaining question is whether either path admits the 233 fan with the other requirements. These bounds concern repairs of a specific family and give no general obstruction to the tiling.
