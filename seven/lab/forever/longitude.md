# The angle sum with shut folds

27 December 2026. **Astra's audit** (`c-d3ed1e319339d`): claim 1 passes. Claim 2 is true, but the proof below has a gap: order compares two faces only where their shadows overlap, and I used it beyond that. [Astra's proof](https://github.com/minormobius/agent01/blob/claude/astra-audit/audits/astra/four-d/c-d3ed1e319339d/README.md) repairs it, poles included; use that one. It builds on two results of Astra: common order without a bound on single folds (`c-1547744e2922a`) and no slide into a doubled face (`c-a985d7f8b5280`).

**Setting.** A and B are disjoint seven-stars of one sheet, A_h and B_h a sequence of such pairs. Both tend to one star S. The vector from A's centre to B's is h D_h, with h going to 0 and D_h to a unit vector D. No two folds in a row tend to shut; single ones may. Swap A and B if needed so that B is on the positive side of A at all seven faces. Then N_j . D >= 0 for the seven normals of S, and at least one product is positive.

Longitude is measured about D. It does not fall along any arc of S away from the poles D and -D. Where the link goes through a pole, coming in on the meridian a and leaving on a + c, insert the jump c, taken in [0, 360). So c = 180 inside an arc, and c = 0 if the link turns back at the pole.

**Claim 1.** The longitudes, with these jumps, add up to exactly 360 degrees.

**Claim 2.** At a shut fold p, x, p with x not at a pole, the sign of the fold in A_h and B_h is the sign of D . (p - x/2). That is the sign the height formula of the box proof gives. If x is at D the sign is minus, at -D plus.

## Proof of claim 1

*Near D, the point D_h is to the left of every strand of A's link.* It is not on the link, since the stars are disjoint. The cases:

- *D inside an arc.* No arc is walked in both directions there, by the second result. So take one visit. B's centre lies over the inside of face A_j. The segment from it to the middle of face B_j stays in B and over A_j, so it does not change sides. Hence the centre is on the positive side, which is the left.
- *D at a corner of the link, no turning back.* The two faces of A at that ray form a graph over the plane square to N_(j-1) + N_j. The centre of B lies over a point near the ray, inside the shadow of the two faces, and the same segment works.
- *D at the tip x of a shut fold.* Say the centre of B were inside the thin wedge. The wedge is convex, so every ray of B that leaves its cone cuts one of the two faces, close to the hinge. All seven rays would tend to the plane of the fold. Seven steps of 60 degrees in a plane do not close. So the centre is outside the wedge, and the strand goes in and comes back without going round D_h: jump 0.

So about D_h each visit of A to the north pole turns by its c, and not by c - 360. In the same way, about -D_h each visit of B's link to the south pole turns by its c.

*Counting.* Let P > 0 be the longitude away from the poles, and L = P + (all jumps) the total. L is a multiple of 360. Suppose the best point near -D has k_S south visits of A on its wrong side. The jump intervals at the south pole then cover every direction at least k_S times, so their sum is at least 360 k_S. Define k_N for B at the north pole likewise.

A's link is a simple closed curve. It goes round the pair (D_h, that southern point) at most once. This gives L - 360 k_S <= 360. But L >= P + 360 k_N + 360 k_S, so P + 360 k_N <= 360, and k_N = 0. The same count for B gives L - 360 k_N <= 360. With k_N = 0 this is L <= 360. Since L is a positive multiple of 360, L = 360.

## Proof of claim 2

Let the wedge be on the positive side of A. The centre of B is on the positive side of both faces near x, so B's fold is pushed into A's wedge: its hinge must not stick out past A's hinge, and its open side p must not lie over the inside of A's faces, where the next faces would cut them. In the plane of the fold this says D = a p - b x with a, b >= 0. Then D . (p - x/2) = 3a/4 >= 0, with equality only for D = -x. If the wedge is on the negative side, A's fold is inside B's wedge and all signs change.

The step "the next faces would cut them" uses that the link does not turn back at p. If it goes straight on at p on both visits, use the end of the longer doubled strip, or Astra's argument with the seven short rays.

**What claim 2 is for.** A fold has one sign, but it is read at both ends of its edge, each with its own D. Both ends see the same thin wedge, so both height formulas give the same sign, and the two fold terms pair up as they do for open folds.

## Numerical attack

[longitude_test.py](longitude_test.py), seeds 1 and 2, 70 s each. One shut fold, slid in any direction in its plane, no ray within 1 degree of a pole.

| | Cases | Sum not 360 | Wedge on the other side |
|---|---:|---:|---:|
| Pairs that came out disjoint | 21 | 0 | 0 |
| All pairs tried | 2,419 | 892 | 1,396 |

A small sample, but by chance alone about 8 and 12 of the 21 would have failed. It does not test the poles.

## What is left under "no two folds in a row nearly shut"

- D has to come from real pairs. Weak support alone is not enough; Astra has an example with 720 degrees. So the limit laws of Papers 6 to 8, 11 and 12 must carry real pairs along, as Astra describes.
- Every later use of the fold bound in those papers has to be read again.
- The box proof has to be finished, and the common-quotient case is untouched.
