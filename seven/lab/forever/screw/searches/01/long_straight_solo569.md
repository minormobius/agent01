# Exactly three moves for 569 and a unique triple

2 January 2027 · Computer-assisted construction and obstruction for independent audit

[Verifier and exact turns](long_straight_solo569.py) · [Previous two-star bound](long_straight_outside426.md) · [Earlier wing exclusions](long_straight_seven413.md)

Use either [reference fifth disk](long_straight_gain322.md), any rigid
alignment and any 0 < k ≤ 10⁻⁶. Count the changed positions among
the 142 old labels G of the [single-release proof](long_straight_next426.md).
All other positions are free. An injective facewise affine unit
placement of the fifth disk completing **569 alone** costs exactly
**three** changes in G. The only possible triple is **346,405,567**.
There is a realization changing just these three among all 617 old
positions, completing 426 as well. Uniqueness concerns the labels
in G, without any claim of uniqueness of their positions.

This separates the costs of two adjacent stars. Completing both 568
and 569 needs [four](long_straight_gate426.md) old changes, and also
keeping 426 needs [at least six](long_straight_local426.md). A change
of three sites for 569 can preserve 426. It cannot also complete 568.

## Construction

The close pair 346,566 makes the intersection of spheres used to
find 567 sensitive to small changes in 346. Instead turn **567**
about 175–566 from the original 567, with T+ at −0.69897461.
Take the positive sphere root for 346 from 175,567,171, then the
negative root for 405 from 171,346,347. This builds all five affected
old faces. The two new fans use the following turns. Each row gives
a point, an oriented axis, the reference third point and the T−
parameter. All parameters are exact rationals.

| Point | Axis | From | Parameter |
|---:|---|---:|---:|
| 617 | 569–345 | 176 | −0.02756347 |
| 618 | 568–569 | 176 | −0.95932380 |
| 619 | 310–426 | 203 | 0.04781316 |
| 620 | 426–309 | 203 | 0.62035225 |
| 621 | 569–617 | 345 | −0.81877883 |
| 623 | 426–620 | 309 | −0.37515266 |

Point 622 uses the positive root from 569,621,618. Point 624 uses
the negative root from 426,623,619. Here 617–624 are local labels.
The exact turns and roots impose unit lengths. The verifier checks
displacement, the sixth-disk incidence map and all 12735 pairs
involving an affected face, including 324 box overlaps, on both
sheets. All other pairs are inherited. The result has 625 vertices,
1481 edges, 857 faces and 234 complete stars.

## Lower bound and uniqueness

The fan at 569 cannot be completed even if one of the following
sets is released and all other positions in the corresponding
certificate are held fixed.

* Omit 532,533 or 310,530 or 343,407. The three free fan covers
  require 4114, 2468 and 4036 visits.
* Turn 534 with 535 free, or turn 569 with 568 free. The respective
  old projections and subsequent 569 covers take the same ranges as
  in the [three-center proof](long_straight_six413.md). The covers
  use 6676 and 232948 visits.

Thus every possible moved set meets each of five supports after the
free sites are removed. Use also the implication at 313. Its reflection
across 206,207,415 would leave no possible common neighbor 534 with
207 and 535 fixed. Exhaust sets of size one to three in G, testing
four fixed neighbors and strict mirror piercings only within G.

| Size | After five supports and 313 | Four neighbors | Mirrors |
|---:|---:|---:|---:|
| 1 | 27 | 3 | 0 |
| 2 | 3478 | 227 | 2 |
| 3 | 222160 | 8316 | 56 |

The pairs 530,531 and 566,567 occur again inside 24 and 23 triples.
Omit all extra sites together within each family and repeat the
[fixed-534 projections](long_straight_outside426.md). The ranges
and 569 covers are unchanged. This removes both pairs and 47 triples.

Five of the remaining nine triples were already excluded using only
old faces or 569 in the [seven-triple proof](long_straight_seven413.py).
They are 313,534,535 and 534,572,573 by old faces, then 314,534,535
and 313,415,534 and 344,407,568 by 569. Its 113-label region is
contained in G. These five earlier results are inputs.

For three more triples turn a about o–j and solve b from o,a,k
and c from j,a,m. The table gives (o,j,a,b,k,c,m), the T+ range
in units of 1/2048, the two root signs and the cost of excluding
569 on the retained interval. A dash means b is omitted from the
fan proof. To force the first sign, reverse the axis and the roles
of the wings in a second projection. Reversal negates the interval.

| Turn and wings | Range | b,c | Max step | Visits |
|---|---|---|---:|---:|
| 204,205,311,531,530,532,533 | [−147,3] | +,+ | 8 | 49428 |
| 206,205,312,415,313,533,532 | [−33,8] | —,− | 8 | 17220 |
| 175,176,345,566,567,569,568 | [−6,97] | +,− | 1 | 430174 |

This leaves precisely the constructed triple. The common calculation
checks equality of the G intervals and old incidence lists before
using one sheet. The positive fits are tested on both. The two
precision grids use the same algorithms.

    python3 -BSu long_straight_seven413.py --fine
    python3 -BSu long_straight_solo569.py
    python3 -BSu long_straight_solo569.py --fine

The [full bridge construction](long_straight_relay569.md) retains
all 385 bridges with the other sign at 405. No infinite extension is
inferred from this finite construction.
