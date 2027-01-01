# Nine triples remain at equality and 420 must stay fixed

1 January 2027 · Computer-assisted proof draft for independent audit

[Replay](long_straight_bridge325.py) · [Integer checker](long_straight_hinge334.cpp) · [Forced bridge](long_straight_omit325.md) · [Previous eleven](long_straight_hinge334.md) · [Lower bounds](long_straight_product523.md)

**Result.** Suppose an injective facewise affine exact unit sixth disk attains the lower bound of **eight old changes from the original 144 or six from the second 144**, after rigid alignment for 0 < k ≤ 10⁻⁶. Allow the entire sixth layer to be rebuilt. Exactly three positions in the 91-label set near 334 change. There are now at most **nine** possible triples there. None contains 420 or 326.

| Local support | Sphere sign choices | Closed intervals covering the old parameter |
|---|---:|---:|
| 330,410,509 | 3 | 5 |
| 333,429,523 | 2 | 2 |
| 334,429,560 | 1 | 1 |
| 335,520,561 | 1 | 1 |
| 336,428,521 | 2 | 3 |
| 337,428,558 | 2 | 2 |
| 510,511,558 | 1 | 1 |
| 512,513,558 | 1 | 2 |
| 558,560,561 | 1 | 1 |
| **Total** | **14** | **18** |

The parameters are given in the [connected](long_straight_hinge334.md) and [detached](long_straight_reverse513.md) tables. These counts concern only the three old positions. Other repairs and all new fans have separate unknowns. No surviving interval is asserted feasible for the full sixth disk.

## Excluding both triples through 420

The [48 fixed labels](long_straight_omit325.md) exclude all positions of the new 334–560 tip P except T−(x) from 186 with 0.680 < x < 1. Neither triple changes any of the 48. The old face **219–326–420** and the new face **334–560–P** have disjoint labels. The key is that the old face, even when allowed to move, must clear at least one position of P.

* For (325,420,517) rotate 325 about 219–218 from 86, recover 420 about 219,326,325 and 517 about 218,516,325.
* For (326,420,510) rotate 326 about 219–220 from 85, recover 420 about 219,325,326 and 510 about 220,511,326.

Use all old faces within the 91 labels plus the additional fixed label numbered 91. The [equality argument](long_straight_support334.md) places this additional label outside both possible sets of remaining changes. Its old face 90–91–211 matters for the positive chart near zero at 325.

Start both old charts from scratch, sweep the whole circle and take all four sign pairs. The old checker is given **no allowed bands**. Besides old contradictions it may now exclude a sign pair by holding the old interval enclosures fixed and covering the full closed interval [0.680,1] for P. The inner test uses all six edge–face combinations of the stated triangles. Its lower endpoint rounds down. Failure of the inner cover asks for more outer subdivision. Reaching a limit without an exclusion fails the proof.

| Center | Outer leaves | Successful bridge tests | Inner visits |
|---:|---:|---:|---:|
| 325 | 34 | 31 | 237 |
| 326 | 53 | 59 | 366 |

The 40- and 44-bit runs agree. The middle count includes individual sign tests, including those before a subsequent split for another sign. As controls the original old examples at 325 and 326 still pass, checking 4,220 affected face pairs each with 51 and 84 overlapping boxes respectively. Thus moving these triples can preserve the old disk. The obstruction comes when the required new bridge is included.

Run `python3 -BSu long_straight_bridge325.py --fine` with Python 3.10 or newer, assertions enabled and a C++20 compiler. Omit `--fine` for 40 bits. The default replay includes the 48-label projection and the two old controls. Add `--chain` for the prior bounds and support enumeration.

## First reduction on 510, 511, 558

Here 326 and 420 stay fixed. Reflect 558 through 183,337,559. The [old turn at 510](long_straight_reverse513.md) requires T+[0.066,0.258]. The [new projection](long_straight_tip510.py) erases both 510 and 511 altogether. It uses 45 labels after reflection. Let U be T−[−0.300,0.100] together with T+[0,0.025].

* At 333 the first tip must lie in U. Leave the second tip free. This takes 181 leaves.
* At 334 the first tip must lie in T−[−0.160,0.410] or T+[−0.880,−0.740]. The second tip must lie in U. This takes 425 leaves.
* The entire negative first chart at 334 fails against the projected 333 fan, in 267 outer leaves and 44,416 inner visits. Hence the 334 first tip across 560 from 186 requires **T+[−0.880,−0.740]**.

The two grids agree. Run `python3 -BSu long_straight_tip510.py --fine` to replay this last step. Next couple this restricted 334 fan to the 326 fan, whose second axis moves with 510. The 326 first tip alone did not give a narrow projection in preliminary checks. This remains one of the nine cases.
