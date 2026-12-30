# Exactly 82 of 89 on a fixed ninth band

30 December 2026 · [Sector construction](long_straight9.md) · [Replay](long_straight10.py) · [Guides and certificates](long_straight10.json)

**All 90 edge triangles and 82 complete stars coexist at the next step.** After fixing the placement through level nine, six children are individually impossible. Two more can each close, but cannot both close. Thus exactly 83 of the 89 are individually possible and the simultaneous maximum is 82. The upper bound allows all tenth-level coordinates to change, even at the expense of dropping unused edge triangles.

The base is the full repeated state 2 through level six. The [new guides](long_straight10.json) replace all later choices. At one selected height take both parents 123 and 124 and continue their interior descendants. The successive complete rows have 2, 5, 13 and 34 stars. The next centers are the contiguous interval from 5778 through 5833 in the **rim order**, including the intervening edge tips. The ten-level representative has 675 vertices and 906 faces, including the 402 faces of the six-level base. It repeats at any subset of heights with pairwise distances at least six.

This is a finite sector on an infinite ladder. It does not decide the whole-plane problem. The capacity theorem concerns these specific inner coordinates.

## Why the seventh missing star is necessary

Delete the entire tenth band and keep just one extension above the repeated base. The [free-tip verifier](long_free.md) rules out the following centers against that smaller input. Each test covers all choices for the two bordering edge tips and the one or two private tips. It uses the original unit constraints. The allowed errors below apply separately to each old coordinate read.

| Center | Terminal product cells | Coordinate allowance |
|---|---:|---:|
| 3582 | 21 | 10⁻⁶ |
| 3586 | 85 | 10⁻⁸ |
| 3589 | 103 | 10⁻⁵ |
| 3601 | 114 | 10⁻⁶ |
| 5798 | 1,256 | 10⁻¹² |
| 5809 | 42 | 10⁻⁶ |

The 1,621 cells follow the initial semicircle and side tests. For 5798 the certificate walks the fan in reverse, swapping both edge tips and both private tips. Refining the edge grid to denominator 8192 removes spurious angle ranges that stalled coarser subdivision.

The remaining issue is **one shared tip 9382** across the edge from 5799 to 3583. Both fans use the same ordered edge, old apex 2215 and rational parameter. For endpoints a,b put m = (a+b)/2, v equal to the position of 2215 minus m, n = (b−a)×v. On the positive semicircle the position at parameter j is

    m + ((256−j)²−j²) v / D + 2j(256−j) n / D
    D = (256−j)²+j²,      0 ≤ j ≤ 256.

The negative semicircle reverses the last sign. With a coordinate allowance of 10⁻¹² the two certificates exclude everything except the following closed intervals on the positive semicircle.

| Full star required | Necessary interval for j | Terminal product cells |
|---|---|---:|
| 5799 | [0,17] | 181 |
| 3583 | [148,174] | 21 |

The replay exempts just the stated interval in each shared-edge cover. Every other allowed arc must fail the fan test. The intervals are disjoint and the parametrization is injective there. The joint construction completes 3583, while a separate exact guide completes 5799 after removing the tenth band. This gives the sharp count 89 − 6 − 1 = 82.

## A lower bound on the changes needed for 89

Freeze the first eight levels. The replay records the actual coordinate lookups of four exclusions. The ninth-level sets in the middle column are disjoint, and even adding the indirect parents needed to generate them leaves disjoint sets.

| Excluded center | Ninth-level positions read | Additional ninth-level ancestors |
|---|---|---|
| 3582 | 3579, 3582, 3583, 5792, 5793, 5796, 5797, 5798, 5799 | 3578, 3581, 5791 |
| 3586 | 3586, 5803, 5804 | 3585 |
| 3589 | 3588, 3589, 3590, 5808, 5809, 5810, 5811 | 3591 |
| 3601 | 3601, 5828, 5829 | 3600, 3602, 5827 |

For each row at least one listed position in the middle column must leave its coordinate allowance to complete that star. So at least **four distinct ninth-level positions** must move to reach 89. With the same construction order, at least four ninth-level guide entries must change as well. This is necessary, with no claim of sufficiency. Releasing earlier levels changes this question.

## Repeating the sector

At each integer height choose depth 6 through 10 by truncating the same fit. Faces added after level six reference only that height. The table gives the minimal forbidden pairs (depth below, depth above). Increasing either entry preserves the crossing. All other pairs pass the padded separating-plane test. The checker verifies 4,335,399 compatible pairs, including 14,427 overlapping boxes, and a strict edge piercing for each of the eight forbidden entries. The vertical span excludes offsets above six.

| Height difference | Minimal forbidden pairs |
|---:|---|
| 1 | (7,7) |
| 2 | (7,8) |
| 3 | (7,10), (8,9), (10,8) |
| 4 | (9,10), (10,9) |
| 5 | (10,10) |
| 6 or more | none |

**The best mean gain from these five states is 139/6 full stars per height on one side.** Count all additional full stars beyond the common base. For depths 6 through 10 their numbers w are 0, 5, 18, 52, 134. Repeat the six heights

    10  6  7  6  6  6

The checker tests every cyclic offset through six, and the two active heights contribute 134 + 5. For the upper bound consider consecutive active heights of depths d and h at distance g. Put V(10) = 248 and V = 0 elsewhere. The 16 ordered possibilities in the table give

    6 w(h) ≤ 139 g + V(h) − V(d).

It suffices to test the smallest permitted distance for each ordered pair. Summing telescopes and the first contribution and endpoint potentials are bounded independently of the interval length. This bounds even the upper limiting mean for arbitrary sequences of these states. The conclusion is restricted to these truncations.

## Replay and continuation

Run from this directory with assertions enabled. The code uses standard Python and exact outward-rounded intervals. It reconstructs the old anchors and all guides, checks the lower bound and spacing, reruns the exclusions and checks the extra individual placement.

```sh
python3 -BS long_straight10.py
```

The [separated repair test](long_straight_repair.md) was designed to release 3586 with its two immediate neighbors 5803 and 5804, or 3601 with 5828 and 5829, rebuilding dependent triangles. Fixing the other stars while varying just the new outer tips cannot succeed. In discovery the step from 81 to 82 came from freeing triangles near 5808, 5822 and the edge 5791–5792 in addition to the missing star 3590. Local adjacency alone missed those contacts. The repairs fit together through level nine. Two faces from the second repair then block the first fan.
