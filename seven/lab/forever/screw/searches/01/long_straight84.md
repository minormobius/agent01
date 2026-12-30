# Two distant repairs coexist, then three earlier guides take 84 to 85

30 December 2026 · [Exact replay](long_straight84.py) · [Changes and certificates](long_straight84.json) · [Earlier interference](long_straight_repair.md)

**85 of 89 stars and all 90 edge triangles coexist at band ten.** This improves on the [sharp 82 for the old coordinates](long_straight10.md). The two centers 3586 and 3601, 40 positions apart on the rim, now close simultaneously. The earlier proof of interference concerned two particular choices through band nine.

These results apply to the sector descended from 123 and 124 on the repeated straight ladder. All five new states preserve the complete rows of 2, 5, 13 and 34, and the base with 43 complete stars among 89 on band five. They leave the rest of the boundary open. The counts in the table refer to one side at one selected height.

| State | Full children | Missing children | Vertices | Faces |
|---|---:|---|---:|---:|
| left | 83 | 3582, 5798, 5799, 5802, 3589, 5809 | 676 | 908 |
| both | 83 | 3582, 5798, 5799, 3585, 3589, 5809 | 676 | 908 |
| wide | 84 | 3582, 5798, 5799, 3589, 5809 | 677 | 910 |
| tight | 85 | 5798, 5799, 3589, 5809 | 678 | 912 |
| open | 85 | 5798, 5799, 3589, 5809 | 678 | 912 |

## What changed

Start with B from the [two-face test](long_straight_repair.md). For **left**, change just five guides before band ten, all in band nine at 3585, 3586, 3587, 5804 and 5806. Keep the B placement of both blocking faces. Complete both distant stars, both neighbors 5803 and 5804, and the earlier loss 5826. The **both** state refits both ends. These are two different ways to gain one star.

The **wide** state also changes the band-eight guide at 1368 relative to B. From wide to **tight** only three entries before band ten change, at 3582, 3583 and 5798. This moves their dependent tips too. The **open** alternative also changes 2214, 3581 and 5796. All five states include changes in band ten. The guide file stores replacements relative to B for the first three states and relative to wide for the last two. A null entry removes a tip.

For discovery, first discard most of band ten. Retain the desired fans and vary earlier guides together with their descendants. Reinsert compatible old tips, then regrow the losses while rewarding the target stars. This found 3582 by temporarily giving up 5797, 3583 and several edge choices. All claims here use the integer guide reconstruction, independent of the floating-point search.

## Why wide requires a change before band ten

Delete the tenth band and keep one copy of wide through band nine against the repeated base. The [free-fan test](long_free.md) checks all new tip choices for each individual exclusion. Its coordinate allowances are conditional on the old unit constraints. The table counts terminal product cells after edge and side cuts.

| Center | Cells | Coordinate allowance | Conclusion |
|---|---:|---:|---|
| 3582 | 14 | 10⁻⁵ | impossible |
| 3589 | 61 | 10⁻⁵ | impossible |
| 5798 | 487 | 10⁻⁶ | impossible, fan traversed in reverse |
| 5809 | 40 | 10⁻⁶ | impossible |
| 5799 | 186 | 10⁻⁸ | tip 9382 requires j in [0,17] |
| 3583 | 21 | 10⁻⁵ | tip 9382 requires j in [147,174] |

The last two tests use the [same edge parametrization](long_straight10.md#why-the-seventh-missing-star-is-necessary) on the positive semicircle with ordered endpoints 5799 and 3583, old apex 2215 and denominator grid 256. The two exempt intervals are disjoint. Thus at most 89 − 4 − 1 = 84 can close even if unused edge triangles are dropped. The wide construction attains this. It closes 3583 and a separate control closes 5799 after removing the other tenth-band choices. Hence 85 are individually possible on wide.

## Infinite repetition and replay

For each state the replay reconstructs the unit edges, checks positive y, counts incident faces, and tests all pairs within the extension and against the common base. The vertical span of the full collection is less than seven. The mixed test includes the five new states, the original 82 and the individual 5799 control. It checks all 49 ordered pairs at offset six. Thus one may choose any of these at heights separated by at least six, with the common base at every height. Reflection to the other side uses the [straight ladder construction](long_straight.md).

Run with assertions enabled from this directory.

```sh
python3 -BS long_straight84.py
```

The next question is whether the adjacent pairs 5798–5799 and 3589–5809 can be recovered without trading away any of these 85. The bound on wide does not restrict a different ninth band. Even a complete row would require a further extension argument to settle the plane.
