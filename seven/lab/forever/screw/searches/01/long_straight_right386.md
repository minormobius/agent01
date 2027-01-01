# The 234 path is confined to a hundredth of a turn parameter

1 January 2027 · Computer-assisted proof draft for independent audit

[Two paths](long_straight_endturn.md) · [Old signs and end intervals](long_straight_endbands.md) · [Replay](long_straight_right386.py) · [Integer cover](long_straight_right386.cpp)

Under the same assumptions, at most four changes within the 97 labels allow just two possible paths. On the path 386–234–590–591 we now have

* **−0.387 < x < −0.377** for 234 around 109–115 from 78
* **0.293 < v < 0.315** for 386 around 109–233 from 110
* 0.0141 < |234 − 233| < 0.0537 and 0.0064 < |386 − 115| < 0.037

Both turns use the negative chart. The path through 233 has separate bounds. The hypotheses require full stars at 233, 235, 236 and 378 and a bridge on 232–387 after the fifth disk. All new positions and the 520 old positions outside the mask are free. This is a necessary condition relative to the 144-single reference family, 0 < k ≤ 10⁻⁶.

## Quantifying over the extra old turn

Remove all four moving positions. The old tip filter at 386 and the [378 projection](long_straight_crossing.md) still work, including the free bridge across 232–387. Write A and B for the tips across 233–386 and 233–553. Give A its entire circle. The [moving 591 test](long_straight_endbands.md) supplies three intervals for B.

On the positive chart of 386, reconstruct 234 by both sphere signs and check compatibility with its full x interval. This exclusion is independent of the two far vertices. On the negative chart, use the [joint old turns and derivative test](long_straight_fourchanges.md) with independent intervals for x and v. Retain only boxes compatible with the edge 234–386 and the negative sphere sign of 386. For both charts, try each possible fan at 233, allowing the remaining bridge arc at 378 to eliminate a sign only when its entire interval is covered.

The key change is a third independent old angle j. Every outer box on the negative chart gets a new binary tree rooted at j in [0.003,0.190]. At each node rotate 591 about 115–235 from 116 and reconstruct 590 by its positive root. Tighten both boxes using the [three distances](long_straight_slide386.md). On a particular A interval, the tree may discard the entire interval by checking only old contacts and contacts using A alone. For a particular fan sign all contacts with the new fan are available. Every use must prove exclusion at the current node or on **both** children. An unresolved sphere or contact at the depth limit causes the attempt to fail. Only the old enclosures and old contact status are reused between different fans.

| Chart of 386 | Range of −x | Outer leaves | Fan visits | Queries to j tree |
|---|---|---:|---:|---:|
| Positive | 0.264 to 0.401 | 78 | 99,317 | 0 |
| Negative | 0.264 to 0.320 | 33 | 8,538 | 3,756 |
| Negative | 0.320 to 0.364 | 41 | 13,165 | 21,723 |
| Negative | 0.364 to 0.373 | 13 | 5,456 | 15,508 |
| Negative | 0.373 to 0.377 | 15 | 5,476 | 55,069 |
| Negative | 0.387 to 0.390 | 14 | 3,513 | 10,185 |
| Negative | 0.390 to 0.401 | 154 | 40,926 | 13,671 |

All 348 leaves and 176,391 fan visits agree at 40 and 44 fractional bits. For the residual x interval reuse the [distance calculation](long_straight_tail234.py) on the larger interval [−0.390,−0.364]. It only needs the negative sign at 386 and fixed 109, 110, 115, 78 and 233.

The next test is to use the full fan at 235 against the positive sign of the last vertex at 233. So far only one tip of 235 was needed for the restriction on B.

Run with assertions and g++ supporting C++20. Add --chain to include the preceding lemmas and controls.

```sh
python3 -BSu long_straight_right386.py --fine
```
