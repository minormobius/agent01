# Star 429 with eight neighbors, and a test on both dense sheets

1 January 2027 · Computer-assisted construction and exclusion for independent audit

[Exact minimum](long_straight_attain429.md) · [Sixteen supports](long_straight_sides429.md) · [331 cover](long_straight_lock331.py) · [Nine-star replay](long_straight_band331.py) · [Dense replay](long_straight_dense429.py)

## What the four changes buy

On the fifth disk of either [314 or 305](long_straight_refit314.md), simultaneously completing **330 through 337 and 429** costs exactly **four** changed old labels after rigid alignment. On [311 or 302](long_straight_relay311.md), add **383 and 484** to the requirements and the minimum is exactly **six**. Both results hold for every 0 < k ≤ 10⁻⁶. These problems permit every sixth-ring position to change. The [lower bounds](long_straight_four429.md) already follow from the subsets 333, 334, 337, 429 and, in the second case, 383 and 484.

For the upper bounds, change 330, 410, 509 and 558 by the [four-site recipe](long_straight_attain429.md), now at **z = −1670/2048** on T+ at 330. This value is outside the continuous interval used in that proof. Its verification here is separate. Use the original [four-star turns](long_straight_attain429.json) and the extra [nine rows](long_straight_band331.json). Each B row places a shared bridge tip by rotation in signed hundred-millionths and each S row uses the indicated root of three unit spheres. Reuse the four bridges and two final points for 335 and 336. For the two extra stars reflect 439 with either 484 or 452 and use their earlier double fans. No other old point moves.

| Extra changes | Full stars including 232 old | Faces | All face pairs | Overlapping boxes | Fine partitions |
|---|---:|---:|---:|---:|---:|
| None | 241 | 882 | 388,521 | 12,122 / 12,120 | 19,019 / 19,017 |
| 439 and 484 | 243 | 892 | 397,386 | 12,205 / 12,203 | 19,173 / 19,171 |
| 439 and 452 | 243 | 892 | 397,386 | 12,317 / 12,315 | 19,285 / 19,283 |

Each slash gives the two reference families in order. The rooted incidence test identifies the exact set of completed stars. Here and below, rotations of old unit equilateral triangles and sphere intersections give exact unit edges. Each [full pair audit](long_straight_audit145.py) tests injectivity, including 58 rescaled fold tests.

## Why the turn had to change

Keep the same choice of roots at 410 and 509. For **every** z in [−1900,−1685]/2048, the resulting fifth disk rules out completion of **331** even with all sixth-ring vertices free. This covers 215 of the 220 units of the earlier continuous interval. The test uses no position at 558, 439, 452 or 484.

The three old faces at 331 leave two bridge tips. Rotate from 189 about 331–524 and from 190 about 331–410 independently on their full circles. Check both signs for the final point at unit distance from 331 and those tips. The [36 contact rows](long_straight_lock331.json) use only the old disk and the four required new triangles. The [joint verifier](long_straight_triad334.cpp) in mode zero covers both circles, rejecting boxes by a certified piercing or an impossible root. An unresolved fan forces subdivision of the old turn. The driver starts with steps of 10/2048 and a final 5/2048, bisecting as needed. At 40 and 44 fractional bits it succeeds on 84 closed subintervals with 28,499 fan leaves each run.

At −1670/2048, use T+ at −0.00006000 on the first bridge and T− at −0.83700000 on the second, then the negative root. The tiny first turn matters because zero would duplicate 189. No sharp transition or monotonicity is asserted in the intervening gap.

## Returning to all 385 bridges

Start with the dense 314 and 305 sheets. Keep every bridge, change precisely the same four old labels, and retune the sixth ring by the four-star rows followed by the [dense rows](long_straight_dense429.json) for each sheet. These replace the local nine-row extension. A D row uses one rotation and one signed sphere root to close a double fan. Rebuild the tips before the fans. Check that every bridge incident to a changed old position and every retained fan incident to a retuned tip is accounted for.

Both sheets gain **429**, retain **331, 333, 334 and 337**, and give up precisely **332 and 341**. The two omitted single fans lose four faces, while 429 adds three. This is a net loss of one completed star per sheet. The point of this test is to locate the remaining conflicts.

| Starting sheet | Retuned tips / singles / prior doubles | Sixth-ring completions | Total full stars | Vertices | Edges | Faces | All face pairs | Overlapping boxes | Fine partitions |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 314 | 24 / 9 / 8 | 313 | 545 | 1,485 | 3,512 | 2,028 | 2,055,378 | 32,702 | 48,533 |
| 305 | 26 / 10 / 10 | 304 | 536 | 1,467 | 3,467 | 2,001 | 2,001,000 | 31,938 | 47,550 |

The local witness shows that 332 can coexist with the other eight stars alone. The dense witness does not establish a necessary loss. In a floating search, the bridge with tip 656 over 342–408 repeatedly cut through proposed 332 fans. The next test is to vary this bridge jointly with 332 and the neighboring doubles before drawing a conclusion. A complete sixth disk and an extension rule for arbitrary depth remain open.

## Replay

Run here with assertions enabled. The exclusion driver defaults to 40 fractional bits, with 44 selected below.

    python3 -BSu long_straight_lock331.py --fine
    python3 -BSu long_straight_band331.py
    python3 -BSu long_straight_dense429.py
