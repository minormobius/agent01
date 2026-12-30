# Exactly 86 and exactly 87 on two ninth bands

30 December 2026 · [Replay](long_straight86.py) · [Guide changes and certificates](long_straight86.json) · [Previous placements](long_straight84.md)

The sector below 123 and 124 reaches **87 simultaneous stars among the 89 children**, with all 90 edge triangles and all rows of 2, 5, 13 and 34 still complete. The last two gaps are adjacent in rim order. Both are individually impossible on this ninth band. The [continuations from band eight](long_straight87.md) show how the choice of band nine affects them.

| State | Gaps | Full | Vertices | Faces | Tenth-band faces |
|---|---|---:|---:|---:|---:|
| joint | 5798, 3589, 5809 | 86 | 679 | 914 | 318 |
| further | 3589, 5809 | 87 | 680 | 916 | 320 |

Each representative includes 402 faces of the repeated base. Counts are on one side at one chosen height. Starting from **open** in the previous test, the joint state changes guides at 1368 and 2214 in band eight and eight guides in band nine. It recovers 5799 with 3582 and 3583 still complete. From joint to further, guide 845 in band seven, five guides in band eight and eighteen in band nine change. Both steps also refit the tenth band. The second step first fit the three stars 3582, 5798 and 5799 against the earlier rows, then restored the other stars. Changing 845 was sufficient in this refit together with the later changes. Its necessity is unknown.

## Exclusions after deleting the outer band

Keep the first eight bands, retain the indicated subset of band nine and remove band ten completely. For each of the last two centers the checker uses separate certificates on the two geometries. All interior starred rows were verified before deleting faces for these tests. The [fan tests](long_free.md) allow any choices of the new tips subject to unit lengths and injectivity. The coordinate tolerances are per old coordinate, assuming the old unit constraints.

| Center | State | Retained ninth-band faces | Ninth-band positions actually read for the local tests | Terminal cells | Tolerance |
|---|---|---:|---|---:|---:|
| 5798 | joint | 121 | whole interval available | 190 | 10⁻⁵ |
| 3589 | both | 11 | 3588, 3589, 3590, 5808, 5809, 5810, 5811 | 103 | 10⁻⁷ |
| 5809 | both | 3 | 3589, 5809, 5810 | 72 | 10⁻⁶ |

In particular, for 5809 it suffices to retain these three triangles after band eight.

    (1370, 2219, 3589)
    (2219, 3589, 5809)
    (2219, 5809, 5810)

Thus with the eighth band fixed at least one of 3589, 5809 and 5810 must move outside the stated allowance to complete 5809. The two local supports overlap. The two exclusions do not force two different changes. For the two specific ninth bands these upper bounds coincide with the constructions.

## Density on the infinite ladder

At each height take a truncation to depth 6 through 10 of one of the fits. Here a single fit is fixed for the entire sequence. Let d denote the lower depth and h the upper. The table lists the minimal forbidden pairs. Increasing either depth retains a strict piercing. All remaining products pass the exact separation checks. The vertical span is less than seven.

| Height gap | joint | further |
|---:|---|---|
| 1 | (7,7) | (7,7) |
| 2 | (7,8) | (7,8), (10,7) |
| 3 | (7,10), (8,9), (10,8) | same |
| 4 | (9,10), (10,9) | same |
| 5 | (10,10) | same |
| ≥6 | none | none |

The replay tests 4,393,923 allowed face pairs for joint and 4,402,184 for further. It checks eight and nine strict crossings respectively. For counting complete stars beyond the base, depths 6 through 9 contribute 0, 5, 18 and 52. Depth 10 contributes 138 or 139.

| Fit | Best repeating sequence | Mean additional stars per height | V(10) |
|---|---|---:|---:|
| joint | 10, 6, 7, 6, 6, 6 | 143/6 | 256 |
| further | 10, 6, 6, 6, 6, 6 | 139/6 | 278 |

For the upper bound write W for the numerator and w(h) for the contribution at depth h. Take V zero at depths below ten. For consecutive active heights at distance g the replay checks

    6 w(h) ≤ W g + V(h) − V(d).

It suffices to use the least allowed distance for each pair. The potentials telescope and the initial contribution and end effects stay bounded on arbitrary intervals. Hence this also bounds the upper limiting mean. The replay verifies the two displayed cycles, including nonconsecutive pairs. The conclusion concerns only these truncations. Changing three outer guides [improves the spacing](long_straight87.md).

Run with assertions enabled.

```sh
python3 -BS long_straight86.py
```
