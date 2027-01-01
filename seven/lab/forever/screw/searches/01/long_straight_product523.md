# A complete sixth disk requires at least eight or six old changes

1 January 2027 · Computer-assisted proof draft for independent audit

[Replay](long_straight_product523.py) · [Product checker](long_straight_product523.cpp) · [Contacts](long_straight_product523.json) · [Last pair](long_straight_link334.md) · [Disjoint budgets](long_straight_refitfive.md)

**Theorem.** Compare an injective facewise affine exact unit sixth disk with a member of either 144-single reference family, 0 < k ≤ 10⁻⁶. Count changes among the 617 labelled fifth-disk vertices after any rigid alignment. All sixth-ring vertices are free.

| Reference | Earlier lower bound | New lower bound |
|---|---:|---:|
| [Original 144](long_straight_pivot375.md) | 7 | **8** |
| [Second 144](long_straight_return239.md) | 5 | **6** |

The new local assertion only needs **326, 333, 334 and 337** complete. At least **three** old labels must change in the [91-label set](long_straight_last334.md), even if all remaining old positions are free. This eliminates the last 66 seven-move supports from the original disk. The bounds leave open how far either family can grow with more changes and whether a different fifth disk extends indefinitely.

## Proof

The two reference families agree on these 91 labels. By the [previous reduction](long_straight_link334.md), two or fewer changes inside the set force exactly 522 and 523 to change. Erase those coordinates. Turn 523 about 333–188 from 187 and recover 522 from the unit spheres about 188, 332, 523 in that order. Only two T− bands remain.

| 523 parameter | Sign for 522 | Subintervals used for the product |
|---|---:|---:|
| [−0.560,−0.460] | + | 11 |
| [−0.180,0.095] | − | 13 |

For each closed interval of width 0.0001 evaluate both moving positions with outward arithmetic. Take coordinate hulls for each subinterval and for the whole band. This permits uncorrelated positions and only enlarges the test region. Both signs occur on injective old disks. The controls at −0.520 and −0.110 each check 2,535 affected pairs, including 89 and 92 overlapping boxes respectively.

Use the [fan parameterization](long_straight_triad334.md) and its two signed charts. With the whole band enclosed, project each fan by excluding the complement of the following necessary ranges. Let U be T−[−b,0.100] together with T+[0,0.025], with b = 0.600 for the first band and 0.300 for the second.

| Center | First tip | Second tip |
|---|---|---|
| 326 | T+[0,0.060] | T−[−0.060,0.010] |
| 333 | U | whole circle |
| 334 | T−[−0.160,0.410] or T+[−0.880,−0.740] | U |

For the **positive first chart** at 334 use the [nested checker](long_straight_triad334.cpp) against the entire projected 326 fan. No subintervals of the old turn are needed in this step. All counts are terminal boxes, with the last column counting outer leaves.

| Sign for 522 | 326 | 333 | 334 | Positive against 326 |
|---|---:|---:|---:|---:|
| + | 790 | 409 | 1,094 | 58 |
| − | 790 | 639 | 689 | 43 |

For the **negative first chart** at 334 use the projected 333 fan and the subintervals of the old turn. Each factor in this product is a tree of two tip angles. A node stores the two tip enclosures and every surviving enclosure of the final point. Test both sphere signs. If the formula is unresolved, use the coordinate cube of radius one about the center for their union. Only a metric contradiction or a contact independent of the other fan can remove a sign at this stage. A single-fan box may also be removed if **both** its children have been removed. Looking ahead five splits speeds up this test.

To discard a product with both factors still present, certify a contact for every pair of surviving final enclosures. This never deletes a node in either single-fan tree. Otherwise bisect the widest angle among the four, requiring both products to pass. The checker fails on reaching a limit without an exclusion. It restores the tips and their factored determinant data together before every cross-fan test. The Python verifier checks the labels of every edge and triangle against the faces present at the appropriate stage.

| Sign for 522 | Single-fan nodes built | Product leaves from one fan | Product leaves from crossing | Product visits |
|---|---:|---:|---:|---:|
| + | 69,342 | 46,435 | 26,602 | 145,282 |
| − | 40,634 | 17,185 | 21,992 | 77,418 |

The 40- and 44-bit grids agree on these counts. In each run the product has 1,728 roots and 112,214 terminal boxes. The binary tree identity gives 222,700 visits. As a separate check on false exclusions, allowing the positive first chart in the product checker and presenting the known compatible 333 and 334 angles from the [first pair control](long_straight_triad334.py), rounded out to thousandths, left an unresolved box on both grids.

Thus no 522–523 repair suffices. Add the independent [five changes](long_straight_fiveattained.md) on the original disk or [three changes](long_straight_refitfive.md) on the second. The disjointness tests are in the latter verifier. This proves the bounds.

Run `python3 -BSu long_straight_product523.py --fine` with assertions enabled and a C++20 compiler. Omit `--fine` for 40 bits. Add `--chain` to include the previous bounds. The next question is whether three changes in the 91 can suffice, beginning with supports consistent with the old unit constraints and their forced reflections.
