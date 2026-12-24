# A certificate for one face rule

Status: **proved by the program below at the single power s = 0.4; the range 0.4 to 1 is still being run.** Until that is done this says nothing new about d. Not audited.

## Statement

A face is a unit equilateral triangle with a velocity U_i at each corner. Its edges keep their length to first order and n.U_i >= 0 for its normal n. Put r_i = |U_i|. For an edge ij let t_ij = e_ij.U_i (so t_ji = -t_ij),
m = min(r_i, r_j), M = max(r_i, r_j), x = |t_ij|/m (at most 1), rho = m/M, and

    k_ij = sign(t_ij) m^s F(x, rho),    F = 0.862 x rho - 0.29 x^1.5 + 0.975 x^2 - 0.921 x^3 rho + 0.312 x^6,    k_ij = 0 if m = 0.

With phi, T, U the longitude and the two inclinations of the arc at corner i (Paper 7, section 2),

    G_i = r_i^s (phi - 2 pi/7) - k_ij T - k_il U.

**Claim.** For every s in the range below and every face with not all r_i = 0:  G_0 + G_1 + G_2 >= 0.001 (r_0^s + r_1^s + r_2^s).

## What it gives

Put this in place of Lemma 3 of Codex's [Paper 7](https://proofs.mino.mobi/seven/papers/p7/paper) and suppose the packing exponent d lies in the range. Take s = d.

1. Around a corner the longitudes add to at most 2 pi and the two inclinations at a ray add to its signed fold theta. So the seven G_o add to at most -sum_j theta_oj k_oj.
2. theta_oj k_oj is homogeneous of degree d, bounded by a constant times min(r_o, r_j)^d, and changes sign when the ends are swapped: m, M, x and rho do not see the order, and t does. By Paper 6 its mean is 0.
3. So the mean of G_o over a marked face is at most 0. By the change of corner on that face it is also the mean of (G_0+G_1+G_2)/N, N the number of corners that move, which is at least 0.001/3. Contradiction.

The only new thing against Paper 7 is that the edge weight may depend on both speeds. Papers 5 and 6 and uniformly simple stars are assumed, as there.

## Five numbers in a box

Everything is symmetric under relabelling the corners, reflection, and negating all projections. So sort the speeds, scale the fastest to 1, and write r_0 = 1, r_1 = p1, r_2 = p1 p2, t_01 = r_1 x01, t_12 = r_2 x12, t_20 = r_2 x20.
Then p1, p2, x01 are in [0,1] and x12, x20 in [-1,1]. With g(a,b,ka,kb) = phi - 2 pi/7 - ka T - kb U and signed F,

    G_0 =               g(p1 x01, -p1 p2 x20;  p1^s F(x01,p1),  -(p1 p2)^s F(x20,p1 p2))
    G_1 = p1^s        . g(p2 x12, -x01;        p2^s F(x12,p2),  -F(x01,p1))
    G_2 = (p1 p2)^s   . g(x20, -x12;           F(x20,p1 p2),    -F(x12,p2))

A box is dropped when some corner has 3/4 - a^2 - b^2 + ab < 0 throughout, since no unit velocity has such projections. Speeds are otherwise free: the box holds every face, and maybe more.

**Poles.** At a = 1, b = 1/2 the longitude is free in [0, pi]. There phi - T = pi/2 - atan((b+1/2) L / (3/4 (1+a) - (b - a/2)(b + 1/2))), which is smooth, so phi - ka T = (1 - ka) phi + ka (phi - T) is bounded with phi at its worst end. The other poles follow by symmetry.

**The plane.** L = sqrt(3/4 - a^2 - b^2 + ab) has infinite slope at 0. For fixed L all partial derivatives are finite, so L is treated as one more variable in its range.

## Runs

`face_cert.rs`, eta = 0.001. "Left" is the number of boxes not settled.

| s | rule | boxes | left |
| --- | --- | --- | --- |
| 0.4 (one power) | F above | 43,545,881 | 0 |
| 0.8 (one power) | another: 0.297 x + 0.75 x rho - 0.232 x^3 rho^2 + 0.629 x^6 - 0.482 x^6 rho | 28,483,665 | 0 |
| 0.4 to 1, in slices | F above | running | |

## Checks so far

- `python3 rule.py five 75 21`: the same formula from raw vectors, sharing no code: least value 0.054 at s = 0.4 and 0.072 to 0.085 from 0.5 to 1 (5.4 million faces, 1028 descents).
- The compact form against raw vectors: worst gap 2e-8 on 200,000 faces, at the rounding of L near 0.
- The bounds against sampled values: no violation on 178,502 random boxes, for each of the two bounds (rule at 0.8). The slopes against finite differences: 1e-5.

## For an auditor

1. Is step 3 above right when the weight depends on both speeds, and when a corner of the face has speed 0?
2. Is k_ij a bounded Borel function on normalised states? (x and rho are only defined when both ends move.)
3. Is the box really all faces: the sorting, the reflection, and the sign of x01?
4. The rounding assumption on the C library, and the treatment of 0 times infinity in the slopes (a slope that is not finite is not used).
