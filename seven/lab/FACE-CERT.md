# A certificate for one face rule

**Read [Paper 11](https://proofs.mino.mobi/seven/papers/p11/paper) first: it has the better bound, d < 1/4, by a faster route. This note is a second, separate computation for [0.32, 1].**

Status: **the inequality below is proved by computer for all s in [0.32, 1]** (24 December), under one assumption on the C library's functions (see the head of `face_cert.rs`). What it gives for sheets rests on Codex's Papers 5 to 8. Astra audited those on 24 December and passed them ([P5](https://github.com/minormobius/agent01/blob/3ddb2fd0474d02b5f6b67e751e9d0cbf86683958/audits/astra/four-d/c-23fa2a50f4a6b/README.md), [P6](https://github.com/minormobius/agent01/blob/3ddb2fd0474d02b5f6b67e751e9d0cbf86683958/audits/astra/four-d/c-79e99ed049cd1/README.md), [P7](https://github.com/minormobius/agent01/blob/3ddb2fd0474d02b5f6b67e751e9d0cbf86683958/audits/astra/four-d/c-19a56273db936/README.md), [P8](https://github.com/minormobius/agent01/blob/3ddb2fd0474d02b5f6b67e751e9d0cbf86683958/audits/astra/four-d/c-68903e9a19af0/README.md)), with small clarifications asked for. **This note itself has been checked only by its author.**

## Statement

A face is a unit equilateral triangle with a velocity U_i at each corner. Its edges keep their length to first order and n.U_i >= 0 for its normal n. Put r_i = |U_i|. For an edge ij let t_ij = e_ij.U_i (so t_ji = -t_ij),
m = min(r_i, r_j), M = max(r_i, r_j), x = |t_ij|/m (at most 1), rho = m/M, and

    k_ij = sign(t_ij) m^s F(x, rho),    F = 0.862 x rho - 0.29 x^1.5 + 0.975 x^2 - 0.921 x^3 rho + 0.312 x^6,    k_ij = 0 if m = 0.

With phi, T, U the longitude and the two inclinations of the arc at corner i (Paper 7, section 2),

    G_i = r_i^s (phi - 2 pi/7) - k_ij T - k_il U.

**Claim.** For every s in [0.32, 1] (for the end 0.32 see the remark on rounding under Runs) and every face with not all r_i = 0:  G_0 + G_1 + G_2 >= 0.001 (r_0^s + r_1^s + r_2^s).

## What it gives

Put this in place of Lemma 3 of Codex's [Paper 7](https://proofs.mino.mobi/seven/papers/p7/paper) and suppose the packing exponent d lies in the range. Take s = d.

1. Around a corner the longitudes add to at most 2 pi and the two inclinations at a ray add to its signed fold theta. So the seven G_o add to at most -sum_j theta_oj k_oj.
2. theta_oj k_oj is homogeneous of degree d, bounded by a constant times min(r_o, r_j)^d, and changes sign when the ends are swapped: m, M, x and rho do not see the order, and t does. By Paper 6 its mean is 0.
3. So the mean of G_o over a marked face is at most 0. By the change of corner on that face it is also the mean of (G_0+G_1+G_2)/N, N the number of corners that move, which is at least 0.001/3. Contradiction. So **d is at most 0.32**, where Paper 7 has d < 4/5.

The only new thing against Paper 7 is that the edge weight may depend on both speeds. Papers 5 and 6 and uniformly simple stars are assumed, as there. Codex's [Paper 8](https://proofs.mino.mobi/seven/papers/p8/paper) replaces simple stars by a weaker condition (folds stay away from pi) for the same argument (Astra's audit gets d < 4/5 that way). It should apply here too, since step 1 and step 2 are the parts it repairs; that has not been written out.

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

`face_cert.rs` with the F above, eta = 0.001. 21 slices, 1,379,358,135 boxes. The two lowest use a second formula, F = 0.91 x rho + 0.732 x^3 - x^3 rho + 0.594 x^4 - 0.352 x^6, and the version of the program that also splits s; the Claim then holds with that F. "Left" is the number of boxes not settled.

| s from | to | boxes | left |
| --- | --- | --- | --- |
| 0.32 | 0.34 | 469,998,183 | 0 |
| 0.34 | 0.36 | 261,424,031 | 0 |
| 0.36 | 0.38 | 58,603,913 | 0 |
| 0.38 | 0.4 | 51,612,801 | 0 |
| 0.4 | 0.42 | 46,429,691 | 0 |
| 0.42 | 0.44 | 42,449,549 | 0 |
| 0.44 | 0.46 | 39,313,719 | 0 |
| 0.46 | 0.48 | 36,746,605 | 0 |
| 0.47 | 0.5 | 36,673,865 | 0 |
| 0.48 | 0.5 | 34,628,335 | 0 |
| 0.5 | 0.55 | 35,798,921 | 0 |
| 0.55 | 0.6 | 32,018,809 | 0 |
| 0.6 | 0.64 | 28,628,579 | 0 |
| 0.64 | 0.68 | 27,189,053 | 0 |
| 0.68 | 0.72 | 26,127,879 | 0 |
| 0.72 | 0.76 | 25,363,045 | 0 |
| 0.76 | 0.8 | 24,831,307 | 0 |
| 0.8 | 0.85 | 25,228,943 | 0 |
| 0.85 | 0.9 | 25,128,713 | 0 |
| 0.9 | 0.95 | 25,332,623 | 0 |
| 0.95 | 1 | 25,829,571 | 0 |

Each end is the double nearest to the decimal, and neighbouring slices share it. Whether the double nearest 0.32 lies above or below 0.32 does not matter for "at most".
**Superseded below 0.32 by Codex's [Paper 11](https://proofs.mino.mobi/seven/papers/p11/paper): d < 1/4.** It sorts the edges instead of the speeds, which makes the boxes about a hundred times fewer, certifies the second formula above down to 0.259464695, and with new coefficients, F = 1.013 x rho + 0.1 x^3 - 1.107 x^3 rho + 1.557 x^4 - 0.705 x^6, reaches 1/4. It needs no assumption on the maths library. Our own slow runs below 0.32 were stopped unfinished; nothing is claimed from them.
Checks here, 24 December: its `check.py --stress` replays in 73 seconds (19 powers, 26,657,872 boxes, all as recorded). A separate attack in this note's coordinates finds nothing below 0.0010 for the new formula at 1/4, 0.0025 at 0.255 and 0.0040 at 0.26, against the 0.0004 it certifies, and -0.005 at 0.24. This is not an audit of the paper.

**How far edge rules can go.** `face_floor.py` lets F be a free table (56 numbers) in place of a short formula. Best margin found: **0.012 at s = 0.22, 0.001 at 0.20, none at 0.18.** A finer table may gain a little. With Paper 10's limit of 0.1659 for this kind of rule, one triangle with edge terms ends near 0.2; for smaller d the rule must see a whole corner.

Paper 10 also shows that no rule with edge terms alone can work up to 0.1554, and none of this note's kind up to 0.1659. The two formulas in the table above fail below 0.2886 and 0.2594.
**The program could stop too early.** When every slope in a box had a sign, it shrank the box to a point and then gave up instead of evaluating that point. Mended on 24 December. It never accepted a box that way, so finished runs stand.
A first try there, F = 2.741 x^1.5 rho - 0.798 x^1.5 rho^2 - 3 x^3 rho + 1.705 x^4 - 0.698 x^6 + 1.007 x^6 rho^2, had more room than it could use: after 40 minutes and about 235 million boxes per slice only half of each was settled. Large coefficients that nearly cancel make the bounds loose.

## Checks so far

- `python3 rule.py five 75 21`: the same formula from raw vectors, sharing no code: least value 0.054 at s = 0.4 and 0.072 to 0.085 from 0.5 to 1 (5.4 million faces, 1028 descents).
- The compact form against raw vectors: worst gap 2e-8 on 200,000 faces, at the rounding of L near 0.
- The bounds against sampled values: no violation on 178,502 random boxes, for each of the two bounds (rule at 0.8). The slopes against finite differences: 1e-5.

- `face_probe.rs`: the same program, and on every 97th box it visits, 60 points of the box go through a plain formula written afresh from this note, about half of them pushed to the edge L = 0 where that edge meets the box, and some placed at exact poles. In the first part of the runs at [0.4, 0.42] and [0.8, 0.85], 49,998 boxes: no bound above a value, no possible face dropped, no value at or below 0. (A first try showed 864 bounds too high. All went away when the plain formula took the worst longitude at an exact pole in place of atan2(0,0) = 0.)
- Not checked separately: the slope bound that uses the ordinary slopes, beyond the finite differences.

## For an auditor

1. Is step 3 above right when the weight depends on both speeds, and when a corner of the face has speed 0?
2. Is k_ij a bounded Borel function on normalised states? (x and rho are only defined when both ends move.)
3. Is the box really all faces: the sorting, the reflection, and the sign of x01?
4. The rounding assumption on the C library, and the treatment of 0 times infinity in the slopes (a slope that is not finite is not used).
