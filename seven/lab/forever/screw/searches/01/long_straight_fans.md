# Forty-five fifth-ring closures and an obstruction with both angles free

31 December 2026 · Computer-assisted proof draft for audit · [Replay](long_straight_fans.py) · [Data](long_straight_fans.json) · [Paired fourth disks](long_straight_sprout.md)

**Construction.** Keep the repaired fourth disk and change 40 of the 147 bridge guides. All 147 bridges fit together. All 25 previously closed one-point gaps keep their positions, and 20 more close simultaneously. This gives **424 vertices, 975 edges, 552 faces and 130 full stars**. It works at the explicit positive sample and with arbitrarily small positive fold opening.

**Obstruction.** No choice of bridges completes the star at 159 with this fourth disk fixed. This holds even with every other fifth-ring site removed. Only 17 old positions enter the exclusion, and it holds throughout a coordinate neighborhood of those positions. Both angles range over full circles and both branches of the last intersection are covered.

This separates two reasons for the [31 previous failures](long_straight_sprout.md#exactly-25-of-56-one-point-gaps-with-the-bridges-fixed). Twenty yield to changing their own bridges. At least one requires changing the fourth disk. The maximum number of shared sites completable with this fourth disk fixed is between 45 and 55.

## Checking the construction

Use P′ from the paired-disk proof. For the direct check use its repaired positive sample at k = 10⁻⁶. For the uniform check let each coordinate of the fourth disk vary within 10⁻⁸ of P′, subject to the same unit and central sign conditions. The joint completion depends continuously on the inner data and tends to the two references as k tends to zero. Thus this smaller box also gives a family at arbitrarily small positive k.

A shared site has three old faces and receives two bridges. Its last point must lie on the three unit spheres centered at that site and the two bridge tips. The replacement guides in [the data](long_straight_fans.json) use denominator 10¹⁰. Each sign uses the centers in order of the site and then the two tips in increasing label order. All 56 shared sites retain two real choices before collision checks. The 40 altered bridges are exactly those incident to the 20 newly closed sites. The remaining bridges keep their original guides and the 25 earlier successes retain their selected signs.

Separation among the fourth disk and the unchanged bridges follows from the earlier check. The replay tests the other **63,245 face pairs and 64,307 partitions**, including all faces at the new private points. The 11 remaining shared sites are 27, 29, 35, 114, 154, 157, 159, 170, 184, 187 and 203. The 91 two-point gaps are still open.

## Why 159 fails even in isolation

The old fan at 159 runs through 158,57,58,160. Denote its prospective new tips across 160–159 and 159–158 by a,b respectively. Use 232,233 as local labels for these two tips and 234 for their intervening point. These temporary labels are independent of the numbering in the positive construction.

Only the old sites

    47, 51, 55, 56, 57, 58, 62, 84, 89, 157, 158, 159, 160, 162, 163, 164, 165

are needed. Put independent intervals of radius **0.00002** around their P′ coordinates. The replay also checks that the direct positive sample lies within these bounds on the relevant sites.

Use the [quarter circles and Bernstein test](long_straight_gates.md#covering-the-circle), with the first two arguments giving the directed edge and the third giving its old tip. The signs below are chart and side in that order. The filter treats each new tip as label 232 when testing its circle alone.

| Tip | Arguments | Possible quarter circles and enclosing parameter ranges | Exclusion intervals | Paired tests |
|---|---|---|---:|---:|
| a | 160,159,58 | (+,+) or (−,−), each [0.925,1] | 11 | 1 |
| b | 159,158,57 | (+,+), [0.855,0.895] | 23 | 5 |

Overestimate by retaining the indicated closed rectangles. Write A and B for a,b relative to 159 and q for their dot product. The verifier checks −1/2 < q < 1. The only two possible final points relative to 159 are

    (A + B ± (A × B) √((2+4q)/(1−q))) / (2(1+q)).

For the plus sign the segment from 159 to the last point pierces the old face 62,84,89. For the minus sign the old edge 57–158 pierces the new face 159,233,234. The tests use disjoint labels and strict signs. Subdivide the longer parameter interval, enclosing each tip separately by its midpoint and a derivative enclosure over its own interval. There are 195 and 192 leaves in the two rectangles. Both collisions are certified on every leaf.

Therefore any full fifth-ring construction must leave the stated box at one or more of those 17 sites. A useful next refit can intervene at 159,160,161, where the previous solution to the blocked edge 160–159 kept 159 fixed. The new obstruction rules out solving that step purely by better choices of outer tips.

Run the [paired-disk checks](long_straight_sprout.md#replay), then

```sh
python3 -BS long_straight_fans.py
```
