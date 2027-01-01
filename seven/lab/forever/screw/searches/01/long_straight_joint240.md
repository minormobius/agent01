# Restoring 240 requires two more old changes, even with every outer position free

1 January 2027 · Computer-assisted proof draft for independent audit

[Replay](long_straight_joint240.py) · [Interval covers](long_straight_joint240.cpp) · [Implications](long_straight_joint240.json) · [Previous turn restriction](long_straight_trade240.md) · [Placement with 143 singles](long_straight_fivebridges.md)

**Theorem.** Take any member of the [144-single family](long_straight_pivot375.md) with 0 < k ≤ 10⁻⁶. Require an injective facewise affine unit placement of the old fifth disk with full stars at **233, 235, 236, 378 and 240** and one bridge on **232–387**. After any rigid alignment, at least **two** old positions in the 97-label set defined below must differ from the reference. Every sixth-ring position is free.

The 97 omit all five labels **375, 427, 579, 592, 593** used by the 143-single repair. The same lower bound therefore applies relative to that repair. Even changing those five again and discarding every optional face cannot make a single further old change sufficient. A repair using those five changes plus one more cannot give a complete sixth disk. The theorem allows replacing that choice of five altogether.

## A contradiction with 74 old positions fixed

Take the union of the [47-site set](long_straight_crossing.py), the anchors 125, 126, 239, 240, 600 and the old labels in the early, late and 240 [contact lists](long_straight_trade240.json). Delete 592 and 593. The verifier erases all coordinates except these 74. Only old faces and edges with resolved positions enter a contact test. In particular 427 can move freely. The old pair 592 and 593 is reconstructed in the proof.

First turn 593 about 125–240 from 126, then recover 592 by both sphere signs from 125, 593 and 239. Use the [two rational charts](long_straight_fivechanges.md). The replay adds two old contact tests, 125–592 against (160,556,557) and 160–556 against (125,239,592). The projection takes 43 terminal intervals and forces one of the following choices.

* Positive chart with parameter in [0.070,0.175]. The entire 240 fan fails in five outer intervals and 4,336 inner visits. This step omits 592.
* Negative chart with parameter in [0.920,0.990]. The rest of this note excludes the **other four stars with the bridge**, without using any proposed position from the 240 fan.

The first step reuses the [earlier verifier](long_straight_trade240.cpp). Neither test invokes either of its fixed outer triangles.

## Two tests on the same bridge

Write B for the tip across 233–553 from 110, E for the tip across 235–588 from 116, and D for the tip across 378–479 from 112. All intervals are closed. The overlap at 0.025 is intentional.

| Possibilities for B | Impossible requirements on the negative 593 chart |
|---|---|
| Negative chart [−0.278,0.025] | 235, 236 and the bridge at B |
| Negative chart [0.025,0.149] or positive chart [0,0.047] or [0.218,0.649] | 233, 235, 378 and the bridge on 232–387 |

Old contacts independent of 592 and 593 give exactly these covering intervals for B. The first 233 tip across 233–386 is allowed on the negative chart [−0.907,−0.605] and positive chart [0,0.231]. Repeat the [378 projection](long_straight_crossing.md) without 592 or 593. Its first tip across 378–387 has negative parameter chart [0.449,0.459] measured from 111, and D has positive chart [−0.440,−0.119]. E has negative chart [−0.422,−0.115] or positive chart [−0.016,0]. The latter fails by checking the whole 235 fan inside each old box. The other tip of 235 and **both** tips of 236 start on their full circles. Their earlier narrow ranges used 592 or 593 at fixed positions and cannot simply be carried over.

For low B, cover the two angles at 236. For each feasible last point require a local contact, a collision for every low B, or a collision for every remaining E. These can be different reasons on the two sphere signs. For high B, cover the two angles at 233 instead. Require a local contact, exclusion of every 378, or exclusion of every 235. To exclude 378 the checker can first try D alone, then use **both angles and the last point**. This last test lets the high case reach down to 0.025. Merely testing D at the earlier split of 0.053 left a gap on the low side when 592 moved.

| Test | Old intervals | Visits at 233 | At 235 | At 236 | At 378 |
|---|---:|---:|---:|---:|---:|
| High B | 1 | 388 | 281,278 | 0 | 11,163 |
| Low B | 7 | 0 | 1,848 | 44,799 | 0 |

Counts include work on parent boxes. At 44 fractional bits the low test takes 44,797 visits at 236. Other counts agree with the 40-bit run. The verifier checks the face and edge labels for each group of contacts separately. It uses the [integer enclosures and paired signs](long_straight_angles.hpp) and both sphere roots, including the possible double root. An undecided inner cover cannot exclude a branch. An unresolved outer box fails the run.

## From one change to two

The new 97-label set is the union of the 74 and all labels in the [implication file](long_straight_joint240.json). It differs from the [earlier 97](long_straight_fivechanges.md). Suppose exactly one label of the new set changes. It belongs to the 74 by the preceding result. For 54 choices, four unchanged noncoplanar neighbors determine it. For 19 further choices, three unchanged neighbors permit only the mirror image as an alternative. The specified old edge and face then pierce. Each implication includes all anchors and all old labels of its witnessing contact.

The remaining candidate is **479**, reflected in the plane of 112, 378 and 478. Check the 233 fan directly with those reflected faces and the fixed old positions, omitting all contacts using 592 or 593. There are 498 contact leaves and 30 infeasible leaves. This removes the only remaining singleton.

For comparison with the [68 candidate sets](long_straight_localfive.md), count changes in the union of that 130-label set and the new 97, a total of 144 labels. With at most five changes there, all five must lie in the earlier set and the two-change test removes exactly {375,427,579,592,593} and {376,427,480,592,593}. **66 candidate sets remain.** Their feasibility is open. This argument does not give a universal seven-change lower bound.

## Controls and replay

Drop 233 and the original 144-single placement contains the remaining requirements, even with 239. Drop 240 and the [five-change construction](long_straight_fiveattained.md) contains the other four stars and bridge, with the entire new 97 unchanged. The driver checks both controls. The result does not assume a fixed fan at 241, or any position or completion for 239.

Run with assertions enabled and a C++20 compiler. Add `--chain` for the earlier minimum and enumeration as well.

```sh
python3 -BSu long_straight_joint240.py --fine
```

The next question is which two further positions can move together. In particular 600 and 601 are the next pair along the old boundary from 593, and 600 directly controls one of the two circle axes at 240.
