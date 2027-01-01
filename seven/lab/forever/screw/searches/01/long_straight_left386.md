# The last path forces a narrow arc at 386

1 January 2027 · Computer-assisted proof draft for independent audit

[Only remaining path](long_straight_right235.md) · [End turns](long_straight_endbands.md) · [Replay and contact validation](long_straight_left386.py) · [Cover](long_straight_left386.cpp) · [Sphere bounds](long_straight_refine.hpp)

Under the assumptions of the [four changes theorem](long_straight_right235.md) the only remaining possibility changes 386, 233, 553 and 552. Write A for the new tip across 233–386, B for the one across 233–553 and C for the vertex between them. The old 386 is the positive sphere root about (109,233,234).

**Necessary condition.** Both turns below must use the negative chart, with signed half-angle parameters in the indicated intervals.

| Point | Axis | Opposite | Parameter |
|---|---|---|---|
| 233 | 109–110 | 69 | x in [0.552,0.553] |
| A | 233–386 | 109 | t in [−0.615,−0.606] |

This step uses the old disk and just the fan at 233 once the earlier restrictions are available. No previous angle cut depending on a fixed 552 or 553 is imposed.

## Projection

1. On x in [0.532,0.553] and the [allowed turn of 552](long_straight_endbands.md), recover 553 as the positive root about (110,233,552). Relative to 110 let a, b, m point to 233, 109, 553. Check that c = (b−a/2)·m is negative. Its turn on 110–233 from 109 has negative chart and parameter z = −det(a,b,m)/(3/4−c) in [0.140,0.620]. This follows by resolving the two perpendicular components of squared length 3/4. The cover takes 56 leaves including infeasible roots.
2. Drop 552 and 553. Check old contacts and the face (233,386,A) over the full first circle. In 2,406 leaves, the only alternatives left are the table above and the **positive** chart of A on [0,0.235] with x anywhere in the original interval.
3. For this positive chart restore 553 via the independent parameter z. Drop all requirements involving 552. Filter both tip circles separately against the old faces, merging contiguous retained intervals. On all remaining products use both signs of C about (233,A,B), testing disjoint edge–face contacts. A limit on an inner attempt forces further subdivision of (x,z). A failure at the final depth would abort the proof. Clipping the displacement of C from 233 to [−1,1] per component uses the unit edge.

| x | z | Outer leaves | Inner visits including retries |
|---|---|---:|---:|
| [0.532,0.539] | [0.140,0.620] | 294 | 218,486 |
| [0.539,0.545] | [0.140,0.620] | 186 | 134,783 |
| [0.545,0.553] | [0.140,0.300] | 85 | 47,933 |
| [0.545,0.553] | [0.300,0.620] | 206 | 135,416 |

All 771 outer leaves close. The counts agree on the two grids. The [integer sign tests](long_straight_angles.hpp) use the same one-sided limits at coincident tips and paired weak signs as in the preceding covers. Every discarded coincidence with an opposite old vertex itself violates injectivity.

Run with assertions and g++ supporting C++20. Add `--chain` to include the previous reductions.

```sh
python3 -BSu long_straight_left386.py
python3 -BSu long_straight_left386.py --fine
```

The remaining arc brings 386 very close to 115. Resolve the sign of this small displacement before trying to place B or C.
