# Both motions at 386 have forced signs

1 January 2027 · Computer-assisted proof draft for independent audit

[Replay](long_straight_hinge386.py) · [Old turns](long_straight_hinge386.cpp) · [Data](long_straight_hinge386.json) · [Two remaining triples](long_straight_triple233.md)

Fix the same 144-single family, 0 < k ≤ 10⁻⁶. Assume exactly three old positions change after rigid alignment and require the four fans at 233, 235, 236, 378 and the bridge on 232–387. We already know that 386 moves. The following table restricts the two remaining triples, using **old faces alone** once the triple is specified.

| Changed labels | Axis | Opposite | Signed parameter on negative chart | Wing signs | Leaves |
|---|---|---:|---|---|---:|
| 233, 386, 553 | 109–110 | 69 | [0.5320, 0.5530] | +, + | 45 |
| 234, 386, 590 | 109–115 | 78 | [−0.4003, −0.3996] or [−0.3994, −0.2658] | −, + | 192 |

The signed parameter is a half-angle tangent, not an angle in radians. Write o,t for the axis endpoints in table order, e = t − o and f = opposite − o. For chart d = ±1 the moving center m has position

    o + e/2 + d ((f − e/2)(1 − x²) + 2x(e × f))/(1 + x²),    −1 ≤ x ≤ 1.

The signs specify the wing at 386 first and the remaining wing second. Recover each from three sphere centers in this order.

| Moving center | Sphere centers for 386 | Sphere centers for the other wing |
|---:|---|---|
| 233 | 109, 233, 234 | 110, 233, 552 |
| 234 | 109, 234, 233 | 115, 234, 591 |

For centers c, c+a, c+b use the sign of the cross product term in

    c + (a+b ± (a × b) √(2+4q)/√(1−q))/(2(1+q)),    q = a·b.

The code bounds q three ways using unit lengths. The separate square roots avoid a large intermediate quotient when two sphere centers are close. If the upper bound is below −1/2 no root exists. If the denominator could be too small or is poorly resolved, subdivide. The tangency at −1/2 is included.

Start from the full circle, using the first triangle and old faces disjoint from the three labels to discard arcs. On the rest, check each of the four sign combinations. An interval may be retained only if the whole interval is in the table and the signs match. All other cases must be infeasible or force an edge through a disjoint face. Every stated interval is a necessary bound. It need not consist of achievable values.

## A bridge restriction independent of the second motion

For the second triple remove 234, 386 and 590 with all incident faces. Keep just the fan at 236 and two new triangles, one across 235–588 and one across 233–553. On the negative chart for 233–553 measured from 110, the remaining parameter satisfies **0.040 < y ≤ 0.149**. On the positive chart the surviving ranges are [0, 0.047] and [0.218, 0.649].

First use one-tip old contacts. These leave the negative range [−0.278, 0.149]. The [236 checker](long_straight_fourfans.cpp) in single-fan mode covers the subinterval [−0.278, 0.040] in eight pieces. For each piece, take the 3 × 4 remaining pairs of tip intervals at 236 and both sphere signs. Every possible fan forces a local contact, meets the proposed bridge across 233–553 improperly, or conflicts with **every** remaining bridge across 235–588. Both charts at 235–588 are included, without assuming a full fan at 235. There are 96 initial rectangles and 8,765 leaves. The result does not depend on which positions the three missing labels take.

## Replay

Use assertions and a C++20 compiler named g++. The first command rebuilds the reference and checks these restrictions. The second also proves the reduction to two triples.

```sh
python3 -BSu long_straight_hinge386.py --fine
python3 -BSu long_straight_hinge386.py --fine --chain
```

The next test couples the turning old center to both free bridge angles at 233 and the bridge allowed by 378. In the second motion the near coincidence of 234 and 233 amplifies interval widths at 386. An alternative is to parameterize 386 on the circle about 109–233 and retain the old unit constraint to 234.
