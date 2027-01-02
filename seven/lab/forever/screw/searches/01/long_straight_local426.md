# Six changes in 165 old positions

2 January 2027 · Local version of the [six-change bound](long_straight_six426.md)

[Local verifier](long_straight_local426.py) · [Enumeration](long_straight_fivesets426.py) · [Common list](long_straight_fivesets426.json)

Take either [reference fifth disk](long_straight_gain322.md) and
0 < k ≤ 10⁻⁶. In any injective facewise affine unit placement of the
fifth disk with 426,568,569 complete, **at least six positions change
among a specified 165**, after any rigid alignment. This leaves the
other 452 old positions and every sixth-ring position free.

The set is the 142-label G of the [single-release result](long_straight_next426.md)
together with

    8 13 44 53 82 126 133 134 185 189 195 247 302 315
    331 338 339 433 504 506 545 558 614

## Why the earlier calculation localizes

The five-change lower bound already applies to a 137-label subset
of G. If just five change in the 165, all five must lie there. The
initial 1700 possibilities use only obligations and implications
within G. The only step in the subsequent proof that searched outside
G for fixed positions was the old-disk filter in the enumeration.

Repeat that step with both restrictions below.

1. A four-neighbor pin or a reflection may only use anchors among
   the 165 labels. Skip a reflection when the normal cannot be
   certified nonzero.
2. The two ends of the piercing edge and the three corners of the
   pierced face must also lie in the 165. An edge is still present
   if the opposite vertex of an incident face moves. Box tests only
   skip rows. Every accepted exclusion is checked by strict signs
   on the five positions in its row.

The four-neighbor step leaves 1113 sets, compared with 735 using all
617 positions. The reflections bring this back to 318. The three old
chain tests on G leave **exactly the same ordered list of 289** as in
the full-disk proof. The downstream proofs use G or subsets of G and
therefore exclude all 289 unchanged. In particular the endpoint tests
use only the 137 labels, and the later checks compare coordinates
across the references only where used. No restrictions on unknown
positions outside the 165 are imported from a larger disk.

The 23 extra labels were selected by looking for a small collection
of anchors and piercing rows sufficient for both disks. The verifier
only needs this explicit set. No minimality claim is used.

    python3 -BSu long_straight_local426.py --fine

Both precision grids and both references reproduce the counts. The
linked five-change bound, single-release implication and downstream
289 exclusions are separate inputs to this replay.
