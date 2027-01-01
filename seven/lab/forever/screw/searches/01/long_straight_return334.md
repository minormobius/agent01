# Two placements with 145 singles and all 385 bridges

1 January 2027 · Computer-assisted construction and optimality proof for audit

[Exact replay](long_straight_return334.py) · [Local repair](long_straight_eightattained.md) · [First 144](long_straight_pivot375.md) · [Second 144](long_straight_return239.md)

For every 0 < k ≤ 10⁻⁶, **complete 334 while retaining every previously complete star and all 385 bridges** on each 144-single family. Each result has 1,147 vertices, 2,668 unit edges, 1,522 triangles and 377 full stars. Only two single openings and 238 double openings remain in each. The openings are named for the number of new vertices needed between the two bridge tips. A full sixth disk would add 478 vertices and 718 triangles.

| Input | Remaining singles | Old changes from its own input | Old changes from the first 144 |
|---|---|---:|---:|
| First 144 | 233, 234 | 3 | 3 |
| Second 144 | 234, 240 | 3 | 8 |

**Each entry in the last two columns is optimal for its indicated list of required stars and bridges.** The [three-change bound](long_straight_product523.md) applies to either input because the old positions agree on its 91 labels. Both outputs have 326, 333, 334 and 337 complete. The second also has 233, 235, 236 and 378 complete and the bridge on 232–387. Thus the [additional disjoint five](long_straight_fiveattained.md) apply when comparing this output to the first input. The distance counts changed labels among the original 617 after rigid alignment, allowing all new positions to vary. This does not bound the cost for every possible choice of 145 singles.

## Why the refit spreads

Use the [same three changes and four new fans](long_straight_eightattained.md) in both placements. In particular 558 reflects, 512 turns by T−(−0.77), and 513 takes its positive root. The changed axes require new tips at 327, 328 and on the standalone bridges 512–513 and 558–559. Two more earlier bridge tips are incompatible with the chosen old moves. This is checked by strict edge through triangle tests.

* The new 328–513 pierces the old 329–421–850.
* The new 183–558 pierces the old 332–522–832.

Refit 329 and 332 too. The table gives the additional turns with the same convention as the local recipe. Each triple after the center gives the other endpoint, the source and the chart with signed parameter. The first four rows each take the negative sphere root about the center and the tips in the order shown.

| Center | First tip | Second tip |
|---|---|---|
| 327 | 511,220,T−(−0.68374942) | 512,221,T−(−0.10060377) |
| 328 | 421,222,T−(0.43409410) | 513,221,T+(−0.94229760) |
| 329 | 421,222,T−(0.02527486) | 508,231,T+(0.79856593) |
| 332 | 522,188,T+(0.72826594) | 525,189,T+(0.35002711) |
| 512 | 513,221,T−(0.59678388) | — |
| 558 | 559,183,T+(0.00419372) | — |

All decimals are exact. The verifier checks the supporting triangle for each turn, the two bridge labels for each root, and that every incident bridge and every affected final point has been rebuilt. It changes three old vertices, eighteen tips and seven existing final points, and inserts one new final point. All 28 displacements have strictly positive squared length. The two added faces meet the same combinatorial test as every retained face in the rooted sixth disk. Unit length follows from the formulas, with squared edge intervals checked as well.

For each placement all **58,578** face pairs with a changed or added face pass, including **865** with overlapping coordinate boxes. Unchanged pairs use the earlier separation proofs. This inheritance matters at the initial [narrow fold](long_straight_slit.py), where a comparison of coordinate boxes alone loses the strict sign as k approaches zero.

Run `python3 -BSu long_straight_return334.py` with assertions enabled. Add `--chain` for earlier local exclusions. These placements meet both local lower bounds while retaining the dense outer layer. Completing 234 in either placement would leave a single one-vertex opening. The joint fit with 235 and 236 is the next test.

## Direct separation audit

[All-pairs replay](long_straight_audit145.py) checks both outputs without inheriting any pair decisions. It still uses the same coordinates, interval arithmetic and separation routines. This is a second computational check of separation. Its assumptions include the construction of the inner star for positive k.

| Placement | Pairs | Overlapping boxes | Partitions tested on overlaps | Rescaled differences | Varying normals |
|---|---:|---:|---:|---:|---:|
| First | 1,157,481 | 23,505 | 35,203 | 58 | 0 |
| Second | 1,157,481 | 23,529 | 35,227 | 58 | 1 |

The ordinary coordinate enclosures lose strict separation in 49 comparisons on the first disk and 50 on the second. All 49 common exceptions involve 30 and 33. In every partition containing that difference, use the [positive rescaling](long_straight_slit.md) of 33 − 30 by the cross product of the sum of their rays from 5 with the ray to 34. The one extra comparison uses the [varying normal](long_straight_fivebridges.py) perpendicular to both 375–1008 and 376–756. The other two projections per side suffice by orthogonality. Run `python3 -BSu long_straight_audit145.py` to check the table.
