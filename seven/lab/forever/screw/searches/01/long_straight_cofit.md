# A crossing independent of the repair at 311

1 January 2027 · Computer-assisted proof draft for independent audit

[Checker](long_straight_cofit.py) · [Integer kernel](long_straight_free531.cpp) · [Previous two placements](long_straight_turn566.md)

**Theorem.** Take any member of the [common fifth-disk family](long_straight_all147.md), 0 < k ≤ 10⁻⁶. In an injective unit placement completing **291 and 345**, at least one of these 56 old labels must change after any rigid alignment.

    10 45 49 50 59 60 61 63 64 77 79 80 93 105 106 107 126 129 130
    131 135 171 172 175 176 177 178 198 199 203 204 205 206 244 249
    291 292 305 310 312 344 345 346 347 385 393 395 405 407 413 434
    530 542 551 569 601

In particular one can simultaneously release **311, 531, 532, 533, 552, 553, 566 and 567**, and every new vertex. This rules out an entire eight-label choice for completing the seven stars. The conclusion also applies when all 561 other old positions are free. No hypothesis about completing 292, 311 or 344 is needed.

## How two successful closures collide

Turn 311 about 204–205, 533 about 205–312 and 566 about 175–345 by the exact positive-chart parameters 0.040, −0.016 and 0.066. Use the positive sphere roots for 531, 532 and 567 with anchors (204,311,530), (205,311,533) and (175,346,566). The following stars close separately on this **same** old placement. The two bridge entries give chart, then signed parameter. The last root uses the center followed by the tips in table order.

| Center | Left | Right | Root | Pairs checked | Overlapping boxes |
|---|---|---|---|---:|---:|
| 291 | 551 (−, −0.44836744) | 385 (−, −0.48795716) | − | 10,972 | 252 |
| 345 | 566 (+, −0.75011257) | 569 (−, +0.00054010) | + | 10,972 | 307 |

Label the two tips and last vertex at 291 by 617–619 and those at 345 by 620–622. Edge 621–622 pierces face (291,551,617). This gives a positive control for each isolated fan and an exact negative control for their union.

## Uniform exclusion

Write A and X for the 291 tips at 551 and 385. Write L and R for the 345 tips at 566 and 569. Use the [signed chart convention in thousandths](long_straight_pair6.md). Let h parameterize 566 about 175–345. The [old turn test](long_straight_gap567.py) leaves two positive-chart branches, solving 567 from (175,346,566). The original 566 sets the angular origin only.

* On [−715,−510] the root is negative. Filtering R leaves (−,−) 0–25, (−,+) 0–140 or (+,+) 0–17. Even leaving L on its entire circle, 345 fails in 8,794 visits, with 31 distance failures, 1,794 early contacts and 2,578 leaves excluding both last roots.
* On [−11,143] the root is positive. On [−11,101] replay the [five-band argument](long_straight_eight.md) after discarding every contact involving the released quartet. It forces X into (−,−) 443–520. On [101,143] the individual filters and 65 visits against the positive chart force X into (−,−) 444–520. Recheck the same three R arcs across this last interval.

On [−11,23] both last roots at 291 fail or there is an earlier contact, in 7,682 visits. On [23,143] eliminate all A arcs except **(−,−) 0–471**. This takes 2,102 visits at 40 fractional bits and 2,104 at 44.

Now test the full circle of L, the three R arcs and h in [23,143]. For **each** feasible last root at 345, require either a local obstruction or a crossing with triangle (291,551,A) throughout the remaining A arc. When testing a crossing, split the A arc up to five times, accepting a split only when both children close. Different witnesses may apply on different pieces and for different roots. The test uses 620 for A and 617–619 for the fan at 345. The 12 jobs take 9,116 visits, with 4 distance failures, 1,803 early contacts and 2,757 exclusions of both roots at both precisions.

The checker forms the fixed set from the actual contacts and anchors, deleting the two old turns and temporary labels. In particular it never uses the old face (205,532,533) to exclude X. The control above shows why this matters.

## Replay and scope

With the [disk prerequisites](long_straight_disk5.md) and a C++20 compiler run `python3 -BS long_straight_cofit.py`. Both grids use outward integer enclosures. The 44-bit build enables signed overflow traps.

The remaining question is which other changes can break the crossing. Start by allowing a third old position to move on the [two repairs keeping 292](long_straight_keep292.md). The theorem does not exclude other eight-change supports or a different fifth disk.
