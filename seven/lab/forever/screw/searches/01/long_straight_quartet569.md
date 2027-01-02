# A four-move fit for 426,567,569 always loses 345

2 January 2027 · Computer-assisted exclusion for independent audit

[Unique support](long_straight_runs569.md) · [Four moves attained](long_straight_fit569.md) · [Previous 837 boxes](long_straight_price569.md) · [Verifier](long_straight_quartet569.py) · [Interval code](long_straight_quartet569.cpp) · [Witness rows](long_straight_quartet569.json)

Take either [reference fifth disk](long_straight_gain322.md), any rigid
alignment and 0 < k ≤ 10⁻⁶. Completing **345,426,567,569** requires **at
least five** changed old positions in the [183 labels](long_straight_triad569.md).
The other positions are free. This holds even with 568 optional.

Here is the stronger local obstruction. Write H for the
[148 labels](long_straight_relay569.md) consisting of G and
129,130,172,244,347,466. Keep H fixed except for any subset of

    405 — 346 — 567 — 566.

Even **345 and 569 alone** cannot both be completed. The two fans
cannot even be completed separately on the same old placement. The
proof gives each its own copy of the tip on 345–569. In particular
the [unique triple](long_straight_solo569.md) for 569 in G cannot
keep 345 with the six additional labels fixed. Thus 345 and 569
require at least four changes in H. This is attained by the
[bridge fit](long_straight_gate426.md), which keeps 345 and loses 426.

For the quartet, the [unique-support theorem](long_straight_runs569.md)
forces the displayed path at cost at most four. Apply the local obstruction.

## Inputs to the local obstruction

Let x be the turn of 566 from 176 around 175–345, and use the
[half-angle charts](long_straight_free311.md). After restricting the
allowed changes to the path, two earlier calculations give

* x on T− with −8 < 128x < 9.5 by the [turn bound](long_straight_left569.md),
* |567 − 345|² ≥ 3/5 by the [chord bound](long_straight_price569.md).

For clarity on the hypotheses, the first calculation after the path
reduction uses only old faces in H and the 569 fan. The second uses
the same projection, the 569 fan and the two-angle tests for 345.
The latter use only the old labels of the 345 witness in H. No test
for 291 is needed. Neither calculation needs the path positions to
differ from their references. The final 837 boxes in the older
coordinates are therefore covered if we exclude the entire domain
satisfying these two necessary conditions.

## Turn 346 directly

Use z for the turn of 346 about 175–171 from the **reference** 346.
The two anchors are fixed. This covers all of the circle and allows
T+ at zero. Use closed intervals throughout. The table gives the
entire partition, in units of 1/128.

| Chart of z | Interval | Excluded by | Boxes or old visits | Fan visits |
|---|---|---|---:|---:|
| T+ | [−128,−8] | Old faces | 480 | |
| T+ | [−8,40] | 569 | 48 | 140,226 |
| T+ | [40,64] | Old faces | 614 | |
| T+ | [64,128] | 345 | 320 | 35,194 |
| T− | [−128,−86] | 345 | 210 | 12,374 |
| T− | [−86,128] | Old faces | 856 | |

For each 1/128 band on the 569 side, enclose 566 over all of
[−8,10]/128 at once. Use the [free three-angle test](long_straight_free311.md)
with both final sphere signs. On the 345 side partition the same
x interval at −4,0,4,8 in the table's units and use the
[two-angle test](long_straight_price569.md). Both fan tests ignore
405 and 567. The driver validates the edges and faces at each stage.
An unresolved fan fails the verification.

## The two folds near the middle of T+

For the old-only tests start with the same z bands. Solve 405 from
171,346,347, retaining a box if either sign is unresolved. Turn 567
about 175–346 from 171 with a new parameter u. At zero on T+, 567
would equal 171, forbidden by injectivity. Thus the existing
[scaled determinant test](long_straight_gate426.md) applies right up
to zero for this pair. Apply the chord bound and reconstruct 566
from 175,567,345 with both signs. Require overlap with the position
box from the permitted x range. Contact tests after the 405 step
ignore 405 entirely.

There is a second almost coincident pair. Write P,C,D for the unit
rays from 175 to 567,346,566. Since P·C = P·D = 1/2,

    (D − C)·P = 0,       (D − C)·(C + D) = 0.

When N = P × (C + D) is provably nonzero, D − C is a nonzero multiple
of N. The latter nonvanishing uses injectivity of the old placement.
Try both signs of N in place of D − C in determinants involving both
labels. In each sign branch the substitution is a positive rescaling.
Only exclude by this test if **both** branches give a contradiction.
This removes 32 branches in the middle range. No positive lower bound
on either separation is assumed.

Bisect the longer of z,u on unresolved products. Both signs and
both charts are allowed on the full u circle. No unresolved product
reaches the stopping width 1/512 in both variables. The old tests
retain the original disk at z = 0, the free 345 test retains its
original star, and the 569 test retains the known four-move fit.
The 40-bit and 44-bit integer grids agree on every displayed count.

    python3 -BSu long_straight_quartet569.py
    python3 -BSu long_straight_quartet569.py --fine

This leaves open whether 567 is needed in the quartet hypothesis
and whether five changes suffice. All bounds here concern two specific
disk families. They do not preclude a different disk or settle the
infinite tiling.
