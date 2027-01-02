# Three stars force six old changes, and 413 alone costs exactly three

2 January 2027 · Computer-assisted proof and construction for independent audit

[Verifier](long_straight_six413.py) · [Integer turn projection](long_straight_six413.cpp) · [Regions and pins](long_straight_six413.json) · [Matching construction](long_straight_attain413.py) · [Previous local argument](long_straight_five413.md)

Fix one of the fifth disks of the [322 or 317 sheets](long_straight_gain322.md), at any 0 < k ≤ 10⁻⁶. After any rigid alignment count changes of labelled old points. Require an injective facewise affine unit placement of the fifth disk with just the indicated stars complete. All other coordinates, including **all** sixth-ring positions, may be placed anew.

| Required stars | Region counted | Minimum required |
|---|---|---:|
| 413 | L, 42 labels | **3**, attained |
| 568 and 569 | R, 58 labels | **3**, lower bound |
| 413, 568 and 569 | L ∪ R, 93 labels | **6**, lower bound |

The regions overlap at **93, 203, 204, 205, 206, 311, 312**. The six-change proof checks the union directly. No completion at 532 or 533 is required. These results transfer to 311, 302, 314 and 305 because all positions used for the bounds agree on the corresponding fifth disks. The construction was checked on the earlier and latest references.

## Three old pairs can be left free

Each row gives a requirement of one change *outside* the named pair. Fix the other old sites in the row's support. The two sites a,b of that pair have incident faces oja, oab and okb. Turn a about o–j from its reference position, then take both unit sphere roots for b with centers o,a,k in that order. The two signs of the [circle chart](long_straight_free311.md) cover the full circle. The zero turn is allowed.

| a,b | o,j,k | Fan tested | Support outside pair | Allowed positive root | Allowed negative root |
|---|---|---:|---:|---|---|
| 534,535 | 207,313,314 | 569 | 45 | [−77,103] | [−77,5] |
| 569,568 | 176,345,344 | 569 | 37 | [−52,2] | none |
| 434,435 | 107,292,293 | 413 | 24 | [−344,195] | none |

All remaining angles lie on the positive chart in units of **1/2048**. These are necessary enclosures. Take the labels in PROJECTION together with the old labels of the fan contacts and its defining two faces, then delete a,b to get the support. At 413 omit tests using 532,533,551 as before. At 569 use the full original list.

First discard old angle intervals using only old faces on the indicated labels and the pair itself. Split the two signed halves of each chart until excluded or of width 1/2048. A node is discarded only by a checked crossing of the first triangle, an impossible sphere distance, or exclusion of **both** roots. An unresolved root retains its whole interval. The turn is evaluated afresh from the reference point on each node. The [integer enclosures](long_straight_refine.hpp) and paired determinant sign test are the same as for the [original free fans](long_straight_free311.md).

Next run the full three-angle fan test on enclosing boxes for the old coordinates. For 534 and 434 no test uses the second point. Enclose the entire remaining interval on either side of zero, using the wider range for 534. For 569 reconstruct the positive root for 568 separately over each surviving grid interval. The fan is impossible in every case.

| a | Old leaves discarded | Intervals retained | Fan boxes at input | Product visits |
|---|---:|---:|---:|---:|
| 534 | 53 | 180 | 2 | 6676 |
| 569 | 50 | 54 | 54 | 232948 |
| 434 | 24 | 539 | 2 | 134766 |

## Counting changes and classifying equality

Use three requirements at 413. Take the [shortened 413 fan and its two-site erasure](long_straight_five413.md), then the new 434 turn above. For the right side take the earlier 569 requirement omitting 532 and 533, the full 568 fan, its version releasing 535, and the two remaining turns above. For the release, unchanged 207,314,534 force either the original 535 or its reflection. The 568 test closes in 1526 and 1192 product visits respectively.

Use four-neighbor and forbidden-reflection implications as in the previous proof, plus its dot product test when 313 changes. Restrict to implications wholly supported inside the region being counted. Branch on a pending requirement and partition solutions by the first of its remaining labels chosen. The last pass adds 19 labels to the union. These must stay fixed at budget six since six changes already lie in the union.

| Region size | Budget | Implications | Calls | Surviving sets |
|---:|---:|---:|---:|---:|
| 42 | 2 | 172 | 70 | 0 |
| 58 | 2 | 324 | 154 | 0 |
| 93 | 5 | 647 | 4756 | 0 |
| 112 | 6 | 795 | 4400 | 35 |

At exactly six changes inside the 112 labels, the survivors of this screen consist of one triple from each column in **all 35 combinations**. The [subsequent geometric proof](long_straight_seven413.md) eliminates all 35.

| A at 413 | B at 568 and 569 |
|---|---|
| 291,292,385 | 313,415,534 |
| 291,385,551 | 313,534,535 |
| 292,385,434 | 314,534,535 |
| 304,413,541 | 343,407,465 |
| 305,413,542 | 344,407,568 |
| | 345,566,569 |
| | 534,572,573 |

## Attaining the lower bound at 413

On the bare fifth disk turn 305 about 198–199 from the original 305 on T− at −0.71526772. Take the negative roots for 413 from 198,305,304 and for 542 from 199,305,543. These operations preserve every incident unit edge. The three displacements have strictly positive lower bounds.

Add a bridge from 198 about 304–413 on T+ at 0.02754729 and another from 198 about 413–305 on T− at −0.20162996. Call them 617 and 618. Turn from 305 about 413–618 on T+ at 0.97443532 to get 619. Use the positive root about 413,619,617 for 620. The resulting subcomplex has 621 vertices, 1472 edges, 852 triangles and 233 full stars. The checker verifies the incidences, all unit edge enclosures and all 8465 affected face pairs on each disk. Of these 227 require detailed separation tests.

This proves sharpness for 413 alone. This construction starts fresh at ring six. It does not retain the previous bridge ring. The remaining construction problem here is to fit a B triple with the two adjacent fans sharing a bridge, then combine it with an A triple.

## Replay

Run with assertions enabled. The first command checks the lower bounds and the two positive controls. Use the flag for 44 fractional bits, or omit it for 40. The second checks the matching construction.

    python3 -BSu long_straight_six413.py --fine
    python3 -BSu long_straight_attain413.py
