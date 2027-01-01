# Why a second turn of 592 and 593 cannot recover 240

1 January 2027 · Computer-assisted proof draft for independent audit

[All bridges and 143 single fans](long_straight_fivebridges.md) · [Replay](long_straight_trade240.py) · [Interval cover](long_straight_trade240.cpp) · [Contact rows](long_straight_trade240.json) · [Other minimum supports](long_straight_localfive.md)

Use the coordinates and labels of the 143-single placement, for any 0 < k ≤ 10⁻⁶. Keep the fifth disk as an abstract complex and require injective facewise affine exact unit placement. For now hold its old positions fixed except for **592 and 593**, which can be chosen freely. The following conclusions hold after dropping every outer face other than those specified in each statement.

* **Closing 240 forces a change to both** (235,658,1004) **and** (236,685,1005). Keeping either one of these triangles at its displayed coordinates rules out every 240 fan.
* The same conclusion holds for **239** if the bridge (241,392,646) stays fixed. In fact only the edge 392–646 of that bridge is used.
* With the 233 and 235 fans held in place, **234** cannot close. With the fans at 326, 331, 333 and 337 held in place, **334** cannot close.

Thus the 143 assignment is inclusion maximal for the single fans, even allowing a new choice of 592 and 593 and discarding optional bridges. This is specific to the displayed coordinates. It does not bound the number of singles attainable after a joint refit.

## A common projection

Use the [rational charts](long_straight_fivechanges.md). Allow both charts of 593 about 125–240 from 126. Test contacts with the old face (125,240,593) before placing 592. Then take both signs about (125,593,239) for 592, including a double root. This exhausts its three unit constraints. The other two old triangles involving these positions are (125,239,592) and (125,592,593).

With the first specified triangle at 235 retained, add just the test of edge 125–592 against (235,658,1004). For the separate 236 proof replace that test by the one against (236,685,1005). Both contacts occur strictly if 592 and 593 revert to their positions in the 144 reference. The two independent covers force the **positive chart of 593 with parameter in [0.070,0.175]**. They require 47 and 44 terminal intervals respectively. The five starting intervals cover the complement, with overlap at the end boundaries. The zero parameter on the positive chart identifies 593 and 126 and is forbidden by injectivity.

## A displacement bound even if every outer position is free

Remove **both** extra contacts and repeat the old test, now allowing also the negative chart on [0.920,0.990]. All five old changes may be chosen freely since the three positions of the 375 component do not enter this projection. The remaining six intervals close in 45 leaves. The positive branch still precludes 240 by the next test. Thus even discarding all other sixth-ring faces, closing **240 forces 593 to move by more than 1.35 edge lengths** from its 143-single position, provided the 49 fixed old positions below stay in place.

Indeed the displayed 593 has positive parameter x in (0.116,0.117), as checked by inverting the chart. The required parameter v on the other chart is in [0.920,0.990]. On this circle of squared radius 3/4 the squared distance between those two choices is

    3(1+xv)² / ((1+x²)(1+v²)) > 1.35².

Use the two lower endpoints in the numerator and the two upper endpoints in the denominator. This is an endpoint comparison, with no assumption of a continuous path between placements.

## From the projection to the four exclusions

For 240 the entire retained 593 interval is excluded without reference to 592 or to either retained outer face. For 239 the verifier restores the two possible signs of 592 and includes the single test with 392–646. The 234 test uses neither 592 nor 593. Each fan starts with both full tip circles split into 16 pairs of signed half charts. Each remaining rectangle must fail by contact, an infeasible root or exclusion of both sphere signs. An exhausted inner budget requires further subdivision of the old turn. The [integer sign tests](long_straight_angles.hpp) include weak-sign pairing and one-sided limits where a tip would coincide with the previous opposite vertex.

| Fan | First axis from center, opposite | Second axis from center, opposite | Outer leaves | Inner visits |
|---|---|---|---:|---:|
| 240 | 593, 125 | 600, 126 | 5 | 4,336 |
| 239 | 592, 125 | 391, 124 | 70 | 138,458 |
| 234 | 386, 109 | 590, 115 | no old turn | 142 |

The replay replaces unused coordinates with placeholders. For 240 only **49 fixed old positions** are needed across both projections and the fan test. For 239 the corresponding union is **39**, and for 234 just **15**. None of the five moved old positions of the construction appears in any of those fixed sets. The exact sets are the old labels of the selected contact rows together with the anchors in `send`, omitting 592 and 593. Thus the respective conclusions persist if all other old positions are also freed. For 334 the [earlier fan check](long_straight_fiveleft.py) replays on the new disk in 556 leaves and does not use 592 or 593.

## Reversing the 241 test

Keep the four fans at 233, 235, 236, 378 and bridge at 232–387 in their dense positions. Drop all other outer faces. With the same old positions, including 592 and 593, **239 now closes**. Use positive charts on 239–391 from 124 at 0.04700791 and on 239–592 from 125 at −0.70900521. Take the positive root in that order. The control checks 3,462 additional pairs with 100 overlapping boxes. Restoring 392–646 makes that edge pierce the new triangle across 239–592. The edge label 646 becomes 633 in this smaller control.

Both native grids agree. Run with assertions and a C++20 compiler. Add `--chain` to replay the minimum result as well.

```sh
python3 -BSu long_straight_trade240.py --fine
```

The next compatibility test is to free both 235 and 236 together while requiring 240, with 239 and the 241 bridge included from the outset. Alternatively, changing fixed old anchors used by these projections can escape them.
