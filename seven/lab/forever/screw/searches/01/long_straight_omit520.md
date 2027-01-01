# The 520–521 repair fails even if both old sites are free

1 January 2027 · Computer-assisted proof draft for independent audit

[Replay](long_straight_omit520.py) · [Nested checker](long_straight_triad334.cpp) · [Three pairs](long_straight_last334.md) · [Two budgets](long_straight_refitfive.md)

**Theorem.** Take either 144-single reference family, 0 < k ≤ 10⁻⁶. Keeping just 47 specified old positions after alignment precludes completing **326, 333 and 334** together. Both 520 and 521 are absent from those 47, and all sixth-ring positions are free. The same obstruction applies throughout the previously allowed 520 turn.

At the seven-change budget from the original placement this reduces the list from **198 to at most 132 supports**. At five changes from the second placement the same two pairs remain near 334. In either case the choices there are **522–523** with either of its two permitted turns or **560–561** with one. The bounds are necessary conditions on these repairs.

## Why the proof survives erasing two sites

Use only old labels in the three axes, centers and surviving contact rows in the [script](long_straight_omit520.py). Delete every row touching the omitted sites. In particular the projected ranges from a fixed 520 and 521 cannot simply be reused. Add the alternative contacts at 334 from the previous proof, including checks of the fan against itself. An edge from the second tip to the final vertex can pierce the first bridge.

The following enclosures use the same signed half-angle charts as the [original triple tests](long_straight_triad334.md). Write U for T−[−0.180,0.100] together with T+[0,0.025].

| Center | First tip | Second tip |
|---|---|---|
| 326 | 420 from 219, whole circle | 510 from 220, T−[−0.200,0.010] |
| 333 | 429 from 187, U | 523 from 188, whole circle |
| 334 | 560 from 186, T−[−0.160,0.410] or T+[−0.880,−0.740] | 429 from 187, U |

After checking each complement, cover every remaining 334 box and both real sphere signs. On the negative first chart rule out the entire projected 333 fan, on the positive first chart the entire projected 326 fan. Local contacts or metric contradictions may terminate either cover earlier. No common choice of tips or last points is left.

| Test | 40-bit leaves | 44-bit leaves |
|---|---:|---:|
| Project 326 | 129 | 129 |
| Project 333 | 491 | 491 |
| Project 334 | 871 | 851 |
| Negative 334 against 333 | 1,111 | 1,111 |
| Positive 334 against 326 | 315 | 315 |

The last two are outer leaves. The finer run used 250,328 and 59,329 inner visits. As a control, turn 520 about 335–185 from 186 on T− at −0.068, then use the negative sphere root for 521 about 185, 336, 520. Both sites move and the old disk remains injective. The verification checks 2,535 affected pairs, including 39 overlapping boxes.

Run `python3 -BSu long_straight_omit520.py --fine` with assertions enabled and a C++20 compiler. Add `--chain` for the earlier bounds. The remaining pairs touch actual axes of the two free fans. The next test is to place the tip on 334–429 first and determine how much of the 334 star is required to exclude the other two.
