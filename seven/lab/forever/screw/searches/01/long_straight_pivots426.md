# The fifth move and the neighbors of 534

2 January 2027 · Computer-assisted reduction for independent audit

[Starting 155](long_straight_front426.md) · [Verifier](long_straight_pivots426.py) · [Remaining 118 indices](long_straight_pivots426.json) · [Index key](long_straight_fivesets426.json)

For both references under [322 or 317](long_straight_gain322.md), at any
0 < k ≤ 10⁻⁶, suppose just five of the 617 old positions change after rigid
alignment. Require the fifth disk and full stars at 426,568,569 with
exact unit lengths and injectivity. Every other sixth-ring vertex is
free. The preceding result forces 309,426,573 to remain fixed. We
eliminate another 37 candidate sets. Of the 118 remaining, 70 leave
all four positions from the [four-site fit](long_straight_gate426.md)
fixed. The other 48 change only 534 among those four.

**If 534 changes, either 535 changes too or both 313 and 415 change.**
Only five candidates allow the second option with 535 fixed. All numbers
refer to the original zero-based list of 289 five-sets.

| Index | Extra two changes beyond 313,415,534 |
|---:|---|
| 37 | 312,533 |
| 59 | 530,531 |
| 60 | 532,533 |
| 71 | 566,567 |
| 72 | 568,569 |

## Two groups of forced reflections

Start with the 155 sets in the preceding proof. In each group take the
union of its changing labels and omit all except the stated triple
from the fixed old tests in G. Use the [old pair test](long_straight_six413.md)
at 534,535. Turn 534 around 207–313 and solve 535 on both branches
from 207,534,314. In both groups the first site of the triple below is
forced by reflection and tightened three times by the sphere equations.

* **313,534,535.** Take all 21 sets with this triple and 206,207,415,314
  fixed. Reflect 313 through 206,207,415. Start the 534 turn at 206,
  since its original position may no longer lie on the circle. Every
  branch fails on the old disk alone in 24 terminal exclusions.
* **314,534,535.** Keep 207,208,536,313,572,308 fixed and omit no other
  label required by the 569 fan. This selects 16 sets. Use two groups
  of eight in index order, omitting extra labels separately in each
  group. Reflect 314 through 207,208,536. The original position of 534
  remains a valid angular origin. The two projections discard 29 and
  39 leaves and retain 247 and 277 cells. All lie on T+ inside
  [−128,192]/2048. The 569 fan contacts use none of the changed
  positions other than 534. The two half intervals close in a total
  of 8110 product visits.

Both precision grids give identical results. Each calculation covers
both disks after equality of the old intervals on G is checked.

    python3 -BSu long_straight_pivots426.py --fine

The starting list is a separate input with linked checks. The next
test is whether the 313,415,534 turn still excludes the 569 fan
when each of the five pairs above is released. Index 37 also changes
312, an anchor in that turn. No remaining set is yet a verified fit.
