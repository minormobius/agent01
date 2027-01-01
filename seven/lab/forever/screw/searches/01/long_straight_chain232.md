# Eliminating the chain 387–232–552–553

1 January 2027 · Computer-assisted proof draft for independent audit

[Six cases at entry](long_straight_wings.md) · [Replay](long_straight_chain232.py) · [Integer cover](long_straight_chain232.cpp) · [Contact rows](long_straight_chain232.json)

**Result.** In the [97-label problem](long_straight_localfour.md) at budget four, the set {232, 387, 552, 553} is impossible. Thus if 386 stays put, **both** pairs 552–553 and 590–591 must move. The full remaining list is

    233 386 479 553
    233 386 552 553
    234 386 479 590
    234 386 590 591
    552 553 590 591

The reduction uses the same 144-single fifth-disk family, 0 < k ≤ 10⁻⁶, after any rigid alignment, and requires an injective affine unit placement on each face, full stars at 233, 235, 236, 378 and the bridge on 232–387. This last elimination by itself needs only the old geometry and the fan at 233. It uses 49 old labels including the movers. As before, the other 520 old positions outside the 97 and all new positions may vary.

## Why the two old angles can be separated

Turn 232 about 110–111 from 69 with parameter y. Turn 553 about 110–233 from 109 with parameter x. Use the same rational circle charts as in the [three-position check](long_straight_threechanges.md). The incident old faces force two more unit sphere intersections.

* Recover 387 from 111, 232 and 378. Only y is needed.
* Recover 552 from 110, 232 and 553. Both x and y are needed.

The first cover uses only contacts independent of 552 and 553. Starting from the three arcs allowed by the old circle filter on y, bisect until both sphere signs are excluded or the whole interval lies in one of two closed bands on the negative chart. This takes 122 excluded leaves and 10 retained leaves. The short band near −0.34046 is easy to miss by sampling.

Now discard 387 completely. The second cover uses **all of both bands**, even points excluded earlier. Start with the five arcs allowed by the independent filter on x. Enclose both signs for 552, looking for old contacts first. For a surviving sign require a complete two-angle exclusion for the new fan. The tip on 233–386 has its own independent two-arc filter. Since 553 moves, take the entire circle of tips on 233–553 in the moving frame. For each tip pair use both sphere signs for the final point. A failed inner cover forces further subdivision in x or y.

| Band for y | Leaves closed by old geometry alone | Other closed leaves | Visits in fan tests |
|---|---:|---:|---:|
| [−0.341, −0.340] | 11 | 76 | 366,828 |
| [−0.231, −0.212] | 24 | 166 | 658,630 |

The counts agree at 40 and 44 fractional bits. The input checker validates the geometry of each test, checks the complementary arcs, forbids stale coordinates in the contact lists and blanks unused positions. Run with assertions enabled and g++ supporting C++20. Omit `--chain` to check only this step.

```sh
python3 -BSu long_straight_chain232.py --fine --chain
```

The last set avoiding 386 has two independent turns. Its two pairs interact through the free tip on 233–386. Projecting the turn of 590 onto that tip before checking 553 is the next test.
