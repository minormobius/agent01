# Only the left run can keep 426,567,569 at cost four

2 January 2027 · Computer-assisted result for independent audit

[Three runs](long_straight_triad569.md) · [Projection](long_straight_runs569.cpp) · [Middle](long_straight_runs569.py) · [Right](long_straight_right569.py)

On either [reference fifth disk](long_straight_gain322.md), require
complete stars at **426,567,569**, keeping star 568 optional. Count
changed positions after any rigid alignment on the same 183 labels
as in the [three-run theorem](long_straight_triad569.md). Take any
0 < k ≤ 10⁻⁶. Allow all other labels to move.

If at most four positions change there, **exactly 405,346,567,566
must change**. In particular the three positions of the minimum
[569 repair](long_straight_solo569.md) are forced again, together
with 566. The position of 569 itself must stay fixed. This is a
necessary condition. It remains possible that even this run fails.

The three-run result leaves the left run above and two alternatives.
This note excludes both alternatives using 569 alone after the
reduction. The old projections below use G together with the six
additional positions of the [turn theorem](long_straight_relay569.md).

## Common two-angle test

Each four-site run is a chain b,a,c,d with four fixed neighbors O,J,k,l.
The six old faces involving a changed position are

    OJa, Jab, Jbk, Oac, Ocd, Odl.

| Run | O | J | a | b | k | c | d | l |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Middle | 175 | 176 | 345 | 569 | 568 | 566 | 567 | 346 |
| Right | 176 | 175 | 345 | 566 | 567 | 569 | 568 | 344 |
| Left | 175 | 171 | 346 | 405 | 347 | 567 | 566 | 345 |

First turn a about J–O from its reference, with parameter x. Solve
b from J,a,k. Then turn c about O–a from J, with parameter y. Solve
d from O,c,l. Both charts of both turns and both sphere signs are
included. The unit triangles J,O,a and O,a,J supply the angular
origins. At x = 0 on T+ the first position may equal its reference.
At y = 0 on T+ the labels c and J would coincide, so the
[scaled determinant](long_straight_free311.md) applies only to
the second turn.

Use the [integer root and refinement routines](long_straight_refine.hpp).
After two refinements test each wing against the core and relevant
earlier triangles. Test the two wings against one another when both
are resolved. A root whose enclosure is unresolved retains its sign
unless a separate contradiction applies. Record a mask with bit weights
1,2,4,8 for signs (d,b) equal to (−,−), (−,+), (+,−), (+,+).
Only a proof of exclusion can remove a bit. All old contact rows are
validated on the 847 faces.

| Run | Unit | First visits | Second visits | Retained boxes | Charts | Masks and counts |
|---|---:|---:|---:|---:|---|---|
| Middle | 1/256 | 100 | 3,740 | 1,467 | +,− | 1 × 661 and 4 × 806 |
| Right | 1/512 | 138 | 4,214 | 795 | +,+ | 2 × 74 and 8 × 721 |

Controls invert the turns of the unmodified disks. At x = 0,
the reference second-angle indices −10 with bit 1 and 39 with bit 8
survive in their respective projections.

## Middle run

Project the 345,569 pair separately with 566,567 free, as in
[case 14](long_straight_keep426.py). This step uses only old faces.
The first turn must be T+ on [−96,6]/2048 with negative 569 sign,
giving 102 unit intervals after 58 discarded leaves. The new
two-angle table supplies the other turn and the sign of 567.

For each of those 102 intervals reconstruct 345 and 569. For each
retained second-angle box in its column reconstruct 566 using T−,
then 567 with the recorded sign. For a given sign take the
coordinatewise hull of all these 566 and 567 positions. Test the
[free 569 fan](long_straight_free311.md), splitting a failed list
in half as in the [products calculation](long_straight_triad569.md).
Each trial keeps both tips free. No coupling with star 567 is imposed.

This covers 8,472 combinations in 246 successful boxes with
**1,226,124** product visits. The successful covers include every
possible turn and root left by the two projections.

## Right run

Intersect two descriptions of the same placement. From the old
projection of [case 15](long_straight_five426.md), the turn of 569
around 176–568 from 344 lies on T+ in [−33,−9]/512. In particular

    |569 − 344|² ≥ 3 · 9² / (512² + 9²).

This uses the old six faces in that case, before testing the 568 fan.
The inequality eliminates every bit-2 box in the new projection.
On the remaining boxes both roots are positive.

As in the [moving-frame proof](long_straight_frame567.md), freeze
the triangle at the fan instead of enclosing all three positions
independently. Write H = 1/2 and R = √3/2. Start with origin J, unit
first axis toward O and the old a in the positive xy half-plane.
Translate the origin to O. Undo the first turn by rotating the
transverse coordinates by −2 atan x. The unit vector toward a is now
(−H,R,0) and the orthogonal transverse axis toward J is (−R,−H,0).
Use these axes, keeping the third, then undo the second turn by
−2 atan y. The coordinates become

    176 = 0,   345 = A = (1,0,0),   569 = B = (H,R,0),
    175 = (H,R cos θ,−R sin θ),     θ = 2 atan y.

For v the transformed 344, put

    α = v · A − H,    β = −v · (B × A),    γ = v · (B−A) − H.

Write 568 as the ray

    P = H B − ((A−H B)(1−t²) + 2t(B × A))/(1+t²).

The condition v · P = H is α t² + 2β t + γ = 0. Use the stable root
t = γ / (√(β²−αγ)−β), checking β < 0, positive discriminant and
(B × v) · P > 0 on every accepted fan box. The last check identifies
the required root. Solve 566 from 175,345,567 with positive sign.
Use the 569 cover with extra edge–face witnesses checked at their
respective stages. Subdivide both angles if any test is unresolved.

Of the 795 input boxes, one subdivides into four. Of the resulting
798 leaves, 233 fail the distance bound and 565 fail the complete
569 fan test in **1,558,228** product visits.

## Replay and remaining gap

    python3 -BSu long_straight_runs569.py
    python3 -BSu long_straight_runs569.py --fine
    python3 -BSu long_straight_right569.py
    python3 -BSu long_straight_right569.py --fine

The 40-bit and 44-bit grids agree on all displayed counts.
These checks use the common old intervals after an equality check
on both references. The [three-run theorem](long_straight_triad569.md)
and old case 15 projection are inputs. The left run still needs the
two fans on the same geometry. The four-site lower bound and this
conditional uniqueness do not establish an upper bound for the three
stars, a repeatable extension or an obstruction for other fifth disks.
