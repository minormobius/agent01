# Two disconnected families over the same fifth disk

2 January 2027 · Computer-assisted result for independent audit

[First fit](long_straight_gain323.md) · [Other fit](long_straight_other323.md) · [Verifier](long_straight_restore344.py) · [Joint cover](long_straight_restore344.cpp)

## A distance no continuous refit can cross

Use either [reference](long_straight_gain322.md) at any fixed
0 < k ≤ 10⁻⁶. Require an injective facewise affine unit placement of
the fifth disk with **345 and 569 complete**. Fix only these 40 old
positions up to a common rigid motion.

    49 50 59 60 63 64 93 171 175 176 177 178 179 180 182
    204 205 206 207 291 310 311 312 313 342 343 344 345 346
    385 407 415 530 531 532 533 566 567 568 569

Let F be tip 630 on 568–569. Its squared distance from 176 satisfies

    |F−176|² > 2.74   or   |F−176|² < 2.16.

**Completing 344 forces the second alternative.** All 577 other
old positions, including 534 and 535, can vary. No further
sixth-ring positions are prescribed.

Both alternatives occur even with the same 617 old positions, all
385 bridges, and the same 322 or 317 common complete boundary stars.
Use the [first](long_straight_gain323.md) and [second](long_straight_other323.md)
fits with the same old parameters. Restrict the first by deleting
the interior and two fan faces of 313, and the second by doing the
same at 344. The remaining complexes coincide under their labels
in disk six. Thus the space of placements of this common complex
has at least two path components with the 40 positions fixed.
This also follows for just the fifth disk and the two stars by
restricting both examples again. The separating function above is
continuous and invariant under rigid motions.

In particular a continuation starting at the first fit cannot reach
any placement admitting 344 while maintaining the 40 positions,
injectivity, unit lengths and the stars at 345 and 569. It need
not maintain 313, 568 or even the other bridges for this obstruction
to hold. A discrete replacement is possible.

## Proof of the gap

Use the [circle convention](long_straight_elbow569.md) and measure
the following parameters in units of 1/128. At 569 the successive
neighbors are 568,F,U,V,B,345,176 with B = 624. Let x give F about
569–568 from 176, y give B about 569–345 from 176, and z give U
about 569–F from 568. Both signs are tested for V.

First the [345 proof](long_straight_elbow569.md) forces y onto T−.
Repeat the [far projection](long_straight_far569.md) deleting every
row using 534 or 535. The projection at 569 alone forces x on T−,
y in [−16,0], and one of these rows.

| x | z on T+ | z on T− |
|---|---|---|
| [−12,39] | [−128,−80] | [80,128] |
| [76,128] | [80,128] | [−128,−80] |

Cover [76,80] again with no target rectangles and no test involving
any other new star. This excludes the whole closed interval.
On T− the squared distance is 3/(1+(x/128)²). At 39 this is
greater than 2.74 and at 80 it is less than 2.16.

To include 344 first project its two tip angles against old faces.
Drop the test against 207–535 and allow the first parameter down to
−16. Use the [sector test at 177](long_straight_switch313.md) as
before. The tip on 344–568 from 176 must lie on T− in [−16,116].
The tip on 344–407 from 177 must lie on T+ in [80,128] or T− in
[−128,−19]. The [joint test](long_straight_far569.cpp) against
the entire product of these enlarged intervals excludes [−12,39]
and [99,128] for x. Consequently **80 < x < 99** is necessary.

## A third tip and six displacements

Additionally fix old 94 and include just the bridge on 313–415.
Its tip P = 696, about 313–415 from 206, must be on T+ in [−27,0)
or [126,128], or T− in [−128,−35]. The old-face tests exclude
T+ in [−100,−27] and [0,126]. Zero on T+ would coincide with 206.
For 80 ≤ x ≤ 99 the two tests between this bridge and triangle
569,U,V exclude T− in [−35,128] and T+ in [−128,−100].
The stated outer bounds include some excluded endpoints. These
tests do not require the rest of 313.

Start anywhere in the [first fit box](long_straight_gain323.md).
Restore 344, retaining 345,569,568 and 313, with just the 41
positions above fixed after alignment. Each listed position must
move by **strictly more** than the indicated distance in edge units.

| Position | Lower bound |
|---|---:|
| 757 on 344–407 | 1.02 |
| 630 on 568–569 | 0.70 |
| Neighbor of 630 internal to the 569 fan | 0.67 |
| Neighbor of 630 internal to the 568 fan | 0.20 |
| 696 on 313–415 | 0.12 |
| Neighbor of 696 internal to the 313 fan | 0.09 |

Subdivide the three tip projections into 1,192 intervals of width
1/512 in the original units. Enclose each new tip directly. For
the adjacent interior points the distances **from their starting
positions to the new tip** are respectively below 0.33, above
1.20 and above 1.09. Apply the triangle inequality with the new
unit edge. No continuous path is assumed for these bounds.

## Replay

    python3 -BSu long_straight_restore344.py
    python3 -BSu long_straight_restore344.py --fine
    python3 -BSu long_straight_restore344.py --controls

Both disks on both grids give 186 visits for 345 and 4,328 for 344,
including 23 sector exclusions. The first 569 projection takes
138,324 visits and retains 158 boxes. Testing [76,80] takes 850
more visits. The two joint covers against 344 use 5,675,016 visits
to 356,485 distinct nodes at 344. The 313 bridge tests take 30
visits against old faces and 200,358 against the middle triangle
of 569. The controls check both the first fit and the earlier
[relay](long_straight_relay568.py), which occupy opposite sides.
The other fit has its own all-pairs audit.

This is a local separation of the space of placements. It leaves
open a simultaneous fit of both 313 and 344, even on this fifth disk.
