# All three pairings work on the same 234 motion

1 January 2027 · Computer-assisted construction and exclusions for independent audit

[Replay](long_straight_switch235.py) · [Exact angle data and contacts](long_straight_switch235.json) · [Remaining old motion](long_straight_slide386.md)

The remaining triple is a real motion of the old disk. At x = −0.33539, use the [negative chart and prescribed signs](long_straight_hinge386.md) to move 234, 386 and 590. For every 0 < k ≤ 10⁻⁶ the following placements work on this same changed disk. Each contains a common bridge on 232–387 and the same full 378 fan. The 234 and 236 fans each have one pose shared between rows. Only 235 uses two different poses.

| Fixed pair | Missing fan | Contact leaves | Infeasible leaves | Pairs with overlapping boxes in construction |
|---|---:|---:|---:|---:|
| 234 and 235 in pose A | 236 | 12 | 0 | 466 |
| 234 and 236 | 235 | 9 | 2 | 485 |
| 235 in pose C and 236 | 234 | 6 | 0 | 488 |

Each construction has 627 vertices, 1,486 unit edges, 860 triangles and 235 full stars. All three old displacements are strictly positive. The checker verifies the labeled disk and tests all 15,309 affected face pairs in each placement. The old-motion parameter and every new tip parameter are encoded with denominator 10⁸.

**Each particular fixed pair excludes every completion of its missing fan.** The proof even drops 378 and the common bridge before checking the exclusion. With the pair fixed, filter the two circles of the missing fan, cover their remaining product and test both signs for the final point. The table reports the resulting leaves.

Consequently keeping both displayed 234 and 236 poses while searching for a better 235 cannot work. A joint refit may still succeed. None of these three controls includes 233, and the pair tests do not exclude all other poses of the fixed pair.

```sh
python3 -BSu long_straight_switch235.py
```
