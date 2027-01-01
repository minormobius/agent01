# Two changes must reach inside the 28-star patch

1 January 2027 · Local exclusion and 29-star construction for independent audit

[Previous placement](long_straight_open656.md) · [Verifier](long_straight_break656.py) · [Witnesses](long_straight_break656.json)

Keep the fifth disk of either of the new 303 and 293 placements fixed, with 0 < k ≤ 10⁻⁶. Require all 28 patch stars to remain complete, allowing their new vertices to move. Name the two inner vertices of 534 by their local labels 680 and 681, in order from tip 833 toward tip 834.

* To restore 313 one must move **680** and at least one of **833 and 681**.
* To restore 329 one must move **874**. In the local problem with the rest of the sixth ring free, **one changed patch vertex suffices** for 329.
* The extra positions required for both together are disjoint. The 28-star patch in its present pose cannot expand to a full sixth disk just by adjusting outside tips.

All results here are relative to specific reference coordinates. They leave the infinite problem open.

## Restoring 313

Suppose 680 stays fixed. Bridge tip 833, locally 679, has three fixed unit neighbors 313, 534 and 680. Their centers are noncollinear. The reflected alternative makes edge 679–680 pierce old triangle 207,534,535, so the tip must keep its reference position.

Now turn tip 696 about 313–415 from 206 on its entire circle. Permit 833 on T− [0,0.350] about 313–534 from 207, which includes its actual parameter 0.20392778 by axis reversal. The [two-angle fan cover](long_straight_triad334.cpp) rules out 313 in 194 leaves including both possible final signs. It uses the retained triangle 534,833,680. In the contact file slot 63 stands for 680, and 617,618,619 stand for the two tips and proposed final point. All old faces containing the displaced slot are dropped. It is safe to use a larger parameter interval for 833 because the actual triangle is required and all contact witnesses are checked over that interval.

Hence 680 must move. If both 833 and 681 were unchanged, the only alternative for 680 would be its reflection through 534,833,681. Edge 178–343 then pierces the triangle of 534,833 and the new 680. This proves the second charge at 313.

## Restoring 329

Allow tip 850 its entire circle about 329–421 from 222. Tip 874, locally 694, runs about 329–508 from 231. With only old faces and the proposed 329 fan, the cover excludes T+ [−0.275,0.750] and T− [−0.450,−0.275] for 874 in 1,662 leaves. The saved T+ parameter 0.58274209 is inside the exclusion. Both fan covers agree at 40 and 44 fractional bits. None of the witnesses uses a side reflection at 439, 452 or 484.

For a matching local construction, reflect 874 through 329, 508 and the adjacent inner vertex of 508, locally 695. These are its three neighbors in the patch. Place the previously absent 850 at T+ −0.9 about 329–421 from 222. Use the positive root over 329,850,874 to complete the fan. Every other vertex of the local 28-star realization stays put. This gives 29 simultaneous completions with the same four old changes from the earlier fifth disks of 311 and 302, still minimum by the [four-star lower bound](long_straight_four429.md).

The two full audits each cover 699 vertices, 1,656 edges, 958 faces and 458,403 face pairs. The first has 13,349 overlapping boxes and 20,835 fine partitions, the second 13,347 and 20,833. Both have 58 rescaled tests.

## The next obstruction

The saved bridge over 512–513 with tip 987 is unchanged throughout both dense refits. The new edge 329–874 strictly pierces this bridge on both sheets. The driver uses temporary index 699 for this test. Consequently if the inner point of 508 adjacent to 874 stays fixed, then 987 must move as well to recover 329. This follows because the only possible change of 874 in that case is exactly the reflection just tested.

The next construction test should vary 987 with the fans at 512 and 513. On the other side of 329, the new 850 also has to serve 421. Keep the angles coupled before accepting a dense repair. Separately, refit the 534 interior with 313 and 311, leaving the old fifth disk unchanged.

Run here with assertions enabled after the 28-star replay.

    python3 -BSu long_straight_break656.py --fine
