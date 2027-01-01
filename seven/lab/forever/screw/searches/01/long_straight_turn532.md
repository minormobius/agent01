# Five candidate repairs, two with 344 through 346 fixed

1 January 2027 · Computer-assisted proof draft for independent audit

[Replay](long_straight_turn532.py) · [Contacts](long_straight_turn532.json) · [Previous six choices](long_straight_turn568.md) · [Unique two-site repair](long_straight_only552.md)

Consider the [common fifth disk](long_straight_all147.md), 0 < k ≤ 10⁻⁶. Compare its labeled old positions after any rigid alignment, with all new positions free. Completing **235, 236, 291, 292, 311, 344 and 345** in an injective unit placement changing at most six old positions requires exactly six changes. They must be **552 and 553** plus one of the following rows.

| Four additional changes | Moving site among 344, 345, 346 |
|---|---|
| 530, 531, 566, 567 | none |
| 532, 533, 568, 569 | none |
| 344, 407, 568, 569 | 344 |
| 345, 566, 568, 569 | 345 |
| 346, 405, 566, 567 | 346 |

Thus if 344 through 346 stay put, only the first two choices remain. If the requirement at 292 is dropped, add (292,385,530,531) with 552 and 553. The table records necessary choices of labels. Whether any of them works is open.

## New local obstruction

For **311 and 344 alone** to close, at least one of these 34 old positions must change.

    50 59 60 64 93 94 171 175 176 177 178 179 180 203 204 205 206
    207 310 311 312 313 343 344 345 346 407 415 465 530 531 534 568 569

This eliminates both (532,533,566,567) and (292,385,532,533) with the common pair. The second quartet applied only to the problem omitting 292.

### Turning 532

Using the [usual charts](long_straight_pair6.md) in thousandths, rotate 532 about 205–311. Filter its trial triangle against reference faces omitting both 532 and 533. The thirteen leaves retain only chart + with signed parameter in [−28,268] or [−489,−421]. With 533 constrained by 205, 312 and the new 532, the [adjacent-site check](long_straight_swing.py) with paired signs excludes [−489,−421] and [26,268] in 60 and 25 leaves respectively. The original position remains possible.

At 311 the bridge on 311–531 is filtered without using 532 or 533. To exclude its short (+,+,0–73) arc, partition the remaining motion of 532 as below. On 311–532, only the indicated negative chart and (+,+,0–47) survive the filters. The last two columns count contact rectangles excluding both last-point roots when the first arm is in its short arc.

| Turn of 532 | Range on (−,−) | Negative chart | Positive chart |
|---|---|---:|---:|
| −28 to −14 | 65–790 | 107 | 2 |
| −14 to 0 | 545–780 | 34 | 2 |
| 0 to 14 | 645–770 | 13 | 2 |
| 14 to 26 | 635–755 | 10 | 1 |

Thus 311–531 must use (−,−,328–1000) or (+,+,728–1000). This projection needs just 27 fixed labels and uses none of 566 through 569.

### Discarding 532 and 533 at 344

Drop every joint crossing witness using either moving label. The first bridge on 344–568 has two possible arcs. For the negative chart, 112 contact rectangles suffice to force 344–407 onto (−,−,166–700). For the positive chart the same projection takes 74 contact and four infeasible rectangles, plus 59 and 65 leaves of the [rescaled corner](long_straight_corner344.py). Against this projection, the two remaining 311–531 arcs force a crossing in ten and five rectangles.

Run `python3 -BS long_straight_turn532.py` with the [disk prerequisites](long_straight_disk5.md) and a C++20 compiler. The new step uses Python integer intervals only.

The most direct next test is (532,533,568,569). The new 311 projection survives that whole quartet. The [moving 568 argument](long_straight_turn568.py) still uses 532 and 533 to restrict 569 and to exclude some rectangles at 344. Those contacts must be replaced or followed through the motion. The two exclusions cannot simply be combined.
