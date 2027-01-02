# Switching the fan at 569 recovers 313 and blocks 344

2 January 2027 · Computer-assisted construction and local exclusions for independent audit

[First obstruction](long_straight_hinge310.md) · [Verifier](long_straight_switch313.py) · [Turns and tests](long_straight_switch313.json) · [Projection test](long_straight_switch313.cpp)

## Two different choices on exactly the same fifth disk

Use either [reference disk](long_straight_gain322.md) for any
0 < k ≤ 10⁻⁶. Start by moving the same four old positions
309,426,534,573 to exactly their [relay values](long_straight_relay568.py).
All 385 bridges can coexist with 345,567,568,569, **313 and 534**.
This answers the question of whether completion at 569 itself must
cost 313. It depends on where the new triangles go.

| Fit | Lost reference centers | Added | Sixth-ring centers | All full stars |
|---|---|---|---:|---:|
| [Previous](long_straight_trade534.md) | 311,313,426 | 568,569 | 321 or 316 | 553 or 548 |
| Switched | 310,344,426,572 | 568,569 | 320 or 315 | 552 or 547 |

Here and below the two counts refer to the 322 and 317 references in
that order. The switched construction starts at the relay, removes
the interiors of 344 and 572, turns tips 624,630,632,696,833,834,
rebuilds 345,535,568,569 and completes 313,534. Its 12 rows use
the [usual exact conventions](long_straight_ring329.py). Changes in
the number of interior vertices are handled by relabeling.

| Vertices | Edges | Faces | Face pairs | Overlapping boxes | Fine partitions |
|---:|---:|---:|---:|---:|---:|
| 1,499 | 3,547 | 2,049 | 2,098,176 | 33,449 | 49,452 |
| 1,489 | 3,522 | 2,034 | 2,067,561 | 32,818 | 48,701 |

The verifier checks sixth-disk incidences and all pairs, including
58 rescalings on each and the varying normal on the second disk.

## Which triangles must change to get a star back?

Fix only the old placement above. Each row independently assumes
the indicated triangle is present. Its new vertices may each deviate
from the switched positions by the stated radius **in each coordinate**
in the fixed frame. Every other new position is free. A middle face
here is the triangle with the center and its two new interior vertices.

| Single retained triangle | Radius | Center excluded | Cover visits |
|---|---:|---:|---:|
| Bridge 311,531,758 | 0.1 | 310 | 326 |
| Other face at 311 using tip 758 | 0.02 | 310 | 660 |
| Middle face at 569 | 0.01 | 344 | 814 |
| Middle face at 534 | 0.00001 | 572 | 750,054 |

In particular getting 310 back requires moving tip 758 by more than
0.1 in some coordinate. The 311 rows also apply on the original
relay since that fan is unchanged. The [loss of 426](long_straight_gate426.md)
is already forced on this fifth disk. Thus in the simultaneous
neighborhood above, the second construction attains the maximum
among the reference centers plus 568 and 569. This is a local
statement about that set. The two fits do not exhaust the possibilities.

### Only 52 old positions are needed for the joint bound

The placement elsewhere can change arbitrarily while keeping the
indicated old positions at the switched values and the single face
in each row within its stated coordinate box. The checker records
every old label used by the axes, tests and projection argument.
The full sets of sufficient old labels by center are

    310   93 199 202 203 204 206 305 306 309 310 311 313 426 530 531
    344   59 60 64 175 176 177 178 179 180 342 343 344 345 346 407 568 569
    572   5 6 94 180 201 202 203 207 208 308 309 310 313 314 471 534 535 572 573

The first line works for either 310 test. The second line involves
none of the four moved positions. Their union over all three centers
has size 45. Add 92,96,198,200,205,414,542 for the earlier 426 theorem.
That theorem applies since 534 has its switched position, distinct
from the reference. This leaves **565 of 617** old positions free in
the joint obstruction. The proof still prescribes the indicated new
triangles. There is no minimality assertion for these lists.

