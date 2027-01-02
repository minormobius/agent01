# A sharp exchange of two sixth-ring centers for two others

2 January 2027 · Local extremal theorem and exact constructions for independent audit

[Four-site classification](long_straight_fork569.md) · [Two-of-three theorem](long_straight_far569.md) · [Exact turns](long_straight_equal322.json) · [Verifier](long_straight_equal322.py) · [Remaining openings](long_straight_equal_locks.py)

## Theorem

Fix either [322 or 317 reference](long_straight_gain322.md) and
0 < k ≤ 10⁻⁶. Let C be its set of complete centers among labels
232 through 616. Compare positions after one common rigid alignment.
Require an injective facewise affine unit placement of the fifth disk
with **568 and 569 both complete**. Allow at most four changes among
the [183 specified old labels](long_straight_triad569.md). Sixth-ring
positions are unrestricted.

The maximum number of complete centers **in C ∪ {568,569}** is
exactly **322 or 317**, respectively. It is attained with all 385
bridges and with just four changes among all 617 old labels.
Our construction has complete center set exactly

    (C minus {344,426}) union {568,569}.

The bound counts a specified set. Further completions outside it
under other choices of positions could increase the overall total.
The [one-extra-change theorem](long_straight_close535.md) also gives
this maximum when the four sites are free and one of 138 surrounding
positions may change.

## Upper bound

The [classification](long_straight_fork569.md) forces precisely
309,426,534,573 to change in the counted region. Hence the
[426 exclusion](long_straight_gate426.md) applies. By the
[two-of-three theorem](long_straight_far569.md), 313 or 344 must
also be lost. All three are distinct original centers. Thus there
are at least two losses and only two possible gains in the counted
set. This argument does not require the other bridges.

## Construction

Keep the [relay](long_straight_gate426.md) positions on the fifth
disk. In particular 534 is reflected and 426 is on the small turn
from 204. Delete the interior point at 344, move sixteen bridge
tips, rebuild sixteen existing fans and complete 310,313,534. Use
the [35 rows](long_straight_equal322.json) in the
[refit convention](long_straight_ring329.py).

A useful route to the fit is through the [small x range](long_straight_splice311.md).
With x around 0.1404 the stars at 310,311,313 coexist but the triangle
between the two new points of 534 blocks 572. Keep the choices at
310,311,345,407,530,531,568,569. Change the bridge to 534 and rebuild
313 using the same tip on 313–415. The following changes work jointly.

* Turn both tips of 534 and change its interior. Complete 572 with
  new tips 799 and 800, rebuilding 308 and 573.
* This makes the old fan at 314 unusable. Turn 867 and 709 and
  rebuild 535,314,536 together.
* Refit 340,470,471 with shared tips 691 and 940. This avoids a
  crossing between the new fan at 314 and the earlier one at 470.

The search sampled compatible groups of fans on these paths. The
proof uses only the final rational choices. Each of the 16 B turns
and 12 D turns can vary independently by ±10⁻⁶ about its tabulated
parameter in signed hundred-millionths. Keep all sphere signs.
For tip 691 enclose the small displacement from the old opposite
directly. With axis ray u, opposite ray v and signed turn z on T+,
the displacement is

    z ((u−2v) z + 2 u × v) / (1+z²).

The usual rotation and three-sphere identities give exact unit lengths
throughout the closed parameter box. The verifier checks root domains,
incidence, the complete set difference, and every pair of triangles.
It also constructs the central prescription with the original point
routine and checks its enclosures against the box.

| Reference | Full stars | Vertices | Edges | Faces | Pairs | Overlaps | Fine partitions |
|---|---:|---:|---:|---:|---:|---:|---:|
| 322 | 554 | 1,502 | 3,555 | 2,054 | 2,108,431 | 33,615 | 49,661 |
| 317 | 549 | 1,492 | 3,530 | 2,039 | 2,077,741 | 32,986 | 48,912 |

Each audit includes 58 rescalings. The second includes the varying
normal. Since one of the lost centers had only one interior point
and both additions need two, the exchange gains one vertex and one
face while preserving the number of full stars.

## Can an additional center be filled directly?

With the resulting positions held fixed, each remaining opening
is separately excluded throughout the parameter box. The
[checker](long_straight_equal_locks.py) uses both root signs on
the three singles and a complete one-angle cover with both closing
signs on each double. It transfers [previous tests](long_straight_lock322.py)
by the center and incident tip identifying each interior point,
checks all incidences again, and uses [new rows](long_straight_equal_locks.json)
at 415 and 426. Counts in the last three columns are doubles / leaves
by the positions used in their certificates.

| Reference | Singles | Incident tips only beyond old disk | Other tips allowed | Interiors allowed |
|---|---|---|---|---|
| 322 | 233,234,344 | 37 / 860 | 17 / 425 | 6 / 107 |
| 317 | 234,240,344 | 38 / 863 | 17 / 449 | 10 / 158 |

The supports in the sixth ring include 43 pairwise disjoint sets
using only tips, and 46 disjoint sets when interiors are allowed.
Thus a refit changing only sixth-ring positions can fill at most
one of the corresponding 46 openings per changed label. The
two packings overlap. As positive controls, 428,494,599 each
escape the test when their own fan interiors are released.

## Replay and next question

    python3 -BSu long_straight_equal322.py
    python3 -BSu long_straight_equal_locks.py
    python3 -BSu long_straight_equal_locks.py --fine

The latter commands include the construction. Both exclusion grids
agree. The linked upper-bound inputs have separate replay commands.

The [six-change bound](long_straight_local426.md) already prevents
restoring 426 at cost five. Can a fifth change retain 313 and 344
together with 568,569? That would allow a net gain of one in the
counted set if the other originals survive. None of these local
results yet provides an extension rule for an infinite sheet.
