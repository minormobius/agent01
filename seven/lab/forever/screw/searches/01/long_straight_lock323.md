# Every opening after the eight-change gain needs some motion

2 January 2027 · Computer-assisted local result for independent audit

[Construction](long_straight_gain323.md) · [Verifier](long_straight_lock323.py) · [Fixed-tip cover](long_straight_fixed303.cpp)

For every member of the [323 and 318 boxes](long_straight_gain323.md),
freeze all present vertices and faces. **No single missing sixth-ring
star can be completed.** In particular the gain cannot be followed by
just inserting the two faces of 344. Both closing roots there fail.
Each has a strict piercing against the bridge at 344–407, with
respective old edges 343–407 and 60–177.

The same tests give two costs for filling the whole sixth ring while
preserving all fifth-disk positions. At least **42 bridge tips** must
change. Counting all sixth-ring vertices already present, at least
**45 positions** must change. The two counts overlap. No constraint
on arbitrary other fifth disks follows.

## Verification

Reuse the [exchange tests](long_straight_equal_locks.py) with interior
vertices matched by center and bridge. Skip 426, now complete.
At 415 the new angles require 21 leaves. At 583 add two contacts
to the old test, using the bridges over 312–415 and 339–582.
The two extra tests have edges 671–2001 and 2000–2001 respectively,
where 2000 and 2001 are the new interior labels of this fan.
The three single openings on each disk are handled by two sphere
roots and strict piercings. Every other opening has one free
internal angle followed by a choice of two closing roots.

| Disk | Singles | Two incident tips suffice | Other tips used | Other interiors used | Total missing |
|---|---:|---:|---:|---:|---:|
| 323 | 3 | 35 | 18 | 6 | 62 |
| 318 | 3 | 36 | 18 | 10 | 67 |

These are disjoint classes of tests. The three double-fan columns
respectively take 769, 582, 107 leaves on the first disk and 772,
606, 158 on the second. For the cost bounds select pairwise
disjoint sets of required sixth-ring positions, first among the
tests using only tips, then among all tests. If all positions of
any selected set stayed put its exclusion would still apply. Only
the displayed lower bounds are claimed for these disjoint families.

    python3 -BSu long_straight_lock323.py
    python3 -BSu long_straight_lock323.py --fine

The two grids agree, including positive controls at 428, 494 and
599 with either cover option. These are fixed-coordinate obstructions.
A further gain needs a joint refit or a different old disk.
