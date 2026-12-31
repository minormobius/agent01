# A sharp ten-change extension through ring six

31 December 2026 · Discrete result for audit · [Replay](long_straight_sixth.py) · [Assignment](long_straight_sixth.json) · [Two-ring propagation](long_straight_five.md)

**Geometric follow-up.** The [two-star obstruction at 3–4](long_straight_opposite.md) excludes this large control in space even if all signs and fold intervals are released. The discrete results below use the earlier pair tests. See the [stronger sector test](long_straight_sector.md) for updated controls and bounds.

**Result.** Start from the [radius-five assignment](long_straight_five.json) and keep its states through ring three. In the [35,602-state test](long_straight_surplus.md#allowing-all-stars-with-at-most-eight-long-chords), the exact minimum number of ring-four changes needed to reach radius six is **ten**. Rings five and six are free.

The witness has **1,625 centers and 3,864 internal edges**, including 50 centers with six long chords, 249 with seven and 1,326 with eight. Its ten ring-four changes are 101, 141, 154, 175, 183, 187, 188, 206, 207 and 218. The verifier checks every edge directly using the original relation.

## Eight disjoint conflicts

Apply the [two-ring test](long_straight_five.md#propagating-two-rings-at-once) with ring four as input and rings five and six as variables. The following runs each have no surviving triple at their final site, with both ends free. No restrictions on the other ring-four inputs are used.

| Ring-four inputs | Ring-five run | Minimum changes charged | Sites charged |
|---|---|---:|---|
| 100–102 | 272–276 | 1 | 100–102 |
| 139–141 | 376–380 | 1 | 139–141 |
| 154–156 | 414–417 | 1 | 154–156 |
| 173–175 | 465–469 | 1 | 173–175 |
| 183–185 | 489–494 | 1 | 183–185 |
| 186–189 | 498–504 | 2 | 186–190 |
| 206–208 | 551–554 | 2 | 205–209 |
| 217–219 | 580–582 | 1 | 217–219 |

## Two of the conflicts each cost a second change

If only one site changes in 186–190, it must be among 186–189. Check every possible replacement there against its fixed ring-three neighbors and its other ring-four neighbors in 186–190. In particular **185 is free**, as it belongs to a different group. For each remaining choice test the run 498–504 again. No replacement works.

For 205–209 the one change must lie in 206–208. Now use the slightly longer run **551–556**, which also reads site 209. No single replacement works here either. In both checks it suffices to test one state per distinct tuple of outgoing labels toward the run after filtering by the fixed neighbors.

| Site | Candidate states including unchanged | Distinct outgoing tuples |
|---:|---:|---:|
| 186 | 224 | 18 |
| 187 | 7 | 6 |
| 188 | 35 | 35 |
| 189 | 23 | 2 |
| 206 | 64 | 5 |
| 207 | 2 | 2 |
| 208 | 24 | 20 |

The enlarged groups are disjoint. This proves the ten-change lower bound. For discovery, search compatible one-site or two-site repairs on these intervals, retest the full circle and recover the two outer rings from a closed path. The explicit assignment attains the bound.

After the [input checks](long_straight_balance.md#replay), run `python3 -BS long_straight_sixth.py` with Python 3.10 or later. This verifies the theorem independently of the search. The labels only encode necessary conditions for unit triangles. A simultaneous geometric realization is open. To go beyond finite controls we need either a repeatable assignment rule or an additional geometric obstruction.
