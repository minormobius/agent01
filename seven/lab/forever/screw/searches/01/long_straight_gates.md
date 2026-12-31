# Four obstructions to starting the fifth ring

31 December 2026 · Computer-assisted proof draft for audit · [Replay](long_straight_gates.py) · [Data](long_straight_gates.json)

**Theorem.** Let P be the singular reference from the [fourth-ring construction](long_straight_transfer.md). Take *any* injective unit realization of that labeled disk within 0.00012 of P in every coordinate. Across **143 of its 147 boundary edges** one can attach a single new unit triangle injectively. Across each of the other **four** this is impossible, even with the whole circle of possible tips available. This class includes every unit completion selected by the contraction, including the [minimal moving family](moving_support.md).

Every realization of the full fifth ring must therefore leave this box. In fact it must exit on four disjoint sets of sites. And comparing with any such starting disk, **at least eight of the old 232 vertices have to change position**, even to add just the four missing triangles. All inner vertices are allowed to move. We compare in the same coordinates and with the same labels. The 143 positive tests are individual.

| Boundary edge | Old third vertex | Circle intervals | Paired tests | Sites used | Sites after adding pins |
|---|---:|---:|---:|---:|---:|
| 151–229 | 39 | 21 | 1 | 13 | 21 |
| 205–206 | 93 | 13 | 2 | 11 | 21 |
| 188–187 | 89 | 14 | 2 | 11 | 20 |
| 160–159 | 58 | 10 | 3 | 11 | 21 |

## Covering the circle

On each blocked edge write o for the first point, and b,c for the vectors to the second and old third points. Let r = b × c. The new point has the form

    o + (c + 2s x r + x²(b−c))/(1+x²)

or the same formula with c and b−c interchanged and r negated. Here s = ±1 and 0 ≤ x ≤ 1. These are the four quarter circles, by rotation of c−b/2 around b with half-angle tangent s x and optional half turn. The first chart at x = 0 would reuse the old vertex.

For each edge six segment-triangle tests suffice. In the data a row i,j,a,b,c tests segment ij against face abc. Label 232 denotes the prospective new point. The replay verifies all incidences and disjoint labels. Write [abcd] for det(b−a,c−a,d−a). A collision follows when both entries in the first group have the same sign and all three in the second group have the same sign, allowing zero entries with at least one strict sign in each group.

    [abci], [abjc]      [ijab], [ijbc], [ijca]

Indeed these are the homogeneous segment and triangle barycentric numerators up to common factors within each group. This is the [same contact test](long_straight_19.py). A paired test leaves one unordered determinant undecided, with opposite choices of sign sufficient for two different collisions. Permutations are accounted for and equality works on both sides.

For each determinant involving the new point, put it last with the appropriate parity. Multiplication by 1+x² leaves a quadratic. Bound its coefficients over the whole coordinate box, intersecting enclosures from different choices of origin. If the old third vertex is also present, the constant term in the first chart vanishes identically. Divide by x there since the endpoint itself is forbidden. All scalings are positive where used.

For a quadratic A+Bx+Cx² on [L,H] the two endpoint values and A+B(L+H)/2+CLH bound its range by the Bernstein basis. The replay bisects until each interval has a collision certificate, counting 58 intervals including eight paired tests.

For the open edges the data give projection guides in millionths. Project a guide onto the circle determined by the edge. The [partition test](long_straight_slit.md#proving-strict-separation-at-every-positive-scale) separates that new triangle directly from every old face, with 45,045 pairs and 45,868 partitions across the 143 tests. No separation between different proposed additions is required here.

## Why one changed vertex per obstruction is insufficient

For each obstruction collect its three old defining points and the old vertices of its six tests. If every one remains inside its coordinate box then the same exclusion still holds, independently of all other coordinates. Add the following witnesses to this set for each such site i.

* A row of four neighbors certifies that their tetrahedral determinant stays nonzero. With their positions unchanged, the four unit constraints determine i uniquely by subtracting squared distances.
* Otherwise the site has three neighbors. Keep them and the five labels of the indicated collision test in the enlarged set. The only alternative for i is its reflection in the plane of the three neighbors. With just i changed in this set the reflected placement forces the displayed collision by strict interval signs.

Thus even if every vertex outside an enlarged set is free, changing fewer than two within it cannot give the required triangle. The program checks the four enlarged sets are pairwise disjoint.

```sh
python3 -BS long_straight_gates.py
```

This lower bound concerns one neighborhood. It still allows larger refits, other fourth-ring choices with the same inner disk, and different geometries altogether.
