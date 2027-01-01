# A forced displacement at the face 219–326–420

1 January 2027 · Computer-assisted proof draft for independent audit

[Replay](long_straight_omit325.py) · [Tip checker](long_straight_gates.py) · [Fan checker](long_straight_triad334.cpp) · [Eleven triples](long_straight_hinge334.md) · [Lower bounds](long_straight_product523.md)

Take either 144-single reference family, 0 < k ≤ 10⁻⁶. After rigid alignment keep the following 48 old positions fixed.

    63 65 84 85 86 88 89 169 170 182 183 184 185 186 187 188
    189 190 219 220 221 222 231 327 330 331 332 333 334 335 336
    337 338 352 410 428 429 509 512 513 520 521 522 523 558 559 560 561

**Claim.** In an injective exact unit placement completing stars 333, 334 and 337, at least one of 326 and 420 must move by **more than 0.018**. If 326 stays fixed, 420 must move by **more than 0.090**. Both conclusions hold in the maximum coordinate norm of the reference frame and hence also in Euclidean distance. All other old and new positions are free.

For a full sixth disk at the [eight- or six-change bound](long_straight_product523.md), this applies to both remaining local triples that contain 420. For (325,420,517) the stronger 0.090 conclusion applies. For (326,420,510) use 0.018. The [list of eleven](long_straight_hinge334.md) has not been shortened by this test.

## A common turn at 334

Delete all contact rows involving any of 325, 326, 420, 510, 517. In particular the old projection at 334 cannot be assumed. Recompute with only the 48 listed labels, using the [two-chart convention](long_straight_triad334.md). For the first tip of 334 turn across 560 from 186. For the second turn across 429 from 187.

| Projection | Necessary ranges | Leaves |
|---|---|---:|
| 333 | Both original projected intervals | 2,093 |
| 334 | First circle unrestricted, second T−[−0.180,−0.008] | 1,175 |
| 337 | Original alternative between a 428 bridge and a 558 bridge | 12 then 5,539 |

With the second tip in that range and both final signs free, exclude these closed ranges of the first parameter. For each nested test, either the outer box fails locally or a required neighboring fan or bridge is impossible throughout that box.

| First parameter | Test | Outer leaves | Inner visits for 333 |
|---|---|---:|---:|
| T+[0,1] | 334 alone | 3 | |
| T+[−0.740,0] | 334 alone | 107 | |
| T+[−1,−0.740] | 334 against the two bridge alternatives at 337 | 152 | |
| T−[−1,−0.020] | 334 alone | 7 | |
| T−[−0.020,0.393] | 334 against 333 | 38 | 3,203 |
| T−[0.393,0.610] | 334 against 333 | 123 | 18,694 |
| T−[0.610,0.680] | 334 against 333 | 496 | 111,512 |

The 40- and 44-bit runs agree. As T−(1) = T+(−1), the first tip requires **T−(x) with 0.680 < x < 1**. This step never uses positions 326 or 420.

## Restoring one old triangle

Let P be this first tip. The two faces (334,560,P) and (219,326,420) are disjoint in the abstract disk. Check them on the entire closed interval [0.680,1]. Include all six disjoint edge–face tests. Enclose displacements of 420 in a closed cube of radius 0.090 with 326 fixed. Separately enclose both displacements in closed cubes of radius 0.018. Partition each coordinate interval into four equal closed subintervals and add each box to the outward reference enclosures. This also permits displacements inconsistent with the other unit edges.

The [determinant test](long_straight_gates.py) multiplies by the positive denominator 1+x² and bounds each resulting quadratic by its Bernstein coefficients. It accepts a contact forced by strict signs or two contacts which together cover both weak signs of one remaining determinant. An unresolved interval must subdivide or fail. For the single moving vertex the 64 boxes take 194 terminal angle intervals. For the two moving vertices all 4,096 boxes pass on their first interval. Thus in either neighborhood the two faces necessarily meet.

Run `python3 -BSu long_straight_omit325.py --fine` with Python 3.10 or newer, assertions enabled and a C++20 compiler. Omit `--fine` for 40 bits. Add `--chain` for the preceding bounds. The displacement test uses the same high-precision integer scale in both runs.

**Next test.** Rather than maximizing a cube, insert the [actual allowed old angles and signs](long_straight_hinge334.py) for the two triples into the six determinant tests. This couples the 420 motion to the surviving interval at 334. A surviving box would still need the remaining new faces and the other old repairs.
