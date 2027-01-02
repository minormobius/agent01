# Five moves force 309, 426 and 573 to stay fixed

2 January 2027 · Computer-assisted reduction for independent audit

[Starting 289 sets](long_straight_fivesets426.md) · [Verifier](long_straight_front426.py) · [Remaining indices](long_straight_front426.json)

Take either fifth disk under [322 or 317](long_straight_gain322.md)
at any 0 < k ≤ 10⁻⁶. Require complete 426,568,569 in an injective
unit placement. Allow all sixth-ring labels to move. If just five
positions change in the whole fifth disk after rigid alignment, those
five must be among **155 sets**. Every set fixes **309,426,573**.
In particular, acquiring a complete star at 426 requires leaving the
center itself in place at this cost.

The [four-move fit](long_straight_gate426.md) of 568 and 569 changes
309,426,534,573. A five-move solution retaining 426 could reuse at most
one of those changes. Of the 155 surviving sets, 85 move 534 and 70
move none of the four. The list contains necessary possibilities only.

All indices below refer to the [same zero-based list](long_straight_fivesets426.json).
The bounds on the two-position and three-position turns use the
[previous pair](long_straight_six413.md),
[two-wing](long_straight_seven413.md) and
[coupled pair](long_straight_keep426.md) proofs. For each group, omit
all contacts involving any variable labels outside the stated turns
or reflections. Only the common 142-label region G is used after the
initial list. Both disks have identical intervals there.

## First 54

Delete the tests mentioning each indicated set from the corresponding
[free fan](long_straight_free311.md). Each exclusion rules out every
support disjoint from the remaining labels of that test.

| Fan | Deleted labels | Product visits | Cumulative cases |
|---:|---|---:|---:|
| 568 | 343,465 | 5672 | 37 |
| 569 | 343,407 | 4036 | 45 |
| 569 | 310,530 | 2468 | 47 |
| 569 | 178,343 | 4046 | 48 |

For groups {30}, {129}, {242,269,270,271} turn 534 about 207–313
from the original position and solve 535 from 207,534,314. The 180
surviving cells in each group lie on T+ in [−77,103]/2048. The 569
test needs only 534 and closes on the two half intervals with 6692,
6676 and 13074 visits respectively.

## All eight closest sets fail

Index 30 was covered above. For four more indices 246,278,281,284
omit 405,537,544,603 together. Turn 573 about 202–309 from 203 and
solve 572 from 202,573,308. Independently turn 534 and solve 535 as
above. The old products on the 1/64 grid leave 178 boxes. For index
120 first reflect 314 through 207,208,536. There are 135 boxes.
Both calculations put 534 on T+ in [−6,15]/64. Forget the other
changes and run the 569 fan on the three bands split at 0 and 8,
giving 20956 visits. For index 88 reflect 313 through 206,207,415.
Use **206** as the new origin for 534. None of 377 products survives.

Index 73 moves 313,415,534,572,573. Turn 313 about 206–207,
solving 415 from 206,313,312 and 534 from 207,313,535. Omitting
572,573 leaves 207 intervals in [−76,131]/2048 with both signs
allowed for 534. With the negative sign the 569 fan fails in 42442
visits. With the positive sign cover 27 bands of width at most
8/2048, splitting at zero. On each band enclose 313 and 534 and
perform the [old chain test](long_straight_fivesets426.md) in mode 1
with 415 omitted. All 837 leaves exclude a placement of 573 and 572.
The negative-sign fan proof also handles 17 other sets containing
313,415,534. Omitting their extra labels leaves the same intervals
with the negative sign alone. This brings the total to 78 exclusions.

## The other endpoint turns

For each of 344 and 345 take every five-set containing the corresponding
triple below whose two extra sites miss both the turn anchors and the
fan labels. Omit those extra sites jointly. The old projections force
only the negative sign at the last site of the triple. Each interval
is on T+ in units of 1/2048. Use the old two-wing cover, splitting
the interval at zero and using widths 4 and 16 respectively.

| Triple | Cases | Interval | Fan | Visits |
|---|---:|---|---:|---:|
| 344,407,568 | 23 | [−5,23] | 569 | 36186 |
| 345,566,569 | 18 | [−6,119] | 568 | 43358 |

Finally take five-sets containing 568,569 with other sites disjoint
from the fan at 568 and the pair's anchors. In one group also protect
311,312,346, in the other protect 530,531,532,533. These groups have
14 and 5 members with 4 in common. Turn 568 about 176–344 and solve
569 from 176,568,345. Both projections force T+ in [−6,140]/2048
and only the positive root. The same 568 fan proof over 73 bands
of width 2/2048 gives 405676 visits. This accounts for another
23 + 18 + 15 sets. In total 134 of 289 are excluded.

## Replay and next question

    python3 -BSu long_straight_front426.py --fine

Omit the fine flag for 40 fractional bits. The preceding enumeration
is an input. The next question is whether a moved 534 can be ruled
out altogether at five. All 85 such cases must still move 313 or
535. The other 70 offer a separate route to construction. These are
local statements about two families of finite disks.
