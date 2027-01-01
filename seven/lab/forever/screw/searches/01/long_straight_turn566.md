# The last pair fails on both repairs keeping 292

1 January 2027 · Computer-assisted proof draft for independent audit

[Two repairs and reduction to one pair](long_straight_keep292.md) · [Final checker and controls](long_straight_turn566.py) · [Integer interval kernel](long_straight_free531.cpp)

**Theorem.** Take either of the [two repaired fifth disks](long_straight_keep292.md) at any 0 < k ≤ 10⁻⁶. An injective unit placement of its labeled fifth disk and the complete stars at **291, 292 and 345** must change **at least three of its 617 old positions** after any common rigid alignment. All sixth-layer positions may be chosen anew. This holds even if the other added stars and all optional bridges are dropped.

**Uniqueness without 292.** For just 291 and 345, the minimum from either reference is exactly two. The old positions attaining it are unique up to rigid alignment. The only changed labels are **292 and 385**, and the resulting old disk cannot support the star at 292.

Indeed, before applying the condition at 292 the [two-change search](long_straight_keep292.md) leaves seven pairs. The 57-, 60- and 69-position tests use only 291 and 345 and remove five of them. This page removes 566–567 under those same hypotheses. The last pair 292–385 forces the reflection of 292 through its three fixed neighbors 106, 107 and 434. Now 385 has at most two positions from its distances to 106, 292 and 291. The positive root gives a crossing with edge 45–77. The [reflection checker](long_straight_mirror292.md) verifies that the negative root prevents completing 292. The [six- and eight-change witnesses](long_straight_optimal.md) realize precisely this negative root while completing 291 and 345 and retaining all 385 bridges. Uniqueness concerns the old disk only. The new tips need not be unique.

The reference here is the repaired disk. Adding three to its cost from the original disk would be unjustified. A new change could undo a previous one. The argument leaves open the eight-change question for all seven stars on the [original family](long_straight_optimal.md).

## Two branches at 566

The [enumeration](long_straight_next292.py) leaves only 566 and 567. For this pair we use just the stars at 291 and 345. Both references have the same coordinates on the labels used in the proof. All contacts and anchors exclude 552 and 553, the only two old sites where the references differ.

Use the [circle parameters](long_straight_pair6.md) in signed thousandths. Let h be the parameter for 566 about 175–345, starting at its old position. Solve 567 using unit distances from 175, 346 and the new 566, in that order. The [two-site test](long_straight_gap567.py) rechecked on the repaired coordinates leaves the following cases.

| Chart | h | Root for 567 | Exclusion |
|---|---|---|---|
| + | [−715,−510] | − | 345 alone |
| + | [74,143] | + | 345 alone |
| + | [−11,74] | + | 291 and 345 together |

## The first two cases

At 345 let L and R be the bridge tips on 345–566 and 345–569 respectively. In both cases the right filter leaves only (−,+) [5,140] and (+,+) [0,17]. In the first case allow **the full circle** at L. In the second case filter L to (−,+) [0,1000], (+,−) [600,1000] and (+,+) [0,160].

The kernel encloses h and both bridge parameters together. Modes 8 and 9 use the negative root for 567 in the same formulas as modes 5 and 7. Single-tip filters supply contacts involving only the indicated tip. For the joint test, once both tips are placed, the last vertex must lie at unit distance from them and 345. Both roots are tested, including a double root. Injectivity excludes coincident tips. Seven additional contact tests in the second case include the edge from 345 to that last vertex against the moving old triangle (175,566,567).

| Check | Jobs | Visits | Infeasible | Early contacts | Both roots excluded |
|---|---:|---:|---:|---:|---:|
| Negative root, R | 5 | 3,541 | 0 | 1,773 | 0 |
| Negative root, joint | 8 | 5,630 | 46 | 1,395 | 1,378 |
| Positive root, L | 3 | 33 | 0 | 18 | 0 |
| Positive root, R | 5 | 1,177 | 0 | 591 | 0 |
| Positive root, joint | 6 | 220,042 | 3 | 27,403 | 82,618 |

## The short positive-root turn

Repeat the [five-band projection](long_straight_eight.md) over the larger interval [−11,101] with 533 at its new position. For the tip X on 291–385 the initial filter allows (−,−) [300,426], (−,−) [443,520] or (+,−) [0,49]. The projections at the two stars use the same h. The positive chart fails, and on [300,426] the triangle at X crosses the triangle at R in every remaining band. The shared function `narrow_pair` checks this part of the argument without assuming anything about the second negative arc.

In the older proof (205,532,533) blocked that whole second arc. The new 532 and 533 leave part of it open. For [−11,74] test the full [443,520] against all five possible arcs on 291–551 and both final roots at 291. The ten jobs take 3,620 visits with 472 early contacts and 1,343 leaves excluding both roots. This exhausts all branches.

## Positive controls

The extra arc is real. On the six-change reference, 291 alone closes on either branch. Take the negative chart on both bridges, the negative final root with anchors 291, left tip, right tip, and the following exact parameters in ordinary units.

| Turn of 566 | Root for 567 | 291–551 | 291–385 |
|---:|---|---:|---:|
| −0.710 | − | −0.46577819 | −0.45372525 |
| +0.120 | + | −0.42000000 | −0.46000000 |

Each placement has 620 vertices, 1,470 edges, 851 faces and 233 full stars. Each test covers 5,929 affected face pairs, with 137 and 138 overlapping boxes respectively. They illustrate why a proof using only 291 would fail.

## Replay and next question

Use the [disk prerequisites](long_straight_disk5.md) and a C++20 compiler. Run `python3 -BS long_straight_keep292.py`, `python3 -BS long_straight_next292.py` and `python3 -BS long_straight_turn566.py` in order. For the matching upper bound also run `python3 -BS long_straight_optimal.py`. The turn checker defaults to 44 fractional bits with overflow trapping. The 40- and 44-bit runs gave identical counts. For the 40-bit control use `prove(q, g, fine=False)` on the same reconstructed inputs.

The next test is to vary the original turns at 311 and 533 jointly with 566. In particular, check how the contact with (205,532,533) at 291 and the restrictions on 345–569 change as the quartet moves within the region that still permits both 311 and 344.
