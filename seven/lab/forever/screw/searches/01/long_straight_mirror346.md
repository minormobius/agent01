# The two discrete 346–567 cases fail together

1 January 2027 · Computer-assisted proof draft for independent audit

[Checker](long_straight_mirror346.py) · [Witnesses](long_straight_mirror346.json) · [Table before this test](long_straight_sevenedits.md)

Fix a member of the [common fifth-disk family](long_straight_all147.md), 0 < k ≤ 10⁻⁶. In any injective unit placement of the fifth disk completing stars **291 and 345**, agreement with the reference at the following 47 labels forces agreement at **346**.

    10 50 59 60 61 63 64 79 93 105 106 107 126 130 131 135 171
    175 176 177 178 198 199 204 205 206 244 249 291 292 305 311
    312 345 385 393 395 405 413 434 531 532 533 551 566 569 601

All other old positions and all new positions are free subject to the unit equations and injectivity.

## Proof

Assume 346 changes. Its three fixed neighbors 171, 175 and 405 are noncollinear, so reflection across their plane is forced. Solve for 567 at unit distance from 175, the reflected 346 and 566, in this order in the [root formula](long_straight_fiveofsix.py). For the negative root the old edge 311–531 pierces the old face (175,346,567). For the positive root use the following projections, recomputed with the new coordinates of both 346 and 567.

1. At 291 the bridge on 291–385 still has to be in the chart (−,−) with parameter in [322,372] thousandths. The two initial circle filters take 10 and 16 intervals. Testing the other bridge and both final roots excludes 203 rectangles by contact and six by distance. See the [chart and projection conventions](long_straight_pair6.md).
2. At 345 the two circle filters take nine and eleven intervals. On 345–566 the remaining chart, sign and parameter combinations in thousandths are (−,+,705–1000), (+,−,683–1000) and (+,+,0–83). On 345–569 they are (−,+,5–118) and (+,+,0–16).
3. For each of the six products, the [integer checker](long_straight_turn569.cpp) tests the 345–569 bridge against the entire remaining arc of 291–385. Where that test does not suffice it checks both roots of the last vertex at 345. The kernel uses a turn parameter for 569. Its interval [0,1/1000] includes the required fixed value zero. The circle filters in step 2 are needed only at zero. No conclusion for a moving 569 follows here.

Both the 40-bit and the 44-bit grids give 7,654 visits, with 43 leaves excluded by the two bridges and 3,787 by contacts for both last roots. The fine run traps signed overflow. The tree identity is 2(43 + 3787) − 6 = 7654.

## Consequences

The proof uses none of 343, 344, 407, 465, 552, 553 or 568. Thus both triples 343–407–465 and 344–407–568 lose the partner 346–567. No enumeration of the triples' turns is needed.

This leaves **42** possible five-change sets for 291, 311, 344 and 345. Adding 552 and 553 gives the 42 remaining seven-change sets for all six target stars. Requiring star 292 as well leaves **35**. All seven cases that use only one circle in the four-star placement orders use 292–385, so none survives the 292 test. The 35 remaining orders each have two circles, plus one for 552–553 in the six-star problem. These are upper bounds on the number of old angles to search, with discrete root choices and new vertices still to handle.

## Replay

With the [disk prerequisites](long_straight_disk5.md) and a C++20 compiler, the following replays the additional test on both grids. The counts of remaining cases use the [previous table](long_straight_boundary7.json), checked by the [direct enumeration](long_straight_sevenedits.py) with `--candidates`.

```sh
python3 -BS - <<'PY'
from long_straight_mirror346 import reduce346, together, complete, repair, start
q, g = together(*complete(*repair(*start())))
for fine in (False, True):
    reduce346(q, g, fine=fine)
PY
```

Next try the triple 314–534–535. Here 313 is unchanged by hypothesis. Reflect 314 in the plane through 207, 208 and 536, bound the turn of 534 about 207–313 and solve for 535. Seek a conflict at 311 and 344 without using the partner pair.
