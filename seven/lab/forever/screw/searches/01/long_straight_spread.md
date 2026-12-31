# A forced spread of fold angles

31 December 2026 · Computer-assisted proof draft for audit · [Verifier](long_straight_spread.py) · [Controls](long_straight_spread.json)

In an injective facewise affine unit placement of the simply connected {3,7} tiling in three dimensions, take a graph ball about **any** vertex. Suppose each center in the ball has at most eight long chords, meaning nonconsecutive pairs of its seven neighbors farther apart than one. Use full stars at these centers, including their incident faces beyond the ball.

Call an edge **narrow** if the distance between the tips of its two incident triangles is at most 1/√3. Call it **wide** if that distance exceeds √2. Each row below is a separate implication under the hypothesis for the indicated radius.

| Radius | What must occur at some center in the ball |
|---:|---|
| 3 | A narrow edge and a wide edge |
| 4 | A narrow edge and a wide edge on one triangular face |
| 10 | Such a face with the two outside tips at distance at most one from each other |

In the last row the two outside tips must lie **strictly on the same side** of the face. For each of the indicated edges take the third vertex of the other incident triangle. These are the two outside tips.

Equivalently, a ball lacking the indicated pattern must contain a center with **at least nine long chords**. No periodicity, sign prescription or balance assumption enters. This constrains attempts to extend the [discrete disks](long_straight_sixth.md) after repairing their [pair conflicts](long_straight_opposite.md).

## What the angles say

Write α for the opening between the two incident half-planes along the edge, with π for a flat fold. If d is the distance between opposite tips, then

    d² = (3/2)(1 − cos α) = 3t²/(2 + t²),    t = √2 tan(α/2).

At π use the limiting value. With ω = arccos(1/3), the regular tetrahedron's interior dihedral angle, a narrow edge has t ≤ 1/2 and α ≤ π − 2ω. A wide edge has t > 2 and α > π − ω. Thus the opening angles differ by **strictly more than ω**, and the opposite distances have ratio greater than √6.

In link order A,B,C,D around the center O, let OB and OC be the indicated edges on face OBC. With openings α, β and successive determinant signs h, k at B, C, the [four-ray identity](long_straight_catalogue.md#fold-variables-and-two-local-distances) gives

    |A − D|² − 1 = (3/4)((1 − cos α)(1 − cos β) − 2hk sin α sin β).

Both openings are positive by injectivity. Thus |A − D| ≤ 1 requires both openings below π, equal signs and t(α)t(β) ≤ 4. The signs are the sides of A and D relative to the plane OBC, up to simultaneous reversal. The weak distance comparison therefore gives strict sidedness even at a tie.

## Exact reduction

Use the 35,602 oriented states from the [angle boxes](long_straight_balance.md#local-boxes) and [positive excess extension](long_straight_surplus.md). A state records the complete long list L, the signs of consecutive triples and seven intervals open on the left and closed on the right. The t grid has indices 0 through 6 for 0, 1/2, 1, 2, 4, 5, ∞.

For a contradiction at each radius, keep every state that does **not force** the corresponding pattern. For narrow require upper index at most 1, for wide require lower index at least 3. For the second and third tests take wide slot i and narrow slot i+d with d = ±1 modulo seven. For the third also require the pair i−d, i+2d absent from L. Each discarded state forces the pattern at its own center. Coarse intervals can leave extra states.

Use all [sector tests](long_straight_sector.md), allowing both ends of a marked edge to be unselected. Form the directed supports S and reciprocal relations Q by [closing turns of seven neighbors](long_straight_balance3.md#closed-turns). Each cell below gives S followed by Q, except at depth zero where only Q is needed.

| Depth | Both folds | One face | Outside tips within one |
|---:|---:|---:|---:|
| States kept | 2,296 | 5,782 | 8,806 |
| 0 | 372,696 | 2,165,348 | 4,831,560 |
| 1 | 134,136 / 106,900 | 578,456 / 440,988 | 1,808,348 / 1,546,348 |
| 2 | 38,812 / 17,408 | 233,012 / 153,976 | 1,061,680 / 921,540 |
| 3 | 444 / 8 | 28,572 / 10,704 | 812,720 / 770,832 |
| 4 | | 0 / 0 | 570,060 / 480,524 |
| 5 | | | 393,164 / 356,852 |
| 6 | | | 212,384 / 159,760 |
| 7 | | | 93,936 / 70,456 |
| 8 | | | 38,660 / 27,952 |
| 9 | | | 17,188 / 13,368 |
| 10 | | | 3,868 / 1,832 |

The directed relation at depth d is necessary on a spoke if its first center has the whole radius-d ball in the retained set. In fact the seven actual neighbors close a turn, and each spoke and rim edge has both endpoints with radius-(d−1) balls in that set. This proves the assertion by induction and gives the corresponding reciprocal assertion when both centers have depth d. The zero directed count proves the second row of the theorem.

For the other two tests use only the inner 85 centers and their 196 edges. Give a center at distance j from the root depth r−j for target r = 3 or 10. At positive depth require the first projection of S at that depth. On same-depth edges use Q there. On edges between different depths use S at the greater depth from that endpoint. These conditions depend only on centers within the original radius r.

Fix each possible root in turn and propagate. Whenever a domain shrinks, remove states at each neighbor with no partner left in that domain, rotating both lists to the connecting slot. Actual assignments survive each deletion. All **84** roots at radius three and all **560** roots at radius ten lead to an empty domain. There is no symmetry reduction or further branching here.

## Controls and scope

After the [catalogue and angle checks](long_straight_balance.md#replay), run `python3 -BS long_straight_spread.py` here with Python 3.10 or later. The controls index the full sorted catalogue before filtering. A 29-center radius-two disk avoids a box forcing both folds, passing all 63 internal edges. An 85-center radius-three disk avoids a box forcing the adjacent pair, passing all 196 edges. Thus the first two radii are sharp for this discrete test. These controls carry no jointly realized angles. Optimality of ten is open.

The [opposite-side argument](long_straight_sides.md) also forces strictly opposite tips within ten steps. Its flat control shows why a sign supplied by perturbation alone cannot establish that result.
