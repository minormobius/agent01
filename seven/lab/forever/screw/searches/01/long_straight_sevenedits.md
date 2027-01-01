# Seven changes force two pairs and a triple on ring five

1 January 2027 · Computer-assisted proof draft for independent audit

[Direct checker](long_straight_sevenedits.py) · [44 cases and placement orders](long_straight_boundary7.json) · [Order checker](long_straight_boundary7.py) · [Earlier seven-change proof](long_straight_turn344.md)

Fix any member of the [common fifth-disk family](long_straight_all147.md), 0 < k ≤ 10⁻⁶. Count the old labeled positions that differ after any rigid alignment. Assume an injective unit placement of the old disk and the indicated full stars, with all new positions free.

| Full stars required | At least this many changes | Within a set of this many old labels |
|---|---:|---:|
| 235, 236 | 2 | 55 |
| 291, 311, 344, 345 | 5 | 120 |
| All six | 7 | 171 |

These are three separate bounds. In each row the other old positions may all move. The joint result uses its own enumeration because the first two sets can overlap. The seven-change bound applies to a full sixth disk. A [twelve-change construction](long_straight_sixrim.md) gives the six stars with all bridges.

## What equality would look like

For the four stars in the second row, if only five old positions change in the entire disk, their labels must be a triple and a pair from the same row below. For the six stars with only seven changes, **add 552 and 553**. In both cases every position through ring four stays fixed.

| Triple | Possible partner pairs |
|---|---|
| 305, 413, 542 | 530–531 |
| 310, 426, 530 | 292–385, 550–551, 566–567, 600–601 |
| 311, 531, 532 | 292–385, 434–435, 550–551, 566–567, 568–569, 600–601 |
| 312, 415, 533 | 292–385, 434–435, 550–551, 566–567, 568–569, 600–601 |
| 313, 415, 534 | 292–385, 550–551, 566–567, 600–601 |
| 314, 534, 535 | 292–385, 550–551, 566–567, 600–601 |
| 343, 407, 465 | 292–385, 346–567, 434–435, 550–551, 566–567, 568–569, 600–601 |
| 344, 407, 568 | 292–385, 346–567, 434–435, 550–551, 566–567, 600–601 |
| 345, 566, 569 | 464–465, 530–531, 532–533, 534–535 |
| 346, 405, 567 | 532–533, 568–569 |

There are 44 possibilities. Requiring the star at 292 as well as the six eliminates the seven choices using 292–385 by the [twenty fixed positions lemma](long_straight_mirror292.md), leaving **37**. These lists give necessary conditions. No row here is claimed feasible.

The components in the table are connected components for old edges among changed positions. There is no old edge from one component to another. For each component the [orders file](long_straight_boundary7.json) gives steps of the form `[label, known_neighbors]`. Two known neighbors specify a circle of possible unit distances. They are always unchanged when this step occurs. The reference position lies on that circle. Three known neighbors allow at most two positions. Indeed, three distinct points on a sphere cannot be collinear, and the two planes obtained by subtracting their squared-distance equations intersect in a line. This also covers tangency. The checker verifies each step against the old edge graph and finds at most one circle per component.

Consequently **nine cases need at most one old angle** for the four stars, and the other 35 need at most two, together with discrete root choices. The 552–553 pair adds at most one angle. These counts concern the old coordinates only. Completing and separating the new triangles remains a coupled problem.

## Direct bound

The checker obtains twelve requirements for the four stars from bridge projections. Each requires at least one old change in a specified set. Their union has 91 labels. Another requirement for 235/236 uses 43 labels. The projections include the [two moving bridges](long_straight_turn531.md) and [last three cases](long_straight_turn344.md). To reduce the fixed sets the checker repeats several tests after removing contacts using 405, 465, 535 or 543.

The old edge equations supply conditional requirements. Four fixed noncoplanar neighbors pin a site. Three fixed neighbors permit only the original or reflected site. A reflection can force a forbidden intersection immediately or after solving for an adjacent site. The checks at this stage use only old triangles for the conditional requirements.

For each row of the first table, start with its unconditional requirements. Append only implications whose antecedent and **every** possible consequent are inside the stated label set. Thus no assumption on outside labels is needed. The [set search](long_straight_cost6.py) branches on a still unsatisfied requirement, choosing its first changed label and excluding earlier choices in that branch. Pairwise disjoint unsatisfied requirements consume at least one remaining change each. The three searches excluding budgets 1, 4 and 6 visit 44, 789 and 27,225 nodes respectively. The exact label sets are printed by the checker.

## Equality checks

Use all old implications again. The first enumeration gives 57 five-position choices for four stars and 294 seven-position choices for six. For six stars include the extra 234/386 implication using 235/236 and the turns at [588](long_straight_turn588.py), [590](long_straight_turn590.py) and [592](long_straight_turn592.py). This leaves 66.

* The [593 projection](long_straight_turn593.py) removes nine. Rotate 593 about 125–592. Solve both positions of 240 from 125, 126 and 593 to exclude the distant arc and cap the remaining signed parameter at [−14,27] in thousandths. The joint check at 236 uses that full interval. At this point the six-star choices are exactly the four-star choices augmented by 552/553.
* If 534 changes while 207, 313 and 535 stay fixed, reflect 534 and tighten its enclosure using the unit equations. Filter 572 about 202–308, then solve both roots at 573. The [six arc tests](long_straight_mirror534.py) take 10, 42, 2, 1, 168 and 1 terminal intervals. This removes four choices even with 572 and 573 free.
* A second enumeration uses ordinary sets in increasing cardinality. From each partial set it adds each possible label of a shortest unmet requirement and merges duplicates. It uses no disjointness pruning. It reproduces the same [53 five-position sets](long_straight_sevenedits.json) and their 53 seven-position counterparts. This checks the discrete search independently of the bit-mask implementation. Both searches share the geometry.
* Direct reflection contacts at 175, 176, 204, 205 and 311 remove five more choices. When 313 reflects in the plane through 206, 207 and 415, rotate 535 about 207–314 and solve for 534. The four arcs take 1, 9, 1 and 2 intervals and remove the last four choices outside the table.

## Replay and next test

With the [disk prerequisites](long_straight_disk5.md) and a C++20 compiler, run `python3 -BS long_straight_sevenedits.py --candidates`. Omit the option for the three lower bounds alone. The direct argument recomputes its geometric inputs without requiring the earlier sequence of candidate lists.

**Update.** The [paired test at 346](long_straight_mirror346.md) eliminates both 346–567 entries and reduces the counts to 42 and 35. The table above remains the input to that test.

### Original proposal

Start the construction search with the two entries using 346–567. They survive the 292 test, and that pair has only discrete positions. The triples 343–407–465 and 344–407–568 each have one old angle. From the [orders](long_straight_boundary7.json), turn 343 about 177–178 or 344 about 176–177, then solve for the two ends. Check old triangle separation before projecting the new bridges. An exclusion for the four stars should allow 552 and 553 to move too if it is to remove the corresponding seven-position case.
