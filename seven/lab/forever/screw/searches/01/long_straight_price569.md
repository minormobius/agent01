# The small turn loses 345 and can also force the loss of 291

2 January 2027 · Computer-assisted results for independent audit

[Four-move fit](long_straight_fit569.md) · [Turn bound](long_straight_left569.md) · [Verifier](long_straight_price569.py) · [Two-angle cover](long_straight_price569.cpp) · [Data](long_straight_price569.json)

## What can be restored on the fitted fifth disk?

Take either reference and any 0 < k ≤ 10⁻⁶. Use the entire closed
rectangle of the four-move fit. Keep those 617 positions and remove
every sixth-ring triangle. For each of the seven lost stars ask
whether it can be completed **alone** with arbitrary new positions.

| Center | Answer | Affected pairs | Box overlaps |
|---|---|---:|---:|
| 244 | Yes | 3,394 | 35 |
| 291 | Impossible | | |
| 311 | Yes | 3,394 | 47 |
| 313 | Yes | 3,394 | 43 |
| 344 | Yes | 3,394 | 80 |
| 345 | Impossible | | |
| 566 | Yes | 4,245 | 109 |

For the five constructions, each B row places one of the two required
tips on its unit circle. An S row gives the final sphere sign for
a three-old-face star. A D row also gives the first inner turn
for a two-old-face star. Each witness uses new local labels from
617 upwards. The verifier checks sixth-disk incidence and separation
for every pair touching a new face. Old pairs inherit the audit
of the [full construction](long_straight_fit569.py).
The five constructions are separate. They do not require 569.
A [second simultaneous fit](long_straight_exchange569.py) keeps
244,311,566 with 426,567,569 and all bridges. See the
[exchange counts](long_straight_fit569.md#an-alternative-with-six-specified-stars).

For the two impossibilities use the four required triangles of the
star. Given the center t and old ends j,k, these are

    (t,j,617)  (t,k,618)  (t,617,619)  (t,618,619).

Both bridge positions are free on their entire circles. Use the
[integer interval tests](long_straight_angles.hpp) on the bridge
faces and then try both roots for 619. Intersect the final
displacement from t with the unit cube [−1,1]³ before testing signs.
Any unresolved case requires subdivision. The 291 cover uses
34 old labels in 1,114 visits. The 345 cover uses 17 in 302 visits.
Both fail to exclude the unmodified references, where the two stars
are known to exist.

## A gap in the possible turns

Now allow all four moves to vary. Assume only the hypotheses of the
[unique-support theorem](long_straight_runs569.md), including complete
stars at 426,567,569 and cost at most four in the 183 labels.
Use x for the T− turn of 566 about 175–345 from 176 and y for the
turn of 567 about 175–566 from 345. Then one of two conditions holds.

* **Small turn.** The chart of y is T+ and 0 < y ≤ 7/128.
  Star **345 is impossible**. If x ≥ 1/128, star **291 is also
  impossible**, for either sign at 405.
* **Remaining turns.** The chart is T−, or T+ with y ≥ 17/128.

With **345 also required**, the second bound sharpens to y ≥ 1/2
on T+, or T−. This gives a necessary geometric separation

    |567 − 345|² ≥ 3/5.

Indeed, the circle has radius √3/2, so the squared chord to the
starting point is 3y²/(1+y²) on T+ and 3/(1+y²) on T−.
The small-turn branch has squared chord at most 147/16433.
The question of existence in the remaining turns is open.

### Projection and covers

1. From the [bound on 566](long_straight_left569.md) use the
   1/128 grid with x indices −8 through 9. This retains 1,156 old
   boxes, including the full last column. Just 67 have positive
   chart and y index below 17. All have the positive 346 sign.
   The 26 with negative indices fail the independent 569 fan
   test in 14,820 visits, leaving 41 boxes with indices 0 through 6. Zero itself
   identifies 567 with 345.
2. For 345 cover the larger range −8 ≤ 128x ≤ 10 and 0 < y ≤ 1/16.
   Turn 566 and 567 and solve 346 with the positive sign. Omit 405.
   When a determinant uses both 567 and 345, divide their difference
   by y/(1+y²), strictly positive even arbitrarily close to the
   excluded endpoint. Cover the two free angles for 345. This takes
   21 successful old boxes and 15,270 visits.
3. For 291 use 1 ≤ 128x ≤ 10 and the same y range. Solve 405 from
   171,346,347 with both signs. Cover the free angles for 291.
   This takes 108 successful old boxes and 224,734 visits.

4. To retain 345, consider the 252 T+ boxes with y index 17 through
   63 after the x restriction. They all have positive 346 sign.
   On the 63 with x index at least 5 and y index below 40, enlarge
   to the rectangle [5,10]/128 by [17,40]/128. The 345 test
   again excludes every point, using 15 successful boxes and
   10,226 visits. The other 189 fail the independent 569 fan test
   of the [turn bound](long_straight_left569.md) with no old
   subdivisions and 453,816 visits. This step uses the old 345
   position, independently of whether its fan is completed.

Each outer failure splits the longer old interval. Both proof grids
agree on the displayed counts. Only the fitted rectangle has been
shown to attain the three original targets throughout.

    python3 -BSu long_straight_price569.py
    python3 -BSu long_straight_price569.py --fine

The next test for a four-move repair preserving 345 can discard the
small turns at once. Intersect the 345 and 569 fan tests on the
remaining 837 old boxes (225 positive signs only, 582 negative
only, 30 unresolved between the two) before imposing the shared tip on 345–569.
The large-turn branch contains the original old geometry, so an
old-only exclusion cannot suffice. This gives a local test on the
two references. It does not resolve the infinite tiling.
