# Exactly 377 sixth-ring bridges with the fifth disk fixed

31 December 2026 · Computer-assisted proof for audit · [Bridge checker](long_straight_gates6.py) · [Guides and collisions](long_straight_gates6.json) · [Repair lower bound](long_straight_repair6.py) · [Pin witnesses](long_straight_repair6.json)

Take any injective unit placement of the labeled fifth disk in the [radius 0.000003 box around P](long_straight_disk5.md). This includes all the completions selected there, for the entire shrinking family. A bridge is the first new triangle across a boundary edge, with a distinct new vertex for each edge.

* **377 of 385 bridges fit simultaneously** while all 617 vertices remain fixed. Each of the eight others fails even in isolation.
* Any unit realization with all 385 bridges must change at least **12** of those 617 positions relative to the starting realization. The new placement may leave the box arbitrarily far.
* Two of the eight can be recovered together with **exactly four** fifth-disk changes, retaining all 377 others. The resulting partial sixth disk has 996 vertices, 2,221 edges and 1,226 triangles. This is a bridge count. The rest of the sixth-ring fans still have to be placed.

## How the eight exclusions work

| Index | Edge | Old third vertex | Circle intervals | Paired tests |
|---:|---|---:|---:|---:|
| 0 | 278–382 | 41 | 18 | 6 |
| 1 | 279–382 | 41 | 16 | 1 |
| 2 | 504–505 | 134 | 13 | 2 |
| 3 | 570–571 | 137 | 14 | 0 |
| 4 | 252–396 | 138 | 10 | 1 |
| 5 | 609–610 | 168 | 11 | 2 |
| 6 | 339–409 | 182 | 13 | 1 |
| 7 | 332–525 | 189 | 11 | 1 |

For each row use label 617 for its trial tip. The [quarter-circle proof](long_straight_gates.md#covering-the-circle) applies with the new labels. On every subinterval a disjoint segment and triangle intersect, or two tests cover opposite weak signs of one common determinant. All other old positions can vary freely outside the labels used in that row. The code checks that each witness belongs to the actual complex.

A 256-angle scan suggested twelve blocked edges. Four had missed openings at 375–427, 325–420, 326–420 and 333–429. To retain separation through very small rotations, write b,c for the second and old third points relative to the first point of the edge. At signed half-angle tangent z the new tip minus the old third point equals

    z (2 b × c + z (b − 2c))/(1 + z²).

Using this difference directly avoids subtracting two overlapping interval enclosures. The data use this chart with z in units of 10⁻¹⁰ for nine bridges, and circle projection guides in millionths for the other 368. For 333–429 the chosen z is −0.00006.

Starting from individual trials, choose among the most constrained edges first, removing candidate triangles that cross the chosen ones. A conflict near 337–428 and 334–560 was resolved by choosing those two early. The final proof tests 319,319 new versus old pairs with 321,493 partitions, then all 70,876 mutual pairs with 71,246 partitions. No assumption of independence of the angles enters acceptance.

## Counting necessary changes even when the witnesses overlap

Call a site marked if its new position differs from the starting position. Each blocked row requires a mark in its scope, the set of old labels in its defining triple and collision tests. The scope can even be required to leave the reference box somewhere. Scopes intersect, so adding separate lower bounds for all eight would be unjustified.

The [repair checker](long_straight_repair6.py) verifies conditional requirements. When i is marked, a listed set must contain at least one mark.

1. Four fixed noncoplanar neighbors determine i uniquely by differences of squared distances.
2. Three fixed noncollinear neighbors leave only reflection in their plane as an alternative. A strict edge-triangle collision at the reflected point excludes this if all other labels in that test are also fixed. Any three neighbors can be used. This does not require degree three.

In row 7 the reflection of 558 through 183,337,559 instead permits a fresh full-circle exclusion. Thus another unconditional requirement uses the original scope with 558 replaced by its three anchors.

For each group below the program rejects every set of marks up to one less than the reported bound. Starting with no marks, activate unconditional requirements and those for sites already selected. Branch over every member of one unmet requirement. Pairwise disjoint unmet requirements consume at least one further mark each, giving a safe pruning rule. A feasible solution would contain one branch at every step. Every label in the rules belongs to the corresponding region, and the checker verifies disjointness **between** regions.

| Blocked indices | Sites in region | Conditional tests | Nodes | Necessary marks |
|---|---:|---:|---:|---:|
| 0–4 | 101 | 352 | 5400 | 7 |
| 6, 7 | 31 | 20 | 27 | 3 |
| 5 | 24 | 10 | 11 | 2 |

This proves the lower bound 7 + 3 + 2 = 12. Its sharpness is open. Separately, every label in each of scopes 2 and 5 has an implication requiring another mark in its own region. Since those regions are disjoint, recovering just those two bridges requires at least four fifth-disk changes.

## Attaining four for indices 2 and 5

The [joint replay](long_straight_379.py) uses [two short recipes](long_straight_379.json). Refit the pairs 609,610 and 504,505. In each row place the first by projection on a two-sphere circle and the second by a signed three-sphere intersection, then project the new bridge and both adjacent bridges. The four guides per row are in billionths. The code checks that every already placed neighbor is accounted for. It tests 14,634 affected pairs in 14,730 partitions. All other separations are inherited.

Run these from here with assertions enabled. The last command includes the complete 377-bridge replay.

```sh
python3 -BS long_straight_disk5.py
python3 -BS long_straight_repair6.py
python3 -BS long_straight_379.py
```

To continue from the verified enclosures, use `q, g = repair(*verify())` with both functions imported from the joint replay. The next targets are 278–382 and 279–382 together at 41, and 570–571 beside 252–396 near 137 and 138. The other two gaps are 339–409 and 332–525. At the nominal grid I rotated 570 about the edge 137–251 at 5,400 half-step samples, tried both branches of 571 against 137,570,252 and retained all nonincident bridge guides from the 377 solution. Of 144 numerical survivors none accepted a bridge at 570–571 at any of 220 equally spaced half-step samples. This is a search hint only. Even a full set of bridges leaves a separate compatibility problem for the fans between consecutive tips.
