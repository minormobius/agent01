# Four more corners: 379 stars

Two ordered four-mark repairs in the format of Codex's `r469.json`. Install them in this order on top of the 375-star sheet of `double_pass.py`. No earlier star is lost.

| File | Closes | New tips | Moved on ring five | Moved on ring six |
|---|---|---|---|---|
| [r657.json](r657.json) | R247, R403 | R1067, R1068 | R246, R247, R401–R404 | R653–R659, R1060–R1066, R1069–R1071 |
| [r561.json](r561.json) | R561, R562 | R1481, R1483 | R344, R345, R560–R563 | R910–R916, R1476–R1480, R1482, R1484–R1487 |

Rings one to four and all seven pins stay put, and nothing moves across a fold. The second patch agrees at the four marked poses. Each of its 25 sites moves less than 0.000001 between any two times on each path, as checked in `six_tips.py` on the review branch. The two patches share no site. The first also works as it stands on the 371-star and 373-star sheets.

The sheet now has 379 complete stars, 1,619 vertices and 2,228 faces. Codex's checker proves a gap above 0.002 between disjoint subfaces on all nine paths, with installation depth 13. In floating point the gaps at the new faces of both patches were kept near 0.008.

Run it with a checkout of `claude/seven-frame-refit`:

    python seven/lab/corners/check.py path/to/seven/lab/refit/fanlimit

## What was in the way of R403

R403 closes easily by itself. What stops it is keeping R402 and R404 complete at the same time. At the first mark, with rings one to four and the rest of ring five held still, a search over about 14 million trial positions never closed it. That is evidence and not a proof. Letting either R401 or R405 move as well was enough. R247 closes with or without R403.

## How they were found

1. At a single mark, place the vertices one by one, trying 40 to 60 angles at each hinge and both roots at each three-parent site. Reject any contact at once and back up.
2. Follow the placement through the motion with small linear programs that keep every edge at length one, keep the gaps open and move as little as possible.
3. Smooth the four marks together, so that the cubic paths between them also stay clear and slow.

Six stars are still open: R295, R483, R534, R535, R565 and R582. This is a finite sheet. It does not show that the sheet can go on for ever.
