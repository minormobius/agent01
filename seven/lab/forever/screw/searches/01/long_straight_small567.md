# Only the small movement of 567 can survive the new fans

1 January 2027 · Computer-assisted proof draft for independent audit

[Five supports](long_straight_partners345.md) · [Two ranges before adding fans](long_straight_gap567.md) · [291 checker](long_straight_far291.py) · [345 checker and full replay](long_straight_far345.py) · [Integer cover](long_straight_free531.cpp)

**Theorem.** Fix a [common fifth disk](long_straight_all147.md) with 0 < k ≤ 10⁻⁶. Suppose an injective exact unit placement completes **235, 236, 291, 292, 311, 344 and 345** with only seven old labels changed in a common rigid alignment. Write D for the displacement of 567 in edge lengths. Then

    0 < D < 0.205.

The same conclusion holds for a full sixth disk at seven changes. The earlier five possible sets of old changes split as follows. In each row also move 552 and 553. All parameters below are [signed thousandths](long_straight_pair6.md) unless specified otherwise.

| Group containing 567 | Accompanying group | Necessary old turn | Bound |
|---|---|---|---|
| 566, 567 | 311/531/532, 343/407/465 or 344/407/568 | 566 about 175–345 in [−11,101], positive root at 567 | D < 0.205 |
| 346, 405, 567 | 532/533 or 568/569 | 567 about 175–566 in [−14,20] | D < 0.035 |

Both turns are on the positive chart. In particular the old fifth disks in the [far controls](long_straight_gap567.md) cannot turn into these seven-change repairs by fitting the remaining groups while retaining their far displacement. The controls establish that the old incidence and separation tests alone allow such displacements. The two new exclusions use different required stars.

## Pair 566–567 and the star at 291

[Far contacts](long_straight_far291.json) · [Motion of 532](long_straight_far532.json) · [Near contacts](long_straight_short291.json)

First take the far branch at 566 in [−715,−510], with 567 the negative root from 175, 346 and 566. Enclose this motion in 21 bands of width at most ten. Neither single-tip filter at 291 uses any of the three accompanying triples. They leave the following arcs.

| Bridge | Arcs |
|---|---|
| 291–551 | (−,−) [0,471], (−,+) [0,550], (+,−) [0,53], (+,+) [0,69] or [212,344] |
| 291–385 | (−,−) [440,520], (−,+) [110,255], (+,−) [0,49] |

Mode 2 of the integer cover reconstructs the two old sites over each box, then places both bridges and checks both possible last vertices. The last two right arcs are impossible against all five left arcs. The ten jobs take 44,406 visits with 39 distance failures, 2,273 early contacts and 19,896 leaves excluding both roots.

On the remaining arc the edge from 385 to the new tip pierces triangle (205,532,533) throughout if that triangle is fixed. This disposes of the 343 and 344 triples. For the 311 triple, repeat the right filter in 20 narrower bands at 566 to exclude [440,445]. It remains to control 532 for the rest of the arc.

### When 532 moves

The following argument uses neither 566 nor 567. Turn 532 about 205–533. Its filter leaves (−,−) [492,586] and the positive chart [−12,20]. Solve 311 from 205, 204 and 532 in that order.

* On the negative chart, the negative root fails in two terminal intervals. For the positive root use five bands of width at most 20. In all five, the unit vectors from 204 to 311 and 530 have dot product below −0.80. A unit direction to 531 would have dot product 1/2 with each and hence 1 with their sum. The sum has norm less than 1. This contradicts Cauchy–Schwarz.
* On the nonnegative half of the positive chart, the negative root fails in 43 intervals. For the positive root, tighten the three distance equations and test contacts in eleven bands covering [2.2,20]. All fail. Keep [−12,2.2] without restricting the root any further.

Now enclose 532 over the eight bands with endpoints −12, −4, 0, 1, 1.5, 1.8, 2, 2.1, 2.2. In every band the same edge from 385 to the new tip pierces the moving triangle for **all** of (−,−) [444,520]. This overlaps the earlier exclusion through 445.

### Shortening the near branch

Turn 566 on [101,143] with the positive root for 567. Use cuts 101, 102, 105, 110, 121, 132, 137, 143. The two bridge filters at 291 now leave only (−,−) [444,520] and (+,−) [0,49] on the right. The former fails by the piercing just proved, valid for either a fixed or moving 532. The latter fails against all the left arcs in 102 contact and 35 infeasible rectangles across the seven bands.

For the remaining turn [−11,101], reconstruct 567 on 112 intervals of width one. The checker compares each squared displacement directly with (205/1000)² by integer arithmetic.

## Triple 346–405–567 and the star at 345

[Witnesses](long_straight_far345.json)

On the far branch at 567 in [−707,−691], the [old calculation](long_straight_gap567.md) forces the negative root for 346 from 175, 171 and 567. The argument releases both possible partner pairs at once and uses no constraint on 405. First repeat the [turn of 569](long_straight_partners569.md), keeping contacts independent of these extra variables. Solving 568 excludes the distant part in 288 terminal intervals, leaving 569 in [−26,8] about 176–345.

* At 345–566 the left filter requires 32 bands of width 0.5 at 567 and no information on 569. The survivors are (−,+) [705,1000], (+,−) [910,1000] and (+,+) [0,92].
* At 345–569 use eight bands at 567 crossed with eight at 569. The survivors are (−,−) [0,60], (−,+) [0,150] and (+,+) [0,110].

The joint tests now omit 346 and 567 entirely. Mode 3 turns 569 and tests both new tips at 345 with both final roots. The 18 products take 8,358 visits, with one distance failure, 469 early contacts and 3,718 leaves excluding both roots. This excludes the far branch for both supports. On the remaining branch |z| ≤ 0.020 in the positive chart at 567, so D² = 3z²/(1+z²) < 0.035².

## Replay and next question

Run `python3 -BS long_straight_far345.py` with assertions enabled, a C++20 compiler and the [disk prerequisites](long_straight_disk5.md). This reconstructs the geometry, checks the four old controls and both exclusions starting from the [saved eight-case table](long_straight_remaining8.json). The [previous driver](long_straight_partners345.py) checks that table from 13 cases. For the earlier steps follow the linked inputs back to the [enumeration](long_straight_sevenedits.md). Both new integer covers gave identical counts with 40 fractional bits and with 44 bits plus overflow trapping. Pass `fine=True` to `far` and `far345` to select the latter.

The remaining five supports are necessary possibilities. There is no witness at equality yet. For the triple, split the near turn at 567 by the two roots of 346 and then solve 405. For the pair, use the same signed turn of 566 in both fan projections at 291 and 345. Separate projections allowing unrelated turns could lose the last obstruction. These results place no restriction on a placement that changes more than seven old positions or starts with a different fifth disk.
