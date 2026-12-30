# Which subsets of the 24 gaps can be filled independently along the strip?

30 December 2026 · [Integer replay](long_choices.py) · [Two sets of guides and retained centers](long_choices.json) · [Periodic and nonperiodic constructions](long_phase.md)

Fix the 144 vertex orbits of the five-ring prefix of [R](long_rim65.json). Start with the labels of the 24 uncompleted centers in its sixth band. Allow all sixth-band points to be chosen afresh. A request specifies a subset of those labels at each integer index, with no periodicity requirement.

**A request is realizable if and only if at each index it selects any subset of**

    68, 92, 96, 99, 103, 112, 121, 126

**and at most one of 58 and 71.** No other gap label can occur. Thus there are 768 choices at each step, including the empty set. The maximum is nine of the old gaps at once. The choices at all steps may be made independently, even on the doubly infinite strip. The realization can keep 27 of R's original complete fans at their exact positions throughout.

The [66-center strip E](long_rim66.json) has the same inner geometry and closes 121. Its remaining 23 labels therefore admit 384 choices, with at most eight of those gaps at once, under the same freedom to reposition the sixth band.

The guarantee concerns the gap labels. Keeping all the original 65 or 66 fans would already conflict with a request for 112, since both lists include 94. These new constructions allow rim edges outside the selected fans to remain uncovered.

## Proof

The [individual exclusions](long_capacity65.md) and the [conflict of 71 with 58](long_foldpair.md) give necessity at one occurrence. They apply even after all other sixth-band triangles have been removed. For sufficiency the following two fixed configurations suffice. One uses all eight listed labels with 58 and one uses them with 71. In each case retain also the following 27 fans from R.

    56, 59, 67, 72, 73, 74, 75, 83, 88, 90, 93, 98, 101, 106,
    110, 111, 114, 115, 116, 117, 122, 123, 125, 128, 134, 135, 143

The new guide lists are disjoint from the tips of those 27 fans. Each retained fan has all its original anchors and construction choices. Reconstruct the two placements, each with 256 vertices and 347 faces per step, using the original 143 inner choices. For each placement by itself the verifier checks 1,143,712 face pairs through offset 9. This proves injectivity within each configuration, against the common infinite inner strip, and between copies of the same configuration.

All 148 outer faces of each configuration have index zero in its own frame. Consequently no added vertex needs coordinates from two different steps. For the two mixed orders compare each outer face of the first configuration with every outer face of the second through positive offset 9. Of 197,136 pairs per order, 188 and 193 respectively need more than a bounding-box test. Each passes integer separation. The common height span is strictly less than ten screw rises. Hence larger offsets are disjoint. The positive rise and finite set of profiles also imply local finiteness.

Given an arbitrary request, take the configuration with 71 exactly at indices requesting 71, and the other configuration elsewhere. Delete all unrequested fans among the 24 labels, retaining triangles needed by the chosen fans. This is a restriction of an injective placement and preserves unit lengths. An omitted center cannot be completed by these remaining triangles because it lacks the private part of its fan. This proves sufficiency and the count 3 × 2⁸. Dropping 121 from the selectable gap labels gives 3 × 2⁷.

For these **particular two** nine-center placements, the list of 27 retained R fans is sharp if their original positions must work with every choice. Of the other 38, the replay rejects seven by distinct required positions for a shared tip and 31 by a strict segment piercing against at least one configuration. These are counts under the checker's order of tests. The two causes need not be mutually exclusive. Other choices of coordinates are open.

### Reproduction

    python3 -BS long_choices.py --full
    python3 -BS long_66.py
    python3 -BS long_turn156.py
    OPENBLAS_NUM_THREADS=1 python3 -B long_turn158_search.py

Use assertions and Python 3.10 or later. The first command replays the earlier exclusion proofs as well as the new witnesses. Omitting `--full` tests the new witnesses and uses the previous exclusion lists. The last command optionally uses NumPy to regenerate all six trees for 158 and 156.

As a control the verifier constructs a period of five steps directly with the 58 maximum, the 71 maximum, the empty set, {71, 92} and {58, 68, 103} in that order. It counts the complete stars from incidences and checks 6,657,744 pairs on the lifted 1,632 faces. This control does not call the mixed-order test.

For discovery the difficult join was 112 with 68. Most sampled pairs collided. Matching 68 to 112 first and growing 103 on their shared side gave candidates that could replace the 68 and 103 part of the two eight-center placements. The saved guides make replay independent of the samples.

## What changes when the outer points are fixed?

With the full geometry of E retained, **all 23 remaining fans are blocked**. The [cells](long_rim66_cells.json) replay under independent changes of at most 10⁻¹¹ per referenced coordinate, preserving the required unit triangles. Seven single-private-tip cases exclude both signs and one fails the necessary chord bound. For the other fifteen cases, 184 four-way splits leave 792 terminal products. Of these 406 fail a distance test and 386 force a piercing. The old R exclusion for 121 fails as expected when applied to E after dropping the two private tips of 121.

    OPENBLAS_NUM_THREADS=1 python3 -B long_cover.py long_rim66.json /tmp/new66.json --den 100000000000

This optional discovery command takes a fresh output path. A local obstruction with all existing points fixed is compatible with the free-choice theorem above.

## The required change propagates to 156

[Proof and witnesses](long_turn156.py) · [Trees and placements](long_turn156.json) · [First change at 158](long_phase.md#a-forced-change-at-tip-158)

Suppose 69 and either 58 or 71 are complete at the same index. The previous proof forces 158 to move more than 0.169 from A. If the outside triangle on the edge 67 to 110 is also present, **tip 156 must move more than 0.067 from A**. Reaching the upper bound of 73 at a single index requires all these conditions.

The [first change](long_turn158.py) excludes the negative arc [157,180]/256 of tip 194 and requires the positive arc [12,256]/256 at 158. Apply the free fan test at 69 with those restrictions. Take the triangle (67,156,110) as an obstacle with old apex 38. Three trees cover its negative arcs [220,221], [221,235] and [235,256] in units of 1/256. Their 63, 65 and 46 terminal products include 24, 24 and 17 piercings against the obstacle. Thus the negative arc [220,256]/256 is impossible. For the entire complement the verifier checks the same affine squared-chord bound used for 158, on each grid cell's three rational controls.

Both changes can occur simultaneously with the nearby chain completed. Two separate one-step witnesses keep 105, 69, 90, 56, 128, 129 and both 67 and 110 on the original inner geometry. Both include the entire ten-center interval from 113 through 68. The 71 branch completes 22 centers. The 58 branch completes 24, including 120 and 121. The replay verifies every translated pair of faces and the two displacement inequalities in each case. The local chain therefore permits the required change.

The next test is to join those branches to the rest of A. Initial fixed-prefix fits ran into 97 beside 92 and 143 beside 67. Those are observed collisions in trials. No exclusion is claimed for those joins. The remaining whole-plane obstacle is to vary or replace the inner strip so that all required outer fans can close, then supply a repeatable extension in the transverse direction.
