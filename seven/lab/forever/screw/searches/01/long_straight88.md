# Two ways to reach 88 of 89 on the same ninth band

30 December 2026 · [Replay](long_straight88.py) · [Guide changes](long_straight88.json) · [Common eighth band](long_straight87.md)

**One construction lacks only 3583. Another lacks only its neighbor 5799.** Both retain all 90 edge triangles, all earlier complete rows of 2, 5, 13 and 34, and exactly the same coordinates through band nine. Each representative has 681 vertices and 918 faces including the common base. Every pair of children can be requested while completing at least 87 of 89.

On a previous ninth band two gaps at 3589 and 5809 were locally forced. The alternative called **I** moved those gaps to 3583 and 3590. Keep I through band nine. Deleting band ten, solving for 3590 together with 5821, then restoring compatible choices recovered every star except 3583. A different repair recovers 3583 too at the cost of 5799. The 23 and 31 guide changes respectively are confined to band ten. The edge tips may move.

## What the last tip would have to do

The following obstructions hold with all existing vertices of each 88 fixed. They also tolerate the indicated absolute perturbation in each coordinate provided old edges stay unit.

* **63007, gap at 3583.** Relative to 3583 let u and w point to 9382 and 9383. The replay proves u·w < −7/10 even after widening the coordinate boxes by 10⁻⁴. An equilateral completion would require a unit vector x to 15183 with x·u = x·w = 1/2. This gives x·(u+w) = 1 but |u+w|² < 3/5.
* **82002, gap at 5799.** Vertex 15182 must be unit distance from 5799, 15181 and 9382. Their noncollinear centers give exactly two candidates by intersecting the three spheres. With the sign convention of `choose`, the open edge from 15181 to the minus candidate pierces the interior of (2215,5799,3583). For the plus candidate it pierces (2214,5796,5797). The first triangle shares 5799 with the proposed face, but the crossing is strictly away from that vertex. The five signed determinants certify strict interior intersection in each case after widening the old coordinate boxes by 10⁻⁸.

Thus a continuation to 89 from either placement requires moving existing vertices. Neither test excludes refitting the tenth band.

## How many child requests can we meet?

| Continuation of I | Full stars | Missing children |
|---|---:|---|
| 63007 | 88 | 3583 |
| 82002 | 88 | 5799 |
| 82003 | 87 | 3582, 5798 |
| 63000 | 87 | 5799, 3590 |
| 63002 | 85 | 5797, 3582, 5800, 3590 |
| 60000 | 85 | 3582, 5798, 5799, 5821 |

Of the 3,916 pairs, 3,915 fit in one of the two 88s. The remaining pair (3583,5799) fits in 82003. For triples the table gives 113,477 with 88 stars, 85 with 87, and one with 85. Only **(3582,3583,5799)** lacks a witness among 113,564 requests. This is a search target. If the ninth band can change, all triples already fit by the [eighth-band result](long_straight87.md).

All six continuations may be mixed with I in any order at integer heights at least six apart on the infinite ladder. The checker reconstructs exact coordinates from integer guides, tests positive y and separation, verifies all 49 ordered products at offset six and checks a vertical span below seven.

Run from this directory with assertions enabled.

```sh
python3 -BS long_straight88.py
```

The next local question is whether the last triple can be placed on I when the other tenth-band coordinates are free. Even a complete 89 would require a new continuation argument to reach the full plane.
