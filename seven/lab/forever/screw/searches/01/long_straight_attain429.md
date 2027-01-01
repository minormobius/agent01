# Four changes are sufficient at 429

1 January 2027 · Exact construction with a continuous parameter for independent audit

[Lower bound](long_straight_four429.md) · [Replay](long_straight_attain429.py) · [Turns and signs](long_straight_attain429.json) · [Three-star controls](long_straight_anytwo429.md)

## Result

On both fifth disks underlying the 314 and 305 sheets, for every 0 < k ≤ 10⁻⁶, the minimum number of old labels that must change after rigid alignment to complete **333, 334, 337 and 429** is **four**. The four changes are 330, 410, 509 and 558. The lower bound even holds within the 109 labels of S. Here every other label of the fifth disk stays fixed.

On the earlier 311 and 302 inputs, completing those four stars **and 383 and 484** costs exactly **six**. Both additional pairs 439 with 484 and 439 with 452 work. The lower bound adds one change in each of the disjoint side supports. The sixth ring is free in these minimum problems. The construction below does not require that the rest of the dense sixth ring be preserved.

## How the solution was found

After reversing 558, any two of the three nearby stars can coexist with 429. Keeping all three while turning 429 itself proved [impossible on the tested support](long_straight_swing429.md). Erasing contacts with 330, 410 and 509 led to a different result. The search could place the four desired stars together in the remaining space. Holding their turns fixed and fitting the three erased positions back into the disk then succeeded. The scan and its floating collision tests are discovery steps only.

## Exact placement

1. Return 558 to the earlier root through 183, 337 and 559 as in the [one-change construction](long_straight_anytwo429.md). These three unchanged neighbors uniquely specify the two possibilities by subtracting sphere equations. Use the earlier enclosure directly.
2. Independently choose **any** signed half-angle parameter z in [−1900,−1680]/2048 on T+ for 330 from 84 about 190–231. With u and v the rays from 190 to 231 and 84, the ray to 330 is

       u/2 + ((1−z²)(v−u/2) + 2z(u × v))/(1+z²).

   This rotates v around the unit axis u and preserves its unit length and dot product 1/2 with u. Recover 410 by unit spheres at 190, 330 and 331. Recover 509 by unit spheres at 231, 330 and 508. In each ordered triple use the **positive** root relative to the cross product of the rays from the first center to the next two. These are all eight edges incident to the moving three. Each required root exists and the two signs are separated throughout.
3. Use the ten rows of the turns file. The B rows give six shared bridge tips in signed hundred-millionths, with the source old triangle, chart and bridge label explicit. S rows close the three singles by sphere intersections. The D row turns the first inner point of 429 and takes the indicated root for the second. The fan at 429 and the singles on either side use the very same bridge tips. No new coordinate depends on z.
4. For the joint six-change construction reflect the two specified side vertices through their respective three fixed neighbors. Add both double fans from the corresponding [one-site recipes](long_straight_single311.py).

The entire old disk and the added faces map into the rooted sixth disk by the incidence check. The unit equations follow from the stated rotations and sphere constructions. Interval containment of the target edge length serves as an additional check.

## Verification

Run from this directory with assertions enabled.

    python3 -BSu long_straight_attain429.py

The full [pair audit](long_straight_audit145.py) covers [−1809,−1789]/2048 first. All counts below are from that replay. Each pair of numbers gives the two families in order. The rescaled fold contributes 58 tests to each audit.

| Extra changes | Vertices | Edges | Faces | Pairs | Overlapping boxes | Fine partitions |
|---|---:|---:|---:|---:|---:|---:|
| None | 628 | 1,489 | 862 | 371,091 | 11,781 / 11,779 | 18,526 / 18,524 |
| 439, 484 | 636 | 1,507 | 872 | 379,756 | 11,864 / 11,862 | 18,680 / 18,678 |
| 439, 452 | 636 | 1,507 | 872 | 379,756 | 11,976 / 11,974 | 18,792 / 18,790 |

Only 330, 410 and 509 depend on z. For each of the six placements, recompute those three positions over 22 closed intervals of width 10/2048 covering the stated range. Check every pair involving a face incident to them on every interval, including pairs with the added stars. Each change is interval-separated from its old position. The other pairs are independent of z. All six covers passed.

The result is local. To extend it, start with the missing bridges and neighboring singles, especially 331 on the moving 410 axis. A full sixth disk and an extension rule for arbitrary depth remain open.
