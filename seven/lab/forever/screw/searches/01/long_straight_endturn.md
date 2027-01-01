# At four changes only two chains through 386 remain

1 January 2027 · Computer-assisted proof draft for independent audit

[Five candidates at entry](long_straight_chain232.md) · [Two pairs](long_straight_pairarms.py) · [Projected tip](long_straight_pairarms.cpp) · [Reflection](long_straight_flip479.py) · [Two chains and controls](long_straight_endturn.py) · [Angle covers](long_straight_endturn.cpp) · [Contacts](long_straight_endturn.json)

**Theorem.** Fix any member of the [144-single family](long_straight_pivot375.md), 0 < k ≤ 10⁻⁶. Compare, after any rigid alignment, with an injective facewise affine exact unit placement of the fifth disk, full stars at 233, 235, 236, 378 and a bridge on 232–387. Count changed old labeled positions inside the fourth [mask](long_straight_localfour.json) of size 97. The other 520 old positions and every new position are free.

Either at least five positions change in this mask, or the changed positions in it form **exactly one** of these two paths, in edge order.

    386 — 233 — 553 — 552
    386 — 234 — 590 — 591

In particular keeping 386 fixed costs at least five changes there. Both paths support genuine motions of the old disk. It remains open whether either allows the required new faces. This is a local obstruction relative to a particular family. It does not address arbitrary starting disks.

## Removing the last set without 386

Consider 552, 553, 590 and 591. Only 54 labels are used in this additional test. Turn 553 about 110–233 from 109 and 590 about 115–234 from 109. The roots for 552 about (110,553,232) and 591 about (115,590,235) both have positive sign, by the old contacts alone. The two turns lie on the negative chart in [0.207,0.594] and [0.651,0.918] respectively. There are 31 exclusion leaves outside those choices.

The fan of 233 needs A across 233–386 and B across 233–553. Give B the entire circle and both signs to the final vertex. Filter A from 109. Its positive chart lies in [0,0.231] and its negative chart initially lies in [−0.610,0.096]. The key is to pair A with **590** before attempting the fan at 233. A two-angle subdivision with 139 leaves proves that on the negative chart of A,

    A parameter ∈ [−0.605,−0.600]  and  590 parameter ∈ [0.652,0.658].

This covers the two outside parts of the A interval across the full 590 range, then the two outside parts of the 590 range across the retained A interval. Contacts involve no 552 or 553. All closed boxes are rounded outwards. A boundary included in an exclusion only strengthens the result.

Now cover the 553 turn. For each surviving old position test both fan signs over the A and B circles. First try contacts independent of the other pair. Only on the negative chart of A may a sign also be discarded by a contact with the other pair, and then only by covering **every** surviving 590 turn. Precompute the 590 and 591 enclosures on a binary tree. Each successful query either eliminates the entire current interval or succeeds on both children. Early stopping with a failed query forces more subdivision or a different exclusion.

| Chart of A | Outer leaves | Inner visits | Tree nodes queried | Successful cuts using 590 or 591 |
|---|---:|---:|---:|---:|
| Negative | 128 | 172,140 | 435,059 | 95,324 |
| Positive | 64 | 52,038 | 0 | 0 |

## Removing the two sets with 479

The three neighbors 112, 378 and 478 stay fixed. Changing 479 therefore reflects it across their plane. The reflected fifth disk itself passed the [positive control](long_straight_localfour.md). Its old faces at 479 now give new contacts against the moving faces and against the new fan at 233.

Recheck the [old sign projections](long_straight_hinge386.md) on this reflection. This forces the same signs on the other three positions as before. Use the [turn and derivative verifier](long_straight_slide386.cpp) with all new rows involving the two reflected faces. Disable the former 378 bridge cut completely since 479 moved.

