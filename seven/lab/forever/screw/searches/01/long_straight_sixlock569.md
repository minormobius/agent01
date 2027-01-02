# The two sites 309 and 426 move together through six changes

2 January 2027 · Computer-assisted local theorem for independent audit

[Verifier](long_straight_sixlock569.py) · [541 sets](long_straight_sixlock569.json) · [Starting 978](long_straight_sixturns569.md) · [Exchange](long_straight_equal322.md)

Fix either [reference fifth disk](long_straight_gain322.md), any
0 < k ≤ 10⁻⁶ and any common rigid alignment. Require a facewise
affine injective unit placement of the fifth disk with **568 and
569 complete**. Let E be the set of changed old positions among
the [165 sites R](long_straight_local426.md). All other positions
are free.

**If |E| ≤ 6, either 309 and 426 both move, or both stay fixed.**
The following alternatives hold.

* Both move. All of M = {309,426,534,573} must move. Then center
  426 cannot be complete. At most five changes give the [sharp
  count](long_straight_universal569.md) in C ∪ {568,569}. With six
  changes a gain requires one of [six pairs](long_straight_twoextra569.md).
* Both stay fixed. Exactly six labels in R must move, among the
  541 sets below. No gain or extra star is required for this screen.
  Moving 573 requires moving 572.

In particular, **keeping 426 complete with either 309 or 426 moved
requires at least seven changes in R**. A placement with all three
stars and both positions fixed remains open at six.

## The 11 cases

The previous theorem leaves only 11 sets moving 426 outside the
first alternative. All 11 change 310,426,530. Remove these three
positions from the geometric tests. The following table lists the
other three changes and which argument eliminates them.

| Other three | Count | Argument |
|---|---:|---|
| 313,415,534 | 1 | Turn at 313 |
| 344,407,568 | 1 | Turn at 344 |
| 314,531,535 | 1 | Reflect 314 |
| 534,535 with 405,531,537,543,544 or 603 | 6 | Turn at 534 |
| 314,534,535 | 1 | Reflect 314 then turn 534 |
| 535,568,569 | 1 | Reflect 535 then turn 568 |

For the first two use the [two-wing test](long_straight_seven413.md)
and drop 310 and 530 from the fan at 569. The old projection gives
the negative second wing on T+ in [−148,131] for 313 and [−5,23]
for 344. All single-turn bounds below are in units of 1/2048.
The fan excludes the first range on 19 bands in 63,710 visits
and the second on eight bands in 36,278 visits. The wider first
range is essential after dropping the three positions.

## Applying each test to all eligible sets

Use the same [selection and projection rules](long_straight_transfer426.md)
as for five changes, applying them to the whole list of 978.
Protect the anchors and the 568 fan support. For each group omit
the union of the other changes from G before building the old
tests. The precise sets are given in the verifier.

* For 107 sets moving 314 and 535, reflect 314 through 207,208,536.
  Of the two roots for 535 on 207,314,534, the negative sign gives
  a crossing with 202–572. The positive one fails at 568 in 1,276 visits.
* For 47 sets moving 313,314,534,535 also reflect 313 through
  206,207,415. Turn 534 from 206 about 207–313 and solve 535.
  No root survives 24 leaves.

For the following turns, rebuild the given second site on each
sign and test the full 568 fan. All ranges use T+. A reflected 535
uses anchors 207,314,534.

| Sets | Turn, second site | Reflection | Positive root | Negative root | Visits at 568 |
|---:|---|---|---|---|---:|
| 157 | 534,535 | none | [−77,103] | [−77,5] | 61,130 |
| 17 | 534,535 | 314 | [−77,−43] | [−77,170] | 82,034 |
| 44 | 345,569 | none | empty | [−96,6] | 35,154 |
| 48 | 345,569 | 535 | empty | [−96,6] | 23,304 |
| 15 | 568,569 | 535 | [−6,140] | empty | 307,372 |

For the last row, project 14 sets protecting 311,312,346 and five
protecting 530,531,532,533 with four in common. Only one fan cover
is needed for the union. The tests remove 437 distinct cases
including all 11 in the first table.

## Replay

    python3 -BSu long_straight_sixlock569.py
    python3 -BSu long_straight_sixlock569.py --fine

Both grids agree. The driver checks equality of input enclosures
on G across the two references and uses the previous list as a
separate input. Among the 541 remaining sets, the intersection
with M is empty in 256, just 534 in 222, just 573 in four and
534,573 together in 59. Feasibility of these sets is unresolved.

The [next reduction](long_straight_sixcore569.md) gives 288 surviving
sets and five labels that cannot all stay fixed even if a gain is
not required.
