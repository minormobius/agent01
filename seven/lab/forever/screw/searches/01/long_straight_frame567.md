# Completing 567 and 569 costs exactly four old moves

2 January 2027 · Computer-assisted result for independent audit

[Verifier](long_straight_frame567.py) · [Witness rows](long_straight_frame567.json) · [Fan kernel](long_straight_free311.cpp) · [Forced turn](long_straight_relay569.md) · [Four-move construction](long_straight_gate426.md)

Use either [reference fifth disk](long_straight_gain322.md) and any
0 < k ≤ 10⁻⁶. Count changes after any rigid alignment. In any injective
facewise affine unit placement of the fifth disk completing **567 and 569**,
at least four old positions change in the following 155-label region.
Take the 142 labels G of the [three-move result](long_straight_solo569.md)
and add

    126 129 130 172 241 244 245 347 348 393 466 467 601.

Every other position is free. In particular no star at 568 or 426 and
no other bridge is required for the lower bound. The previously verified
construction moving 309,426,534,573 attains four even among all 617
positions, keeps all 385 bridges and completes **567,568,569**. It loses
426. Thus keeping 567 already raises the minimum for 569 from three
to four even with 568 optional.

## Reduction to a local obstruction

At cost at most three, the unique triple in G is 346,405,567. The
[turn projection](long_straight_turn567.py) then forces 567 to turn
from the reference 567 around 175–566 on T+ with

    −1444/2048 ≤ z ≤ −1420/2048.

It also forces the positive root for 346 from 175,567,171.
We exclude the **whole closed range**. The earlier
[small interval](long_straight_lock567.md) around the fit was only
0.00004 wide.

The local obstruction itself assumes just that turn and root
and the following 39 fixed reference positions.

    49 59 60 61 79 80 93 105 106 126 129 130 171
    172 175 176 177 178 204 205 241 244 245 291 292 344
    345 348 385 393 407 434 466 467 532 533 551 566 601

It ignores 405 and even the star at 569 once the turn and root
are forced. With these data the star at 567 cannot be complete.

## Use a moving frame

Put the origin at O = 175. Let a, b, c be the reference unit rays
to 566,345,567. The last two lie on the same circle about a, of
radius R = √3/2. The half-angle tangent from b to c is

    r = (a · (b × c)) / (b · c + 1/2).

Indeed the numerator and denominator equal R² times the sine and
one plus the cosine respectively. From b to the new 567 the parameter
is w = (r+z)/(1−rz). The denominator is positive. The derivative
in z is positive, so interval evaluation at the two ends suffices.
It gives −500 < 10⁶ w < 7600.

In the orthonormal frame a, (b−a/2)/R, (a × b)/R rotate the
transverse coordinates by −2 atan w. With H = 1/2, the new coordinates
are

    A = 566 = (1,0,0)
    B = 567 = (H,R,0)
    D = 345 = (H,R cos θ,−R sin θ),     θ = 2 atan w.

The triangle OAB now has constant coordinates. To find C = 346, use
the circle about OB through A. With v the new position of 171,

    C = H B + ((A−H B)(1−t²) + 2t(B × A))/(1+t²).

The remaining equation v · C = H reduces to α t² + 2β t + γ = 0 with

    α = v · (B−A) − H,   β = v · (B × A),   γ = v · A − H.

Use t = γ / (√(β²−αγ)−β). The verifier checks β < 0 and
(B × v) · C > 0 throughout each box. The constructed point therefore
equals the required positive sphere root. This avoids the large
uncertainty from solving for both moving labels in the fixed frame.

## Endpoints

For w < 0, both C and D have positive third coordinate. Write

    D = λ C + μ B + ν A.

Then λ = D_z/C_z > 0 and μ = (D_y−λ C_y)/R > 0. Since
(1−cos θ)/λ = −w C_z/R, we have

    −ν/λ = C_x − H C_y/R + H w C_z/R > 0.

The verifier checks the two strict bounds on the closed negative
box, using the lower endpoint of w in the last term. A sufficiently
small positive multiple of D−ν A = λ C + μ B lies inside both old
faces ODA and OCB. At zero B coincides with D. On the upper box
7500 ≤ 10⁶ w ≤ 7600 the old edge 346–567 pierces face 60,171,175.

## Positive range

Apply the [three-angle fan cover](long_straight_free311.md) with both
new bridge tips free. Its 15,14,35,64 witness rows use only old
incidences and the five required new triangles. The only special case
is 0 < w ≤ 1/8000, where

    B − D = (2 R w / (1+w²)) (0,w,1).

For determinants using both labels divide their difference by the
strictly positive factor. This preserves signs up to the already
excluded coincidence. No such substitution is used in the other
19 boxes or in the reference control.

| Range of 10⁶ w | Boxes | Fan product visits |
|---|---:|---:|
| 0 to 125 | 1 | 83,842 |
| 125 to 5500 | 6 | 578,470 |
| 5500 to 6100 | 6 | 1,075,890 |
| 6100 to 6300 | 3 | 703,406 |
| 6300 to 7500 | 4 | 283,350 |
| Total | 20 | 2,724,958 |

The table uses the 40-bit grid. The two inputs have identical old enclosures on the 155 labels.
The reference 567 passes the necessary test before turning. The four
terminal counts including bridge screens are 90,473, 2,220, 693,669 and
613,493. The 44-bit check also closes, in 2,724,956 product visits.
Only the box 6100 to 6200 differs, with one fewer terminal at
the first interior step. The upper bound is replayed separately on
each input, with full pair audits.

    python3 -BSu long_straight_frame567.py
    python3 -BSu long_straight_frame567.py --fine

The lower bound also uses the linked unique-triple and forced-turn
results. All statements concern these reference disks. The next
question is whether four changes can complete **426,567,569** together
when 568 is free. The existing six-change theorem requires 568.
