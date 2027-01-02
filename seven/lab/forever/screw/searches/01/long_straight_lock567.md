# One missing star is forced on a neighborhood of the three-move fit

2 January 2027 · Computer-assisted local obstruction for independent audit

[Construction](long_straight_relay569.md) · [Verifier](long_straight_lock567.py) · [Contact rows](long_straight_lock567.json) · [Fan kernel](long_straight_free311.md)

The [three-move construction](long_straight_relay569.md) adds 569,
keeps 426 and every bridge, and gives up eight earlier centers.
**One of those losses, 567, is necessary throughout a closed interval
containing the fitted turn**, even if the entire sixth ring can be
rebuilt. This result concerns the following positions on either
reference fifth disk, for any rigid alignment and 0 < k ≤ 10⁻⁶.

Hold these 36 old labels fixed.

    49 59 60 61 79 80 105 106 126 129 130 171
    172 175 176 177 205 241 244 245 291 292 344 345
    348 385 393 407 434 466 467 532 533 551 566 601

Turn 567 about 175–566 from its reference position using T+ with

    −0.69899461 ≤ z ≤ −0.69895461.

Solve 346 by the positive sphere root from 175,567,171 as required
on the [minimum triple](long_straight_relay569.md). Every other old
label, including 405, can vary. No completion at 569 or 426 is
assumed. Under these conditions 567 cannot be complete.

## Check

The two old faces at 567 contain 175 and one of 346,566. Use
temporary labels 617 and 618 for the two new tips on 567–346 and
567–566. Use 619 on 567–617, and solve 620 from 567,619,618.
The three circles cover all turns, and both signs at 620 are tested.
The four groups of 8,7,25,37 contacts certify exclusions at the
two bridges, the first interior step and the last point. A contact
test uses just an old edge or a face when that is all the row
requires. The verifier checks incidence before testing signs.
The same rows leave a possibility on the unmodified disk, where
the original star is known.

The single construction value is −0.69897461. For the window, enclose
the entire parameter interval in one box, solve 346 once and intersect
four times with the unit sphere identity. No sampling within the
window is used. The two precision grids agree on these counts.

| Check | Visits | First bridge | Second bridge | First interior | Final step |
|---|---:|---:|---:|---:|---:|
| Fitted turn | 150930 | 1475 | 144 | 33734 | 42086 |
| Closed interval | 196768 | 987 | 503 | 44237 | 54710 |

The stage counters include the preliminary bridge screens.
The two reference disks have identical intervals
for the 38 old positions used. Replay with assertions enabled.

    python3 -BSu long_straight_lock567.py
    python3 -BSu long_straight_lock567.py --fine

## Next test

The [necessary range](long_straight_relay569.md) for a three-move
solution at 569, with six additional anchors, is much wider, from
−1444/2048 to −1420/2048. The contacts above give no conclusion
across that entire range. In particular the same list did not
certify the individual cells starting at −1444, −1437, −1432,
−1424 or −1421 in units of 1/2048. These are unresolved tests,
without any assumption of feasibility. The next test is whether any turn there
allows 567 and 569 simultaneously. It suffices first to exclude
567 alone on the remaining intervals, or to find a surviving
placement and impose the second fan. Even a complete exclusion
would concern this three-position repair on these references.
