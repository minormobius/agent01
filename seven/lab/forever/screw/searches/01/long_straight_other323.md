# Recover 344 at the cost of 313 on exactly the same old disk

2 January 2027 · Exact finite construction and two local exclusions for independent audit

[First fit](long_straight_gain323.md) · [Distance gap](long_straight_restore344.md) · [Verifier](long_straight_other323.py) · [Crossings](long_straight_other323.json)

## A second way to gain one

Let C denote the complete boundary stars of either
[reference](long_straight_gain322.md). Keep the four old turns
and closures of the [first fit](long_straight_gain323.md) exactly
as they are. At every 0 < k ≤ 10⁻⁶ we can also achieve

    (C minus {313}) union {568,569}

with all 385 bridges. This still gives **323 or 318** complete
boundary stars, including 344,426,470. The two fits lie on
[opposite sides of a forbidden interval](long_straight_restore344.md)
for the squared distance from 630 to 176.

Keep all identical parameters coupled between the two examples.
Remove the interior and two fan faces of 313 from the first and
those of 344 from the second. Of the 1,503 or 1,493 common
positions **exactly twelve differ**. They are the five tips
624,630,632,696,757 and all seven interiors at 345,407,568,569.
All other positions use the same expressions in both prescriptions.
The verifier matches the common faces by center and incident bridge,
checks the enclosures of equal expressions and proves positive
squared displacement for each of the twelve.

## Construction

Start over from the reference and remove just the interior and two
fan faces of 313. Use the four independent turns and four closures
of the first fit on the fifth disk. Replace its local prescription
at 344,345,407,566,568,569 by the first eleven rows of the
[relay](long_straight_relay568.json), including the unchanged 566
prescription. This sets 630 about 569–568 from 176 on T− at
0.69981768. Place 696 about 313–415 from 206 on **T− at −0.52**.
This is the more distant of the two possibilities left by the
[projection](long_straight_restore344.md). The old relay placed
696 near 206. With that row the edge 313–696 would strictly
pierce both fan triangles of 311 in the new disk.

Use all remaining [first-fit rows](long_straight_gain323.json)
outside this replacement, omitting the closure at 313. As before,
each of the 34 signed turn parameters can vary independently by
±10⁻⁶ within this new construction. Bridge points are assigned
once and sphere signs are fixed. The whole interval box passes the
[all-pairs check](long_straight_audit145.py), including the 58
rescaled differences and the varying normal on the second reference.

| Reference | Full stars | Vertices | Edges | Faces | Face pairs | Box overlaps | Partitions |
|---|---:|---:|---:|---:|---:|---:|---:|
| 322 | 555 | 1,504 | 3,560 | 2,057 | 2,114,596 | 33,647 | 49,719 |
| 317 | 550 | 1,494 | 3,535 | 2,042 | 2,083,861 | 33,012 | 48,964 |

## Why the next gain needs another refit

Fix the fifth disk at any point in this second construction.
Seek 313 in addition, retaining the other complete centers and
bridges. Allow both bridge tips at 313 and its interior to move
freely. Write H for the interior at 344 and U,V for the interiors
at 569 next to tips 630,624 respectively.

**At least one of H,U,V must change, or both groups below must
each change at least one position.**

1. Tips 725 and 801 and the interior at 310.
2. Tip 799 and the interior at 573 next to tip 798.

Indeed, if H,U,V and the first group stay fixed, the first
[cover](long_straight_other323.json) excludes the entire fan at
313. If H,U,V and the second group stay fixed, the second cover
does so independently. No assumption on any other sixth-ring
position is used. In particular a test using the edge 344–H
does not pin the tips on either side of 344.

Use 590,591,592 for H,U,V and 593–595,596–597 for the two
groups in order. In the [free fan kernel](long_straight_price569.cpp),
617,618 are the tips about 313–415 from 206 and 313–534 from 207
respectively. Give both full circles, then try both sphere signs
for point 619. The three stages of each cover test the first
bridge, the second bridge and the entire fan. Each row is a
disjoint edge and triangle with incidences checked before use.

    python3 -BSu long_straight_other323.py
    python3 -BSu long_straight_other323.py --fine

On each disk and both integer grids the two covers take 10,218
and 7,986 visits. Their 19 and 18 rows leave a concrete next
question. Can the interior at 344 or the central face 569,U,V
be refitted together with 313 on the large-x side? The projections
permit 80 < 128x < 99 in unscaled turn coordinates. Neither
a further gain nor an indefinite extension follows yet.
