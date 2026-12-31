# Fourth ring around the shrinking fold

31 December 2026 · [Single additions](long_straight_frontier.py) · [Guides](long_straight_frontier.json) · [Exclusion at 69](long_straight_69.py) · [Joint placement](long_straight_frontier_joint.py) · [Joint guides](long_straight_frontier_joint.json)

The [rebuilt third ring](long_straight_19.md) about 5 needs 52 more complete stars to reach ring four. All indices here use that rebuild. The earlier 31-star collar uses different numbering.

**Exact classification with the base fixed.** Throughout 0 < k ≤ 10⁻⁶ exactly 51 of the 52 stars can be added individually. Center 69 is impossible. Reflecting just 70 or just 78 through the plane of its three current neighbors gives two separate repairs, each allowing **all 52 individually**. One change is thus optimal for that goal.

**Joint construction.** With 70 reflected we have 22 simultaneous additions on the full parameter interval. At k = 10⁻⁶ a separate construction closes **49 of the 52 together**, with 82 complete stars, 229 vertices and 309 faces. Every remaining center has six neighbors already placed. Both possible last tips are blocked at all three centers. This last obstruction assumes the joint placement frozen.

## Single additions

Use the [uniform enclosure](long_straight_collar.md#uniform-verification) with eight pieces. Each reflection preserves the three incident edge lengths and changes the vertex strictly. For each reflected base we recheck all 8,128 face pairs. The guides in the single-addition data are in thousandths. For the 70 reflection replace the entries at 70 and 71 and add 69. For the 78 reflection replace 78 and add 69. The checker identifies each extension independently in the tiling. It uses strict interval separation for all pairs involving new faces, totaling 30,115 pairs on the original placement and 30,633 on each repaired one.

For the simultaneous family the checker grows the indicated 22 entries in order on one copy and checks the identification and all 24,976 pairs anew. The result has 171 vertices, 224 faces and 55 complete stars. The 22 are a feasible subset. No maximality is claimed.

## Why 69 is blocked

Center at 69. The link has the order 70,52,44,78,B,Y,A. Use the circle R of the [four-ray proof](long_straight_19.md#circle-filters), with σ = +1. Generate A from 70,52 and B from 78,44. The edge and triangle filters in the verifier leave the following closed overestimates.

| Tip | Chart +1 | Chart −1 | Exclusion leaves |
|---|---|---|---:|
| A | [0.850,1] | [−1,0.161] | 14 |
| B | [−1,0] | [0.708,1] | 18 |

For each remaining rectangle take q = A·B. Below −1/2 no Y exists. Intersect with q ≥ −1/2 for the real branches. Where q < 1 the options are

    Y = (A + B ± √((2+4q)/(1−q)) (B × A))/(2+2q).

The interval calculation includes a zero radical and proves q < 1 on every evaluated branch. Exactly 95 leaves have no real solution and 112 rule out both signs by contact with old faces or edges. For the chart +1 endpoint on B, equality B = 44 is forbidden. When a determinant contains both, the checker removes the positive factor 2|t|/(1+t²) from B−44. The same normalization applies at the coincident endpoints in the first-tip filters. Joint contact tests use a common determinant with its permutation parity, so tangencies cannot slip between two strict tests.

## Joint replay and the remaining three

The joint file starts afresh from the 70 reflection at k = 10⁻⁶. Rows specify the center, the ordered incoming link, guides in ten-millionths, the last intersection sign and the verified long-chord count. The replay checks all 47,586 triangle pairs, including 49,972 partitions. This accounts for 309 of the 315 faces of the fourth disk.

For each remaining center the new tip must be a unit from the center and both ends of the indicated link. Each of the two sphere intersections forces the edge from the first listed neighbor to the new point to pierce the indicated old triangle.

| Center | Incoming link | Negative branch | Positive branch |
|---|---|---|---|
| 39 | 151,74,32,18,40,226 | 4,18,32 | 18,39,40 |
| 53 | 170,54,48,49,61,174 | 5,6,24 | 33,48,49 |
| 84 | 190,89,62,65,85,222 | 48,49,53 | 62,84,89 |

A useful next search can leave the 97-vertex base fixed and refit the incoming tips on both sides of each gap. The three failures concern these particular later choices. Even complete success would leave the problem of iterating such repairs with control of the old geometry.

```sh
python3 -BS long_straight_19_refit.py
python3 -BS long_straight_69.py
python3 -BS long_straight_frontier.py
python3 -BS long_straight_frontier_joint.py
```
