# A forbidden range for the displacement of 567

1 January 2027 · Computer-assisted proof draft for independent audit

[Five remaining supports](long_straight_partners345.md) · [Checker](long_straight_gap567.py) · [Contact witnesses](long_straight_gap567.json)

Fix any [common fifth disk](long_straight_all147.md) with 0 < k ≤ 10⁻⁶. Consider an injective exact unit placement completing **235, 236, 291, 292, 311, 344 and 345**. In a rigid alignment with only seven changed old positions, write D for the Euclidean displacement of vertex 567 in edge lengths. Then

    0 < D < 0.279     or     0.984 < D < 1.173.

In particular any full sixth disk with exactly seven changes satisfies this alternative. For example, one with D = 0.5 would need at least eight changes in that alignment. The restriction is relative to this reference family. It gives no edit limit on a general construction.

## The two possibilities for the old neighbors

Each of the [five supports](long_straight_remaining8.json) has 175 fixed and 567 moving. Exactly one of 346 and 566 stays fixed, so 567 runs on a known circle in either case. Use the positive chart from its reference position with the signed half-angle parameter z. The circle radius is √3/2. Hence D² = 3z²/(1+z²). All bounds below are in [thousandths](long_straight_pair6.md).

| Changed group containing 567 | Fixed axis for 567 | Near range for 1000z | Far range for 1000z |
|---|---|---|---|
| 566, 567 | 175–346 | [−163,15] | [−920,−695] |
| 346, 405, 567 | 175–566 | [−14,20] | [−707,−691] |

The two axes differ. The displacement formula is independent of this choice. The extrema 163, 691 and 920 give the asserted strict bounds by integer comparison. In a continuous family with these hypotheses and a continuous alignment, the displacement cannot pass between the two ranges.

## Moving 566 and 567

Allow all three possible accompanying triples to move at once, as well as 552 and 553. First turn **566** about 175–345. Its circle filter leaves (−,+) [33,38] and the positive chart [−715,143]. Solve 567 from 175, 346 and 566 in that order. The [two-root test](long_straight_swing.py) rejects the negative chart in one interval and [−510,−11] on the positive chart in 20 intervals. The remaining choices are

- [−11,143] with the positive root only. Four terminal intervals eliminate the other root.
- [−715,−510] with the negative root only. Seventeen terminal intervals eliminate the other root.

For each remaining range split into pieces of width at most five. Enclose the specified root and [tighten it by the three unit distances](long_straight_fiveofsix.py). Write u for the unit vector from 175 to 346 and v, w for the unit vectors from 175 to the old and new 567. The signed parameter of 567 is

    z = ((u × v) · w) / (1/2 + v · w).

Indeed the numerator is (3/4) sin θ and the denominator is (3/4)(1 + cos θ) for rotation θ. The denominator stays positive in all 31 near and 41 far pieces. The resulting enclosures fit inside the first row of the table.

## Moving 346, 405 and 567

Allow both possible accompanying pairs to move together, as well as 552 and 553. Turn 567 directly about 175–566. The first filter leaves only the positive chart with [−817,−691] and [−14,129]. Solve 346 from 175, 171 and 567. The tests reject both roots for [−817,−707] and [20,129] in 36 and 334 intervals respectively. The positive root also fails throughout [−707,−691]. This step needs no assumption on 405. Both roots are left open on the near range.

## Positive controls

At the level of the original fifth disk, **both ranges actually occur for both groups**. These are separate controls for the old geometry. They do not include the required new stars.

| Parameter and root choices | Enclosed D², rounded outward | Affected pairs | Overlapping boxes |
|---|---|---:|---:|
| 566 at 100, positive 567 | [0.04094,0.04108] | 2,535 | 70 |
| 566 at −650, negative 567 | [1.08609,1.08671] | 2,535 | 74 |
| 567 at −9, negative 346 and 405 | [0.00024,0.00025] | 4,220 | 76 |
| 567 at −699, negative 346 and 405 | [0.98446,0.98491] | 4,220 | 105 |

For 405 use anchor order 171, 347, 346. In all four examples the checker identifies the abstract disk, verifies that every indicated label moves and checks every pair involving a changed face. In particular the far range cannot be removed solely from the old incidences and separation.

Run `python3 -BS long_straight_gap567.py` with the [disk prerequisites](long_straight_disk5.md). It reconstructs the coordinates and takes the eight-case table as input. The [preceding replay](long_straight_partners345.py) checks that table. The next question is which branches allow the new fans at 291 and 345.
