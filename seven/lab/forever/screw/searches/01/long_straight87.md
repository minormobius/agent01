# Every triple fits on the same eighth band

30 December 2026 · [Replay](long_straight87.py) · [Guide changes](long_straight87.json) · [Sharp fixed ninth bands](long_straight86.md)

**Choose any three of the 89 children. On a single fixed geometry through band eight there is a continuation completing all three, with at least 85 of the 89 complete and all 90 edge triangles present.** For a requested pair the guaranteed count is at least 86. The positions in band nine may depend on the request. In fact at successive heights six apart on the infinite ladder one can make these requests independently.

This rules out an incompatibility of at most three children as a proof that this eighth band cannot reach 89, when all later choices are free. It leaves room for higher-order incompatibilities or a single solution of the entire row.

## Witnesses

The eighth band is the one in the [further placement](long_straight86.md). All the changes below start at label 2584 or later. All witnesses keep the rows of 2, 5, 13 and 34 complete. Each gap lacks only its last private tip. For A through H, both of the previously blocked stars 3589 and 5809 are complete simultaneously.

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
| four | 85 | 3589, 5809, 5808, 3598 |

The 3,741 pairs avoiding the first row's two gaps all fit in **five**. For each other pair, at least one child is 3589 or 5809, which every one of A through D supplies. The intersection of their four gap sets is empty. So one of those four witnesses supplies the other child too. This covers the remaining 175 pairs. The replay also enumerates the 3,916 pairs. These are lower bounds on what can be placed together when requesting a pair.

For triples, a request fails in this table only if it intersects every gap set. The replay enumerates all 113,564 requests. In 105,995 cases the best witness in the table has 87 full children, in 7,567 cases it has 86, and in two cases it has 85. The two are 5798 and 3597 together with either 3589 or 5809. H covers both. All combinations of four are also covered except 26 out of 2,441,626. To count the exceptions it suffices to examine four-element subsets of the union of the gap sets. Any element outside that union could be removed without losing any intersection, producing an uncovered triple. The 26 are limitations of this table alone.

In discovery, placing the two formerly blocked stars together on a short ninth-band interval was easy. Reattaching it encountered triangles at 3597, 3598 and 5799. Allowing the entire ninth band to move restored the complete row of 34 with the two requested fans. After reinserting compatible tenth-band tips, successive searches prioritized these fans and recovered other stars in different orders. This gives several distinct witnesses on a common eighth band.

## Shorter periods

The mixed replay checks all ten witnesses and the original further state against the common base, themselves and one another, for arbitrary sequences at gaps of at least six. At offset six there are 121 ordered comparisons of extensions. The full span is less than seven. Two additional tests give denser independent constructions.

* **Period five.** In further, changing just guides 9365, 9366 and 15155 around 5789 eliminates the collision at offset five. This preserves 87 and all earlier coordinates through band nine. The mean gain is 139/5 complete stars per height above the common base on one side.
* **Period four.** A different ninth and tenth band gives 85 and repeats at offset four, with mean gain 137/4. There is no claim of compatibility at offset five for this witness.

Only one extra positive offset needs checking for each periodic construction, since the next multiple exceeds the vertical span. Each extension adds 52 stars from the 5, 13 and 34 rows before counting band ten. Reflection to the opposite side uses the [straight ladder](long_straight.md). These are periodic placements of a subcomplex with boundary. A complete child row would still leave the question of how to keep extending the plane.

## Replay

Run in this directory with assertions enabled. The first command checks both fixed-band counts and their spacing. The second reconstructs the alternatives from integer guides, checks all unit edges and full-star counts, and verifies separation and the pair and triple claims.

```sh
python3 -BS long_straight86.py
python3 -BS long_straight87.py
```

G completes 3582, 5798 and 5799 together with 3589 and 5809. The next construction target is to retain those five and close 3583, 5821 or 3597 without any new losses. An alternative is to take one of the 26 uncovered four-child requests as an initial constraint and rebuild from it.
