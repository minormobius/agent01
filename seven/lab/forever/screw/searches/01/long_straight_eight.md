# Eight old positions must change to reach ring six

1 January 2027 · Computer-assisted proof draft for independent audit

[Replay](long_straight_eight.py) · [Contact lists](long_straight_eight.json) · [Turn cover](long_straight_free531.cpp) · [Moving 569](long_straight_turn569.cpp) · [Earlier reduction](long_straight_small567.md)

**Theorem.** Fix any [common fifth disk](long_straight_all147.md), 0 < k ≤ 10⁻⁶. In any injective exact unit placement completing the stars at **235, 236, 291, 292, 311, 344 and 345**, at least eight of the 617 old labeled vertices differ from their reference positions after any rigid alignment. In particular this holds for a full sixth disk. All new vertices are free.

There is a sharper statement about dropping 292. In a seven-change solution for the other six stars, the old positions that change would have to be **292, 385, 552, 553** and one triple among **311/531/532, 343/407/465, 344/407/568**. Hence such a solution would itself block the star at 292, even if all new faces were discarded. The same statement for the four stars 291, 311, 344 and 345 at five changes omits 552 and 553. Adding 292 to those four therefore requires at least six old changes.

These are necessary conditions. The [twelve-change placement](long_straight_sixrim.md) is an upper bound for the six-star objective only. The argument leaves open whether any sixth disk exists, how to attain eight changes, and whether an infinite placement exists.

## Reduction to the last five cases

Use the [direct enumeration](long_straight_sevenedits.md), the [eight-case reduction](long_straight_partners345.md) and the [exclusion of both far branches](long_straight_small567.md). Three of the eight possibilities are exactly the three just listed. The [reflection test](long_straight_mirror292.md) rules them out when 292 is required. Each of the other five has one of the two forms below, together with 552 and 553 for the six-star objective. The new contradictions use only the old disk and the two stars at 291 and 345.

We use [signed chart parameters in thousandths](long_straight_pair6.md). Write X for the bridge on 291–385 and Y for the bridge on 345–569. The other bridges are on 291–551 and 345–566. For each star the two tips determine at most two choices for the last vertex, by its three unit distances. The coincidence cases cannot occur in an injective placement. The checker validates the incidence of every contact and checks that each position used is fixed or explicitly enclosed.

## Moving 566 and 567

The accompanying triple is any of 311/531/532, 343/407/465 or 344/407/568. The old turn h of 566 about 175–345 is on the positive chart in [−11,101], with 567 the positive root from 175, 346 and 566. The individual bridge filters give these outer covers.

| Edge | Chart, sign and interval |
|---|---|
| 291–551 | (−,−) 0–471, (−,+) 0–480, (+,−) 0–53, (+,+) 0–69 or 212–344 |
| X | (−,−) 300–426 or 443–520, (+,−) 0–49 |
| 345–566 | (−,+) 380–1000, (+,−) 650–1000, (+,+) 0–100 |
| Y | (−,−) 0–25, (−,+) 0–140, (+,+) 0–17 |

The edge from 385 to the tip of X pierces (205,532,533) throughout (−,−) 443–520. For moving 532 the [previous 532 argument](long_straight_far291.py) gives the positive chart [−12,2.2] about 205–533. The checker retests the piercing over eight bands including zero, extending the previous lower endpoint from 444 to 443.

The key is that both projections must use the **same h**. In each row of the next table, X must have chart and sign (−,−) and parameter in [300,u]. Y must have either (−,−) in [0,25] or (−,+) in [0,v]. The last column counts rectangles certifying intersection for the latter choice. Three more rectangles suffice for the former across all five bands.

| h | u | v | Crossing rectangles |
|---|---:|---:|---:|
| −11 to 0 | 372 | 64 | 8 |
| 0 to 30 | 372 | 52 | 2 |
| 30 to 60 | 380 | 50 | 4 |
| 60 to 85 | 401 | 39 | 9 |
| 85 to 101 | 426 | 16 | 10 |

Thus the required bridges meet despite disjoint labels. Using the two largest upper bounds independently would lose this argument.

For the projections the integer checker encloses h and both new tip parameters together. A box closes by distance infeasibility, a contact before solving the last vertex, or contacts for both last roots. Modes 6 and 7 use only the individual bridge rows. The unused parameter in those modes is a dummy and cannot affect a contact. Modes 4 and 5 use the complete fans.

| Mode | Jobs | Visits | Empty | Early | Both roots |
|---|---:|---:|---:|---:|---:|
| 6 · 291 filters | 22 | 6,398 | 0 | 3,210 | 0 |
| 7 · 345 filters | 16 | 694 | 0 | 355 | 0 |
| 4 · 291 projection | 45 | 3,407 | 15 | 286 | 1,425 |
| 5 · 345 projection | 30 | 35,652 | 8 | 5,334 | 12,499 |

## Moving 346, 405 and 567

Allow both partner pairs 532/533 and 568/569 to vary together in the following test. The prior reductions bound the turn of 567 about 175–566 by [−14,20] and that of 569 about 176–345 by [−26,8]. No choice of root at 346 or 405 is needed. Zero is included for a fixed 569.

Filter the two bridges at 291 on each side of zero in the first turn. X is in (−,−) 322–426 or 443–518, or (+,−) 0–49. Across the whole turn interval at once, 320 contact and five empty rectangles rule out all except **(−,−) 322–363**.

At 345 the left filter leaves (−,+) 705–1000, (+,−) 683–1000 and (+,+) 0–92. For Y use the two 567 bands against eight 569 bands. The remaining arcs are (−,−) 0–60, (−,+) 0–150 and (+,+) 0–110. After filtering, no joint test uses 567. Cover the 18 products of two signs for 569, three left arcs and three right arcs. On each leaf either Y intersects X throughout its entire remaining arc, or both last roots at 345 are impossible. There are 66,142 visits, 1,360 bridge-contact leaves and 31,720 leaves excluding both roots. This finishes the two remaining cases.

## Replay and limits

Run `python3 -BS long_straight_eight.py` with the [disk prerequisites](long_straight_disk5.md) and a C++20 compiler. The driver starts from the [saved eight cases](long_straight_remaining8.json), rebuilds the reference coordinates, verifies the four old-disk controls and replays the far and near exclusions. Both 40-bit and 44-bit integer grids gave the counts above, the latter with signed overflow trapping. The two grids share proof code. Independent review should also follow the reductions from the direct enumeration to the eight cases.

For construction the next target is a repair keeping 292 completable. The three remaining seven-change patterns without 292 can only address the smaller six-star question. They all force the same reflected pair, so in that problem the triple's one continuous angle and the new faces are the remaining local variables apart from the separate 552/553 repair.
