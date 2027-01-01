# A bridge at 236 must move to close 233 and 378 on the current branch

1 January 2027 · Computer-assisted proof draft for independent audit

[Replay](long_straight_arc427.py) · [Contacts and constructions](long_straight_arc427.json) · [The 144-fan reference](long_straight_pivot375.md) · [Circle and sphere tests](long_straight_eleven.md)

Fix any member of the 144-fan family, 0 < k ≤ 10⁻⁶. Require the full fifth disk with its labeled positions fixed except for **375, 427 and 579**, which may move arbitrarily subject to the unit edges and injectivity. Every placement is affine on each face. All sixth-ring positions are free unless stated.

**Result.** Throughout the branch of the circle of 427 containing the reference point, completing **233, 236 and 378** requires changing at least one of the two bridge tips at 236. The new faces at 233 and 378 can be chosen freely. This applies in particular to any continuous old motion from the reference under these restrictions, even if the sixth-ring faces are only attached at the end.

There is a checked realization on this branch with both tips changed and **233, 236, 375, 376, 378** all complete. It is a local test. On its fifth disk, restoring just 232, 235 and 256 costs exactly four disruptions among the five completed fans when dropping a fan is allowed.

## The branch and the obstruction with no sixth-ring anchors

Take 114 as origin and use the unit vectors u to 376 and v to 113. Put W = v − u/2 and N = u × v. Every possible point 427 has relative position

    u/2 + d ((1 − x²)W + 2xN)/(1 + x²),     d = ±1, |x| ≤ 1.

This chart uses **113** as its reference, distinct from the turn about the previous 427 used to construct the 144 patch. A circle filter using only fixed old edges and faces leaves two disjoint closed arcs, in 19 terminal intervals, five paired.

| d | Possible x before using 375 |
|---:|---:|
| −1 | [0.105, 0.409] |
| +1 | [−0.170, 0] |

Neither arc touches a chart seam. On the negative chart the parameter is −N·Z/(3/4 − W·Z) for the relative position Z of 427. Direct interval evaluation gives **0.12055 < x < 0.12079** on the reference. A continuous admissible motion from it cannot reach the positive arc. This does not assert that every point on the negative arc is attainable.

On [0.40625, 0.409] the spheres about 114, 118 and 427 determine the two candidates for 375. Six interval pieces suffice to rule out both by old contacts around 75, 76 and 140. Hence on the negative branch we need only consider [0.105, 0.40625].

For 233 write A for its bridge tip across 233–386, B for its tip across 233–553 and C for its last point. Measure A from 109. Using only old faces that avoid all three released positions, the first circle filter leaves the negative chart with parameter −t, 0.605 ≤ t ≤ 0.907, and the positive chart with parameter in [0, 0.231]. Both sphere roots for C must be tested. In each row below the two-angle exclusion removes the positive chart and all t up through the given cutoff. The remaining values of t force a contact between the two triangles (233,386,A) and (114,376,427) over the stated range of x.

| Positions retained beyond the old disk | Cutoff t | Contact and infeasible leaves for the two angles | Range of x | x intervals | Bridge leaves, paired |
|---|---:|---:|---|---:|---:|
| None | 0.612 | 323 and 8 | [0.105, 0.12112] | 36 | 70, 8 |
| Triple at 236 | 0.693 | 253 and 1 | [0.105, 0.144] | 58 | 88, 12 |

Thus **233 cannot close on the current 144 fifth disk even in isolation**. As a control, x = 0.12305 admits 233 alone. Both recoveries for 375 and 579 use the negative root in the order of the earlier construction. The two 233 tips use the negative chart at −0.619 and 0 and the last root is negative. This brackets a change of feasibility locally. We have no monotonicity assertion or exact threshold.

The same replay also checks the [earlier exclusions](long_straight_fiveleft.md) at 234 with the triple at 235 retained, and at 334 with 326, 331, 333 and 337 retained. Those checks finish on 6 and 556 contact leaves. Consequently none of the three missing singles can simply be added to the 144 assignment.

## Freeing 378 on the whole negative branch

Keeping the two bridge tips at 236 and completing 236 forces the reference last point. In the order of the tips across 236–589 and 236–388 the reference determinant is negative. The other root makes the last edge from 236 pierce (111,378,387). We may therefore keep the whole triple at 236 in the following tests.

