# Any four children fit on the same eighth band

30 December 2026 · [Replay](long_straight87.py) · [Guide changes](long_straight87.json) · [Sharp fixed ninth bands](long_straight86.md)

**Choose any four of the 89 children. With one fixed placement through band eight, a continuation completes all four and at least 84 of the 89, keeping all 90 edge triangles.** Every triple can be requested with at least 86 and every pair with 87. The coordinates from band nine onward may depend on the request. At successive heights six apart on the infinite ladder the requests can be made independently.

A proof of a gap in this row by exhibiting a set of incompatible child requests would need at least five children when all later coordinates are free. The construction of the entire row remains open. In particular, the impossibilities on the specific ninth bands concern later choices than this theorem does.

## Witnesses

The eighth band is the one in the [further placement](long_straight86.md). All the changes below start at label 2584 or later. All witnesses keep the rows of 2, 5, 13 and 34 complete. Each gap lacks only its last private tip. For A through M, both of the previously blocked stars 3589 and 5809 are complete simultaneously.

| Witness | Full stars | Missing children |
|---|---:|---|
| five | 87 | 3589, 5809 |
| A | 86 | 3582, 5798, 5821 |
| B | 86 | 3582, 5798, 3597 |
| C | 86 | 3582, 5799, 3597 |
| D | 86 | 5798, 5799, 3597 |
| E | 86 | 3582, 5798, 3590 |
| F | 86 | 5798, 5799, 5821 |
| G | 86 | 3583, 5821, 3597 |
| H | 85 | 3582, 5799, 3590, 5821 |
| I | 87 | 3583, 3590 |
| J | 87 | 3583, 5821 |
| K | 87 | 3582, 5798 |
| L | 86 | 3590, 5798, 5799 |
| M | 85 | 3582, 5799, 3590, 5811 |
| N | 84 | 5808, 3597, 5822, 5825, 5826 |
| four | 85 | 3589, 5809, 5808, 3598 |

## Checking the covering claim

The two-element gap sets of **five**, I and K are pairwise disjoint. Two requests cannot touch all three sets. At least one of these three 87-star placements therefore works for any pair.

For more requests, intersect the requested set with the union U of the gaps in the table. Only this intersection matters for choosing a row. If k of n requests lie in U, each fixed choice of those k stands for exactly C(89 − |U|, n − k) requests. The replay checks every intersection and counts the requests by the largest compatible row of the table.

| Requested children | Best 87 | Best 86 | Best 85 | Best 84 | Total |
|---|---:|---:|---:|---:|---:|
| 2 | 3,916 | 0 | 0 | 0 | 3,916 |
| 3 | 113,560 | 4 | 0 | 0 | 113,564 |
| 4 | 2,441,282 | 336 | 2 | 6 | 2,441,626 |

The four triples requiring a drop to 86 in this table consist of 3583, one of 3582 and 5798, and one of 3589 and 5809. The counts give lower bounds on what can be achieved over all placements. Only 36 five-child sets are outside this table. Any uncovered five-set must lie in U since otherwise removing an element outside U would give an uncovered four-set. These 36 are search targets, with no impossibility claim.

In discovery, placing the two formerly blocked stars together on a short ninth-band interval was easy. Reattaching it encountered triangles at 3597, 3598 and 5799. Allowing the entire ninth band to move restored the complete row of 34 with the two requested fans. After reinserting compatible tenth-band tips, successive searches prioritized these fans and recovered other stars in different orders. This gives several distinct witnesses on a common eighth band.

## Shorter periods

The mixed replay checks all sixteen witnesses and the original further state against the common base, themselves and one another, for arbitrary sequences at gaps of at least six. At offset six there are 289 ordered comparisons of extensions. The full span is less than seven. Two additional tests give denser independent constructions.

* **Period five.** In further, changing just guides 9365, 9366 and 15155 around 5789 eliminates the collision at offset five. This preserves 87 and all earlier coordinates through band nine. The mean gain is 139/5 complete stars per height above the common base on one side.
* **Period four.** A different ninth and tenth band gives 85 and repeats at offset four, with mean gain 137/4. There is no claim of compatibility at offset five for this witness.

Only one extra positive offset needs checking for each periodic construction, since the next multiple exceeds the vertical span. Each extension adds 52 stars from the 5, 13 and 34 rows before counting band ten. Reflection to the opposite side uses the [straight ladder](long_straight.md). These are periodic placements of a subcomplex with boundary. A complete child row would still leave the question of how to keep extending the plane.

## Replay

Run in this directory with assertions enabled. The first command checks both fixed-band counts and their spacing. The second reconstructs the alternatives from integer guides, checks all unit edges and full-star counts, and verifies separation and the covering claims.

```sh
python3 -BS long_straight86.py
python3 -BS long_straight87.py
```

## Next question

I keeps every star except 3583 and 3590. J keeps every star except 3583 and 5821. K keeps every star except 3582 and 5798. Can one of these be extended to 88 by altering the ninth band again? Direct tests for a missing star can be run against that ninth band with all tenth-band choices removed. If a star is excluded, inspect the earlier triangles used by its certificate before freezing any of them in the next search.
