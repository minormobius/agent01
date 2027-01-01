# One old change buys any two companions of 429

1 January 2027 · Exact constructions and a local lower bound for independent audit

[Construction verifier](long_straight_anytwo429.py) · [Exact turns](long_straight_anytwo429.json) · [Four-change proof](long_straight_four429.md) · [Thirty remaining sets](long_straight_sets429.md)

Consider the fifth disks underlying the 311 and 302 sheets, or the 314 and 305 sheets obtained by reflecting 439 and 484. Fix 0 < k ≤ 10⁻⁶ and allow the sixth ring to be rebuilt. Count changes among the 617 old labels after alignment. For each row in the first table there is an injective, facewise affine, exact unit placement on **the very same repaired fifth disk**. The new placements depend on the row.

| Required stars | Old changes from 314 or 305 | Old changes from 311 or 302 if also requiring 383 and 484 |
|---|---:|---:|
| 429, 333, 334 | exactly 1 | exactly 3 |
| 429, 333, 337 | exactly 1 | exactly 3 |
| 429, 334, 337 | exactly 1 | exactly 3 |
| 429, 333, 334, 337 | at least 4 | at least 6 |

Without requiring 383 or 484 the first column of costs applies to 311 and 302 as well. Thus an argument checking the compatibility of 429 with each *pair* of retained stars separately cannot detect the simultaneous obstruction. In particular the last row does not follow from any one of the first three.

## Construction and controls

Reflect 558 through the plane of 183, 337 and 559. Use the earlier, narrower enclosure of this root, exactly as in the [refit argument](long_straight_refit314.md). The old neighbors remain fixed and the two roots are separated. For the two side stars on 311 and 302, also reflect 439 and either 484 or 452. Each changed label has just three old neighbors and none of those neighbors changes.

The turn file uses the first three table rows in order. B places the tip on the indicated edge, checking its label against the full sixth disk. The last two numbers are chart sign and signed half-angle parameter in hundred-millionths. S closes a single fan by the indicated signed unit-sphere root. D turns the first interior vertex about one bridge, then takes the signed root at the second. The two side stars use the [existing exact turns](long_straight_single311.json). Each turn starts from a unit triangle about its axis, so the turn enforces both new distances. Each root enforces the other three distances. The checker repeats the incidence, edge enclosure and separation tests.

| Reflections from 311 or 302 | Affected face pairs by row | Pairs requiring the finer test |
|---|---|---|
| 558 | 11063, 11921, 11921 | 381, 384, 388 |
| 558, 439, 484 | 23058, 23926, 23926 | 535, 538, 542 |
| 558, 439, 452 | 23058, 23926, 23926 | 654, 657, 661 |

The second reflection list starts from the old positions of 314 or 305 with just the single change of 558. The matching lower bounds for the first three rows follow from the [free-tip tests](long_straight_free311.md) on disjoint supports. At 429 the support avoids 439 and 484. The last row follows from the four-change proof.

Run `python3 -BSu long_straight_anytwo429.py` for all 18 constructions. Each placement contains the full fifth disk and the specified additions. The rest of the sixth ring has been discarded. Attainment of the last row and any repeatable extension are open.
