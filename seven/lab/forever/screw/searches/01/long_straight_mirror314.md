# A final vertex at 311 excludes the 314–534–535 triple

1 January 2027 · Computer-assisted proof draft for independent audit

[Proof and positive controls](long_straight_mirror314.py) · [Old turn witnesses](long_straight_mirror314.json) · [Integer cover](long_straight_mirror314.cpp) · [Previous 42 cases](long_straight_mirror346.md)

Fix any [common fifth disk](long_straight_all147.md), 0 < k ≤ 10⁻⁶. Suppose an injective unit placement of the fifth disk completes the stars at 311 and 344. If the following 47 old positions agree with the reference, **314 must agree as well**.

    50 59 60 64 93 94 171 175 176 177 178 179 180 201 202 204 205
    206 207 208 308 309 310 311 312 313 342 343 344 345 346 407 415
    426 464 465 470 471 530 531 532 533 536 568 569 572 573

In particular 534 and 535 are free. The list omits all four potential partners 292–385, 550–551, 566–567 and 600–601 as well as 552–553. This removes all four occurrences of the triple in the [case table](long_straight_sevenedits.md). After the two earlier exclusions there are **38** choices left at equality for four stars or six stars, **32** when the star at 292 must also close.

## Why the last vertex matters

A fan adds two bridge triangles at the boundary edges through the center. It also adds two triangles joining their tips through one last vertex. For the first three combinations of arcs below the two bridges alone certify a collision. For the fourth combination the proof uses the rest of the fan at 311. For each possible last vertex it checks a local collision or an obstruction to the entire surviving bridge arc at 344. The vertex may differ across branches.

## Proof

If 314 changes, reflect it through the plane of its three fixed neighbors 207, 208, 536. Parametrize 534 on the circle about 207–313 with the reference 534 as angular origin. Use the [same charts](long_straight_pair6.md) throughout, with parameters in thousandths. Filter this circle by old contacts. Solve for both roots at 535 using 207, the reflected 314 and the moving 534. Five exclusions take 2, 3, 2, 2 and 21 terminal intervals. They leave only the positive chart with signed parameter in [−40,83], including zero.

Apply the four bridge filters from [the earlier projection](long_straight_turn534.py) in ten bands covering that interval. For subsequent tests enclose 534 over the entire interval. At 311 exclude the two short positive arcs at 311–531 by checking both last roots against the second bridge possibilities. At 344 exclude the negative side of the positive chart at 344–407 and the tail from 600 of the (−,−) chart. This uses both arcs at 344–568, including the widened (−,+) arc [710,905]. The checker accounts for six excluded rectangles at 311 and 154 excluded plus two infeasible at 344.

| 311–531 | 344–407 | Exclusion |
|---|---|---|
| −,− [205,1000] | −,− [166,600] | 11 bridge rectangles |
| +,+ [728,1000] | −,− [166,600] | 5 bridge rectangles |
| +,+ [728,1000] | +,+ [638,1000] | 4 bridge rectangles |
| −,− [205,1000] | +,+ [638,1000] | Whole fan at 311 |

For the final row, take the product of the first arc with each of the three remaining arcs of 311–532. Enclose both possible last vertices, including tangency. For each root separately, first test the old contacts. If these do not exclude the root, use all six edge versus opposite face tests between the proposed 344–407 bridge and each of the four new triangles at 311. The inner recursion bisects the 344–407 arc. It only accepts a cover if both children succeed. Failure to cover within eight levels causes subdivision of the outer rectangle. The code aborts on an unresolved outer rectangle at depth 38.

The 40-bit and 44-bit integer runs give the same 18,843 outer visits. Of 9,423 leaves, 9,392 fail locally for both roots and 31 use the additional bridge check for at least one root. The fine run traps signed overflow. The [integer arithmetic and paired sign checks](long_straight_angles.hpp) are shared with earlier work.

## Controls and replay

Set the signed turn to 80. Choose the positive 535 root with the above ordering. The resulting old disk, with exactly three changed positions, admits either full star separately. At 344 take (−,+,739) on 344–568, (+,+,648) on 344–407 and the negative last root. At 311 reuse its original [guide](long_straight_all147.py). Each placement has 620 vertices, 1,470 edges and 851 faces. Checking all 7,614 affected face pairs in each leaves 164 and 149 overlapping boxes respectively for exact separation. Placing both examples together, with the 344 vertices numbered first, makes edge 311–622 pierce triangle (344,407,618).

With the [disk prerequisites](long_straight_disk5.md) and a C++20 compiler, run `python3 -BS long_straight_mirror314.py`. This checks the two new exclusions starting with the saved 44-case table. For both precisions run the following.

```sh
python3 -BS - <<'PY'
from long_straight_mirror346 import reduce346, together, complete, repair, start
from long_straight_mirror314 import reduce314
q, g = together(*complete(*repair(*start())))
for fine in (False, True):
    reduce314(q, g, reduce346(q, g, fine=fine), fine=fine)
PY
```

The next triple 313–415–534 has the same four partner choices. Rotate 313 about 206–207. Solve 415 from 206, 312, 313 and 534 from 207, 313, 535. The 311 and 344 bridge axes remain fixed. Reuse the last row if the new filters imply the same arc bounds and the old contacts are reverified on the new geometry.
