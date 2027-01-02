# Moving 309 forces the entire exchange through six changes

2 January 2027 · Computer-assisted local theorem for independent audit

[Verifier](long_straight_sixturns569.py) · [978 remaining sets](long_straight_sixturns569.json) · [Enumeration](long_straight_sixsets569.md) · [Construction](long_straight_equal322.md)

## Result

Fix either [reference fifth disk](long_straight_gain322.md), any
0 < k ≤ 10⁻⁶ and any common rigid alignment. Require an injective
facewise affine unit placement with complete 568 and 569. Let E
denote the old positions that change among the [165 in R](long_straight_local426.md).
Positions outside R and sixth-ring positions are free. Assume |E| ≤ 6.

* If 309 moves, then **all of M = {309,426,534,573} move**.
  Center 426 cannot be complete. To gain in C ∪ {568,569} requires
  exactly six changes in R and one of [six extra pairs](long_straight_twoextra569.md).
* If 309 stays fixed, exactly six positions in R must change.
  At most two can lie in M. **426 and 573 cannot both move**.
  Moving 426 requires moving 310 and 530. Moving 573 requires
  moving 572. The entire changed set is among the 978 listed above.

The second case assumes only the two stars, with no gain required.
The six pairs in the first case use the additional demand of a gain.
No six-site possibility is asserted feasible. The [four-site
exchange](long_straight_equal322.md) realizes the first case with
the original count of 322 or 317. This counts the reference set C
and the two specified additions.

## Proof

The [five-change theorem](long_straight_universal569.md) forces M at
cost at most five. Whenever M is present at cost at most six, the
[outside bound](long_straight_outside426.md) excludes completion of
426 and the extra-pair screen applies to a gain. It remains to test
six-sets missing a member of M. Start with the 1,685 sets in the
enumeration. Remove 707 by the following projections. In each group
omit the **union** of extra changes when testing the old faces.
This allows every extra position to move arbitrarily. All retained
old coordinates used in these projections are in G.

### Three turns with two attached points each

Apply the [two-wing test](long_straight_seven413.md) to each triple
below. Group sets containing the triple whose other three changes
miss the seven defining positions and the required fan support.
The driver specifies further subdivisions. Angular bounds are
on T+ in units of 1/2048. Signs are for the last site of the triple.

| Triple | Sets | Turn | Signs | Free fan | Visits |
|---|---:|---|---|---:|---:|
| 313,415,534 | 109 + 5 | [−76,131] | − for 109, both for 5 | 569 | 42,442 |
| 344,407,568 | 165 | [−5,23] | − | 569 | 36,186 |
| 345,566,569 | 119 + 1 | [−16,119] | − | 568 | 46,846 |

In each row omit the first wing from the fan test, reconstruct the
negative second wing, and use widths at most 16, 4 and 16
respectively, splitting at zero. At 345 the first 119 sets also fix
311,312,346. The extra set has 311,531,532 moving. Leave the case
with 312,415,533 moving unresolved.

For 313 the five sets moving 572 may have the positive sign at
534. Split the 313 interval at zero into 27 bands of width at most
8. Reconstruct 534 with the positive sign on 207,313,535. Drop 415.
For the four sets with 573 moving, omit 405,537,544,603 together
and use mode 1 of the [202 chain](long_straight_fivesets426.md).
For the set moving 308,414,572 use mode 2. The counts are 1,566
nodes with 837 leaves and 1,188 nodes with 648 leaves respectively.
This removes 399 sets in total, including the only two that move 309.

### Both endpoints moving

Use the [shared pair projection](long_straight_front426.md) at
568,569 with its anchors and the 568 fan support protected. Also
protect 311,312,346 in the first group and 530,531,532,533 in the
second. There are 147 and 50 cases with 46 in common. Both groups
force [−6,140] and the positive 569 root. The same fan at 568
excludes the whole range in 73 bands and 405,676 visits. This
removes another 151 sets.

### Motion of 534 and 535

Use the [old pair projection](long_straight_six413.md) on 207–313
and the 569 fan with 535 omitted. Keep 308 and 572 fixed for these
projections. For 50 sets, 314 stays fixed. Separate them by whether
341 moves. For 103 more sets reflect 314 through fixed 207,208,536.
Group 98 with 470,471 fixed and five with 471 moving and 583 fixed.
The four projections give 227, 180, 269 and 255 retained intervals.
All lie within [−128,192], allowing both signs. The same fan
projection at 569 excludes these two bands split at zero in 8,110
visits. This test is independent of both 314 and 535.

For four more sets moving 313,534,535,572,573 omit the possible
sixth sites 405,537,544,603 simultaneously. Reflect 313 through
206,207,415 and turn 534 from 206. Use the [two-pair test](long_straight_keep426.md)
at old index 25, turning 573 from 203. No product survives among 377.
The total removed is 399 + 151 + 153 + 4 = 707.

## Surviving choices and replay

| E ∩ M | Sets |
|---|---:|
| Empty | 466 |
| 534 | 436 |
| 534,573 | 59 |
| 426,534 | 8 |
| 573 | 6 |
| 426 | 3 |

    python3 -BSu long_straight_sixturns569.py
    python3 -BSu long_straight_sixturns569.py --fine

The driver includes the 1,685 enumeration. The previous five-change
result and linked fan exclusions remain separate inputs. Both grids
give the same list and counts. The two disks agree on G and on old
and bridge incidences, so the new projections run once per grid.

For the 11 cases changing 426, the next common test is the coupled
turn at 310 and 530, with 309 fixed. For an improvement retaining M,
the pair 535,572 still permits the small positive chart of 426.
The [order argument](long_straight_link426.md) excludes its other
chart since the required completion of 310 supplies the 310–426
bridge. The positive chart was previously excluded by demanding
426 itself, which a gain retaining M must give up. Neither route
yet provides a repeatable boundary extension.

The [next reduction](long_straight_sixlock569.md) removes all 11
cases moving 426 in this list. In particular, 426 and 309 must move
together through six changes.
