# Ten exclusions with both bridge endpoints moving

2 January 2027 · Computer-assisted reduction for independent audit

[Starting 113](long_straight_force535.md) · [Index key](long_straight_fivesets426.json) · [Verifier](long_straight_release426.py) · [Endpoint proof](long_straight_five426.md)

Keep the two reference families, parameter range 0 < k ≤ 10⁻⁶ and
the requirement of exactly five changes in the entire fifth disk after
rigid alignment. An injective unit placement completing 426,568,569
has at most 103 remaining candidate sets. This step rules out ten
attempts that move both ends of the bridge 568–569.

The old endpoint solver turns t about 176–r and d about 176–t.
Then it solves for a and b on both sphere branches, keeping every
unresolved cell. Finally it covers the fan at t, forgetting a and b.
The index in the second column below is in the earlier list of 27
four-site sets. The first column uses the current list of 289.

| Indices | Four-site case | Extra labels omitted together | Fan | Cells | Bands | Visits |
|---|---:|---|---:|---:|---:|---:|
| 180,190,193,198,202 | 12 | 405,535,537,544,603 | 569 | 703 | 196 | 2684542 |
| 206,221,227,232 | 15 | 405,537,544,603 | 568 | 988 | 329 | 2267152 |
| 217 | 15 | none, reflect 535 | 568 | 988 | 319 | 1587328 |

In each of the first two rows delete all old faces incident to an
omitted label from the fixed core. Check that the remaining tests and
the fan contacts avoid every omission. In the last row the 568 fan
uses 535. Since 535 changes and 207,314,534 remain fixed, it must be
the other sphere intersection, the reflection across their plane.
Enclose it by three refinements and use it throughout both tests.

All old projections retain the angular cell of the reference endpoints,
a control on the charts and the retained list. For 217 this control
concerns only the two angles. It says nothing about whether the
reflected old disk is realizable. Every final fan test closes.

    python3 -BSu long_straight_release426.py --fine

The two grids give the same counts. Omit the flag to use 40 fractional
bits. The [preceding list](long_straight_pivots426.json) and the five
exclusions of the starting result are inputs. The next question is how
many single and paired turns survive similar omissions.