## A projection test for the near return at 344

A delicate case has the new interior point D approaching old vertex
177. Its direction from 177 becomes hard to enclose, so we partition
the entire plane of directions transverse to that radius.

Place 344 at zero. Let W,A,F be the unit vectors to 177,176,407
respectively, B the proposed tip on 344–568, C the proposed tip on
344–407, and D the new common neighbor of 344,B,C. Use the vectors

    H = 178 − W,   J = 343 − W,   L = F − W,   K = −C,   Q = A − W/2

with labels denoting positions. The first four are unit vectors and
Q is perpendicular to W. The code checks

* 0 < |D−W| < 1/32, |B−A| < 1/32 and W·(B−A) ≥ 0,
* W·R < −1/4 for R in H,J,L,
* [W,R,S] > 1/8 for consecutive R,S in the cyclic list H,J,L,K,
* Q·H and Q·K both greater than 1/10.

Here brackets denote determinants. The strict lower bound on |D−W|
follows from injectivity. At the positive chart origin B=A is also
forbidden. This allows the code to use the rescaled difference for
the sign of W·(B−A).

Let P be perpendicular projection onto the plane normal to W and
write δ = D−W and T = Pδ. Unit lengths give W·δ = −|δ|²/2, hence
|δ|/2 < |T| ≤ |δ|. The projected cyclic list makes one full turn.
Each directed angle is strictly between zero and π, so their sum is
a positive multiple of 2π strictly less than 4π. Therefore

    T = α PR + β PS

for some consecutive pair with α,β nonnegative. By the determinant
bound each coefficient is at most 8|T| < 1/4, and their sum is at
least |T|.

* For H,J or J,L put λ = W·D − α W·R − β W·S. Then
  λ > 1 − |δ|²/2 + |T|/4 > 1. The point D/λ is on the new edge
  from 344 to D and equals W + (α R + β S)/λ, a point of the old
  triangle 177,178,343 or 177,343,407. These simplices are disjoint.
* For L,K the projection identity gives
  D + β C = α F + (W·D − α W·F + β W·C) W. The coefficient of W is
  positive by the same smallness bounds. A sufficiently small positive
  multiple gives a forbidden non-apex intersection of the two faces
  on CD and WF at 344.
* For K,H we have Q·T > |T|/10 > |δ|/20. But D·B = W·A = 1/2 gives

      Q·T = −W·(B−A) + (A−B)·δ + |δ|²/4
           ≤ (1/32 + 1/128)|δ| < |δ|/20.

This excludes every direction, including the boundaries of the
sectors. The verifier uses the test 32 times in the 344 cover. Before any
determinants involving D, intersect its enclosure with the component
bounds [−1,1] relative to 344, valid because D is a unit ray.
This keeps broad intermediate boxes within the integer range.

## Reproduction and limits

    python3 -BSu long_straight_switch313.py
    python3 -BSu long_straight_switch313.py --fine

The 40-bit and 44-bit replays gave identical counts. Each run
builds the switched solutions and checks the table with
outward integer enclosures. The Python driver uses local labels 590
and 591 for new vertices of the single retained face, omitting old
faces with labels ≥590 from the exclusions. It validates every
listed edge and face at the stage where the test is applied. For
each row use both full bridge circles, the extra internal circle at
572 and both sphere signs. The 310 checks use the
[two-angle cover](long_straight_price569.cpp), 572 the
[three-angle cover](long_straight_free311.cpp) starting from the 573
side, and 344 a two-angle cover with the projection test. Removing
all rows involving the single retained face breaks each cover.
These controls check sensitivity. The positive fits above separately
exhibit all four of 310,311,344,572 across the two choices.

Next test whether a third fan at 569 allows **both 313 and 344**
with 568 present. The first neighborhood excludes 313 and the
second excludes 344. A proof covering the remaining orientations
would give a constraint on a free extension without prescribing the
middle face.
