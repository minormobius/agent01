# Only the 234 motion can still work with three changes

1 January 2027 · Computer-assisted proof draft for independent audit

[Replay](long_straight_slide386.py) · [Native cover](long_straight_slide386.cpp) · [Cases](long_straight_slide386.json) · [Two sign restrictions](long_straight_hinge386.md) · [Pairwise controls](long_straight_switch235.md)

**Theorem.** Compare an injective facewise affine unit placement with any member of the 144-single family, 0 < k ≤ 10⁻⁶, after any rigid alignment. Require the old fifth disk, the four complete fans at 233, 235, 236 and 378 and a bridge on 232–387. If at most three of the 617 old positions differ, the changed set is **exactly {234, 386, 590}**. The negative-chart turn of 234 about 109–115 from 78 lies in [−0.4003, −0.3996] or [−0.3994, −0.2658], with signs − and + at 386 and 590 in the [specified order](long_straight_hinge386.md). All new positions are free.

Thus holding even one of those three old positions fixed requires at least four changes. Feasibility on the remaining triple is open. In particular this argument does not settle whether a full sixth disk exists.

## The other triple

By the [two-triple reduction](long_straight_triple233.md) and [old sign cover](long_straight_hinge386.md) it suffices to exclude the motion of 233, 386 and 553 with both signs positive. Denote the old turn of 233 by x. Write B for the new tip across 233–553 and D for that across 378–479. The proof splits the closed range of x at 0.549.

On **[0.532, 0.549]**, even 233 alone fails. Each outer box reconstructs the two old wings. Where old contacts do not already exclude the motion, filter both full circles of new tips. Each one-circle filter uses only rows involving that tip and old labels. The verifier merges adjacent surviving intervals and covers every remaining product including both signs of the last point.

On **[0.549, 0.553]** the neighbors matter. Two separate projections are necessary for any simultaneous solution.

1. Enclose 233 and 553 on four successive intervals of width 0.001, then take the coordinatewise hull. Remove 386 and all its incident faces. The [378 link and free bridge argument](long_straight_crossing.md) still works on this hull, forcing D onto the positive chart in [−0.440, −0.119].
2. Restore 386 separately on each of the four intervals. Reproject 235, excluding the second chart of its 235–588 tip by 104 contact leaves and four infeasible leaves each time. For the remaining tip arc, vary both free tips at 236 and both signs. This rules out the entire negative-chart band **[−0.080, 0.050]** for B. The four 236 covers use 4,860, 4,947, 5,045 and 5,190 terminal rectangles. A surviving 236 fan would either conflict with B or block every remaining tip across 235–588.

Repeat the nested cover for 233 with only this B band removed. In addition to the local tests, a sign can now be discharged by a forbidden contact with **every** remaining D. A failed inner attempt always asks for finer subdivision of the old motion. Resource limits cannot turn a failed attempt into a proof.

## A sharper enclosure

The new faces depend on two successive sphere intersections, so the width of the first enclosure matters. For an unknown point z inside a computed box, write z = m + h using a grid midpoint m. A known squared distance r² to a center a gives

    2(m − a) · h = r² − |m − a|² − |h|².

Use all three sphere equations, bounding the last term from the existing box. Cramer's rule encloses h whenever the determinant interval separates from zero. Intersect the result with the original box. Otherwise keep the original bound. For the first turn the squared distance to the opposite point is 3/(1+x²) on the negative chart, by the circle formula. For a wing all three squared distances are one. No assertion of existence is needed for this tightening step.

| Old x | Outer leaves | Single-tip tests | Inner visits | Successful D exclusions |
|---|---:|---:|---:|---:|
| 0.532 to 0.549 | 126 | 36,308 | 152,016 | 0 |
| 0.549 to 0.553 | 73 | 19,128 | 82,059 | 1,244 |

The 40-bit and 44-bit integer checks gave identical counts. Inner visits and successful D tests include work on parents later subdivided. Use assertions and g++ with C++20. The optional chain also replays the earlier exclusions.

```sh
python3 -BSu long_straight_slide386.py --fine --chain
python3 -BSu long_straight_switch235.py
```
