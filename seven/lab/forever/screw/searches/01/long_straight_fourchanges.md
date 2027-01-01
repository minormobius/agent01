# Four stars and one bridge force a fourth old change

1 January 2027 · Computer-assisted proof draft for independent audit

[Replay](long_straight_fourchanges.py) · [Joint cover](long_straight_slide386.cpp) · [Derivative test](long_straight_barrier427.hpp) · [Contact lists](long_straight_tail234.json)

**Theorem.** Fix any member of the [144-single family](long_straight_pivot375.md), 0 < k ≤ 10⁻⁶. Compare its 617 old labeled vertices with an injective facewise affine unit placement of the fifth disk, full fans at 233, 235, 236, 378 and a bridge across 232–387. **At least four old positions differ after any rigid alignment.** Every new vertex is free.

In particular this bound holds for a full sixth disk compared with this family. [Three changes suffice for 233 alone](long_straight_threechanges.md), even with 236, 375, 376 and 378. The extra requirements have a real cost. The argument does not exclude other fifth disks or settle extension to infinity.

## Reduction

Assume at most three changes. The [triple enumeration](long_straight_triple233.md), [old signs](long_straight_hinge386.md) and [exclusion of the 233 motion](long_straight_slide386.md) force the changed labels to be exactly 234, 386 and 590. This proof starts at that point. It covers a superset of the remaining turns directly, so it does not need the [earlier two end exclusions](long_straight_tail234.md).

Write O, U, E, A, C for sites 109, 233, 115, 234, 386, with O as origin. All four vectors are unit. The turn x of A on OE from 78 is on the negative chart in [−0.4003, −0.2658]. Delete the three changed labels and their incident faces. Filter the triangle OUC against the remaining disk. The turn y of C on OU from 110 lies on the negative chart in [0.289, 0.430] or on the positive chart in [0, 0.049].

On the negative chart for C use **both turns independently**. Their coupling comes from three unit edges. Since A·E = A·C = U·C = 1/2,

    (A − U) · (E − C) = 1/2 − U · E = (|U − E|² − 1)/2.

Both expressions on the right must agree with the left. The negative sphere sign for C also requires ((A − U) × U) · C ≤ 0. A strict failure discards a rectangle. No division by either small distance |A − U| or |E − C| occurs. On the positive chart for C, recover A from O, C, E with both signs and test compatibility with x. In both cases recover 590 with positive sign from 115, 234, 591.

For the fan at U, the tip W across UC has its full circle. Its neighbor across 233–553 has the [three permitted arcs](long_straight_hinge386.md) from the independent 236 test. The [378 projection](long_straight_crossing.md) still gives the positive chart [−0.440, −0.119] for the tip across 378–479 after all three movers are removed. Use the [two-angle cover](long_straight_slide386.md) with both signs of the final point. A contact with the latter tip eliminates a sign only if it holds throughout its allowed arc. A failed inner attempt requires further outer subdivision.

## Why edge 376–427 matters

When C turns, the entire circle of W turns with it. Bounding them by unrelated boxes can lose the sign of a nearly zero determinant. Put a = 376, b = 427 and consider the old edge ab against triangle UCW. The verifier checks four of the five edge–triangle signs directly. For the fifth it must prove

    F = (b − a) · ((C − a) × (W − a)) > 0.

On the negative charts write C = T(O,U,110,y) and W = T(U,C,O,t). In absolute coordinates let u = i − o, v = j − o and

    T(o,i,j,z) = o + u/2 + c(v − u/2) + s(u × v),
    c = (z² − 1)/(1 + z²),     s = −2z/(1 + z²).

This rational formula extends to the entire input box, even when inputs fail the edge equations. For an output gradient g, the input gradients at i and j are

    gᵢ = (1−c)g/2 + s(v × g),     gⱼ = cg + s(g × u).

The gradient at o is g − gᵢ − gⱼ. The z derivative is

    g · (4z(v − u/2) + 2(z² − 1)(u × v))/(1 + z²)².

Differentiate F first in b, C, W by cyclic cross products. The derivative in a is minus their sum. Pass the W gradient through the second turn, **add its contribution to the direct C gradient**, then pass the result through the first turn. Add the two contributions at each repeated input before multiplying by its displacement.

For the box X of the five old points O, U, 110, a, b and the two parameters y,t, take a grid midpoint m. The mean value theorem encloses F by

    F(m) + ∇F(X) · (X − m).

Evaluate both turns at m with the unconstrained formula. For the gradient evaluate them on all of X. This avoids using a unit identity on the segment from m to a possible placement. A strictly positive lower bound together with the four direct signs proves a piercing for every placement in the box.

## Exhaustion

The first four rows cover the negative chart for C. The last covers its positive chart. Outer leaves count terminal boxes. Inner visits and successful derivative tests include work on parents later subdivided.

| x interval | Outer leaves | Unit or sign cuts on joint chart | Inner visits | Successful derivative tests |
|---|---:|---:|---:|---:|
| [−0.3200, −0.2658] | 33 | 17 | 5,991 | 30 |
| [−0.3640, −0.3200] | 41 | 20 | 9,109 | 248 |
| [−0.3900, −0.3640] | 85 | 36 | 80,698 | 11,511 |
| [−0.4003, −0.3900] | 159 | 78 | 50,437 | 900 |
| Full range, positive chart for C | 78 | — | 99,317 | 0 |
| Total | 396 | 151 | 245,552 | 12,689 |

The integer covers at 40 and 44 fractional bits gave identical counts. The 44-bit run rebuilt the family and replayed the preceding exclusions. Its new native check traps signed overflow. Whether four changes suffice remains open.

Run with assertions enabled and g++ supporting C++20. The first command includes the prior local exclusions, the five-star positive control and the joint test. The second checks the last step at the default precision.

```sh
python3 -BSu long_straight_fourchanges.py --fine --chain
python3 -BSu long_straight_fourchanges.py
```
