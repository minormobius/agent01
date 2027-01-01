# Eight old changes even without the star at 292

1 January 2027 · Computer-assisted proof draft for independent audit

[Checker](long_straight_squeeze407.py) · [Contacts](long_straight_squeeze407.json) · [Projection at 344](long_straight_turn588.cpp) · [Full fan test at 311](long_straight_mirror314.cpp)

**Theorem.** Fix any [common fifth disk](long_straight_all147.md), 0 < k ≤ 10⁻⁶. In every injective exact unit placement of this labeled disk and the specified complete stars, the following lower bounds hold after any rigid alignment. Every new vertex is free.

| Stars required | Old positions that must change |
|---|---:|
| 291, 311, 344, 345 | at least 6 |
| 235, 236, 291, 311, 344, 345 | at least 8 |

Previously these bounds used the additional star at 292. This sharpens the obstruction for partial extensions. The lower bound for the whole sixth disk stays at eight. The [construction with twelve changes](long_straight_sixrim.md) still gives the six stars. This argument leaves open the minimum between eight and twelve and whether a sixth disk exists.

## Last two cases

The [enumeration](long_straight_sevenedits.md), [last eight cases](long_straight_eight.md) and [exclusion of the turn at 311](long_straight_squeeze311.md) leave just two ways of attaining five or seven changes respectively. Change 292 and 385, also 552 and 553 in the second row, and one of the following triples. By the [old turn proof](long_straight_threeangles.md), replayed for both triples, there is a single root choice for the two wings.

| Center | Axis | Wings | Root signs | Old interval |
|---|---|---|---|---|
| 343 | 177–178 | 407, 465 | +,+ | [−8,154] |
| 344 | 176–177 | 568, 407 | −,− | [−12,4] |

In either case the endpoint 407 of the bridge at 344 moves. Cover each interval by 54 adjacent closed bands, using widths 3 or 0.3 respectively and shortening the last band if needed. As before all values are in thousandths of the tangent of half the angle. Enclose the center and both wings for the entire band. The rest of the calculation does not use 292, 385, 552 or 553.

## Projection with moving 407

The [single-bridge filters](long_straight_pair6.md) leave the following outer bounds in **every** band, with chart sign first and parameter sign second.

| Bridge | Arcs |
|---|---|
| 311–531 | (−,−) 300–1000, (+,+) 0–10, 68–73 or 620–1000 |
| 311–532 | (−,−) 683–721, (+,+) 0–2 or 21–45 |
| 344–568 | (−,+) 780–1000, (+,−) 0–30 or 850–1000 |
| 344–407 | (−,−) 0–1000, (−,+) 0–60, (+,−) 0–160 or (+,+) 580–1000 |

For 344–407 remove (−,−) 700–1000 and all of chart +. Use the [two-tip sphere calculation](long_straight_turn344.md) at 344. Mode 4 takes the already enclosed old positions, so there are just two tip intervals to subdivide. Count an early exclusion if a bridge is already obstructed, otherwise use the distance test and both last roots, including a possible double root.

There is one rectangle to handle separately, where the 344–568 tip has (+,−) 0–30 and the 344–407 tip has (+,+) 680–740. Use the [rescaling](long_straight_corner344.py) near the two coincidences with old vertices. With x and y the unsigned parameters, h = x + |y − 1/√2| ≤ 0.065. The same formulas hold for varying old positions since the edge lengths are exact. Here use an independent partition of the full old interval with widths 10 and 0.75 respectively, again shortening the last band.

| Center | Ordinary visits | Empty | Early | Both roots blocked | Corner bands | Corner leaves by side |
|---|---:|---:|---:|---:|---:|---:|
| 343 | 26,584 | 7 | 2,248 | 11,307 | 17 | 171 + 434 |
| 344 | 13,520 | 32 | 1,303 | 5,695 | 22 | 238 + 611 |

Thus the bridge on **344–407 lies on chart − with signed parameter in [−700,60]**. Apply the [full fan test](long_straight_mirror314.md) on all 4 × 3 tip products at 311 against both halves of that range. Each feasible last root at 311 must fail locally or intersect the 344 bridge throughout the indicated half. The 311 root and the moving bridge use the same old band.

| Center | Jobs | Visits | Empty | Both roots blocked locally | Needed 344 |
|---|---:|---:|---:|---:|---:|
| 343 | 1,296 | 13,622 | 0 | 6,827 | 632 |
| 344 | 1,296 | 15,868 | 0 | 8,150 | 432 |

The integer counts agreed at 40 and 44 fractional bits with overflow trapping at 44. Run `python3 -BS long_straight_squeeze407.py` after the [disk prerequisites](long_straight_disk5.md), with g++ and C++20. The checker covers both remaining triples directly. The earlier enumeration is a prerequisite for the two lower bounds. A useful next test is to discard all the stars except 311 and 344 and bound the number of changes these two alone require.
