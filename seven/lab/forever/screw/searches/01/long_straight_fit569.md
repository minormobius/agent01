# The four forced moves suffice for 426,567,569

2 January 2027 · Computer-assisted construction for independent audit

[Lower bound](long_straight_triad569.md) · [Unique support](long_straight_runs569.md) · [Turn bound](long_straight_left569.md) · [Construction verifier](long_straight_fit569.py) · [Exact turns](long_straight_fit569.json)

For either [reference fifth disk](long_straight_gain322.md) and every
0 < k ≤ 10⁻⁶, the minimum cost of completing 426,567,569 is **four**
changed old positions. The same minimum holds with all 385 bridge
faces required. The lower bound counts changes after any rigid
alignment among just the 183 positions of the linked proof.
The construction changes exactly four among all 617. It also
preserves the original triangles and positions of star 426.

The only four labels possible in the 183 are **405,346,567,566**.
Their positions can vary. In fact the construction works for every
point of this closed rectangle, independently of k.

    0.0546775 ≤ x ≤ 0.0546975
    0.0119900 ≤ y ≤ 0.0120100

## Construction

1. Turn 566 on T− about 175–345 from 176 with parameter x.
   Turn 567 on T+ about 175–566 from 345 with parameter y.
   The midpoint is (7/128, 3/250). For the second turn write
   a = 566−175, u = 345−175 and use the displacement

       567 − 345 = ( (a−2u)y + 2(a × u) ) y / (1+y²).

   Grouping this small difference before adding 345 keeps the
   interval enclosure tight.
2. Solve the positive 346 root from 175,567,171. Solve the positive
   405 root from 171,346,347. Refine each four times. These turns
   and unit-sphere intersections construct the six affected old
   faces exactly. The sign refers to the cross product of the rays
   toward the last two anchors in the indicated order.
3. Remove only the interiors of the seven completed fans at
   244,291,311,313,344,345,566, keeping the bridges. Apply the
   [ring refit](long_straight_ring329.py) with the same data on
   both disks. B rows turn 12 bridge tips. Rebuild 346,347,405,407,567
   and add 569 with the S and D rows. The integer parameters in the
   data are signed hundred-millionths. All new edges are unit by the
   construction formulas, with strict root-domain checks.

## Verification

The checker bounds every displacement away from zero on the four
old sites and verifies that all other old positions are unchanged.
It matches the resulting incidences to a subset of the sixth disk.
The [all-pairs audit](long_straight_audit145.py) checks separation on
the entire parameter box, using its existing rescaled inner
difference and second-disk varying normal.

| Reference | Vertices | Edges | Faces | Sixth-ring completions | All full stars |
|---|---:|---:|---:|---:|---:|
| 322 | 1,495 | 3,535 | 2,041 | 316 | 548 |
| 317 | 1,485 | 3,510 | 2,026 | 311 | 543 |

| Reference | Pairs | Box overlaps | Fine partitions | Rescaled | Varying |
|---|---:|---:|---:|---:|---:|
| 322 | 2,081,820 | 33,277 | 49,208 | 58 | 0 |
| 317 | 2,051,325 | 32,611 | 48,422 | 58 | 1 |

    python3 -BSu long_straight_fit569.py

This establishes the local optimum for the three targets. Seven
former completions are traded for one new one. Neither disk is a full
sixth ring. In particular 568 is absent, and the [six-change
bound](long_straight_local426.md) for 426,568,569 still applies.
The rectangle gives two independent inputs to vary in subsequent
repairs. A repeatable extension would need to cover the new boundary
and control the interactions among its fans.

## An alternative with six specified stars

Use exactly the same four old positions throughout the rectangle.
A [second recipe](long_straight_exchange569.json) retains
**244,311,566** along with **426,567,569** and all 385 bridges.
The four-change minimum and unique support therefore also hold for
these six targets. The old position and fan of 426 stay fixed.

This time turn 16 bridge tips. In comparison with the first recipe,
regain 244,311,566 and give up 346,347,393,405,407,531,587. The second
recipe leaves the original centers 291,313,344,345 incomplete too.
Its net change relative to the references is a loss of ten stars.

| Reference | Vertices | Edges | Faces | Sixth-ring completions | All full stars |
|---|---:|---:|---:|---:|---:|
| 322 | 1,487 | 3,515 | 2,029 | 312 | 544 |
| 317 | 1,477 | 3,490 | 2,014 | 307 | 539 |

| Reference | Pairs | Box overlaps | Fine partitions | Rescaled | Varying |
|---|---:|---:|---:|---:|---:|
| 322 | 2,057,406 | 33,082 | 48,915 | 58 | 0 |
| 317 | 2,027,091 | 32,417 | 48,130 | 58 | 1 |

    python3 -BSu long_straight_exchange569.py

The [seven individual tests](long_straight_price569.md) show that
291 and 345 must be absent on this whole rectangle. They also
show that 313 and 344 each work alone. Whether either can be
retained with the other targets and all bridges remains open.
