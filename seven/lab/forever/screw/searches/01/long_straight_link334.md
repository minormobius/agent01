# Only the 522–523 pair survives the two-change tests near 334

1 January 2027 · Computer-assisted proof draft for independent audit

[Replay](long_straight_link334.py) · [Integer checker](long_straight_link334.cpp) · [Contacts](long_straight_link334.json) · [Previous exclusion](long_straight_omit520.md)

For either 144-single fifth-disk family, 0 < k ≤ 10⁻⁶, require full stars **326, 333, 334 and 337**. If at most two positions of the [91-label set](long_straight_last334.md) change after alignment, those positions must be **522 and 523**. All new vertices are free. The necessary range for turning 523 about 333–188 from 187 on T− is [−0.180,0.095] with negative root for 522, or [−0.560,−0.460] with positive root. The ordered centers for 522 are 188, 332, 523.

Thus at seven old changes from the original 144, the [66 possibilities](long_straight_refitfive.md) on the other side give **at most 66 supports** for the whole sixth disk. At five from the second 144 the same pair near 334 is compulsory. These are necessary conditions for two specific reference families.

## A different order for the 334 link

It remains to exclude 560–561 from the [two pairs](long_straight_omit520.md). The old turn bound for 560 is T−[−0.180,0.020] about 334–186 from 187. Erase both old positions. Use the turn only in the last step of constructing the 334 fan. The location of 561 is never needed.

Write the new path in the link of 334 as **429, X, Z, Y, 560**. Place X by rotating about 334–429 from 187. Without either erased site, the bridge contact filter permits only T−[−0.180,−0.008], T−[0.015,0.080] or T+[0,0.020]. Then choose Z about 334–X from 429 over its **entire circle**. This order tests the two triangles on the 429 side independently of the old turn. Both axes are unit edges with a known equilateral opposite. Positive-chart parameter zero identifies two distinct labels and can be discarded using the [factored determinants](long_straight_angles.hpp).

For each outer box in these two parameters, one of four exclusions suffices.

* An edge already hits a disjoint triangle.
* For **every** allowed 560 the three unit spheres about 334, 560 and Z have no usable common point Y. Check both signs, subdividing the old turn inside the fixed outer box. Include the old face 186–334–560 here.
* The two triangles prevent a required bridge at 337. On its negative first chart exclude every projected 428 bridge. On its positive first chart exclude every projected 558 bridge. Both tests must pass.
* No complete fan at 333 can coexist with the two triangles. Sweep both tips and both final signs. This test is only needed when both outer parameters are negative on T−.

Recompute the [projections](long_straight_triad334.md) with all contacts using 560 or 561 removed. These take 2,221 leaves at 333 and 12 first-tip leaves followed by 5,539 fan leaves at 337. The Python driver checks every contact against the faces available at its stage. A failed inner cover only requests a smaller outer box. A depth or visit limit cannot certify exclusion.

Both grids gave **1,049 outer leaves**. Local contacts accounted for 140, closure through 560 for 816, bridges at 337 for 53 and the fan at 333 for 40. The latter test used 4,634 inner visits including unsuccessful attempts. As a control, 560 at T−(−0.080) with the positive root for 561 moves both sites and gives an injective old disk, with 2,535 affected face pairs and 76 overlapping boxes.

Run `python3 -BSu long_straight_link334.py --fine` with assertions enabled and a C++20 compiler. Omit `--fine` for the 40-bit grid. Add `--chain` to replay the prior dependencies. Next check 337 against the 523 turn and use the free fans at 333 and 334 wherever that single-star obstruction ends.
