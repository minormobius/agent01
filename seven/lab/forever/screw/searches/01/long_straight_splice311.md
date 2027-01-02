# Keeping 310, 311 and 313 together in the small-angle range

2 January 2027 · Computer-assisted construction for independent audit

[Two-of-three bound](long_straight_far569.md) · [Verifier](long_straight_splice311.py) · [Parameters](long_straight_splice311.json)

On the two [reference disks](long_straight_gain322.md) for every
0 < k ≤ 10⁻⁶, change the same four old positions as in the
[relay](long_straight_gate426.md) and keep all 385 bridge faces.
Complete 568 and 569. We can now **keep 310,311,313 together**
along with 345,407,530,531,534,535,567. The only lost original
centers are 344,426,572. This gives the same total as the
[earlier trade](long_straight_trade534.md), with different survivors.

| Original centers | Current centers | Full stars | Vertices | Edges | Faces | Pairs | Overlaps | Fine partitions |
|---|---|---|---|---|---|---|---|---|
| 322 | 321 | 553 | 1,500 | 3,550 | 2,051 | 2,102,275 | 33,524 | 49,545 |
| 317 | 316 | 548 | 1,490 | 3,525 | 2,036 | 2,071,630 | 32,893 | 48,794 |

## Which freedom matters?

In the notation of the two-of-three bound, use the **small** range for
x, with x = 0.14041610 and y = −0.09227486 on T− and z = −0.84268681
on T+. Use the negative closing root. This allows moving tip 758 from
204 about 311–531 to T− at 0.32, far from its position in the original
relay. The [310 exclusion](long_straight_switch313.md) for the original
758 no longer applies. Change the bridge at 344–407 and rebuild 407 to
clear the new interior point of 311. Turn 725 and 839 to close 310,530
and 531 around the changed 758. The old 801 on 310–426 stays fixed.

Starting from the relay the verifier removes the interiors of 344 and
572, reconstructs eight existing fans and completes 310,313,534. Each
of the ten B turns and seven D turns in the data can independently vary
by **±10⁻⁶** in the indicated chart. All sphere signs are fixed. The
[refit identities](long_straight_ring329.py) ensure exact unit lengths.
The audit checks incidence and all pairs throughout this closed box,
including the 58 rescaled tests and the varying normal on the second
disk.

    python3 -BSu long_straight_splice311.py

At the central parameters the triangle between the two internal
points at 534 is exactly the [switched triangle](long_straight_switch313.md).
That earlier free-star exclusion still rules out 572 with this triangle
held fixed, even after all the other changes here. The movement of 534
already forces loss of 426 and the two-of-three bound forces loss of
344. Restoring 572 requires changing the fan at 534 or the old geometry.
This leaves a one-center gap at four changes without a prescribed new
triangle.
