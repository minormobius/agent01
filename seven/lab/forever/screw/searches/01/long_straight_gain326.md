# Composing repairs on both disks reaches 326 and 323

2 January 2027 · Finite constructions and local lower bounds for independent audit

[583 and transfers](long_straight_gain325.py) · [583 contact rows](long_straight_gain325.json) · [547 and complete replay](long_straight_gain326.py) · [Remaining cost](long_straight_remaining325.md)

## Result

Start on either [322/317 reference](long_straight_gain322.md), at
any 0 < k ≤ 10⁻⁶. All placements below are injective, facewise
affine and exactly unit in three dimensions, including all 385
bridge triangles. Count complete boundary stars among 232 through
616, with the 232 inner centers complete throughout.

| Old positions changed | Complete boundary centers | First | Second |
|---:|---|---:|---:|
| 0 | E | 323 | 320 |
| 6 | (E minus {470}) ∪ {568,569} | 324 | 321 |
| 8 | E ∪ {568,569,583} | **326** | **323** |

Here E is the reference set plus 547 on the first disk and plus
506,529,547 on the second. Thus we have retained every original
star and added four on the first disk and six on the second.
The last line still lacks **59 and 62** centers respectively.

Even with the enlarged E, six is the exact minimum for a strict
gain counted within E ∪ {568,569} when both new stars are
required. Indeed at cost five the [two forced losses](long_straight_universal569.md)
belong to E. Allowing all 385 bridges to vary or omitting bridges
that are unnecessary for the required stars makes no difference to
this lower bound. The count here does not include 583.

## A two-position repair at 583

Start with the [324/319 construction](long_straight_gain324.md).
Turn 668 on 340–583 from 181 on T+ at −0.84339282. Use the
positive root at 340 with ordered tips 668,691. Leave 671 fixed.
Turn the first interior of 583 on 583–668 from 340 on T+ at
−0.76325055. Take the negative closing root at 583 using this
interior and 671 in that order. Both turns allow independent
variation by ±10⁻⁶. The result has 325 or 320 boundary stars.

**Exactly two previously placed vertices need to change** when the
fifth disk is fixed and all existing stars and bridges are retained.
They can be 668 and the interior of 340. Here is the lower bound
from any member of the starting box.

1. If both 621 and 631 stay, the interior of 312 is forced.
   The negative root with anchors 312,621,631 makes the face
   at 312,621 intersect the old edge 50–64.
2. Fix 621,631,668,670. Turn the first interior of 583 from 340
   about 583–668, and independently allow 671 its entire circle
   from 181 about 583–582. The second interior is a unit root
   on 583 and these two new points. The [two-circle verifier](long_straight_price569.cpp)
   rejects both roots on the whole product in 2,644 visits at
   40 and 44 bits on each disk. The three lists have 16, 15
   and 7 disjoint edge–face tests. Labels 590 through 594 mean
   668,621,631,670 and the interior of 312. The control using
   the repaired 668 escapes at both precisions. Thus at least
   one of the four tips must move.
3. Each of these four tips has two old endpoints t,j and an
   adjacent existing interior w at t. If only the tip moves,
   three unit spheres force the other root. Set u = j−t,
   v = w−t and d = 2−|j−w|²/2. The two roots relative to t
   sum to (u+v)/d by the [sphere formula](long_straight_free311.md).
   The bounds 0 < d < 2 are checked. This sum avoids dividing
   by the small area of the anchor triangle at 631. Every
   alternative causes a strict crossing.

| Tip | t | j | Edge | Triangle |
|---:|---:|---:|---|---|
| 621 | 312 | 533 | 93–205 | 312,533,621 |
| 631 | 312 | 415 | 205–206 | 312,415,631 |
| 670 | 339 | 582 | 182–409 | 339,582,670 |
| 668 | 340 | 583 | 340–668 | 180,470,471 |

In particular the tip lower bound is one, and the total is two
even with complete freedom on the new fan. This argument allows
changes elsewhere provided the existing four tips and adjacent
interiors used in a given test are fixed as stated.

## Transferring complete fans across disks

The two reference families share some exact positions by
construction. Use both from one replay at the same k. For a target
on the second disk, copy from the first the following tips and
all interiors of the listed fans. Match interiors by center and,
for a two-interior fan, by its adjacent bridge.

| Target | Tips | Centers | Previous positions changed |
|---:|---|---|---:|
| 506 | 622,655,878 | 253,396,490,506 | 8 |
| 529 | 680,719,760,775,912,950,978 | 321,324,325,514,515,516,517,518,528,529,602 | 24 |

For each replacement all faces incident to changed positions are
in the copied patch. The verifier checks that every other label
on those faces uses the same inherited coordinate object on both
disks. Consequently every edge is inherited from one of the two
unit placements. The supports including the unchanged attachment
vertices are disjoint. For injectivity we still check all pairs
for each choice of patches. This works both on the original
references and after the 583 repair.

## Propagating through 266

The last repair is the same on both disks and at all three costs.
A local search could fit the three adjacent fans 265,547,546
while leaving an end open at 401. Extending the refit through
266 to 452 let both ends close. Use the thirteen rows in
[the replay](long_straight_gain326.py), with each of six bridge
and four internal turns varying independently by ±10⁻⁶. Six tips
and nine existing interiors change. The two added vertices close
547. Every old position in this step is inherited.

## Verification

The [pair audit](long_straight_audit145.py) checks all face pairs
on each final box. All rows have 58 rescaled tests and just the
second disk has a varying normal.

| Old changes | Disk | V | Edges | Faces | Face pairs | Box overlaps | Fine partitions |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 0 | 1 | 1,503 | 3,558 | 2,056 | 2,112,540 | 33,599 | 49,665 |
| 0 | 2 | 1,497 | 3,543 | 2,047 | 2,094,081 | 33,212 | 49,207 |
| 6 | 1 | 1,505 | 3,563 | 2,059 | 2,118,711 | 33,854 | 49,944 |
| 6 | 2 | 1,499 | 3,548 | 2,050 | 2,100,225 | 33,449 | 49,468 |
| 8 | 1 | 1,509 | 3,573 | 2,065 | 2,131,080 | 34,080 | 50,219 |
| 8 | 2 | 1,503 | 3,558 | 2,056 | 2,112,540 | 33,675 | 49,743 |

    python3 -BSu long_straight_gain325.py --fine
    python3 -BSu long_straight_gain326.py

The first command also checks the two-position lower bound and
all nonempty transfer choices before 547 at costs zero and eight.
Omit the flag for 40 bits. The second rebuilds all six final disks.
The next search at 608 has reached 298,608,607,297,602 together
in floating point but has difficulty keeping 296. No exclusion
follows from this. The infinite problem remains open.
