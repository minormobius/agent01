# The forced run has a narrow turn at 566

2 January 2027 · Computer-assisted bound for independent audit

[Unique support](long_straight_runs569.md) · [Driver](long_straight_left569.py) · [Old faces and far range](long_straight_left569.cpp)

On either [reference fifth disk](long_straight_gain322.md) take
0 < k ≤ 10⁻⁶ and any rigid alignment. Suppose an injective facewise
affine unit placement completes 426,567,569 with at most four
positions changed among the [183 labels](long_straight_triad569.md).
Leave 568 optional. The unique support is 405,346,567,566.

Turn 566 around 175–345 from 176. The chart must be **T−**, with
half-angle parameter **−16/256 < x < 19/256**. In this convention
the actual angle differs from π by 2 atan x modulo 2π.
The proof after the support reduction needs only the old faces
and a complete 569 fan. The [construction](long_straight_fit569.md)
uses x = 7/128.

## Old faces

Turn 567 about 175–566 from 345 with parameter y. Reconstruct 346
from 175,567,171 and 405 from 171,346,347. This uses all six old faces
involving a changed position, in the following order.

    175 345 566
    175 566 567
    175 346 567     171 175 346
    171 346 405     171 347 405

Use the [two-end solver](long_straight_five426.cpp) with both charts
of each angle and both signs at each root. On T+ at zero either
566 = 176 or 567 = 345, so both scaled differences are legitimate
by injectivity. At each stage test against earlier triangles and the
fixed core in G together with [six additional labels](long_straight_relay569.md).
Record positive and negative 346 signs as bits 1 and 2, retaining
a sign if either 405 branch is unresolved.

After 13,040 second-turn visits at resolution 1/128 there are 3,658
boxes, all on T− in x with −99 ≤ 128x ≤ 12. The following further
old-face tests leave 3,595 boxes. All endpoints are included.

* Split both angles once on the seven negative-only 346 cells in
  the middle range below and nine more at x index −99 with T+
  y indices −107 through −99. All 16 boxes disappear.
* On **[−18,−8]/128** there are 47 boxes. Split both angles down
  to width 1/1024 where needed. All fail in 300 subbox visits.

As a control, inversion of the original turns locates the old disk
at x index −5, T+ y index 90, positive 346. This cell survives.

## Independent fan at 569

Use the [free fan cover](long_straight_free311.md) with the old
neighbors 345 and 568, both bridge tips free and both sphere signs.
All tests use only verified edges and faces. The two references have
identical input enclosures on the 183 labels.

* **Far range [−99,−79]/128.** For each retained sign reconstruct
  566,567,346 and refine the last root three times. Omit 405.
  An unresolved cover requires both old angles to split. Five of
  the 1,221 inputs split, giving 1,236 successful leaves and
  1,120,156 fan product visits in successful covers.
* **Middle range [−79,−18]/128.** Omit 405 and 346. Enclose all
  positions of 566 and 567 in a common x column by their coordinate
  hulls, bisecting the list if the cover fails. This excludes 968
  inputs in 80 hulls with 182,846 visits.
* **Upper end [19,24]/256.** Use only 566 of the four moving
  positions. The boxes [19,20]/256 and [20,24]/256 take 137,448
  and 28,732 visits respectively.

Together these closed exclusions give the strict bound. This
calculation provides necessary conditions only. It does not classify
all placements in the interval.

    python3 -BSu long_straight_left569.py
    python3 -BSu long_straight_left569.py --fine

The 40-bit and 44-bit runs agree on the displayed counts.
