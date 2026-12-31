# All six stars fit after twelve changes

31 December 2026 · Computer-assisted proof draft for independent audit

[Construction and replay](long_straight_sixjoint.py) · [Lower bound](long_straight_pairsix.md) · [Four-site precursor](long_straight_fiveofsix.md)

For each member of the [common fifth disk](long_straight_all147.md), 0 < k ≤ 10⁻⁶, there is an injective unit placement of that abstract disk plus the full stars at **235, 236, 291, 311, 344 and 345** changing exactly twelve of the 617 old positions. Together with the necessity argument this puts the minimum in **[6,12]**. The twelve are 292, 311, 346, 385, 405, 531, 532, 552, 553, 567, 568 and 569.

Start with the four-site construction. Keep its stars at 235, 236 and 291. Discard its three new points at 345. Rotate three old rays about old unit edges, using the [circle formula](long_straight_pair6.md#the-forced-bridges) in chart + with the signed parameters below. In each row solve the remaining sites by the positive three-sphere root with neighbors in the given order.

| Moved point | Axis | Parameter | Further point and ordered neighbors |
|---|---|---:|---|
| 311 | 204–205 | 0.0398100 | 531 (204,311,530) and 532 (205,311,533) |
| 346 | 171–175 | −0.2353789 | 405 (171,346,347) and 567 (175,346,566) |
| 568 | 176–344 | 0.0375060 | 569 (176,568,345) |

Each rotation preserves both axis distances. The solved sites have exactly the two old incident faces checked in the script. The fan at 311 uses the negative last root, 344 and the replacement at 345 the positive one. The script gives the exact rational parameters in ten-millionths and the ordering of the arms. The same sphere refinement as in the four-site construction encloses each selected root.

The replay checks the exact changed set against the original family. It checks **37,334** face pairs involving the changes or new faces, including **991** pairs with overlapping boxes. The rest inherit separation from the original fifth disk. Totals are **635 vertices, 1,505 edges, 871 faces and 238 complete stars**. After the [disk prerequisites](long_straight_disk5.md), run `python3 -BS long_straight_sixjoint.py`. The 137 simultaneous single fans of the original family are a separate placement. This construction does not give a complete sixth ring.

## Which bridges survive?

[Replay](long_straight_sixgates.py) · [Witnesses and exclusion tests](long_straight_sixgates.json)

Twelve of the 385 boundary edges already carry an exterior triangle. Of the remaining 373 edges, **369 individually** admit one more triangle, checked against all 871 faces of this same six-star patch (321,399 pairs, 5,205 overlapping boxes). Each positive row gives the boundary edge, old opposite, chart and signed parameter in ten-millionths. The checker removes each edge once from the boundary computed by incidence.

| Blocked edge | Required patch | Interval leaves | Paired sign tests |
|---|---|---:|---:|
| 232–387 | Repaired fifth disk alone | 12 | 3 |
| 378–387 | Repaired fifth disk alone | 13 | 2 |
| 346–567 | Also the bridge triangle on 345–566 | 21 | 2 |
| 566–567 | Also the star at 345 | 14 plus one direct test | 2 |

The [circle exclusion](long_straight_gates.py) uses validated disjoint edge and triangle labels. On the final edge reserve the arc with chart and sign both negative and parameter in [0.537,0.545]. Direct signed volumes with all four origins show edge 345–632 pierces the trial triangle throughout this arc. The remaining closed intervals cover the complement. At parameter zero in the positive chart the new point would coincide with the old opposite.

The first two exclusions use only the 552/553 change among the twelve moved positions. Thus the earlier sharp two-site construction also loses both bridges. For a control at 567, discard just the four faces of the new fan at 345. The bridges at 346–567 and 566–567 now fit **together**, both with chart − and signed parameter 0.1, with 1,735 pairs checked and 38 overlapping boxes. Run `python3 -BS long_straight_sixgates.py` for the full replay. All exclusions concern fixed coordinates. The [next refit](long_straight_sixrim.md) restores all four and supplies all 385 bridges simultaneously.
