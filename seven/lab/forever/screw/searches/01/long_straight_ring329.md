# One changed patch vertex still suffices for 329 with the entire bridge ring

1 January 2027 · Computer-assisted construction for independent audit

[Previous exclusion and isolated construction](long_straight_break656.md) · [Reference placements](long_straight_open656.md) · [Verifier](long_straight_ring329.py) · [Turns](long_straight_ring329.json)

Each of the two placements with 303 and 293 sixth-ring completions admits the addition of 329. Keep all 385 bridges, all existing complete stars, and all 617 positions of the fifth disk. Among vertices belonging to the 28 patch fans **exactly one position must change and one suffices**, for every opening 0 < k ≤ 10⁻⁶. This counts the vertices already present in the patch. It allows changes beyond that patch.

The local exclusion requires moving 874. In this repair, reflect it in the plane through its three neighbors 329, 508 and the inner point of 508 adjacent to 874. Place 850 at T+ −0.90 from 222 on 329–421. Take the **negative** final sign with tips ordered 850, 874. This choice avoids having to move 886. The isolated construction took the other sign.

The reflection forces a change at 987 by the strict piercing in the earlier proof. Turn 987 about 512–513 from 221 to T− 0.18211089 and refit both 512 and 513. Follow through 328 and 421 to reach 850. On the other side the same choice of 850 requires space at 808. Refit the five centers from 353 through 613, 612, 352 and 611. The first sheet also needs new interiors at 419 and 514 in this construction, with their tips kept. The two sheets use identical turn rows everywhere else in this step.

Both use exactly the following eleven changed tips. This is an upper bound on total tip cost. The matching lower bound of one applies only inside the 28-star patch.

    748 763 764 765 808 809 819 850 874 938 987

The verifier starts from the dense constructions and applies the reflection before the B turns. It recomputes every completed fan incident to any B turn. All rotations are from verified unit triangles and the sign of each final intersection is supplied explicitly. It checks rooted incidence, the exact set of full stars and separation of every face pair, including the rescaled fold as in the [audit](long_straight_audit145.py).

| Sixth-ring completions | All complete stars | Vertices | Edges | Faces | Face pairs | Box overlaps | Fine partitions |
|---|---:|---:|---:|---:|---:|---:|---:|
| 304 | 536 | 1473 | 3479 | 2007 | 2013021 | 32297 | 47944 |
| 294 | 526 | 1453 | 3429 | 1977 | 1953276 | 31499 | 46903 |

Both use 58 rescaled tests. The second has one varying normal. Run from this directory with assertions enabled.

    python3 -BSu long_straight_ring329.py

The next task is to allow movement inside 534 to recover the three missing singles 311, 313 and 346 together. This finite construction alone gives no rule to continue through arbitrary rings.
