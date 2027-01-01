# Four changes inside 80 labels and a robust obstruction on 15

1 January 2027 · Computer-assisted proof draft for independent audit

[Local enumeration](long_straight_localfour.py) · [Masks, implications and survivors](long_straight_localfour.json) · [Fifteen-site test](long_straight_fifteen.py) · [Integer cover](long_straight_fifteen.cpp) · [Contacts and deletion controls](long_straight_fifteen.json)

Fix any member of the [144-single family](long_straight_pivot375.md), 0 < k ≤ 10⁻⁶. A change means a different old labeled position after an arbitrary rigid alignment. Compare with any injective facewise affine exact unit placement of the fifth disk and the specified additional faces. Every new position is free.

* Completing **233 alone** forces a displacement strictly greater than 1/50000 in Euclidean distance at one of 15 named old vertices.
* Completing **233, 235, 236, 378 and the bridge across 232–387** forces at least four changes among 80 particular old labels. All other 537 positions may move.
* With the same demands, if at most four positions change within a particular 97-label set, exactly four change there. Only 22 candidate sets pass these necessary tests. All four changes then belong to a list of 20 boundary labels. The remaining 520 positions are unrestricted.

These are necessary conditions for a sixth disk relative to this family. Whether any of the surviving sets works is a separate question. The counts use different label sets. In particular the 97-label set omits 129 from the 80-label set. Each bound is proved independently.

## The small obstruction

Use the eight old faces on

    109 110 111 114 115 159 160 232 233 234 376 386 427 553 590

and the old edge 159–160. The verifier compares this list with the old complex. The three old faces at 233 run from 386 through 109 and 110 to 553. Let a and b be the unit rays from 233 to the proposed tips on 233–386 and 233–553. Parameterize each by the full circle using the corresponding old face and the two rational charts in [the interval library](long_straight_angles.hpp). This uses exact unit edges of the proposed placement even for the enlarged coordinate boxes. A tip equal to the previous opposite vertex violates injectivity. Away from that coincidence the library can divide its difference by a strictly positive factor.

Put q = a·b. The ray r to the last point must have norm one and dot product 1/2 with both a and b. Thus q ≥ −1/2. For q < 1 the two possibilities are

    r = (a + b ± (a × b) sqrt((2 + 4q)/(1 − q))) / (2 + 2q).

They coincide at q = −1/2. The two new tips must be distinct. Near q = 1 the code requires an earlier contact or subdivides. Intersect the three coordinate bounds on r with [−1,1] before taking determinants. Start with all 16 pairs of signed half charts. A box is closed by a contact independent of r, by q < −1/2, or by a contact for each sign. Otherwise bisect the longer interval and check both children. All 14 contacts are between disjoint simplices. The determinant test includes the case where two rows together cover both weak signs of a shared minor. A zero gives contact too.

Add 1/50000 to both sides of each old scalar interval before rounding outwards to the binary grid. These boxes cover all displacements of at most that size in every coordinate simultaneously. The old simplices must still be unit, as required by the problem. Both grids give the same counts.

| Boxes | Contact leaves | Infeasible leaves |
|---|---:|---:|
| Original | 2,073 | 46 |
| Enlarged | 12,510 | 54 |

As positive controls, delete any **one** of 114, 232, 234, 376, 427 or 590 from this small patch. Keep every remaining simplex, including isolated edges and vertices. For each deletion a separate exact fan works against what remains at the original coordinates. The checker verifies strict separation after each partition of common vertices. These controls concern only this small patch. Minimality among all possible obstructions is open.

## Localizing the count

For the [47-label obstruction](long_straight_crossing.md) one can free 479. If its three fixed neighbors 112, 378, 478 stay put, the only alternative is reflection in their plane. The reflected fifth disk still passes the old intersection checks, but a two-angle test against the 47-label patch already excludes the single fan at 233 in that branch (481 contact leaves and 30 infeasible leaves). Thus one of the other 46 positions must change.

Use that requirement, the 15-label test and the two [older 233 tests](long_straight_threechanges.md). The 8,240 noncoplanar anchor implications, the previous reflection checks and 25 more checked reflections constrain a changed vertex. Add implications for pairs and triples, using the [previous exclusions](long_straight_fourchanges.md). If every member of a tested tuple changes, some **other** old coordinate used in its exclusion must change as well. There is no assumption that the rest of the disk stays still.

For reconstruction trees collect the fixed anchors, the neighbors used in each reflection and the labels of each terminal contact. At a sphere step the checker takes every available root, including the possibility of an empty list. For continuous turns include the axis and reference labels, wing anchors, circle filters and every old or new contact. For the two exceptional triples use a common superset covering the 378 projection and bridge, 235 and 236 restrictions, both turns and the 427 derivative test. All dependencies of those exceptional tests fit within 66 old labels. The 234 proof uses the direct joint cover. Positive controls never supply an exclusion.

Restrict to one mask at a time. Activate an implication only when its antecedent is marked and **all** ways to escape it are inside the mask. Starting at the empty set, select a shortest unmet requirement and branch over all its labels. Every possible solution extending the current marked set must take one such branch. Stop a branch at an unmet requirement with no budget left. If all requirements hold, output the marked set immediately, even if the budget is unspent. Thus an early stop would be visible. Repeated marked sets need only one visit.

| Mask size | Budget | Distinct sets visited | Remaining |
|---:|---:|---:|---:|
| 30 | 1 | 16 | 0 |
| 60 | 2 | 69 | 0 |
| 80 | 3 | 420 | 0 |
| 97 | 4 | 1,898 | 37 |
| 97 with four-site trees | 4 | 1,898 | 22 |

The last line uses 46 additional checked reconstruction trees, again only where all dependencies fit. The file gives all four masks and the exact remaining sets. Their union is

    232 233 234 235 236 386 387 424 478 479
    552 553 556 557 588 589 590 591 592 593

The next test is to release fixed labels from the two-site continuous exclusions and check if they still prevent the fan.

Run from this directory with assertions enabled and a C++20 compiler. The first command replays the preceding proofs and controls. The second uses those earlier results as lemmas.

```sh
python3 -BSu long_straight_localfour.py --fine --chain
python3 -BSu long_straight_localfour.py
```
