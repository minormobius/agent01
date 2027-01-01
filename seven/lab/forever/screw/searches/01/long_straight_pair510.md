# Eight possible local supports remain at the sixth-disk lower bounds

1 January 2027 · Computer-assisted proof draft for audit

[Replay](long_straight_pair510.py) · [Product checker](long_straight_product523.cpp) · [Earlier nine](long_straight_bridge325.md) · [Positive control with 145 singles](long_straight_return334.md)

**Claim.** Suppose a full sixth disk attains eight old changes from the original 144 family or six from the second 144, under the [same hypotheses](long_straight_product523.md). Of the nine possible supports for the three changes in the 91 labels near 334, **510,511,558 is impossible**. For **512,513,558** the T− parameter for 512 must be in [−0.821,−0.723] or (0.077,0.079]. The other seven supports keep the previous restrictions. This leaves at most eight supports, thirteen sphere sign choices and seventeen old parameter bands.

## Project without either pair

In both cases reflect 558 through 183,337,559. Erase the positions of 510,511,512 and 513 simultaneously and remove every contact using any of them. The [projection](long_straight_tip510.py) now uses just 42 labels after reflection. As before, let U be T−[−0.300,0.100] together with T+[0,0.025].

1. At 333 the first tip requires U, with no restriction imposed on its second tip. This takes 181 leaves.
2. At 334 the first tip requires T−[−0.160,0.410] or T+[−0.880,−0.740] and the second tip requires U. This takes 425 leaves.
3. Against the projected 333 fan the entire negative first chart at 334 fails in 276 outer leaves and 48,766 inner visits. Thus only the positive first chart remains.

## Restore the correct pair and test both 326 circles

Use the [old turn restrictions](long_straight_reverse513.md). For 510 turn on T+ about 326–220 from 219 and take the negative root for 511 about 220,327,510. For 512 turn on T− about 327–221 from 220 and take the positive root for 513 about 221,328,512. Only the indicated pair is recomputed in each case. The other pair stays at its reference coordinates. For each interval below, take coordinate hulls of the two recomputed positions over closed steps of 0.0001.

Test the entire positive-chart remainder at 334 against the **full product of the two circles at 326** including both final sphere signs. The second 326 axis uses the enclosure for 510 when that position varies. The product logic is the [earlier one](long_straight_product523.md), with 326 now in the second slot. The slot is carried through every child split. Look ahead five single-fan splits at 334 and ten at 326. Each old interval gives 48 product roots.

| Old label | Cut points in thousandths | Single-fan nodes | Local leaves | Cross leaves | Visits |
|---|---|---:|---:|---:|---:|
| 510 | 66, 90, 120, 150, 180, 220, 258 | 37,170 | 3,120 | 4,473 | 14,898 |
| 512 | 8, 30, 55, 65, 70, 75, 76, 77 | 15,589 | 1,076 | 618 | 3,052 |

Both grids agree. As a control against false exclusion, insert the [known old repair](long_straight_eightattained.md) with 512 at −0.77. Enclose the 334 tips in T+[−0.863,−0.862] and T−[−0.153,−0.152], and both 326 tips in T−[0,0.001]. The product stays unresolved on both grids, as required by the verified joint placement.

Run `python3 -BSu long_straight_pair510.py --fine` here with assertions enabled and a C++20 compiler. Omit `--fine` for 40 bits. Add `--chain` for earlier reductions. The short positive-parameter tail at 512 remains open. The long negative-parameter band now gives the [two 145-single constructions](long_straight_return334.md), so excluding this support for a complete disk would require further demands.
