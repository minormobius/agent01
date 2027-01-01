# Four changes force 553 or 590 and leave six sets

1 January 2027 · Computer-assisted proof draft for independent audit

[Previous 22 candidates](long_straight_localfour.md) · [Reflection and turns](long_straight_wings.py) · [Contact rows](long_straight_wings.json) · [Coupled 235 check](long_straight_chain235.py) · [Two independent covers](long_straight_chain235.cpp)

**Theorem.** Compare with any member of the [144-single family](long_straight_pivot375.md), 0 < k ≤ 10⁻⁶, after any rigid alignment. Require a facewise affine injective exact unit fifth disk with the full stars of 233, 235, 236, 378 and the bridge on 232–387. All new points are free. If at most four positions change among the 97 old labels in the [fourth mask](long_straight_localfour.json), the changed set there is one of

    232 387 552 553
    233 386 479 553
    233 386 552 553
    234 386 479 590
    234 386 590 591
    552 553 590 591

Each contains 553 or 590. If both of those stay fixed, **at least five** positions must change within the 97. The other 520 positions may vary throughout. The six sets are candidates only.

## From 22 to seven

Each additional test requires only the fan of 233 and the indicated old geometry. Intersect a candidate with the complete set of old labels used by a test. Remove the candidate only if that intersection is exactly the tested moving set. Replace unused coordinates with dummy positions. The proof for a continuous turn is valid even if some of its moving sites return to their original locations.

| Moving labels tested | Old labels used, including movers | Candidates removed | Outer leaves | Inner visits at 233 |
|---|---:|---:|---:|---:|
| 386 reflected | 11 | 4 | — | — |
| 552, 553 | 35 | 6 | 105 | 475,195 |
| 590, 591 | 43 | 4 | 22 | 20,688 |
| 232, 387, 552 | 45 | 1 | 53 | 23,675 |

With 109, 233 and 234 fixed, a different 386 must be the reflection in their plane. For that position the [full-circle test](long_straight_fifteen.cpp) at 233 needs just 19 contacts. It gives 2,553 contact leaves and 19 infeasible leaves using 58, 109, 110, 159, 160, 232, 233, 234, 362, 386 and 553.

For the other three tests start with [the pair](long_straight_threechanges.py) and [triple](long_straight_triple233.py) turn descriptions. Omit all references to the additional free labels, including contacts used in the circle filters. Widen the allowed angles, check every complementary arc again and add the listed contacts among retained simplices. For example the positive chart for the turn of 553 now goes down to −0.718. The previous lower endpoint was −0.016. The opposite bridge circle on 233–553 is unrestricted when 553 moves.

* Turn 553 about 110–233 and recover 552 from 110, 232 and 553.
* Turn 590 about 115–234 and recover 591 from 115, 235 and 590.
* Turn 232 about 110–111 and recover 552 from 110, 232 and 553 and 387 from 111, 232 and 378. This test leaves 479 free.

For each turn check all old sphere signs, then both signs at 233 on the full surviving product of tip arcs. Intersect every relative sphere root enclosure with the coordinate cube [−1,1]³ before computing determinants. This follows from the unit radius and keeps even the coarsest boxes in integer range. Only the new runs request that refinement.

## Removing the chain 588–235–591–590

This is the seventh candidate. There are two old angles, so freeing 235 defeats the reconstruction of 591 in the second test above. Instead split first on the angle x of 590 about 115–234 from 109. For each interval either of the following complete checks suffices.

1. Turn 235 independently about 115–116 from 78. Recover 588 from 116, 235 and 589. Recover 591 from 115, 235 and 590. For every allowed turn of 235 and every pair of sphere signs prove infeasibility or an old edge–face contact.
2. Ignore the positions of 235, 588 and 591 entirely. Exclude every fan at 233 using the interval for 590. Even the two circle filters may use none of the three ignored positions.

The choice of check can vary with x. No intersection of numerical samples is used. A failed attempt returns to subdivision. An unresolved terminal box aborts the verifier.

The check uses 53 old labels. Of 28 final intervals for x, 19 close by the old geometry and nine by the independent fan test. There are 3,392 visits in the 235 search and 26,069 at 233. A separate early test on the 590 triangle alone accounts for zero leaves. All counts in the table and the coupled check agree at 40 and 44 fractional bits.

Run from this directory with assertions enabled and g++ supporting C++20. The first command includes the full chain back through the 22 candidates. The second uses the 22-candidate result as a lemma. The third checks only the final reduction.

```sh
python3 -BSu long_straight_chain235.py --fine --chain
python3 -BSu long_straight_wings.py
python3 -BSu long_straight_chain235.py
```

The corresponding unresolved chain on the other side is 387–232–552–553. Here 553 is itself a base of a rotating bridge at 233. A useful next test would retain the 232 triangle during the inner fan search.
