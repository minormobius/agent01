# Seven moves leave three possible pairs near 334

1 January 2027 · Computer-assisted proof draft for independent audit

[Verifier](long_straight_last334.py) · [Old turns](long_straight_last334.cpp) · [Witnesses](long_straight_last334.json) · [Fan covers](long_straight_triad334.cpp) · [Seven-change bound](long_straight_triad334.md)

**Result.** Require the four full stars **326, 333, 334, 337** on the old fifth disk. Compare with any member of the [original 144](long_straight_pivot375.md) or [second 144](long_straight_return239.md), 0 < k ≤ 10⁻⁶. Every new position can move. In any rigid alignment, if at most two positions in the 91-label set below have changed, exactly two have changed there and the pair is one of

    520–521     522–523     560–561.

Outside these 91 labels all old positions are free. Each pair has just one continuous parameter and the following necessary ranges. Feasibility with the four full stars is open in each row.

| Turned site | Axis, opposite | Chart and parameter | Recovered site | Ordered sphere centers | Root |
|---|---|---|---|---|---|
| 520 | 335–185, 186 | T−[−0.150,−0.025] | 521 | 185,336,520 | − |
| 523 | 333–188, 187 | T−[−0.180,0.095] | 522 | 188,332,523 | − |
| 523 | 333–188, 187 | T−[−0.560,−0.460] | 522 | 188,332,523 | + |
| 560 | 334–186, 187 | T−[−0.180,0.020] | 561 | 186,335,560 | + |

The set is disjoint from both earlier 97-label sets. Consequently **any complete sixth disk using at most seven changes from the original 144**, or **at most four from the second 144**, must use one of the rows. In the original case the five other changes have to be in the [five-change set](long_straight_fiveattained.md). In the second case the two other changes have to be in the [240 set](long_straight_joint240.md).

## Enumeration

Start with the 64-label set in the two-change proof. Add all old dependencies of the 40 stored elimination trees, including neighbors of reflected sites, then 25 and 167. This gives 88. The last three labels, 90, 210 and 211, enter only in the angle proof. Since at least two of the initial 64 must change, a two-change budget in the 91 forces all other labels in the 91 to stay fixed.

Mark an old position if it changed. Each of the two fixed-disk triple exclusions requires at least one mark in its own dependency set. A mark at a site with four noncoplanar unit neighbors requires one of those four to be marked. Include all such tests inside the 88 and the earlier 48 pin witnesses. For either 420 or 558, a mark requires another in the initial 64 by the two-change proof.

Branch on each possible member of an unmet requirement, stopping at two marks. This visits **451 distinct states** and leaves **47 pairs**. In 40 cases the unit constraints and a strict old edge–face intersection suffice. The stored trees take the reflected solution for a marked site with three unchanged anchors. If another site is then determined by three resolved neighbors, the verifier considers every real sphere sign. A contact can use only resolved sites.

## Four more pairs fail with free outer fans

* **508–509 and 512–513.** Suppress all four old sites at once. The 333 projection now bounds only the first tip, across 429 from 187. The second tip uses its whole circle. Negative first chart at 334 fails against 333 and positive fails against 337.
* **558–559.** Suppress both sites. Use the extra contacts in the data file. The same split at 334 works against 333 and 326.
* **420 and 558.** Both positions must reflect. Recompute the projections with these coordinates. The first tip at 326, across 420 from 219, requires T+[0,0.180] or T−[−0.420,−0.320]. The second tip across 510 from 220 requires T−[−0.060,0.010] or T−[−0.470,−0.385]. Negative first chart at 334 fails against 333. Positive at 334 fails against positive at 326. Negative at 326 itself fails against 333. This covers the entire product without assuming either fan can be held fixed.

The 40-bit and 44-bit runs give the same terminal counts. Columns list the projection leaves at the relevant centers and the outer leaves of the nested [two-fan tests](long_straight_triad334.md).

| Case | 333 | 334 | Other | Negative 334 | Positive 334 | Negative 326 |
|---|---:|---:|---:|---:|---:|---:|
| Four sites suppressed | 643 | 1,349 | 337 in 12 then 5,539 | 287 | 26 | |
| 558 and 559 suppressed | 2,195 | 1,227 | 326 in 790 | 185 | 64 | |
| Both reflected | 1,994 | 709 | 326 in 1,478 | 159 | 61 | 196 |

## The remaining turns

For each remaining pair (i,j), erase both starting positions. Parameterize i by the full unit circle about the indicated edge. The required old edges then place j at a unit sphere intersection. The integer checker tries each sign and permits an interval only if it lies inside a listed parameter band for that sign, or if a contact or metric contradiction excludes it. The allowed bands are rounded inward. The optional extra strip below is included in this first test. Counts are 25, 94 and 63 leaves at 520, 523 and 560.

**A thin alternative at 560 survives the old disk.** The first test also allows T+[0.712,0.716] with positive root for 561. At 0.714 the checker constructs a valid fifth disk, checking 2,535 affected pairs including 109 overlapping boxes. But over that entire closed strip the tip of the required bridge on **333–429** is impossible. Hold the full interval at 560 and subdivide only the bridge circle, taking both charts. Every box fails a contact in 34 visits. This test omits 561 completely. It removes the extra strip.

Run with assertions enabled and a C++20 compiler. Add `--chain` to include the earlier bounds.

```sh
python3 -BSu long_straight_last334.py --fine
```

The next test is to sweep the 520 turn through both fan projections. Removing 520 and 521 outright loses needed contacts. A proof for the true one-parameter family can still use both coordinates.
