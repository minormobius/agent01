# The four old moves pay for a strict extension of both dense star sets

2 January 2027 · Computer-assisted construction and exclusions for independent audit

[Previous step](long_straight_ring329.md) · [Construction verifier](long_straight_gain322.py) · [Recovery rows](long_straight_return318.json) · [Further turns](long_straight_gain322.json) · [Fixed-position verifier](long_straight_lock322.py) · [Contacts](long_straight_lock322.json)

## Result

For each 0 < k ≤ 10⁻⁶ retain **every center** completed on the [314 and 305 sheets](long_straight_refit314.md), add the centers below and keep all 385 bridges. The sixth-ring vertices can move. Exactly four fifth-disk positions change from the respective inputs, namely 330, 410, 509 and 558. The [four-change theorem](long_straight_four429.md) already requires this many for 333, 334, 337 and 429 alone. Thus the minimum is still four even with the enlarged targets. Measured from 311 and 302, the minimum for these targets is six, including the cost of 383 and 484. All are claims about these labelled reference families after any rigid alignment.

| Reference | Additional completions | Sixth-ring completions | Total full stars |
|---|---|---:|---:|
| 314 | 428, 429, 470, 494, 561, 598, 599, 606 | **322** | **554** |
| 305 | 428, 429, 446, 447, 470, 494, 537, 556, 561, 598, 599, 606 | **317** | **549** |

The missing single centers are still 233 and 234 on the first, 234 and 240 on the second. Of the 238 double centers, 177 and 172 are complete. The two placements are separate. Each is a partial sixth disk.

## Recovering the lost stars

Begin at [304 and 294](long_straight_ring329.md), after the reflection at 874. The same 19 bridge turns work on both sheets. The second needs two more turns at 919 and 920. Use the first block of the recovery data on both sheets and append its second block on the second. The order of construction is all B rows first and then the S and D rows on the resulting tips, as in the [relay](long_straight_relay311.md).

* Set 696 to T− 0.53972500 and 833 to T− −0.59293400 from 313. These are close to the earlier turns before installing 429. They recover 311 and 346 using unchanged tips and allow the positive final sign at 313 with tips ordered 696,833. Both inner points of 534 are rebuilt.
* Turn the shared 834 with the rest of the chain from 534 through 535, 314 and 536 to 537. Simultaneously refit 464 and 465 with 343. This gets past the crossing near 534 that arises from simply restoring its earlier coordinates.
* With 314 and 535 in the new positions, fit the whole chain 310, 426, 309, 573, 572, 308, 414 together. Separate partial fits could still cross between 310 and 572.
* Keep 748 at the value used in the 329 repair. Change 873 to close 351 and 606 together. Across the 520 and 521 bridge, move 335 and restore 520 with 561 complete too.

This gives 318 and 310. Then use the corresponding block of further turns. For 428 refit 337 and 336. For 494 refit 256 and 495. For 598 and 599 share the new tip 703, refitting 277 with 446 and 447 on a different stretch of boundary. On the first sheet also refit the interior of 422 with its tips fixed. On the second, refit 361 and 557 to add 556.

These are sufficient changes. The discovery search sampled chains from each end, tested new faces against the retained part, and used the resulting fits on other chains as obstacles. The proof uses only the saved rational turns, unit-sphere signs, incidence, and the [full pair verification](long_straight_audit145.py). No numerical search failure is used as an exclusion.

| Completions | Vertices | Edges | Faces | Pairs | Box overlaps | Fine partitions |
|---|---:|---:|---:|---:|---:|---:|
| 318 | 1493 | 3533 | 2041 | 2081820 | 33035 | 48977 |
| 322 | 1501 | 3553 | 2053 | 2106378 | 33379 | 49420 |
| 310 | 1477 | 3493 | 2017 | 2033136 | 32343 | 48091 |
| 317 | 1491 | 3528 | 2038 | 2075703 | 32762 | 48683 |

All four checks use 58 rescaled tests. The second family uses one varying normal.

## All remaining openings require movement

Hold the resulting coordinates fixed. All 63 and 68 remaining centers separately fail. The two singles on each sheet use the two-root tests from the [earlier exclusions](long_straight_locked303.md). Each double uses a full circle for its first new point and both signs for its last point. The contact data use temporary labels 2000,2001 to avoid collisions with actual vertices. The same integer cover runs after relabelling its required positions. The columns below give disjoint counts by which positions the particular witnesses use, then the corresponding numbers of leaves.

| Sheet | Old disk and two incident tips | Other tips allowed | Other fan interiors allowed | Total leaves |
|---|---:|---:|---:|---:|
| 322 | 38 / 870 | 17 / 425 | 6 / 107 | 1402 |
| 317 | 39 / 873 | 17 / 449 | 10 / 158 | 1480 |

For either sheet, **if the fifth disk stays fixed**, at least 42 bridge tips and at least 45 existing sixth-ring positions in total would have to move for a full sixth disk. These are overlapping lower bounds. For each witness set at least one of the existing sixth-ring labels used by that test must move. The checker packs 42 disjoint sets using tips only, and 45 using all witnesses. Removing the completed fans at 428, 494 and 599 in the positive controls lets each escape the exclusion test.

The [stronger old-position bound](long_straight_twenty322.md) forces at least 14 and 12 changes in the first 617 labels to reach a full sixth disk from here, subtracting the six changes from 311 and 302. The conditional tip counts describe these obstructions at the present coordinates. They cannot be added to an old-position bound.

Run in this directory with assertions enabled. The second command includes the construction. Omitting the flag uses 40 fractional bits in the exclusion covers in place of 44. Both precisions agree.

    python3 -BSu long_straight_gain322.py
    python3 -BSu long_straight_lock322.py --fine

The [three-center proof](long_straight_seven413.md) locates at least seven changes in 113 old positions even with entirely free tips. This finite construction provides no repeatable extension of the whole plane.
