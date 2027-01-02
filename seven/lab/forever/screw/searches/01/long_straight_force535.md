# Moving 534 requires moving 535

2 January 2027 · Computer-assisted reduction for independent audit

[Starting 118](long_straight_pivots426.md) · [Verifier](long_straight_force535.py) · [Index key](long_straight_fivesets426.json)

Take either [reference fifth disk](long_straight_gain322.md), 0 < k ≤ 10⁻⁶.
After any rigid alignment, suppose exactly five positions among the 617
change in an injective unit placement completing the stars of 426,568,569.
Then **534 cannot move without 535**. No other part of the sixth ring
needs to be fixed. This leaves 113 candidate sets, of which 43 move 534.
It does not establish that five moves suffice.

## Switch the axis

Each of the five exceptions in the preceding result moves 313,415,534.
Index 37 also moves 312, which is used to solve for 415 in the original
turn. Ignore 415 altogether. Turn 313 about 207–206, then solve for 534
from 207,313,535. These are precisely the three faces needed for the
[old pair test](long_straight_six413.md). In the following projections
use only the indicated pair and the fixed faces in G after the omissions.
The unit for angular parameters is 1/2048. Both charts and both signs
are searched, and only chart T+ survives.

| Indices | Turn and solved site | Omit | Discarded leaves | Retained cells | Span | Root |
|---|---|---|---:|---:|---|---|
| 37,59,60,71 | 313,534 | 312,415,530–533,566,567 | 48 | 210 | [−134,76] | − |
| 72 | 313,534 | 415,568,569 | 39 | 210 | [−134,76] | − |
| 72 | 569,568 | 313,415,534 | 50 | 54 | [−52,2] | + |

Split the 313 span at zero and use bands of width at most 32 starting
at −134 and 0 respectively. Enclose 534 over each of the eight bands.
For the first row all the contacts of the [568 fan](long_straight_free311.md)
avoid the omitted labels. Every choice fails in 21856 product visits.

For index 72 the fan endpoints themselves can move. In the third row
turn 569 about 176–345, solving 568 from 176,569,344. Take the Cartesian
product of the eight bands with all 54 single cells, enclosing both
pairs together. Test the 569 fan with 415 still omitted. This covers
even combinations of the two turns that may have incompatible old
faces. All 432 tests close in 2209312 product visits.

    python3 -BSu long_straight_force535.py --fine

Omit the flag for 40 fractional bits. The preceding result is an input.
Next test how many of the four-move exclusions survive after dropping
all contacts with one extra changing position.
