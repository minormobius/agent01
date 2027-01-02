# The exact cost of closing 532 after 413

2 January 2027 · Computer-assisted local theorem for independent audit

[Geometry checks](long_straight_joint532.py) · [Two-angle cover](long_straight_joint532.cpp) · [Both constructions and pair audits](long_straight_gain413.md)

On either 327/324 family after 413, for every 0 < k ≤ 10⁻⁶
and throughout the turn boxes, require an injective facewise
affine unit placement extending the same complex by the three
missing faces at 532. Count old and sixth-ring positions already
present on the reference after a common rigid alignment.

* The minimum number that must change is **one**. It can be
  bridge tip 683 alone.
* Fix the fifth disk and just **625, 640, 683, 692, 816, 836**.
  Then **all four interiors of 434 and 435 must change**.
  Moving those four alone suffices, leaving even the other 379
  bridge tips and every other existing interior in place.

Both upper bounds are realized by [explicit turns and roots](long_straight_gain532.py).
For the second lower bound the other fans can even be discarded.
Only 532, 434, 435 and the additional bridge at 640 are needed
beyond the fifth disk.

## Why 434 and 435 both have to move

First retain the fifth disk, the four bridges at 532 and 434,
and the interiors of 434. With these positions fixed, closing
532 requires one free turn on 532–683 from 533, then a unit
root centered on 532, that turned point and 625. The
[one-angle cover](long_straight_fixed303.cpp) excludes both roots
throughout the circle in 15 and 13 leaves respectively. This
already proves the unconditional lower bound of one.

Now release both interiors of 434 and retain those of 435
instead. Keep the five bridge tips incident to the three stars.
In addition to the 532 angle use a second free angle on 434–836
from 435, closing on 434, the new point and 692. For each fan
separately, split the two rational semicircle charts at zero and
try both sphere signs. A positive-chart zero would identify two
vertices. Every tested cell is closed, with the usual positive
rescaling for a nonzero turn on a half chart. An unresolved
root enclosure cannot exclude a sign.

Rule out arcs by metric failure or a certified edge piercing.
Keep unresolved signed intervals at width 1/64. Take **every**
product of the two lists, retry the individual tests, and then
test each fan against the other. Bisect a larger interval for
any unresolved product. The contact lists use 40 nearby faces
per fan, with incidences checked in the stated subcomplex.
Restricting the contact lists can only weaken the test. The
[integer arithmetic and sign pairing](long_straight_angles.hpp)
and [sphere bounds](long_straight_refine.hpp) are shared with
the earlier one-angle proofs.

| Disk | Single-fan screen calls | 532 intervals | 434 intervals | Product calls |
|---|---:|---:|---:|---:|
| First | 220 | 7 | 14 | 98 |
| Second | 288 | 7 | 41 | 459 |

Every product closes. Thus at least one interior of 435 must
move even allowing both interiors of 434 to vary arbitrarily.

## From two necessary changes to four

At either 434 or 435, suppose just one interior moves. Its
neighbors include the center, one fixed tip and the other
interior. The three centers are noncollinear. The only possible
new point is the reflection across their plane. The checker
rules out each reflection with a strict edge piercing. For
example, reflecting the interior at 435 adjacent to tip 816
makes edge 433–640 pierce its triangle with 435 and 816 on
both disks. This is the sole use of the sixth fixed tip 640.
Thus moving one interior at either center forces both there.

## Replay and controls

    python3 -BSu long_straight_joint532.py --fine
    python3 -BSu long_straight_gain532.py

Omit the flag for 40 fractional bits. Both grids gave the same
counts in staged runs. As positive controls, use the fixed-tip
construction's new 434 interiors in the first test and the new
435 interiors in the second. Neither cover succeeds. The two
grids share implementation and an independent audit is welcome.
The statement is relative to these placements. No bound follows
for an unrelated fifth disk.
