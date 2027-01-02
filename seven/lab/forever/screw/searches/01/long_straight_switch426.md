# Changing the angular origin leaves thirteen candidates

2 January 2027 · Computer-assisted reduction for independent audit

[Starting 23](long_straight_transfer426.md) · [Verifier](long_straight_switch426.py) · [Remaining indices](long_straight_switch426.json) · [Index key](long_straight_fivesets426.json)

Under the conditions of the starting result, ten more five-position
sets fail. The result still concerns only the two fifth-disk families
and complete stars at 426,568,569. No other sixth-ring labels are held.

## Coupled old angles

Use the [two-turn calculation](long_straight_keep426.md) with units
of 1/64. Always include all old branches until excluded, even where
the subsequent fan test ignores one of the sites. An old angular
origin must make a unit triangle with both ends of its axis.

* **45.** Reflect 313 across 206,207,415. Use 206 as the new starting
  point for 534 about 207–313. Pair this with 314,536 as in four-site
  case 5. All 273 old products fail.
* **26.** Ignore 414. Turn 308 about 202–201 and solve 572 from
  202,308,573. Pair it with 534,535 as usual. Of 3507 products,
  288 survive, forcing 534 into T+ [−3,23].
* **109.** Ignore 536,537. Keep just the triangle 208,207,314 on the
  first turn and both choices of 535 in the second. Of 3816 products,
  199 survive, forcing 534 into T+ [−6,12]. In both 26 and 109 the
  569 fan uses only 534 from the moving set. The two angle ranges
  close in 86112 and 29942 visits respectively.
* **44.** Reflect 314 across 207,208,536. Use 208 as the new starting
  point for 535 about 207–314. Turn 313 about 206–207 and solve 415
  from 206,313,312. Solve 534 from 207,535 and the new 313. Five
  coarse products on the negative 313 chart require closer inspection.
  Bisect both angles on that chart, rejecting every child by the old
  tests before or at width 1/1024. The program aborts if any refined
  product is unresolved. The 288 remaining products use the positive
  chart of 313, the **negative** chart of 535 and the positive 534
  root. Reconstruct 313 and 534 on each cell. The 569 fan fails in
  919890 visits with 415 and 535 omitted.

## Six more sets

Use the [one-wing projections](long_straight_six413.md) with units of
1/2048. Only T+ survives.

| Indices | Old turn | Retained range | Fan | Visits |
|---|---|---|---:|---:|
| 36 | 568,569 | [−20,140] positive | 568 | 423828 |
| 103,121 | 535,314 | [−1117,−515] positive, [−109,72] negative | 568 | 18648 |
| 151 | 344,568 | [−23,12] negative | 569 | 61656 |
| 164 | 534,535 | [−149,103] positive, [−149,5] negative | 569 | 10330 |

At 103 and 121 turn 535 directly about 207–534. After the projection
the fan uses no 314. At 151 and 164 remove all contacts using 343,407,465.

At 119 reflect 314 as in 44. Project 534,535 with both 568,569 omitted
and conversely project 569,568 with both 534,535 omitted. Cover 534
on [−77,0] and [0,170], crossed with all 54 cells of 569 in [−52,2].
The positive 568 root suffices by the second projection. Forget 535.
The 569 fan closes in 243708 and 386518 visits.

    python3 -BSu long_straight_switch426.py --fine

Both grids agree, and the two known completions at 409 and 463 are
retained. The preceding list is an input. Next combine the remaining
turns near 344 with stronger contacts at 568 and test how little of
the old disk is needed for the five-set enumeration.
