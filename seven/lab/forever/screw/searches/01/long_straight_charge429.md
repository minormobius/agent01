# A sixth disk requires 15 or 14 changes on the old disk

1 January 2027 · Computer-assisted lower bounds for independent audit

[Local four-change theorem](long_straight_four429.md) · [Verifier](long_straight_charge429.py) · [Integer weights](long_straight_charge429.json) · [Load checker](long_straight_distance303.py)

## Result

Compare any injective, facewise affine exact unit sixth disk in three dimensions with one of the indicated fifth disks at any 0 < k ≤ 10⁻⁶, after any rigid alignment. Count unequal labelled positions among the first 617 only. All sixth-ring positions are free.

| Reference | Previous minimum required | New minimum required |
|---|---:|---:|
| [311](long_straight_relay311.md) | 14 | **15** |
| [302](long_straight_relay311.md) | 12 | **14** |
| [314](long_straight_refit314.md) | 12 | **13** |
| [305](long_straight_refit314.md) | 10 | **12** |

These are lower bounds. The 314 and 305 sheets differ from the first two by exactly two old positions each. Subtract two by the triangle inequality. The argument permits extensive repairs and other fifth disks. It gives no impossibility theorem for the whole tiling.

## A way to drop a position from a requirement

Write X(j) for the indicator of a change at j. A [free fan exclusion](long_straight_free311.md) on a set G gives a requirement that the sum of X on G is at least one. Suppose i belongs to G, and three noncollinear unit neighbors A of i remain fixed. The original point and its reflection through the plane of A exhaust the choices, by subtracting the squared-distance equations. If the reflected placement also has a fan exclusion on H, the sum of X is at least one on

    (G ∪ H ∪ A) minus {i}.

Indeed if every site in this last set is fixed, either choice of i prevents the fan. This combines two alternative tests into one requirement valid under arbitrary simultaneous changes outside that set. In the following cases use the [reflection witnesses](long_straight_single311.md). The reflected fan at 387 needs extra contacts. Both reference families give the same counts.

| Fan | Erased label | Support size | Reflected product visits |
|---|---:|---:|---:|
| 387 | 479 | 20 | 14,276 |
| 504 | 490 | 21 | 25,244 |
| 525 | 558 | 21 | 16,944 |
| 568 | 535 | 22 | 1,192 |

At 429 one can drop **both 558 and 420**. First remove 339, 341 and 559 from the original free fan by dropping the affected contacts and rerunning the cover. Take the union of this shortened support, the [46-label retained-star support](long_straight_refit314.md) and the two triples of anchors 183, 337, 559 and 219, 325, 326. Erase 558 and 420. If every remaining label stays fixed, an unchanged 558 rules out 429 regardless of 420. A changed 558 is forced back to its earlier root. For either root of 420 the simultaneous completion of 333, 334 and 337 then fails. This new requirement needs the retained stars. A full disk supplies them.

## Summing the inequalities

The data use positive keys for original fan supports and −1000−t for the four one-label erasures at t. The two-label erasure is −2429. All these rows require at least one change. Key −429 charges at least three in the [77-label region R](long_straight_three429.md). Key −430 charges at least four in the [109-label region S](long_straight_four429.md).

The checker validates every pin used in the sum. If changing a site requires some site in a pin support to change, a one-change requirement can replace that site by the pin support, taking a set union. The higher-cost requirements never make substitutions. Separate pin inequalities can also be added with nonnegative integer coefficients. For example, if every four of n anchors are affinely independent, moving their common unit neighbor requires at least n−3 of them to move. The search used a floating linear program to propose weights. Only the checked integer inequalities enter the conclusion.

| Sheet | Rows | Distinct pins | Weight of R | Weight of S | Verified sum for W old changes |
|---|---:|---:|---:|---:|---|
| 311 | 347 | 907 | 3,182 | 693 | 10,002 W ≥ 140,174 |
| 302 | 319 | 864 | 2,819 | 251 | 10,002 W ≥ 130,063 |

In the first case 14 changes supply at most 140,028. In the second 13 supply at most 130,026. This proves the two strict improvements.

## Replay

Run the dependencies of the [local theorem](long_straight_four429.md), then

    python3 -BSu long_straight_charge429.py --fine

The command reconstructs both inputs, tests every original free fan with positive controls 409 and 463, repeats the localized triple enumeration and the two 558/420 tests, checks the four reflected fans, and verifies the integer sums. It takes the cost-three and cost-four theorems as separate inputs. The positive controls must survive the exclusion test. Omit `--fine` for 40 fractional bits instead of 44.

The immediate construction question is whether any four old changes can buy the local four stars. A successful local placement would still have to respect the other completed stars and bridges to improve the dense sheets.