1. The second projection above gives t ≥ 0.693. Another cover of the two triangles involving A and 427, with 137 intervals in x and 137 terminal bridge pieces, rules out t ≥ 0.778 throughout [0.105, 0.40625].
2. At 378, measure the first tip from 111 on 378–387 and the second tip D from 112 on 378–479. The circle filters leave the first on the negative chart in [0.449, 0.459]. For D they leave (−, [−0.147, 1]) and (+, [−1, −0.119]). The two-angle tests with both sphere signs remove the part of the negative chart through 0.888 in 254 terminal boxes.
3. Test the remaining t in [0.693, 0.778] together with the whole retained domain for B. For every surviving 233 fan, **the segment from 378 to D pierces (233,B,C)** throughout both remaining arcs of D. The cover finishes with 498 leaves, including cases already blocked by fixed faces. The checker has no dependence on an unverified pose of 378.

### Why six points control two arcs

Write a tip arc as

    D(t) = O + d ((1 − t²)W + 2 s t N)/(1 + t²),    a ≤ t ≤ 1,

where t is now the unsigned parameter of D, s is its sign, and O, W, N use the corresponding edge and opposite vertex. In homogeneous coordinates the numerator and denominator are quadratic. For (l,h) equal to (a,a), (a,1), (1,1), the dehomogenized Bernstein control points are

    O + d ((1 − lh)W + s(l+h)N)/(1 + lh).

The Bernstein coefficients of the denominator are 1 + lh, all positive. Thus the arc lies in the convex hull of these three points. The checker uses a = 0.888 and 0.119 for the two charts.

For any fixed 233 fan let P be 378 and F the relative interior of (233,B,C). Endpoints for which the open segment from P passes through F form the set of P + λ(Y − P) with Y in F and λ > 1. This set is convex. In a convex combination take the weighted average of the λ values and weight the Y values proportionally to their contributions to that average. Strict piercing at all six control points therefore handles all possible D. The interval tests certify the contacts for every actual 233 fan represented by a box. This argument does not require an arc to be sampled finely enough to detect a collision.

## A local escape and its exact cost on reinsertion

Turn 427 again about 114–376, using the **current** 427 as reference and the positive chart at 0.25869. Recover 375 and 579 as before. The resulting x measured from 113 lies in (0.38, 0.40625). The new 236 tips are both strictly displaced. The five completed single stars give 632 vertices, 1,498 unit edges and 867 faces, including the old disk. The check covers 21,350 affected face pairs, of which 625 have overlapping boxes. The other controls include 233, 375 and 376 together, then that trio with 236 or 378 separately.

Now fix this last fifth disk. A disruption means deleting one of the five fans or changing any of its three new positions. The target is to complete 232, 235 and 256. The following checks each retain just the indicated fan and the old disk.

| Retained fan | Exclusion | Terminal counts |
|---|---|---|
| 378 | Even a free tip on 232–387 is impossible | 14 circle leaves, one paired |
| 236 | No complete 235 | 87 contact leaves, 3 infeasible |
| 375 | No complete 256 | 60 contact leaves |
| 376 | No complete 256 | 99 contact leaves |

All four disruptions are necessary. To attain four, retain 233 unchanged, drop the other four and add 232, 235 and 256 using the stored turns. This checks 10,278 affected pairs, including 253 overlapping boxes. It proves the minimum for this exchange. Keeping all eight complete still requires a joint refit, and changing other old positions remains an option.

## Replay and scope

From this directory run with assertions enabled.

```sh
python3 -BSu long_straight_arc427.py
```

This reconstructs the family, performs the projections and contacts, then checks the controls and the exchange. The JSON supplies candidate contacts, interval cuts, turns and root signs. The checker validates these against the reconstructed faces. It uses integer interval arithmetic and no search files. The argument concerns a particular fifth disk family and a specified class of changes. It decides neither the full sixth ring nor the unrestricted infinite tiling.

The next construction test is to fit the 236 tips with 235 present from the outset. The checked five-star placement blocks 235 even when its tips are free. Moving 590–591 as well, or changing the upstream 552–553 repair, may change that conflict.
