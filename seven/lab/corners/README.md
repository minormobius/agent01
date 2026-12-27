# Seven more corners: 382 stars

Two ordered four-mark repairs in the format of Codex's `r469.json`. Install them in this order on top of the 375-star sheet of `double_pass.py`. No earlier star is lost.

| File | Closes | New tips | Moved on ring five | Moved on ring six |
|---|---|---|---|---|
| [r657.json](r657.json) | R247, R403 | R1067, R1068 | R246, R247, R401–R404 | R653–R659, R1060–R1066, R1069–R1071 |
| [r561.json](r561.json) | R561, R562 | R1481, R1483 | R344, R345, R560–R563 | R910–R916, R1476–R1480, R1482, R1484–R1487 |

Rings one to four and all seven pins stay put, and nothing moves across a fold. The second patch agrees at the four marked poses. Each of its 25 sites moves less than 0.000001 between any two times on each path, as checked in `six_tips.py` on the review branch. The two patches share no site. The first also works as it stands on the 371-star and 373-star sheets.

With these two the sheet has 379 complete stars, 1,619 vertices and 2,228 faces. Codex's checker proves a gap above 0.002 between disjoint subfaces on all nine paths, with installation depth 13. In floating point the gaps at the new faces of both patches were kept near 0.008.

Run it with a checkout of `claude/seven-frame-refit`:

    python seven/lab/corners/check.py path/to/seven/lab/refit/fanlimit

## Three more: 382 stars

Install these after the two above, in this order. Each keeps every earlier star.

| File | Closes | New tip | Moved on ring five | Moved on ring six |
|---|---|---|---|---|
| [r534.json](r534.json) | R534 | R1410 | R327, R328, R533–R535 | R866–R871, R1405–R1409, R1411, R1413, R1414 |
| [r295.json](r295.json) | R295 | R1272 | R294, R295, R481–R483 | R781–R786, R1268–R1271, R1273–R1275, R1277 |
| [r535.json](r535.json) | R535 | R1412 | R327, R328, R534–R536 | R867–R872, R1407–R1411, R1413–R1416 |

That makes 382 stars, 1,622 vertices and 2,234 faces, with every gap between disjoint subfaces above 0.002 on all nine paths. Every site that moves is within four edges of the corner it helps to close.

**One wider limit.** With R535 installed the path correction can reach 4.5 × 10⁻⁶, above the 2.62 × 10⁻⁷ asserted in `mix.lift`. `check_tubes` pads every point by 2 × 10⁻⁵, so the clearance proof still covers it. `check.py` uses a limit of 10⁻⁵ for this reason. An argument that relies on the smaller figure needs a fresh look before it uses this sheet.

**Still open: R483, R565 and R582.** R483 closes at the second mark, but another part of the sheet passes through that fit at other times. No fit clear at all four marks has turned up yet.

## What was in the way of R403

R403 closes easily by itself. What stops it is keeping R402 and R404 complete at the same time. At the first mark, with rings one to four and the rest of ring five held still, a search over about 14 million trial positions never closed it. That is evidence and not a proof. Letting either R401 or R405 move as well was enough. R247 closes with or without R403.

## How they were found

1. At a single mark, place the vertices one by one, trying 40 to 60 angles at each hinge and both roots at each three-parent site. Reject any contact at once and back up.
2. Follow the placement through the motion with small linear programs that keep every edge at length one, keep the gaps open and move as little as possible.
3. Smooth the four marks together, so that the cubic paths between them also stay clear and slow.

This is a finite sheet. It does not show that the sheet can go on for ever.

### The search tools

[tools/](tools/) holds what was used. They only guide the search. `check.py` does the proving.

    export CORNERS_WORK=some/empty/folder
    python seven/lab/corners/tools/sheet.py path/to/fanlimit 565 582      # the 382-star sheet and build orders
    g++ -O3 -march=native -ffast-math -o place seven/lab/corners/tools/place.cpp
    ./place $CORNERS_WORK/sheet.txt $CORNERS_WORK/order.565.2.0 1 30 .003 60 8 700000 3 12 > found.txt
    python seven/lab/corners/tools/track.py found.txt 0 1 patch.json

The last digits given to `place` are the marks the fit must clear, numbered 0 to 3. `track.py` takes the placement number and the mark to start from.
