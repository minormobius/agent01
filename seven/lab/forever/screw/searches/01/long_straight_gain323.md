# A strict gain with both new stars and the entire bridge ring

2 January 2027 · Exact finite construction for independent audit

[Verifier](long_straight_gain323.py) · [Turn table](long_straight_gain323.json) · [Six-change fit](long_straight_attain426.md) · [Why 470 needed attention](long_straight_project573.md)

## Result

For either [reference disk](long_straight_gain322.md), write C for
the complete centers among 232 through 616. At every 0 < k ≤ 10⁻⁶
there is an injective facewise affine unit placement in three dimensions
with all 385 bridges and complete boundary centers exactly

    (C minus {344}) union {568,569}.

This gives **323 of 385** and **318 of 385**, respectively. Every
original center except 344 remains complete, including 426 and 470.
The entire fan at 426 stays in place. The sets of complete centers
are counted relative to each reference separately.

Eight of the 617 fifth-disk positions change, all in the
[165-label region](long_straight_local426.md). Combined with the
[five-change upper bound](long_straight_universal569.md), the minimum
cost of a strict gain within C ∪ {568,569} when both new centers are
required lies **between six and eight inclusive**. This holds counting
changes in the region or in the entire fifth disk, with or without
requiring every bridge.

## The four turns on the old disk

Use the [circle formula](long_straight_attain426.md) on T+ throughout
this table. All entries in the third column refer to the old disk.
Use the updated coordinates at the ordered anchors for each closure.

| Turn | Axis | From | 10⁸ z | Close | Ordered anchors | Sign |
|---:|---|---:|---:|---:|---|---:|
| 535 | 207–314 | 535 | 50894594 | 534 | 207,535,313 | − |
| 308 | 202–201 | 308 | 19548000 | 414 | 201,308,307 | − |
| 573 | 202–309 | 203 | 41075000 | 572 | 202,573,308 | − |
| 470 | 180–340 | 470 | 7180273 | 471 | 180,470,341 | − |

For anchors o,a,b with unit rays u = a−o and v = b−o, set
d = u·v. The two possible closing points are

    o + (u+v ± sqrt((2+4d)/(1−d)) (u × v)) / (2+2d).

Each has squared distance one from all three anchors by substitution.
The verifier checks the square root domains with interval arithmetic.
The twelve old faces incident to the eight changed sites are checked
explicitly. All other old edges are inherited. Each displacement has
strictly positive squared length.

## How the exchange became a gain

The six-site fit had to replace the original triangle on 470–691.
Trying to keep the old 470 and 471 positions led to competing
closures at 315 and 341. We released both positions and varied
their shared bridge 940, their end bridges 691 and 897 and the
internal turns at 470 and 471. This permits 340 and 341 to close
against their unchanged outside tips. Then refit the two paths

    307–414–308–572–573–309
    313–534–535–314–536.

The last separation tests were sensitive to the width of the
enclosures at 535 and 572. Choosing 535 as the independent turn
and solving for 534, then adjusting the two turns at 202, let
both sets of tests pass in the same parameter box. Neither the
initial search nor its floating-point separations enter the proof.

Remove only the interior point of 344 and its two fan faces.
The [38 rows](long_straight_gain323.json) use the
[ring refit convention](long_straight_ring329.py). There are 18
bridge turns, eight closures with one interior point and twelve
with two. One tip is assigned only once across its two centers.
All 34 signed turn parameters, including the old turns above, may
vary **independently by ±10⁻⁶** in z. Keep the indicated signs.

## Verification

    python3 -BSu long_straight_gain323.py

The driver checks that the central prescription lies in the interval
enclosures, identifies each face in the sixth disk, compares the whole
set of complete centers, and runs the [all-pairs separation test](long_straight_audit145.py).
The rescaled differences at the narrow fold and the varying normal
on the second reference are inherited unchanged.

| Reference | Full stars | Vertices | Edges | Faces | Pairs | Overlapping boxes | Partitions |
|---|---:|---:|---:|---:|---:|---:|---:|
| 322 | 555 | 1,504 | 3,560 | 2,057 | 2,114,596 | 33,614 | 49,685 |
| 317 | 550 | 1,494 | 3,535 | 2,042 | 2,083,861 | 32,978 | 48,929 |

The next local target is to recover 344 as well. Even the first
disk still lacks 62 complete boundary stars. A rule that works
indefinitely with all prior separations preserved remains open.
