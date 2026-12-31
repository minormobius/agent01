# A distance test that moves a blocked fan

31 December 2026 · [Geometric proof](long_straight_six.md) · [Distance replay](long_straight_lens.py) · [Near miss](long_straight_resolve.py) · [Rejected proposal](long_straight_resolve.json)

For five successive neighbors A,B,F,D,E of one vertex, at least one of AD, BD, BE must exceed one. This applies before choosing F. A violation is a quantitative obstruction even if the center and F may move freely. It also gives three different ways to direct a refit.

## Motion needed

For a pair with difference vector x let r be a common bound on the absolute change of every coordinate of both endpoints. The largest attainable squared distance in those coordinate boxes is

    |x|² + 4r ||x||₁ + 12r².

Each coordinate difference can increase in magnitude by at most 2r and all three increases can occur together. For a short chord the positive threshold for reaching one is therefore

    (sqrt(||x||₁² + 3(1 − |x|²)) − ||x||₁) / 6.

Take the minimum of the three thresholds. Some coordinate of A,B,D,E must move strictly farther than this minimum in any successful completion. The thresholds ignore additional unit constraints, so the bounds are necessary and need not suffice.

On the [187-star state](long_straight_refits.md) 44 of the 46 gaps have all four of those neighbors present around the missing tip. The test blocks four of those 44. Lower bounds below are rounded down.

| Center | Required change in a coordinate |
|---:|---:|
| 15167 | > 0.04572581 |
| 15214 | > 0.06697427 |
| 15253 | > 0.00966635 |
| 15268 | > 0.09197202 |

## The 15214 repair

The path is 24615, 39830, 39831, 24616, 9402. A separate failed proposal based on the 185-star state appeared to add this star. It has exact unit edges but one pair of triangles overlaps. In the signed minors of the two cones the smallest magnitude is between 1.71 and 1.72 times 10⁻¹⁰. Deleting either offending triangle passes the remaining pair checks. The two deletion controls also pass in both orders at offset eight. The four-face test gives a lower bound of **0.07809990** for repair of this proposal even if 39831 is completely free. A tiny determinant can be a poor estimate of the required displacement.

Starting again from 187, we penalized a short **AD** in the search. In the accepted 188-star placement the squared distance from 24615 to 24616 is between 1.000841 and 1.000842. This restores 15214 with the entire previous row of 89 intact. The three other bounds in the table remain in force on this placement. All 1,316 cyclic windows of its 188 completed outer stars satisfy the inequality. Exactly five of those stars have just six long chords.

```sh
python3 -BS long_straight_refits.py
python3 -BS long_straight_lens.py
python3 -BS long_straight_resolve.py
```

The [complete census](long_straight_fixed.md) treats the remaining gaps, including those that pass this necessary distance test.
