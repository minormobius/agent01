# A third fan recovers 313 and 344. Half a circle loses 568.

2 January 2027 · Computer-assisted construction and exclusions for independent audit

[Previous switch](long_straight_switch313.md) · [Verifier](long_straight_elbow569.py) · [Covers](long_straight_elbow569.cpp) · [Exact turns and crossing tests](long_straight_elbow569.json)

## Results

Use either [reference disk](long_straight_gain322.md) and any
0 < k ≤ 10⁻⁶. The old placement is the [relay](long_straight_relay568.py)
with changes at 309,426,534,573. Name the bridge tips B = 624 on
345–569 and F = 630 on 568–569.

* We can complete **310,313,344,407,534,567,569 together**, with all
  385 bridges. The first two fits could retain either 313 or 344.
  This third one gives up 568. It has B very close to 176.
* **For any extension, if 568 and 569 are both complete then
  |B−176|² > 3/2.** This uses only 32 specified old positions.
  The other 585 old positions may move. In particular 309,426,573
  are free. No new positions have to be specified.
* The same strict inequality follows independently from completing
  345 alone, fixing just 19 old positions, none of the four changes.

In both bounds the bridge is present as part of the required stars.
The second bullet still holds with 345 absent. Thus letting 345 go
cannot rescue the near half of the circle for a joint 568,569 fit.

## Which positions are fixed?

The 32 positions sufficient for 568,569 are

    50 59 60 63 64 93 171 175 176 177 178 179 180 182 205 206
    207 312 313 342 343 344 345 346 407 408 415 465 534 535 568 569

The 19 positions sufficient for 345 are

    49 50 59 60 64 93 171 175 176 205 291 345 346 385 532 533 566 567 569

Use one common rigid alignment to the reference values, with the
relay reflection for 534. Every test uses only the listed old
positions for its conclusion. A tested old edge needs its endpoints
even if its incident old triangles use more vertices.

## Projection from 569

Write T± for the [two circle charts](long_straight_angles.hpp).
For an oriented unit axis t to j and old opposite c, put
a = j−t and b = c−t. Each chart uses −1 ≤ z ≤ 1 and gives the ray

    a/2 ± ((b−a/2)(1−z²) + 2z a×b)/(1+z²).

The positive chart covers the half-circle at squared distance
3z²/(1+z²) ≤ 3/2 from c. Reversing the axis reverses z.
The zero on the positive chart would identify the tip with c.

Project the full fan at 569 under the assumption that B is on T+
from 176. Use coordinates

* x for F about 569–568 from 176,
* y for B about 569–345 from 176,
* z for the next point U about 569–F from 568.

The final interior point V is a unit neighbor of 569,U,B. Both
sphere signs are included. In cyclic order the link at 569 reads

    W = 568, F, U, V, B, 345, A = 176.

The entire surviving projection is contained in

    x on T− in [25/32, 1],     z on T+ in [20/32, 23/32].

The test retains a box as soon as it lies in this rectangle. It
makes no assertion of feasibility there. In addition to ordinary
[edge and face tests](long_straight_free311.md), it uses the following
argument when V almost returns to W.

### Leaving a wedge

Take 569 as origin, use the same letters for its unit rays and
write brackets for scalar triple products. Suppose

    [W,F,A] > 0,  [W,F,U] > 0,  [W,U,A] > 0,
    [W,B−A,A] < 0,  W·(B−A) > 0.

Let n = W−A/2 and m = W−F/2. Require strictly positive dot products
of n and m with U,V,B. For n·B this follows from
W·(B−A) + (1−A·B)/2 > 0. Both tests involving B−A use the
rescaled positive multiple provided by the chart.

Project along W onto its normal plane. The projection of U lies in
the interior of the positive cone spanned by the projections of F
and A. The projection of B lies outside, since [W,B,A] < 0.
The projected broken segment U,V,B therefore meets the boundary of
the cone. At a preimage X of this meeting, X = λ W + μ R with
R equal to F or A and μ ≥ 0, including the possibility of zero
projection. Since (W−R/2)·X = 3λ/4 > 0, X is nonzero and λ > 0.
A small positive multiple lies in a triangle on UV or VB and also
one on WF or WA. These pairs share only their apex. This contradicts
injectivity, without needing to resolve which side V takes.

### Closing the other end of the bridge

For every x,z in the retained rectangle, reconstruct F with the
reversed axis at 568 and parameter −x. Enclose U using z, retaining
only the single extra triangle 569,F,U. Now give 568 its entire
other bridge circle on 568–344 from 176, its entire internal circle
about 568–F from 569, and both final sphere signs. The
[three-angle check](long_straight_free311.cpp) excludes all choices.
The code starts with 21 squares of side 1/32, bisecting a longer
side if necessary. A failed attempt never discards a box.

Separately, at 345 the bridge on 345–566 from 175 has both charts,
and B from 176 has the entire positive chart. The
[two-angle cover](long_straight_price569.cpp) excludes this directly.

## Attainment and additional losses

Starting from the relay, remove the interiors of 311,345,568,572.
Refit eleven bridges and rebuild 344,407,530,531,535,569. Complete
310,313,534. In the [turn list](long_straight_elbow569.json) we use
x = 0.91441248 on T−, y = −0.00632776 on T+ and z = 0.69173213
on T+. This realizes the projected region itself with 569 complete.

| Reference | Sixth-ring centers | Full stars | Vertices | Edges | Faces | Pairs | Box overlaps | Fine partitions |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 322 | 319 | 551 | 1,497 | 3,542 | 2,046 | 2,092,035 | 33,368 | 49,346 |
| 317 | 314 | 546 | 1,487 | 3,517 | 2,031 | 2,061,465 | 32,738 | 48,596 |

The entire set of original centers lost is **311,345,426,572**.
The full audits include the 58 rescalings and the second disk's
varying normal. These checks use the [same refit identities](long_straight_ring329.py).

For this choice, the loss at 345 follows above and 426 follows
from the [reflection obstruction](long_straight_gate426.md). Two
additional free-fan covers exclude 311 when retaining bridges
310,530,725 and 344,407,757, and exclude 572 when retaining just
the middle face of the fan at 534. Here use their exact positions
in the third fit. The union of the old positions for all these
checks including the relay obstruction has size 67. Hold these
fixed, keep the two bridges and middle face, and require complete
569 with B anywhere on T+. The third fit is then optimal among the
original centers plus 568,569. Other old positions remain free.

## Replay

    python3 -BSu long_straight_elbow569.py
    python3 -BSu long_straight_elbow569.py --fine

Both grids on both disks agree. The driver checks the incidences
of the underlying disk, the required turns, and every edge and
triangle used at each step. Local labels 617 onward are reused for
each candidate fan, with 590 and 591 for extra vertices.

| Center | Visits | Additional counts |
|---|---:|---|
| 345 | 186 | Both signs allowed |
| 569 | 32,998 | 76 wedge exclusions and 10 retained boxes |
| 568 | 233,202 | 49 successful rectangles |
| 311 | 248 | Two specified bridges |
| 572 | 112,388 | One specified triangle |

Removing the extra triangle breaks the corresponding 568 or 572
cover. Removing either bridge breaks the 311 cover. These are
sensitivity checks. The relay realizes 345,568,569 on T− and also
has 311 and 572 complete.

The remaining question is whether the far chart for B permits
**313,344,568,569 together**. Nothing here excludes the whole tiling.
