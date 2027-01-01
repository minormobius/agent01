# Completing 233 alone costs exactly three old changes

1 January 2027 · Computer-assisted proof draft for independent audit

[Replay](long_straight_threechanges.py) · [Native interval cover](long_straight_threechanges.cpp) · [Cases](long_straight_threechanges.json) · [Reference disk](long_straight_pivot375.md)

**Theorem.** Fix a member of the 144-single family, 0 < k ≤ 10⁻⁶, and compare its 617 old positions with those in any injective facewise affine unit placement of the fifth disk with 233 complete. At least three labeled old positions differ after any rigid alignment. Three suffice, even if 236, 375, 376 and 378 must also be complete.

This measures changes from the **144-single** reference. All sixth-ring vertices can be discarded and rebuilt. The three-change example omits most new faces. In particular the [47-site obstruction](long_straight_crossing.md) prevents that choice of three old changes from keeping both 235 and the 232–387 bridge together with the other four required fans.

## Two independent tests

The two new bridge tips at 233 are on circles over 233–386 and 233–553. Once they are chosen, the last point is at the intersection of the unit spheres about their endpoints and 233. The [circle and root calculation](long_straight_eleven.md) includes both possible signs. A first contact test on each circle discards impossible arcs, then a two-angle subdivision rules out the remaining product. The two tests below use different old faces.

| Old positions used | Contact leaves | Infeasible leaves |
|---:|---:|---:|
| 36 | 240 | 13 |
| 35 | 256 | 6 |

The verifier recovers each label set from its anchors and actual contact tests. A successful repair must change a label in **each** set. These tests do not assume any prescribed position for a new tip.

## Which old positions can change?

Mark exactly the changed labels. A marked vertex must have a marked neighbor among any four noncoplanar neighbors. Otherwise its four squared-distance equations determine it uniquely by subtraction. This gives 8,240 implications. Three noncollinear fixed neighbors allow at most a reflection. If the reflection forces a forbidden contact, at least one of the three anchors or other old labels witnessing the contact must change. The saved cases are checked by `implies`.

The nearly coincident anchors 375 and 376 make direct plane reflection at 427 inaccurate in interval arithmetic. Take 114 as origin. Write u, v, x for 375, 376, 427. All are unit vectors and u·x = v·x = 1/2. The projection of x into the span of u and v is (u+v)/(2(1+u·v)). The reflected point is therefore

    (u+v)/(1+u·v) − x.

The verifier checks that u and v are neither equal nor opposite. The reflected face on 114, 375, 427 is pierced by 70–113. This gives one more implication with a well-conditioned denominator.

The positive requirements and conditional implications are enumerated by [exclude_small](long_straight_cost6.py). The one-change search takes 36 nodes and finds nothing. The two-change search takes 81 nodes and leaves **23 pairs**.

## Twenty discrete cases

In 20 pairs the first vertex has three fixed neighbors and must reflect. The second has two fixed neighbors plus the newly reflected one. Five pairs admit no sphere root. For the other 15 pairs the checker enumerates 30 signs. A strict old edge through an old face eliminates 29. The surviving choice moves 235 and 588. With these positions substituted, a fresh two-angle cover at 233 gives 244 contact leaves and seven infeasible leaves.

## Three continuous cases

Each surviving pair has a common old parent o. Turn the first member k about the line through o and its fixed boundary neighbor t. Recover the second member j from its distances to o, k and the fixed neighbor u. Both root signs are included. The last column counts visits, including failed inner attempts followed by further outer subdivision.

| k | j | o | t | u | Outer leaves | Inner visits |
|---:|---:|---:|---:|---:|---:|---:|
| 553 | 552 | 110 | 233 | 232 | 65 | 220,426 |
| 588 | 589 | 116 | 235 | 236 | 4 | 2,372 |
| 590 | 591 | 115 | 234 | 235 | 22 | 11,536 |

Before the nested check, remove all old triangles incident with either member of the pair. Each tip filter uses only remaining faces and its own triangle. When 553 moves, the second bridge at 233 uses its **entire circle**, recomputed from the moving endpoint. The driver removes both old coordinates from the native input. The three old faces incident with the moving pair are available for contact testing only after reconstruction.

The outer cover checks both possible signs at j. Each must either fail locally or exclude every angle pair and final sign at 233. A failed inner cover requests more subdivision at the outer level. A near-singular root enclosure does the same. A wide box alone never eliminates a case.

## Attainment and replay

The [five-star control](long_straight_arc427.md) changes exactly 375, 427 and 579. The driver checks all three displacements strictly, reconstructs the unit faces and tests every affected pair for injectivity. The witness has 632 vertices and 867 triangles.

Run from this directory with assertions enabled and a C++20 compiler named g++.

```sh
python3 -BSu long_straight_threechanges.py --fine
```

The 40- and 44-bit native runs give the same counts. The fine build also traps signed overflow. The next question is whether **any** triple of changes can complete 233 while keeping 235, 236, 378 and the bridge on 232–387.