* For 233, 386 and 553, both new tip circles are unrestricted. The entire interval [0.532,0.553] fails in 85 leaves and 135,317 inner visits.
* For 234, 386 and 590, recheck the 236 restriction (8,710 leaves), then the [joint test](long_straight_fourchanges.md) with the 427 barrier. The four negative-chart sections take 33, 41, 84 and 156 leaves. The positive chart of 386 takes 78. In all, 392 leaves and 229,737 fan visits.

This accounts for both sets with the reflection. The remaining changes are the two paths above.

## Two old turns per path

The other two positions can move freely when projecting the central turn. Use only the center, 386 and old fixed labels. Circle filters and both signs at 386 give the following necessary conditions. The sign convention is the cross product of the last two rays in the order listed. All intervals use the [rational chart convention](long_straight_angles.hpp).

| Moving center | Turn axis and opposite | Surviving center interval | 386 root | End turn axis and opposite | Other root |
|---|---|---|---|---|---|
| 233 | 109–110 from 69 | negative chart [0.532,0.553] | + about (109,233,234) | 552 on 110–232 from 111 | 553 positive about (110,233,552) |
| 234 | 109–115 from 78 | negative chart [−0.401,−0.264] | − about (109,234,233) | 591 on 115–235 from 116 | 590 about (115,234,591), both signs still considered |

The first projection eliminates 54 leaves and keeps eight for 233. For 234 it eliminates 832 and keeps 45, including a possible positive chart with positive 386 sign. Two further checks drop 386 entirely, so they can use the full circle of the end vertex.

* For 233, rule out the negative sign of 553 on the retained interval. Fourteen leaves close before the sphere step and 14 after.
* For 234, rule out the entire positive chart of 234, including both signs of 590. Its three previously allowed intervals are [0,0.352], [0.394,0.415] and [0.638,0.661]. There are 51 leaves before the sphere step and 391 after.

### A distance separating the two charts at 234

Write A, U, E, C for the unit rays from 109 to 234, 233, 115 and 386. Then A·E = A·C = U·C = 1/2. Put

    d = 1/2 − U·E,   s = (A × U)·C,   t = (A × U)·E,   D = |C − E|.

The following identity avoids division by the small distance between A and U.

    D² ((s + t)² + d²) = 3d².

Indeed C−E and C+E−A are perpendicular to A and each other. Their squared lengths sum to 3. Since U·(C−E) = d, the absolute value of (A × U)·(C+E−A) is |d| times the length of C+E−A divided by D. Here d is bounded between 345 and 423 millionths, so D is positive. Squaring yields the identity.

With v = A·U, the Gram determinant gives s² = (1−v)(1/2+v). On the excluded positive chart both s and t exceed 0.51, which would force D < 0.000720. On the surviving negative chart |s| < 0.20 and |t| < 0.19, so **D > 0.001500**. The original distance exceeds 0.004500. The interval checks use widths of 0.001. The old contacts at the far end exclude the close branch. The identity explains the resulting separation.

## Two positive controls and the next test

The following exact choices work for the full **old fifth disk** with the indicated four positions changed and all others fixed. Both turns use the negative chart. Both far roots have positive sign. Reconstruct the six affected faces and test all 5,061 affected face pairs.

| Center | Center parameter | End parameter | Pairs with overlapping boxes |
|---|---:|---:|---:|
| 233 | 0.543 | −0.710 | 205 |
| 234 | −0.375 | 0.060 | 202 |

The remaining task is to couple those two old angles with the new fan at 233 and the neighboring requirements. On the 234 path the near coincidence of 234 and 233 still requires care. The two-angle compatibility test with 386 in the [earlier proof](long_straight_fourchanges.md) applies independently of 590. The former 236 filter used the old 591 and must be revisited if used here.

All new exclusion counts agree at 40 and 44 fractional bits. Run from this directory with assertions enabled and g++ supporting C++20. The first command requests the whole chain. The last three check the individual reductions assuming the preceding lemmas.

```sh
python3 -BSu long_straight_endturn.py --fine --chain
python3 -BSu long_straight_pairarms.py
python3 -BSu long_straight_flip479.py
python3 -BSu long_straight_endturn.py
```
