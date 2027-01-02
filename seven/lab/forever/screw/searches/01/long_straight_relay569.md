# The three-move fit with all 385 bridges

2 January 2027 · Computer-assisted construction and projection for independent audit

[Unique triple](long_straight_solo569.md) · [Construction](long_straight_relay569.py) · [Turn data](long_straight_relay569.json) · [Projection](long_straight_turn567.py) · [Bridge cover](long_straight_turn567.cpp)

For both [reference fifth disks](long_straight_gain322.md) and every
0 < k ≤ 10⁻⁶, completing 569 while retaining the original 426 and
**all 385 bridge faces** costs exactly three changed old positions.
The lower bound and unique triple 346,405,567 already hold for 569
alone in the 142-label region G after any rigid alignment. Here is
a construction attaining the bound among all 617 old labels.
The bridge tips may move.

## A forced turn

Let the six additional labels be 129,130,172,244,347,466. Count
changes on G together with these six, allowing all other positions
to vary. If just three change and 569 is complete, all three are
already required in G, so these six are fixed. Turn 567 about
175–566 from the reference 567. The turn must be on T+ in

    [−1444,−1420]/2048 = [−0.705078125,−0.693359375].

The root at 346 from 175,567,171 must be positive. If bridge 715
on 566–567 is required and the turn is in [−1442,−1420]/2048,
the root at 405 from 171,346,347 must also be positive.
The proof leaves the negative 405 choice open on the first two
cells, subject to the other old constraints.

1. Omit 405 and project onto the turn of 567. There are 158 discarded
   leaves and 61 retained cells. Besides the indicated 24, these lie
   on T+ [−30,3]/2048 with positive 346 and T+ [18,22]/2048 with
   negative 346. To enclose the latter roots use the intersection
   of three equivalent dot-product expressions before square roots.
   In particular 1 minus half the squared distance between 567 and
   171 avoids a false singularity when those sites get close.
2. On the 33 near positive cells the independent 569 fan fails
   in 83852 product visits. For the four negative cells instead
   project 346 about 171–175, with 405 and 567 as the two wings.
   Use the six additional anchors. The 597 surviving cells after
   187 discarded leaves all have T+ for 346. The dot product of
   the original and moved 346 rays based at 175 is therefore at
   least 1/4. Both unit rays have component 1/2 along the axis
   and their transverse components make an angle at most π/2.
   On each of the four cells the upper bound is strictly below 1/4.
3. For each of the last 22 far cells solve the negative 405 root
   and try the full circle of bridge 715, starting from 175.
   The nine edge-face tests in the verifier cover those circles
   in 1198 interval visits. At the zero of the positive chart the
   new tip would coincide with 175. The scaled displacement used
   in the [426 gate](long_straight_gate426.md) applies up to this
   excluded endpoint. A failure to certify at depth 19 leaves
   a possibility. For the construction's turn the negative sign
   is blocked and the positive sign passes this necessary test.

## Realization

The isolated two-star construction used the negative 405 sign.
Keep its exact turn −0.69897461 and the positive 346 sign. **Flip
405** to the other sphere root. Retain every bridge face, changing
the 13 tips 623,624,627,630,632,696,702,713,714,715,740,757,868.
The recipe rebuilds existing centers 291,347,405,551,566 and adds
569. The entire star of 426 keeps its original positions. Internal
labels are compacted after dropping the fans at

    244, 311, 313, 344, 345, 346, 407, 567.

Thus 569 replaces eight prior completions, for a net loss of seven.
The number of losses has no optimality claim. In the table the
second column counts completed centers on the boundary of ring five.
Add the 232 interior stars for the third column.

| Input | Completions | All stars | Vertices | Edges | Faces | Face pairs | Box overlaps | Partitions |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 322 | 315 | 547 | 1493 | 3530 | 2038 | 2075703 | 33146 | 49052 |
| 317 | 310 | 542 | 1483 | 3505 | 2023 | 2045253 | 32489 | 48275 |

The [full audit](long_straight_audit145.py) checks the entire pair
list with 58 rescalings on each and one varying normal on the second.
Exact unit lengths follow from the turns and sphere formulas. Use
the [relay conventions](long_straight_relay311.md) for B, S and D.

    python3 -BSu long_straight_turn567.py
    python3 -BSu long_straight_turn567.py --fine
    python3 -BSu long_straight_relay569.py

The projection uses the common old enclosures and the separate
unique-triple result. The [local obstruction at 567](long_straight_lock567.md) forces
one loss throughout a small interval around the fitted parameter.
It is open whether 567 can still be complete elsewhere in the
24 cells, with the shared 715 and both possible 405 signs where needed.
The three-coordinate construction supplies no iteration rule.
