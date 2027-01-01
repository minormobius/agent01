# Thirteen possible supports after testing 291 and 345

1 January 2027 · Computer-assisted proof draft for independent audit

[Previous 24 cases](long_straight_remaining24.md) · [New table](long_straight_remaining13.json) · [Checker](long_straight_partners569.py) · [Witnesses](long_straight_partners569.json)

Fix any [common fifth disk](long_straight_all147.md), 0 < k ≤ 10⁻⁶. In any common rigid alignment, completing 235, 236, 291, 311, 344 and 345 while changing just seven old sites requires the pair 552–553, a triple in the table and one partner pair from that row. The four-star version for 291, 311, 344 and 345 uses only the triple and partner at five changes. All moved sites are in ring five by the [earlier enumeration](long_straight_sevenedits.md).

| Triple | Remaining partner pairs |
|---|---|
| 305, 413, 542 | 530–531 |
| 311, 531, 532 | 292–385, 566–567 |
| 343, 407, 465 | 292–385, 566–567 |
| 344, 407, 568 | 292–385, 566–567 |
| 345, 566, 569 | 464–465, 530–531, 532–533, 534–535 |
| 346, 405, 567 | 532–533, 568–569 |

Also requiring star 292 removes the three entries using 292–385. **Nine of the remaining ten require a change at 566 or 567.** The sole exception is the first row. These are necessary conditions, with feasibility open. A sixth disk would in particular need all seven stars.

## Two implications that survive the larger budget

In each test, keeping a specified set of old coordinates fixed prevents completing both 291 and 345. A support is excluded whenever it misses this set. The checker includes 552 and 553 in the support even for the smaller problem, weakening the test safely. The three fixed sets are independent sufficient conditions for a contradiction.

1. Replay [the 57-site test](long_straight_turn601.md) using the function `broad`. Its geometric implication has no edit limit. It handles either partner 434–435 or 600–601 with any triple starting at 311, 343 or 344. This leaves 18 cases, 15 with 292.
2. Replay [the projection allowing 551 to move](long_straight_turn551.md). Its 45 fixed sites force the new tip on 291–385 into the (−,−) arc [322,372] in [thousandths](long_straight_pair6.md). With 569 fixed the 345 test below needs 60 fixed sites in total, including 569 but omitting 344. This eliminates 550–551 with those same three triples. The counts drop to 15 and 12.

## Allowing 568 and 569 to move as well

Use the same 45-site projection. Keep 344 fixed and release 568 and 569. The resulting 69-site set is disjoint from both triples starting at 311 and 343, as well as 550–551 and 552–553. This handles both remaining instances of the 568–569 partner with those triples.

Turn the old 569 about 176–345. The first circle filter gives the positive chart with signed parameter in [−79,8]. Solve 568 from 176, 344 and 569, testing both roots and discarding any contact witness relying on a label of either free triple. This excludes [−79,−26] in 288 terminal intervals. Use the cuts −26, −23, −19, −15, −11, −4, 0, 4, 8 to enclose the moving edge for the new bridge filters.

| New tip | Chart and parameter |
|---|---|
| 345–566 | (−,+) [705,1000], (+,−) [707,1000], (+,+) [0,92] |
| 345–569 for fixed 569 | (−,−) [0,24], (−,+) [0,118], (+,+) [0,16] |
| 345–569 for moving 569 | (−,−) [0,60], (−,+) [0,150], (+,+) [0,110] |

The [integer cover](long_straight_turn569.cpp) tests the two signed ranges of the old turn against the three left and three widened right arcs. This also checks the fixed case because the zero turn is included and the fixed arcs lie inside the widened ones. The 18 jobs take 128,342 visits. Of the terminal boxes, two fail by distance, 846 force bridge intersection over the whole projected arc at 291, and 63,332 exclude both last roots of the fan at 345. The latter two tests use only fixed labels for each respective implication, besides the varying old 569 and new tips.

## Replay

With the [disk prerequisites](long_straight_disk5.md) and a C++20 compiler run `python3 -BS long_straight_partners569.py` with assertions enabled. It reconstructs the geometry, checks the three implications and verifies the table against the saved 24. The [preceding checker](long_straight_turn312.py) supplies that input. The 44-bit replay with overflow trapping of the 18 jobs gives identical counts. Pass `fine=True` to `reduce569` to select that grid.

The next target is the exceptional 305 triple with partner 530–531. Both can affect the interaction of stars 311 and 344. Moving 305 can also enlarge the available arc at 291, so its previous projection cannot simply be assumed.
