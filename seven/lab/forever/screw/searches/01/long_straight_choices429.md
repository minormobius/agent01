# Five possible three-site repairs at 429

1 January 2027 · Necessary conditions for audit

**Update.** The [five-turn calculation](long_straight_five333.md) rules out 333, 429, 523. Every remaining triple contains 558. See also [tighter ranges for 560 and 523](long_straight_extra560.md).

[Three-change lower bound](long_straight_three429.md) · [Classification](long_straight_choices429.py) · [Extra pins](long_straight_choices429.json) · [Old turns](long_straight_turns429.py) · [Ranges](long_straight_turns429.json) · [Two further exclusions](long_straight_cancel429.py)

Take either of the [314 and 305 sheets](long_straight_refit314.md), at any 0 < k ≤ 10⁻⁶. Fix a rigid alignment. To add 429 while keeping 333, 334 and 337, allow all sixth-ring positions to be rebuilt. If just three of the old 617 labels change, their set must be one of the following five. Each has only **one continuous old parameter** left. None has yet been shown to work.

| Changed labels | Turn | First sphere intersection | Second action |
|---|---|---|---|
| 333, 429, 523 | 333 about 187–188 from 89 | 429 about 187, 333, 334 | 523 about 188, 333, 522 |
| 337, 428, 558 | 337 about 183–184 from 63 | 558 about 183, 337, 559 | 428 about 184, 337, 336 |
| 520, 521, 558 | 521 about 185–336 from 184 | 520 about 185, 521, 335 | Reflect 558 |
| 522, 523, 558 | 523 about 188–333 from 187 | 522 about 188, 523, 332 | Reflect 558 |
| 558, 560, 561 | 560 about 186–334 from 187 | 561 about 186, 560, 335 | Reflect 558 |

The reflection uses 183, 337, 559. The first two cases have two sphere signs per wing, the last three have one wing each. In each row take **all** intervals and signs for that turn in the ranges file. The chart and signed half-angle convention are as in [the free-tip proof](long_straight_free311.md). A range row is [chart, first sign, second sign or zero, low, high]. Divide the last two entries by 2048 for the five turns above. These intervals are outer bounds only.

There is also a consequence for the 311 and 302 inputs. If exactly five old positions change in order to complete 383, 484 and 429 with 333, 334 and 337, one must reflect 439, reflect either 452 or 484, and use one of those five triples. Thus at most ten possible sets of labels remain. The two changes already made on the 314 and 305 sheets are 439 and 484.

## Exhausting the sets

Write L and H for the disjoint 21-label free-tip supports at 383 and 484, and R for the [77-label region at 429](long_straight_pins429.json). The previous result requires three changes within R. For this classification assume exactly three in R and **no other changes except possibly in L and H**, measured from the 311 and 302 inputs. This includes the first claim because the 314 and 305 sheets changed only one position in each of L and H. It also includes any five-change solution of the combined problem, which must have one change in each of L and H.

1. Enumerate all 48346 triples in R meeting the original support for 429. For each moved site apply every independent four-neighbor test and the listed mirror witnesses, ignoring any pin that could be affected by arbitrary changes in L or H. Twenty triples remain. The separate one-site tests in L or H ignore R and the opposite support. The surviving alternatives have exactly three unmoved neighbors each, forcing their reflections.
2. Repeat the free cover at 429 after removing all rows involving 339, 341 or 559. It closes in 9452 product visits and leaves 16 triples. Reuse the two joint tests of [the first reduction](long_straight_refit314.py) where only 558, or just 558 and 420, change among their fixed labels. The anchors are checked as well. This leaves 11.
3. Four are a previously excluded two-site hinge together with either 420 or 509. The checker repeats the old hinge restrictions with **both** sites omitted. The negative-chart 429 proofs never used either label. For the positive chart of 558 rerun the retained-star cover without 509, once with 420 unchanged and once with its forced reflection. Seven triples remain.

## Turning a different vertex first

The [interval search](long_straight_turns429.cpp) subdivides both charts of the old turn. The remaining vertices have at most two choices each by the sphere equations, because three distinct collinear centers cannot have a common unit neighbor. Every old contact test is validated on the induced old faces in R. An unresolved root or contact at the mesh limit keeps the cell. At positive-chart parameter zero the turning vertex equals another old label and injectivity fails. For every turn the checker also recovers the original parameter and sign choices on the reference as a control.

Two of the seven triples admit useful alternative coordinates. Both can be excluded even with all the new fan positions at 429 free.

* **332, 522, 525.** Turn 522 around 188–523 from 333. Take 332 from spheres at 188, 522, 189 and 525 from 189, 332, 524. With denominator 1024 the necessary ranges for 522 lie on T− in [481,523] or [548,564]. The 429 contacts never use 332 or 525. The two interval tests on 522 alone close in 5164 and 6010 product visits.
* **334, 429, 560.** Turning 334 first produces a nearly tangent sphere intersection at 429. Instead turn 429 around 187–333 from 188. With denominator 4096 its entire remaining range is T+ in [−92,0]. The sphere signs are forced, negative at 334 from 187, 429, 186 and positive at 560 from 186, 334, 561. Enlarge the parameter interval to [−0.0225,0] and split into 47 pieces. The [additional contacts](long_straight_cancel429.json) use just one fixed old label beyond R, namely 62. It lies outside L and H. The verifier checks the same interval inputs cover both families.

In the second calculation let z be the parameter, u the vector from 187 to 333 and v the vector from 187 to 188. For z < 0 we have

    (p429 − p188) (1+z²) / |z| = −((u − 2v) z + 2 u × v).

Thus for a determinant involving both labels the right side retains the required sign even as the difference shrinks. The endpoint z = 0 violates injectivity. The optional `--turn429` mode of the free-cover checker applies this identity. Both sphere signs at the last new point are still tested. All 47 pieces close in 516264 product visits.

## Reproduction and next test

Run the following with assertions enabled. The first command establishes the earlier bounds and the second and third perform the additional reductions in this note.

    python3 -BSu long_straight_three429.py --fine --chain
    python3 -BSu long_straight_choices429.py --fine
    python3 -BSu long_straight_cancel429.py --fine

The remaining 333 case has the same near-tangency problem as 334. Try turning 429 around 187–334 from 186, then recover 333 from 187, 429, 188 and 523 from 188, 333, 522. For each of the last three cases, reversing 558 restores the old three-star obstruction unless the other pair changes a contact that matters. A survivor must pass the coupled tests before it can serve as a repair on the dense sheets. The classification makes no claim about larger changes or other fifth disks.
