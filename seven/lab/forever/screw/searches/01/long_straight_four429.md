# Completing 429 with three retained stars costs at least four old moves

1 January 2027 · Computer-assisted lower bound for independent audit

[Last three candidates](long_straight_axis337.md) · [Pair at 523](long_straight_pair523.py) · [Pairs at 521 and 560](long_straight_four429.py) · [109-label support](long_straight_region429.py)

## Result

On either fifth disk underlying the 311 and 302 sheets, take any 0 < k ≤ 10⁻⁶ and any rigid alignment. To complete **429, 333, 334 and 337** together, at least **four** of the 109 labelled old positions in S must change. Allow arbitrary changes elsewhere and allow every sixth-ring vertex to be placed afresh. The [314 and 305 sheets](long_straight_refit314.md) have the same positions on S.

This raises the cost of simultaneously completing 383 and 484 as well to at least **six** old changes from 311 or 302. The two 21-label supports at those stars are disjoint from each other and from S. The proof gives necessary costs only. It leaves both the attainment question and the general infinite problem open.

## Localizing the previous reduction

The [hinge theorem](long_straight_three429.md) already forces at least three changes in R, the earlier 77-label region. Let S be R together with

    5 25 48 62 90 94 209 210 211 216 217 218 230 317 324 329
    353 416 464 470 508 511 512 516 517 526 527 537 605 606 610 613

Under a budget of three in S the changed sites in S are all in R. Recheck the [classification](long_straight_choices429.md) using only pins whose entire support lies in S. The shortened 429 fan, omitting 339, 341 and 559, closes in 9,452 product visits. Of 40,641 triples meeting its support, 21 survive the pins. Applying the two [retained-star tests](long_straight_refit314.md) with 558 reversed, with or without the forced reflection of 420, leaves exactly the earlier eleven.

The four extra hinges with 420 or 509 use just R. The [332 and 334 exclusions](long_straight_cancel429.py) and [333 exclusion](long_straight_five333.md) need at most R and 62. The [moving 337 exclusion](long_straight_axis337.md) uses R. The [tighter angles](long_straight_extra560.md) use R and 90, 210, 211, 317, 526, 527. Thus the earlier proofs leave just the following three triples even with arbitrary changes outside S. In each case 183, 337 and 559 are unchanged. Their two unit-sphere roots for 558 are distinct, so one must restore the earlier position of 558. Use its original enclosure.

## Case 522, 523, 558

The necessary T− parameter of 523 about 188–333 from 187 is in one of two intervals, in units of 1/2048.

* **[964,1115]**, negative root at 522 from 188, 523, 332. Combine the contact lists of the [original free fan](long_straight_free311.md) and the [334 exclusion](long_straight_cancel429.py) stage by stage. Test 429 with both tips free, the first inner turn free and both last roots. Splitting at 1030 and 1090 gives 37,650, 55,178 and 61,588 product visits. All three intervals close.
* **[38,348]**, positive root at 522. Erase 522. The two tips on 429 from the 333 and 334 fans must each lie on T− [−200,−8] in **thousandths** about their respective axes from 187. The first 334 tip on 560 lies on T− [−20,393] or T+ [−875,−750]. Use the [coupled tests](long_straight_three429.md), always allowing the second 333 tip its entire circle. The T− alternative at 334 rules out 333. On T+ the bridge tests at 337 exclude the negative first chart and the T− [−800,−200] second band individually. The remaining angles at 337 cannot close.

| Test on [38,348] | Equal old intervals | Leaves | Inner visits |
|---|---:|---:|---:|
| 334 projection | 1 | 744 | |
| Positive 334 with the two bridges | 1 | 18 | |
| Remaining 337 | 5 | 1,415 | |
| 333 projection | 31 | 13,105 | |
| Negative 334 with 333 | 31 | 3,687 | 654,449 |

## Case 520, 521, 558

Erase 520 and 521. Adapt the [earlier erasure test](long_straight_omit520.md) to the present coordinates. With parameters in thousandths, let U be T− [−180,100] together with T+ [0,25]. The 333 and 334 tips on 429 must be in U. The first 334 tip must be in T− [−160,410] or T+ [−880,−740]. The projections take 265 and 560 leaves at 44 bits (265 and 580 at 40 bits). On the negative first chart the nested test against 333 closes in 1,033 outer leaves and 219,160 inner visits.

For the positive chart restore only 521. The old angle mesh forces its turn about 185–336 from 184 into T− [−2048,−1671] or T+ [1664,2048], now in units of 1/2048. Subdivide at integer endpoints by rounding down the equally spaced cuts. Use the same two bridge tests and remaining-angle cover at 337 as above.

| Chart | Pieces | Bridge leaves | Remaining 337 leaves |
|---|---:|---:|---:|
| T− | 4 | 210 | 1,210 |
| T+ | 16 | 1,428 | 4,936 |

## Case 558, 560, 561

Erase 561. Reverse the 186–334 axis in the old angle bound. The projections normal to this axis agree when measured from either endpoint, while the oriented sine changes sign. Thus the T− range [−20,358]/2048 becomes [−358,20]/2048 and lies in [−180,20]/1000 about 334–186 from 187.

Apply the [link test](long_straight_link334.md) with updated witnesses on R, dropping both 560 and 561 from the initial tests. The projection at 333 takes 448 leaves and fixes only the first tip to T− [−180,−8] in thousandths. The restricted 337 cover takes 282 leaves. Start the 334 link from 429, place its tip and then turn the next vertex over the full circle. Try to recover the last bridge for every allowed 560, or use the two fixed triangles to obstruct 337 or 333. This time the second 333 tip is unrestricted, and the two 337 bridge tests use the whole negative chart and the wider second band above. The 1,277 leaves divide into 123 local, 825 closure, 53 bridge and 276 nested 333 exclusions, with 32,103 inner visits. These exhaust the last case.

## Replay

Use the earlier reductions linked above first. From this directory run

    python3 -BSu long_straight_pair523.py --fine
    python3 -BSu long_straight_four429.py --fine
    python3 -BSu long_straight_region429.py --fine

Omitting `--fine` selects the 40-bit grid. The region check is also included in the [whole-disk verifier](long_straight_charge429.py). It checks the combinatorial reduction to eleven and relies on the separate geometric exclusions. All trial coordinate enclosures and contact lists are tested afresh in their respective drivers. The proofs are computer-assisted and need independent review.
