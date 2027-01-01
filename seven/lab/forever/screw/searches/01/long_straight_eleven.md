# Two more incompatible pairs and an eleven-change lower bound for ring six

1 January 2027 · Computer-assisted proof draft for independent audit

**Update** · [The restoration proof](long_straight_twelve.md) excludes eleven and proves the ten-star minimum is twelve. The following is the intermediate bound.

[Combined replay](long_straight_eleven.py) · [Constructive controls](long_straight_ten.py) · [375/376](long_straight_free375.py) · [354/355](long_straight_free354.py) · [Four-angle cover](long_straight_free354.cpp)

Fix any [common fifth disk](long_straight_all147.md), 0 < k ≤ 10⁻⁶. Count how many of its 617 labeled old vertices must change after any rigid alignment to realize the indicated full stars in an injective unit placement. All sixth-ring vertices may be chosen afresh. Require the faces in those stars and the old disk. Other bridges are optional.

| Additional stars | Minimum old changes | Old labels used in lower bound |
|---|---:|---:|
| 375 and 376 | 2 | 46 |
| 354 and 355 | 2 | 89 |
| All four above | 4 | 120 |
| Those four plus 235 and 236 | 6 | 166 |
| Those six plus 291, 311, 344 and 345 | 11 or 12 | 279 |

**Every full sixth disk requires at least eleven changes from this reference.** The upper bound of twelve applies only to the ten listed stars. In fact the displayed witness blocks two more bridges. Whether there exists a complete sixth disk, or a placement of the infinite tiling, remains open.

The first three rows hold also on the [142-single reference](long_straight_fiveleft.md). With its old positions unchanged, every assignment of new vertices misses at least one star in **each** of 354/355 and 375/376. This gives a range of 142–145 simultaneous singles there. On the common fifth disk the [three earlier disjoint pairs](long_straight_pair6.md) give five pairs in total, so at most **142 of 147** singles can be completed simultaneously. Each of the two new pairs has both one-star controls on the same old disk. The [exchange](long_straight_switch142.md) gives them explicitly on the 142-single reference.

## Two crossing proofs with all new vertices free

A single center has three old faces. Its two new bridge rays a and b start at that center. Each lies on a whole circle determined by one old edge and one old opposite. Write u for the unit ray to the other endpoint and v for the ray to the old opposite. The charts are

    u/2 + d ((v − u/2)(1 − z²) + 2z (u × v))/(1 + z²),   d = ±1, −1 ≤ z ≤ 1.

A saved arc [d,s,l,h] means z = s x for l/1000 ≤ x ≤ h/1000. Only d = +1, z = 0 is intrinsically forbidden by coincidence with the old opposite. A candidate last ray must make dot product 1/2 with both bridge rays. Writing q = a·b, feasibility requires q ≥ −1/2 and the distinct tips give q < 1. The two choices, including their common limit at −1/2, are

    (a + b ± (a × b) sqrt((2 + 4q)/(1 − q))) / (2(1 + q)).

The sign agrees with the sign of the determinant of the ordered rays for distinct roots. The projection tests cover the complements of the saved arcs, then the stated subrectangles for both root signs. They accept an allowed sign only when the determinant interval strictly certifies it. All collisions use an edge and a face with disjoint labels. The [one-angle](long_straight_gates.py) and [two-angle](long_straight_paths.py) checks and the [paired weak sign test](long_straight_locks6.py) allow closed boxes, including seams and double roots. Shared zero determinants in paired tests still give contact.

### 375 and 376

The [contact list](long_straight_free375.json) uses only **23** old positions for the fixed-disk obstruction. Here is the entire outer enclosure that remains. The two columns give the other endpoint and the chart for each bridge.

| Center | First | Second | Last sign |
|---|---|---|---|
| 375 | 427, [−,−,91,141] | 579, [−,+,550,731] | − |
| 376 | 427, [−,−,83,133] | 480, [−,−,50,186] | + |
| 376 | 427, [−,−,83,133] | 480, [−,+,430,608] | either |

The two tests at 375 finish on 885 and 4 boxes. Those at 376 use 63 and 5. For the first 376 alternative take the componentwise interval hull of its last ray on a 6 × 6 subdivision. For the second take the hull of its second bridge ray on six intervals. For both hulls, the corresponding edge out of 376 pierces the face consisting of 375, its first tip and its last vertex. All five separating determinants have the strict crossing signs on a cover of the 375 parameters by 16 terminal rectangles. No angular correlation between the two stars is needed.

