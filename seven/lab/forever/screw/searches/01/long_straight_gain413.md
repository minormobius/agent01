# Five old moves recover 413 and open a second repair at 532

2 January 2027 · Finite constructions for independent audit

[Lower bound](long_straight_last413.md) · [First repair](long_straight_gain413.py) · [Second repair](long_straight_gain532.py) · [Starting disks](long_straight_gain326.md)

## Statement

For every member of either 326/323 family, including every
0 < k ≤ 10⁻⁶, one can retain the full set of complete stars and
all 385 bridge triangles while adding **both 413 and 532** at
a cost of **exactly five changed fifth-disk positions**. Each
placement is facewise affine, injective and exactly unit in R³.

Five is minimal even after rigid alignment. Any such placement
includes 291, 292, 304 and 413. The [four-star theorem](long_straight_last413.md)
therefore charges at least five changes in its 122-position
region R, even with everything outside R free. The construction
attains five in the entire 617-vertex disk. It settles feasibility
for one of the 31 sets in that theorem.

| Step | Old changes from 326/323 | Boundary stars | All full stars | Boundary still open |
|---|---:|---|---|---|
| Starting point | 0 | 326 / 323 | 558 / 555 | 59 / 62 |
| Add 413 | 5 | 327 / 324 | 559 / 556 | 58 / 61 |
| Also add 532 | 5 | **328 / 325** | **560 / 557** | **57 / 60** |

## The common repair

Turn 304 around directed edge 197–198 from its own reference
position on chart − at 0.60473633. Independently turn 305 around
199–198 on chart + at 0.41625977. In each of the following rows
use the negative unit sphere root in the indicated order.

| Vertex | Ordered centers |
|---:|---|
| 541 | 197, 304, 540 |
| 542 | 199, 305, 543 |
| 413 | 198, 304, 305 |

The two turns and three roots realize all eight affected old
triangles. Each turn starts with a unit triangle, and each root
is at distance one from all three centers. The code checks the
eight incidences and strictly positive squared displacement at
all five positions. This is the exact edge argument. Containment
of 1 in an interval for a squared length is a consistency check.

The boundary path is

    303 — 540 — 541 — 304 — 413 — 305 — 542 — 543 — 306.

Rebuild the eight bridge tips on that path and the twelve interiors
of the eight previously complete stars there, adding two vertices
at 413. End tips 898 and 982 remain fixed. The rows B, S and D
in the [first replay](long_straight_gain413.py) specify a bridge
turn, a single root and a turn followed by a root, respectively.
Signed turn integers are in units of 10⁻⁸. Every one of the two
old, eight bridge and five interior parameters may vary
independently by ±10⁻⁶.

In discovery, turns of 304 farther from the indicated value often
made an old triangle hit the interior at 436. Moving 304 into a
narrower range allowed 436 to stay completely unchanged. Refitting
through 303 and 306 made one set of rows work on both disks.

## Two sharp options at 532

The old 532 exclusion no longer applies after 413. The new
positions permit 532 even with **every** bridge tip retained.
Keep 625 and 683 at the opening and change just the two interiors
of 434 and the two of 435. Use [three D rows](long_straight_gain532.py),
again with independent ±10⁻⁶ tolerances. The changed fans have
no boundary edge in common with 532. They make room for it in
space. All five old changes and all twenty previous sixth-ring
refits are retained.

Alternatively, use the B and D rows in ONE to change only the
tip 683 shared by 532 and the still open 533. No other existing
vertex moves. Both constructions add two new vertices and three
triangles. The [local lower bounds](long_straight_joint532.md)
show that **one** change is minimal, rising to **four** if the
fifth disk and just six specified tips stay fixed.

## Checks and scope

Run the following in this directory with assertions enabled.

    python3 -BSu long_straight_gain532.py

This includes the 413 replay, starting from the earlier construction.
Each step checks the exact star set, unchanged incidence prefix, vertex
changes, chart-center containment and identification in the sixth
disk. The [pair audit](long_straight_audit145.py) tests the final
interval boxes including all inherited tolerances. Each row uses 58
rescaled tests and the second disk has one varying normal.

| Step | Disk | V | E | F | Face pairs | Box overlaps | Fine partitions |
|---|---:|---:|---:|---:|---:|---:|---:|
| 413 | 1 | 1,511 | 3,578 | 2,068 | 2,137,278 | 34,015 | 50,179 |
| 413 | 2 | 1,505 | 3,563 | 2,059 | 2,118,711 | 33,637 | 49,730 |
| 532, fixed tips | 1 | 1,513 | 3,583 | 2,071 | 2,143,485 | 34,157 | 50,345 |
| 532, fixed tips | 2 | 1,507 | 3,568 | 2,062 | 2,124,891 | 33,780 | 49,897 |
| 532, move 683 | 1 | 1,513 | 3,583 | 2,071 | 2,143,485 | 34,130 | 50,318 |
| 532, move 683 | 2 | 1,507 | 3,568 | 2,062 | 2,124,891 | 33,752 | 49,869 |

The five-change lower bound is relative to these two specific starting
families and counts old positions. These are still partial sixth
disks. A rule guaranteeing the same refits on subsequent boundaries,
with separation from the entire sheet, remains open.
