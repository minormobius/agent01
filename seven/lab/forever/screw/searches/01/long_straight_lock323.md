# Every opening after the eight-change gain needs some motion

2 January 2027 · Computer-assisted local result for independent audit

[Construction](long_straight_gain323.md) · [Verifier](long_straight_lock323.py) · [Fixed-tip cover](long_straight_fixed303.cpp)

For every member of the [323 and 318 boxes](long_straight_gain323.md),
freeze all present vertices and faces. **No single missing sixth-ring
star can be completed.** In particular the gain cannot be followed by
just inserting the two faces of 344. Both closing roots there fail.
Each has a strict piercing against the bridge at 344–407, with
respective old edges 343–407 and 60–177.

The same tests give two families of disjoint requirements for
partial extensions with fixed fifth-disk positions. In one family,
each of **42** completions requires its own bridge tip to change.
In the other, each of **45** completions requires its own existing
sixth-ring vertex to change. The two counts overlap. They apply to
subsets of the selected openings. An earlier
[old-position bound](long_straight_twenty322.md) already rules out
a full sixth disk with this fifth disk fixed. Compared with the
322 and 317 references we have only changed eight old positions,
leaving lower bounds of six and four old changes respectively for
the full disk by the triangle inequality.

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

## Both sides of the distance gap

The [second fit](long_straight_other323.md) keeps 344 and loses
313. All 62 and 67 missing centers are again blocked individually.
For 313 use the two free-tip covers. The other two singles on
each disk have the original tests. The three double-fan columns
keep the same counts and take 776,582,107 leaves and 779,606,158
respectively. The only leaf-count change is at 415, now 28.

For each reference the verifier prints two lists of openings
common to the two fits. It gives the same lists starting on either
side of the gap. Keep the fifth disk fixed, retain the stars and
bridges, and count changes to existing sixth-ring vertices.
Let r count the newly completed centers in the 40-list and s the
new completions in the 43-list.

* From either fit, at least r tips and at least s positions
  overall must move.
* From the first fit, if also restoring 344, these bounds become
  **r + 3 tips** and **s + 6 positions**. The
  [six displacements](long_straight_restore344.md) use no member
  of any selected support.
* From the second fit, if also restoring 313, the overall bound
  becomes **s + 1**, or **s + 2** if the interior at 344 and both
  interiors at 569 stay fixed. The two disjoint groups in the
  [313 proof](long_straight_other323.md) and the three common
  interior points are disjoint from every selected support.

In each statement the bounds on tips and total positions are
simultaneous and overlap. Each bound follows by restricting the
disjoint requirements to the subset actually completed. These
implications make no claim that a particular subset is feasible.

    python3 -BSu long_straight_lock323.py --both
    python3 -BSu long_straight_lock323.py --both --fine

The distance-gap proof is a separate input to the second bullet.
