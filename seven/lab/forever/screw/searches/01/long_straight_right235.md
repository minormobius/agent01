# Four changes force the path 386–233–553–552

1 January 2027 · Computer-assisted proof draft for independent audit

[Two surviving paths](long_straight_endturn.md) · [Turn restrictions](long_straight_endbands.md) · [Interval at entry](long_straight_right386.md) · [Replay](long_straight_right235.py) · [Positive sign](long_straight_right235.hpp) · [Remaining cases](long_straight_right386.cpp)

**Theorem.** Fix any member of the [144-single family](long_straight_pivot375.md), 0 < k ≤ 10⁻⁶. Compare, after any rigid alignment, with an injective facewise affine exact unit placement of the fifth disk, full stars at 233, 235, 236 and 378 and a bridge on 232–387. If at most four old positions change in the [97-label mask](long_straight_localfour.json), then the changes there are **exactly 386, 233, 553, 552**. The other 520 old positions and every new position are free.

In particular keeping any one of those four positions fixed costs at least five changes inside the mask. Whether the remaining path works is open. The old fifth disk by itself admits both paths, as checked by the [old controls](long_straight_endturn.md). These conclusions are relative to one family of starting disks.

## Elimination of the path through 234

Assume the other path, with changes at 386, 234, 590 and 591. The [last interval](long_straight_right386.md) forces the turn of 234 into (−0.387,−0.377). At 233 let A lie across 233–386, B across 233–553 and C be the remaining vertex. Take the sign of C in the order (233,A,B).

**A positive C cannot coexist with the fan at 235 throughout the following box.** All four turns use the negative chart.

| Vertex | Axis | Opposite | Parameter |
|---|---|---|---|
| 591 | 115–235 | 116 | [0.003,0.025] |
| 386 | 109–233 | 110 | [0.293,0.315] |
| A | 233–386 | 109 | [−0.605,−0.555] |
| B | 233–553 | 110 | [0.040,0.149] |

Ignore 234 and 590 altogether in this separate proof. The four parameters vary independently, even when an old unit constraint would disallow a combination. Reconstruct C by the positive root and [tighten its enclosure](long_straight_slide386.md) using its three distances. For 235 the tip across 235–591 has the full circle. The tip across 235–588 from 116 has the negative chart [−0.422,−0.115] and the positive chart [−0.016,0]. The latter filter is rechecked from old faces independent of all four movers.

For each of the eight starting pairs of arcs at 235, test both signs of the last vertex. Try contacts before and after taking a root, including every disjoint edge–face test between the two fans. A failed inner attempt forces a further split of the outer box. The selected variable has the largest weighted width, with weights 1,4,2,1 in table order. This heuristic affects the tree and has no role in certifying individual leaves.

| Fractional bits | Four-parameter leaves | Visits at 235 including retries |
|---:|---:|---:|
| 40 | 951 | 604,644 |
| 44 | 1,135 | 709,947 |

Both covers succeed. The counts are different because the bisections and width comparisons use different integer grids. The fine build traps signed overflow.

## Covering the complement

Repeat the [joint cover](long_straight_right386.md) over the remaining 234 interval with all the earlier filters. Split the old turn of 591 at 0.025. Split the negative chart of A at the two bounds in the table. The separate proof permits skipping the positive sign only in the low 591 part, only on the indicated A interval and only for the negative chart of B. The enclosing interval of 386 is already necessary by the preceding lemma. Every other sign still needs an exclusion. The code pads the separate box outwards to include all rounding at the split boundaries.

| 591 range | Outer leaves | Fan visits | 378 bridge cuts | Endpoint tree queries |
|---|---:|---:|---:|---:|
| [0.025,0.190] | 21 | 5,975 | 14 | 2,315 |
| [0.003,0.025] | 21 | 6,301 | 80 | 2,654 |

These counts agree on both grids. The positive-sign exclusion is invoked 322 times including parent attempts. No claim of feasibility is made for intermediate boxes.

Run with assertions enabled and g++ supporting C++20. The first command includes the previous reductions and controls. The second assumes those lemmas and checks the final step.

```sh
python3 -BSu long_straight_right235.py --fine --chain
python3 -BSu long_straight_right235.py
```

The next question is whether the two old turns of 233 and 552 allow the fan at 233. The previous 378 and 236 cuts involve 552 and 553, so their validity on the remaining path needs a fresh check.
