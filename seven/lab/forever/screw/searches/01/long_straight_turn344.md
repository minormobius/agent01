# At least seven old positions must change

1 January 2027 · Computer-assisted proof draft for independent audit

[Last case](long_straight_turn344.py) · [Turn at 345](long_straight_turn345.py) · [Omitting 346](long_straight_drop346.py) · [Previous three choices](long_straight_turn531.md)

**Theorem.** Fix any [common fifth disk](long_straight_all147.md), 0 < k ≤ 10⁻⁶. Every injective facewise affine unit placement of the fifth disk together with the six full stars **235, 236, 291, 311, 344, 345** differs at **at least seven of the 617 old labeled positions**, after any rigid alignment. All inner positions may move and the new positions are arbitrary. The same lower bound holds with 292 also required and for a full sixth disk.

For the six stars, even with all 385 bridges required, the minimum is now between **7 and [12](long_straight_sixrim.md)**. That upper bound does not include 292. No limit on how many old positions a general placement can change is known. This is a local repair theorem for one family.

## The last three choices

With at most six changes the previous reduction requires 552/553 and one of the rows below. The last column gives the size of a set of fixed old labels sufficient for a contradiction. Each checker prints its set and verifies that it avoids all six changes.

| Other four changes | Required stars used here | Fixed labels |
|---|---|---:|
| 345, 566, 568, 569 | 311 and 344 | 44 |
| 346, 405, 566, 567 | 311 and 344 | 39 |
| 344, 407, 568, 569 | 291 and 345 | 58 |

### Two turns about 176

The first and third rows share a calculation. Two old unit rays a and b at 176 turn about their respective fixed axes in the [circle charts](long_straight_pair6.md). Their common neighbor must have unit ray

    (a + b ± (a × b) sqrt((2 + 4q)/(1 − q))) / (2(1 + q)),    q = a · b.

Indeed its dot products with a and b both equal 1/2. The projection onto their span is fixed and the unit equation gives the normal component. The checker intersects three bounds for q, using both squared sum and squared difference. It rejects q < −1/2, includes the double root at equality, and subdivides if the upper bound reaches 1. The two old triangles can also intersect before the common neighbor is placed. The shared routine checks this first. Every terminal box must give an exclusion. The signed parameters below are in thousandths.

### 345 can turn

Use the [contact lists](long_straight_turn345.json) to enclose 345 on chart + about 176–175 in [−120,8]. The four arcs for 568 about 176–344 are the same as in the [earlier turn](long_straight_turn568.md). Solve for 569 over the full product with the following three pieces.

| 568 arc | Direct old crossings | Both roots excluded |
|---|---:|---:|
| (−,−,138–235) | 103 | 2,827 |
| (−,+,507–510) | 0 | 77 |
| (+,−,14–38) | 0 | 349 |

The remaining turn of 568 is in [−14,69] on chart +. The [moving bridge argument](long_straight_turn568.py) from this point uses neither 345 nor 569. Its 46,920 ordinary box visits and six rescaled bands force 344–407 onto (−,−,166–700). Either remaining 311–531 arc must cut that bridge.

### 346 can turn

Remove all witnesses using 346, 405, 566 or 567. With the [new contacts](long_straight_drop346.json), the 311–531 arc (+,+,68–73) can grow as far as 614 and 311–532 acquires a large additional arc. Nevertheless 551 joint contact rectangles exclude both middle arcs at 311–531. At 344 the second bridge now also admits (−,+,777–1000) and (+,−,466–1000) through the first filter. The joint test takes 163 contact and ten infeasible rectangles, plus 7 and 21 rescaled leaves. The final conflict with 311 takes ten and five rectangles.

### 344 can turn

Return to the other collision, between 291–385 and 345–569. The [new filter](long_straight_turn344.json) places 344 on chart + about 176–177 in [−266,6] or [728,731]. The old 569 lies in [−79,4] on chart + about 176–345. Solve for 568 on the product with the 569 range [−79,−36]. The two 344 ranges take 402 and 33 leaves respectively, excluding both roots.

On the remaining [−36,4] the second bridge at 345 has only (−,−,0–60), (−,+,0–150) and (+,+,0–110) available. Check this on eleven bands without the contacts using 344 or 407. The first bridge keeps its original domain. The 291–385 projection is (−,−,322–372) and uses none of the moving labels.

The [integer kernel](long_straight_turn569.cpp) covers the resulting 27 boxes in 264,903 visits. It rejects 3 leaves by distance, 1,166 by contact throughout the projected 291 arc, and 131,296 by crossings for both remaining roots. The same counts hold on the 2⁻⁴⁰ and 2⁻⁴⁴ grids, the latter with signed overflow trapping. The cover leaves no escape through the last quartet.

## Replay

Run `python3 -BS long_straight_turn344.py` with the [disk prerequisites](long_straight_disk5.md) and a C++20 compiler for the cumulative reduction. The three new local exclusions can be replayed separately.

```sh
python3 -BS - <<'PY'
from long_straight_turn344 import together, complete, repair, start, force344
from long_straight_turn345 import conflict568, constrain345
from long_straight_drop346 import force346
q, g = together(*complete(*repair(*start())))
conflict568(q, g, constrain345)
force346(q, g)
force344(q, g)
force344(q, g, fine=True)
PY
```

The next question is whether a seven-position repair exists. The last case illustrates why a search should check both pairs of stars even when only one of their centers moves.