### 354 and 355

The [second list](long_straight_free354.json) needs **41** old positions. The 354 projections leave only the bridge at 610 in [−,−,130,211] and the bridge at 404 in [+,−,720,766], with positive last sign. The four projection calls finish on (105,34), (118,5), (0,1), (99,4) boxes, counting sign or contact leaves first and infeasible leaves second. The proof keeps the full fourth arc at the 355–458 bridge that arises when old site 459 is omitted from the direct exclusion.

The two single-angle filters at 355 leave sixteen products. The native checker splits these outer rectangles and tries both signs. For a branch surviving the 355 tests it covers the entire remaining 354 rectangle, using contacts within either patch or across them. Failure of a limited inner cover forces a finer outer subdivision. Exhausting the outer depth or work budget fails the proof. For q near one the code can withhold the last vertex and use only contacts independent of it. Every contact is checked against the appropriate face list in Python before use.

At both 40 and 44 binary fractional bits the result was **12,162 outer leaves and 324,882 inner calls**. The latter include abandoned subdivision attempts. The [integer arithmetic](long_straight_angles.hpp) checks square root endpoints by squaring. The 44-bit replay also enables signed overflow traps.

## Counting changed positions

If all sites in a direct exclusion remain fixed, that exclusion still applies wherever all other sites move. For each direct site i the new checkers give a set of other sites such that changing i forces at least one member of the set to change. Four noncoplanar neighbors determine a point uniquely. Three noncollinear neighbors leave at most its reflection as the other position.

Two almost collinear anchor triples admit a useful shortcut. For neighbors o, o+u and o+v with both u and v unit, the circumcenter is o + (u+v)/(2(1+u·v)). Twice that point minus the original position gives the reflection. This avoids dividing by the small squared area. At 427 the reflected edge from 114 hits face (115,234,590), verified separately on the two disks because 590 moved. At 480 the reflected face (113,376,480) hits edge 114–118. Reflecting 494 blocks 375 alone in 45 boxes. No test requiring 479 or 378 is needed in the direct 375/376 obstruction.

The checks retain only implications entirely within the stated local set. In particular even unrestricted motion of every site outside it does not evade the bound. The [enumerator](long_straight_cost6.py) branches on the first changed site in an unmet requirement, and prunes by counting disjoint unmet requirements. For the two new pairs together, budget three fails in 788 nodes. For the six stars add the original 235/236 constraint, the [constraint allowing 590 and 591 to move](long_straight_turn590.py), and two reflection tests. The latter use edge 378–387 against face (70,71,114) and edge 375–427 against face (115,590,591). Budget five fails in 18,187 nodes.

The [earlier four-star calculation](long_straight_sevenedits.py) supplies twelve more necessary sets for 291, 311, 344 and 345. The 120 labels there overlap the new 166 at **24, 62, 90, 126, 127, 130 and 170**. The checker tests all sixteen requirements together on the union of 279 sites. Budget ten fails in 8,214,182 nodes.

## Attaining the bounds and locating the next obstruction

The two independent repairs move 518 and 519 for 354/355, and 478 and 479 for 375/376. The checker rotates the first member of each pair on its unit circle, takes a signed sphere root for the second and builds both complete fans. It verifies each repair separately and jointly on both disks. Adding the 552/553 repair gives the six-star witness. Starting with the [eight-edit construction](long_straight_optimal.md) gives the ten-star witness with 647 vertices, 1,533 edges, 887 faces and 242 complete stars. All affected face pairs are checked after each extension.

On this specific ten-star placement, every possible tip over 377–481 meets an existing face or gives a forbidden coincidence. The same holds over 378–387. The two full-circle covers have ten leaves each, with three and zero paired leaves respectively. Neither test requires the other missing bridge. The next constructive test is to **vary the 478/479 repair with both bridge circles present**. A different repair could evade both exclusions. On the lower-bound side the next question is whether eleven edits suffice for the ten stars.

## Replay

From this directory with Python 3.11+ and g++ with C++20 support, run

```sh
python3 -BSu long_straight_eleven.py --fine
```

The default uses 40 bits for the new native cover. Add `--short` to skip the twelve earlier four-star projections and stop at the exact six-star minimum. The short run still tests both blocked bridges on the twelve-change placement. Assertions must remain enabled. No search outputs, outside datasets or cached placements are needed.
