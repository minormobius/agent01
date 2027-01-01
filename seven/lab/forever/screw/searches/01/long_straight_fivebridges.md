# All 385 bridges at the same minimum of five changes

1 January 2027 · Computer-assisted construction for independent audit

[Replay](long_straight_fivebridges.py) · [Rational turns and sphere signs](long_straight_fivebridges.json) · [Minimum of five](long_straight_fiveattained.md) · [144-single reference](long_straight_pivot375.md)

**The five-change minimum survives the requirement of every sixth-ring bridge.** Fix the same reference, 0 < k ≤ 10⁻⁶. Require the old fifth disk, all 385 bridge triangles and the complete stars at 233, 235, 236 and 378. Five changes among the 617 old positions suffice, and the [lower bound](long_straight_fivechanges.md) requires at least five even within its 97-label mask. The same minimum holds if every single center except 234, 239, 240 and 334 must also be complete.

This placement contains **143 of 147 single fans**. It gains 233 and gives up 239 and 240 compared to the reference. It has 1,145 vertices, 2,662 edges, 1,518 faces and 375 full stars. The 238 double gaps are open. Achieving 143 with these prescribed centers does not imply that 143 is maximal.

## Fitting the bridge on 234–386

Use the [same two components of old motion](long_straight_fiveattained.md). Keep the pair 592 and 593 exactly as before. This time put 427 on the **negative** chart from 113 about 114–376 at 0.24330401. Recover 375 about (114,118,427) and 579 about (118,375,578) with **negative** signs. This restores the two complete neighboring fans at 375 and 376.

Change the tip across 233–386 to the negative chart at −0.634 and the tip across 233–553 to the negative chart at −0.04381205. Put the bridge across **234–386** on the negative chart from 109 at −0.66. The adjacent bridge across 234–590 keeps its reference position. The replay specifies all turns in hundred-millionths. Each recipe row contains a sphere sign followed by one or two lists of center, other endpoint, opposite, chart and parameter. Zero sign means just one bridge. The signs on the other rows use the center and the two new tips in the listed order.

Rebuild 23 tips and eight full fans, at 232, 233, 235, 236, 241, 375, 376 and 378. Retain 362 original tips and 135 full fans with their three new vertices unchanged. The checker verifies that every triangle with an altered base is rebuilt, including the final triangles of fans using replaced tips, and identifies the placement in the abstract sixth disk.

## A separating plane that moves with the coordinates

The two faces (375,618,1008) and (376,480,756) pass very close. Use the exact normal

    n = (1008−375) × (756−376).

Check n·(i−j) > 0 for all four combinations of i in {376,480} and j in {375,618}. Along the two edges used in the cross product the projections are constant, extending the inequalities to the entire triangles. This handles variation across the family without requiring one fixed plane for every parameter. The checker tests the other pairs by strict interval separation after all partitions of any shared vertices. In total 70,218 affected pairs are covered. All other comparisons are inherited from the reference.

Use Python with assertions. Add `--fine --chain` to include the lower bound, earlier construction and their controls, requiring g++ with C++20.

```sh
python3 -BSu long_straight_fivebridges.py
```

The next question is whether 239 or 240 can be recovered while keeping the change at 233. Moving 592–593 has changed the incoming triangles of those two centers.
