# Two moving ends and a sixteen-position lower bound

31 December 2026 · Computer-assisted proof draft · [Verifier](long_straight_swing.py) · [Interval witnesses](long_straight_swing.json)

On the [sixteen-repair fifth disk](long_straight_271.md), **at least sixteen of the first 617 labeled positions must change** in any injective unit placement completing the seven obstructed fans. The estimate is uniform for 0 < k ≤ 10⁻⁶. All new positions and all inner layers may move. This strengthens the [fourteen-position calculation](long_straight_14edits.md).

Two new exclusions each eliminate all 630 of the earlier candidate sets at fourteen. They also remove every candidate at fifteen when combined with the previous requirements. Both proofs allow a fifth-ring position to turn through a full circle, in addition to both angles of the new bridge tips.

## A third angle

For a unit triangle u,t,k in the old disk, keep u,t fixed. Parameterize the new k around the line ut using the old position of k as angular origin and the [two charts](long_straight_locks6.md#exhausting-the-two-circles) with both sides. This angular origin is an auxiliary constant. It need not occur anywhere in the new placement. The first filter removes the old faces containing k and inserts only the trial triangle with k relabeled 617. No other test at this stage can assume k fixed. Parameter zero on chart +1 is included explicitly in the surviving intervals.

Within each surviving interval, substitute the entire position enclosure for k and apply the two-angle fan exclusion. The full link at the center of the new fan includes the moving k. Every pointwise unit identity used in the formulas still holds for any feasible placement. The interval implementation allows dependencies to be lost, which can require more subdivisions. The first-stage label 617 is now free to be reused as a bridge tip.

At **312** the moving label is 533 about 205–312. The first filter uses 17 terminal intervals including two paired contact tests. The seven bands tested further cover parameter values [0,0.020] on side −1 and [0,0.009] and [0.728,0.731] on side +1, all on chart +1. The two-angle tests give 1,679 terminal rectangles with both roots excluded and seven empty rectangles. The proof never uses 532. With the inner layers fixed, it requires a change among **312, 314, 415, 536 and 537**.

At **268** the moving label is 564 about 227–268. The first filter takes nine intervals including four paired tests. Of the 29 bands, 26 receive the two-angle test, with 2,215 terminal rectangles certified by collisions. For the remaining three, 565 would need unit distances to 227, 269 and the moving 564. From origin 227 the two known unit rays to 269 and 564 give the same last-point formula as in the fan test. The checker covers these three bands with 1, 20 and 8 intervals respectively, testing both choices or excluding the distance equations. Thus 565 itself may move. With the inner layers fixed, this proof requires a change among **252, 254, 267, 268, 269, 396, 423, 453, 454, 455 and 491**.

## What remains at sixteen

Combine both new requirements with the [earlier scopes and implications](long_straight_14edits.md). As before the search branches on the first changed site of an unmet requirement. It fails the replay if a branch satisfies all requirements below the proposed minimum. The complete run at budget sixteen gives the following counts, deduplicating the recorded label sets.

| Nearest changed layer | Search nodes | Candidate sets |
|---|---:|---:|
| 0 | 4,934 | 0 |
| 1 | 8,848 | 0 |
| 2 | 13,335 | 0 |
| 3 | 486,298 | 0 |
| 4 | 2,450,342 | 474 |
| 5 | 287,056 | 7,584 |

All 474 candidates reaching the fourth ring move **205, 311, 312, 532 and 533**, with 205 the only site through radius four. The other 7,584 have empty common intersection. The total of 8,058 counts sets satisfying necessary conditions. The geometric minimum could be larger. In particular, these results give no universal lower bound on the difficulty of extending another disk.

After the [fifth-disk prerequisites](long_straight_disk5.md) run `python3 -BS long_straight_swing.py` here without optimization. This replays the preceding fourteen-position bound and checks the new exclusions against the old candidates. The return value of `certify(q, g)` is the full set of sixteen-position candidates.
