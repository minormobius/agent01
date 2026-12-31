# Free the turn at 601 and the crossing still follows

31 December 2026 · Computer-assisted proof draft for independent audit

[Checker](long_straight_turn601.py) · [Angle filters and witnesses](long_straight_turn601.json) · [Earlier projection proof](long_straight_pair6.md)

A simultaneous completion of **291 and 345** must move at least one of the following 57 positions of the [common fifth disk](long_straight_all147.md) for 0 < k ≤ 10⁻⁶.

    10 30 44 45 46 49 50 56 58 59 60 61 63 64 77 79 80 81 93 105 106
    107 126 127 130 131 135 171 172 175 176 177 198 199 204 205 206 240
    241 244 249 291 292 305 345 346 347 385 393 395 413 466 467 551 566
    567 569

In particular **434, 435, 532, 533, 600 and 601** can all be released at once. The new restriction removes 24 of the 108 possible six-position repairs. This leaves **84** for the six specified centers or **68** when [292 is also required](long_straight_mirror292.md). These are necessary conditions, with no claim of achievability.

## Projection at 291

Use the chart and sign convention of the earlier proof. With the old contact at 126–601 removed, the filter on 291–385 leaves the following closed ranges. All endpoints in the tables are in thousandths.

| Chart | Sign | Range | Reason for further restriction |
|---|---|---|---|
| − | − | 322–426 | The old joint tests still force the upper end down to 372 |
| − | − | 443–518 | New joint tests |
| + | − | 0–83 | Old tests to 49 and new tests from 49 |
| + | − | 382–522 | Motion of 601 and 600 |

The two bridge filters use 10 and 12 leaves. With the left ranges fixed, the old tests of both last points use 183 and 20 contact rectangles plus 6 empty ones. The new tests use 153 contact and 4 empty rectangles. The old joint witnesses used at this step omit all six released labels. The last row requires the following argument.

## The whole turn at 601

Parameterize 601 around 126–241. The original 601 is only a chart origin. Validate the trial triangle as (126,241,617), excluding every old face containing 600 or 601 from the filter. Eight leaves suffice, three using paired signs. The positive-chart parameter zero is covered in the direct triangle tests. Here it represents a valid option of leaving 601 unchanged.

| Chart | Sign | Remaining range | Check |
|---|---|---|---|
| − | − | 371–418 | 12 leaves for 600 |
| − | + | 195–1000 | 5 leaves for 600 |
| + | − | 0–67 | Triangle at 601 hits the trial bridge, 2 rectangles |
| + | − | 330–1000 | 32 leaves up to 418 and 7 from 450, plus the middle check below |
| + | + | 0–106 | Triangle at 601 hits the trial bridge, 2 rectangles |

The [adjacent-site test](long_straight_swing.py) tries both possible positions of 600 at unit distance from 126, 240 and 601. It allows a double root. On 418–434 and 434–450 the roots are separated. Keep the entire 382–522 arc of the proposed bridge while testing each root on each subinterval. The old faces together with that one bridge force a disjoint-simplex contact in all four tests. Thus the apparent opening disappears even when the two old sites move.

## Projection at 345

Repeat the [532-free projection](long_straight_pairfour.py), deleting the witness involving 434. The bridge filters take 17 and 11 leaves. The two joint calculations take 616 and 274 contact rectangles. The remaining ranges on 345–569 are (−,−,0–24) and (−,+,0–52). Against the forced (−,−,322–372) at 291–385 the two crossings take 1 and 3 rectangles. This finishes the proof. All fixed labels are collected from the anchors and witnesses in the script.

Run `python3 -BS long_straight_turn601.py` after the [disk prerequisites](long_straight_disk5.md) with a C++20 compiler for the earlier enumeration. The new calculation is `update(q,g,found)` on its 108 candidates.
