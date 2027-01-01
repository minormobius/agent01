# A necessary turn for 656 and the cost of recovering two singles

1 January 2027 · Computer-assisted exclusion for independent audit

[Two reference placements](long_straight_dense429.md) · [Verifier](long_straight_tip656.py) · [Contact lists](long_straight_tip656.json) · [Construction inside the window](long_straight_open656.md)

Take the 313 or 304 placement with all 385 bridges, for any 0 < k ≤ 10⁻⁶. Fix its fifth disk and the full 429 fan. Allow arbitrary changes at all other sixth-ring positions. If 332 and 342 are both complete then the bridge tip 656 over 408–342 from 179 must be on **T− with −0.101 < z < 0.140**. This leaves about 7.63% of the circle since the angle on this chart is π + 2 arctan(z). The open interval is a necessary condition. It need not be sharp.

To retain the labelled complex and add both missing singles **332 and 341** under these assumptions costs at least **six existing sixth-ring positions on 313 and four on 304**, in addition to the new vertices. In particular, both saved positions of 656 fail. The following disjoint groups each require a change. These labels use the indexing after the two singles were removed in the [dense replay](long_straight_dense429.py).

| Reference | Required groups |
|---|---|
| 313 | {656}, {1105}, {1170}, {1321,1322}, {768,835,1242}, {670,736,999} |
| 304 | {656}, {1109}, {1166}, {670,736,999} |

## Projection onto the 656 circle

Use the [two-angle fan verifier](long_straight_triad334.cpp) in mode zero. Each projection allows independent full turns of the two tips unless explicitly restricted. Both signs of the last point are tested wherever real. The driver verifies all contact rows against the faces available at each stage. Fixed extra points occupy unused slots at the start of the 617-point input, dropping all old faces containing those slots first. No slot denotes two different points in a test.

* At 342, turn from 179 about 342–408 and from 178 about 342–464. The first axis runs in reverse relative to the statement, negating its parameter on either chart. In the statement's orientation the fan cover rules out T− [140,1000] and T+ [−1000,728], in thousandths. It uses 425 terminal boxes and only old positions.
* At 332, turn from 188 about 332–522 and from 189 about 332–525. Fix the four new positions of the 429 fan. Enclose 656 as a function of its own turn, with its mandatory triangle 342,408,656. Try the entire 332 fan. When the cover fails, bisect the 656 interval at the integer midpoint in thousandths. T− [−1000,−101] closes in 9 intervals with 8,727 leaves. T+ [728,1000] closes in 4 intervals with 559 leaves. Directly substituting the saved tip instead closes in 162 and 370 leaves, respectively, even without the fan at 342.

These closed exclusions give the stated open range. All counts agree at 40 and 44 fractional bits. The proof allows the two fans to be placed independently in their respective tests. The only shared parameter required by the argument is the position of 656.

## Consequences

Test all 241 closed thousandths of the remaining interval, including its endpoints. Throughout, 656 is separated from its reference position and its squared distance from each of the two saved adjacent inner vertices at 342 and 408 excludes one. All three positions must therefore change.

On 313 there are two further charges. If both inner vertices 1321 and 1322 of 534 stay fixed, the 656 bridge and their triangle at 534 have a strict edge through a face. If 768, 835 and 1242 stay fixed, solve for the new last point at 342 using the centers 342, 656, 768. Both sphere roots whenever real force a piercing, using only old faces, the bridge on 464–465 and the retained edge 465–1242 besides the 342 fan. Each check is independent of the other charge.

Finally suppose 670, 736 and 999 stay fixed. The last point of 339 has to stay on the old root because the reflected root puts edge 338–409 through its triangle with 339 and 999. With that point and the three tips fixed, the full two-angle cover of 341 from 179 about 341–408 and 180 about 341–471 closes in 209 and 420 leaves. This gives the last group, independently of 656.

Run from this directory with assertions enabled.

    python3 -BSu long_straight_tip656.py --fine

Omit `--fine` for 40 fractional bits. These restrictions apply to specified coordinates. They do not exclude another fifth disk or another 429 fan.
