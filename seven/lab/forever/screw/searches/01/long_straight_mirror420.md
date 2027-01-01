# Thirteen triples remain at equality

1 January 2027 · Computer-assisted proof draft for independent audit

[Replay](long_straight_mirror420.py) · [337 contacts](long_straight_mirror420.json) · [Two-fan product](long_straight_product523.cpp) · [Previous fourteen](long_straight_mirror558.md) · [Lower bounds](long_straight_product523.md)

For a complete sixth disk at **eight old changes from the original 144 or six from the second 144**, the three changes in the 91-label set near 334 now have at most thirteen possible supports. The comparison is after any rigid alignment and allows every new position to move. It applies to the two reference families for 0 < k ≤ 10⁻⁶.

| Type | Remaining triples |
|---|---|
| A center and two neighbors | (325,420,517), (326,420,510), (330,410,509), (333,429,523), (334,429,560), (335,520,561), (336,428,521), (337,428,558) |
| Reflection at 420 plus a pair | (420,520,521), (420,560,561) |
| Reflection at 558 plus a pair | (510,511,558), (512,513,558), (558,560,561) |

These represent at most **42 one-parameter families** of local old positions, using the [recipe reduction](long_straight_support334.md). This leaves open whether any of them works. A bound at equality places no such restriction on a sufficiently different fifth disk.

## Why 420, 522, 523 fails

Reflect 420 across its three fixed anchors 219, 325, 326. Erase both other positions and turn 523 around 333–188 from 187. Recompute the old contacts with both signs for 522 about 188, 332, 523. The full-circle test takes 43 leaves and tightens the lower endpoint of the negative-root branch from −0.180 to −0.170. Both old branches occur. At T−(−0.520) with positive root and T−(−0.110) with negative root, all three sites move and the old disk passes all 4,220 affected face pairs with 110 and 113 overlapping boxes.

The 337 fan rules out one end of each interval. Both of its tips range over their entire circles, with both possible final signs. The other ends require three stars together. Each row uses overlapping closed intervals at the split.

| Root for 522 | 337 alone | Leaves | Joint 326, 333, 334 | Old turn boxes for products |
|---|---|---:|---|---:|
| Positive | [−0.505,−0.460] | 10,633 | [−0.560,−0.505] | 10 |
| Negative | [−0.015,0.095] | 17,160 | [−0.170,−0.015] | 14 |

As in the [523 proof](long_straight_product523.md), enclose the old coordinates separately on intervals of width 0.0001, then take hulls. Over each whole root band reproject all three fans. The 333 and 334 ranges are the same as in that proof. At 326 the reflection requires a second first-tip chart. Use T+[0,0.180] or T−[−0.420,−0.320] for the first tip and T−[−0.060,0.010] or T−[−0.470,−0.385] for the second.

**Chart split.** If 326 and 334 both use positive first charts, their joint nested cover excludes the pair. If either uses its negative first chart, that fan must coexist with 333. Two separate product covers exclude both alternatives on each remaining old turn box. The product checker now also accepts `--326` to substitute the 326 axes for the 334 axes in the first factor. Its second factor is always 333. All groups of contact rows are checked against the faces in that particular test.

| Root for 522 | Projection leaves at 326, 333, 334 | Both positive, outer leaves | 326 × 333 product leaves | 334 × 333 product leaves |
|---|---|---:|---:|---:|
| Positive | 1,478 / 409 / 1,052 | 59 | 5,881 | 50,723 |
| Negative | 1,478 / 631 / 645 | 34 | 19,515 | 39,987 |

The 40- and 44-bit runs agree on all counts. Together the products have 116,106 leaves and 229,620 visits from 2,592 initial boxes. Run `python3 -BSu long_straight_mirror420.py --fine` with assertions enabled, Python 3.10 or newer and a C++20 compiler. Add `--chain` to include earlier bounds.

## Next obstacle

Try 420, 520, 521. An exploratory replay still permits T−[−0.150,−0.025] at 520 with negative root for 521. At 520 near −0.068 the 326 projection used here no longer closes. Test 337 against the positive chart at 334 directly, and keep the 333 test for the negative chart. A trial with the whole 337 domain exhausted its 300,000-visit budget near first parameter +0.705. Preproject that fan or increase its separate lookahead before splitting the 334 factor.
