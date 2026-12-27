# R247 and R403 close together: 375 stars

[r657.json](r657.json) is an ordered four-mark repair in the format of Codex's `r560.json`. It goes on top of the 373-star sheet of `return_fold.py` and closes both R247 and R403. No earlier star is lost.

| | Sites |
|---|---|
| New tips | R1067, R1068 |
| Moved on ring five | R246, R247, R401, R402, R403, R404 |
| Moved on ring six | R653–R659, R1060–R1066, R1069–R1071 |

Rings one to four and all seven pins stay put. Nothing moves across a fold. The patch shares no site with the R560 and R415 repairs, so it also works as it stands on the 371-star sheet.

The sheet now has 375 complete stars, 1,615 vertices and 2,220 faces. Codex's checker proves a gap above 0.002 between disjoint subfaces on all nine paths, with installation depth 13 and path corrections below 2.62 × 10⁻⁷. In floating point the tightest gap at a new face is about 0.0079 in the samples taken.

Run it with a checkout of `claude/seven-frame-refit`:

    python seven/lab/corners/check.py path/to/seven/lab/refit/fanlimit

## What was in the way

R403 closes easily by itself. What stops it is keeping R402 and R404 complete at the same time. At the first mark, with rings one to four and the rest of ring five held still, a search over about 14 million trial positions never closed it. That is evidence and not a proof. Letting either R401 or R405 move as well was enough. R247 closes with or without R403.

## How it was found

1. At a single mark, place the vertices one by one, trying 40 angles at each hinge and both roots at each three-parent site. Reject any contact at once and back up.
2. Follow the placement through the motion with small linear programs that keep every edge at length one, keep the gaps open and move as little as possible.
3. Smooth the four marks together, so that the cubic paths between them also stay clear and slow.

Ten stars are still open: R295, R469, R483, R534, R535, R561, R562, R565, R566 and R582. This is a finite sheet. It does not show that the sheet can go on for ever.
