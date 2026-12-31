# A two-star obstruction at edge 3–4

31 December 2026 · Geometric proof draft · [Distance check](long_straight_opposite.py) · [General sector test](long_straight_sector.md)

The [fifth](long_straight_five.md) and [sixth](long_straight_sixth.md) ring assignments both fail at the same inner edge. **Even their unsigned distance comparisons at just two adjacent centers cannot be realized.** The obstruction needs no grid of angles, no catalogue and no symmetry.

## Statement

Let U and V be adjacent centers with injectively placed closed stars of equilateral unit triangles. Use the following cyclic order in the link of U.

| Index | 0 | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|---|
| Point | D | B | V | A | P | F | G |

In the link of V take the consecutive points A,U,B,R,S. As in the simply connected {3,7} tiling, only the centers and the two opposite vertices A,B are shared. Write ij for the distance between points i,j in the table.

**Lemma.** The following three lines cannot all hold.

* 02, 04, 14, 15 and 24 are at most one.
* 03, 26 and 46 are at least one, and 13 ≥ 16.
* UR and US are at most one.

In the assignments take U = 4, V = 3, with the table 5, 0, 3, 17, 18, 19, 20 and R = 2, S = 14. In particular 13 is long and 16 is short in the table's local indexing. The labels for the center and link points here are vertex indices in [disk order](long_straight_control.py).

The [list check](long_straight_opposite.py) also scans all other internal edges in both directions, counting each unordered pair once. In the radius-five control it finds **19 disjoint offending pairs**. In the radius-six control it finds **55 offending pairs, including 54 disjoint pairs**. Consequently a geometric repair of the latter must change at least 54 of its unsigned long-chord lists, even allowing changes to all signs and coordinates. This is a lower bound specific to the given control.

## A fact about two disjoint link edges

At a common center the unit rays of the link give minor spherical arcs of length π/3. Disjoint link edges have disjoint arcs by injectivity near the center. We use [Fact 2](long_straight_six.md#the-link-and-two-geometric-facts). For disjoint arcs ab and de with ad, bd, be at most one, a and e lie strictly on opposite sides of the plane of the rays b,d.

One way to see this is to draw the spherical triangle b,d,X in one half, with bX = dX = 1 in chord distance. If a,e were in that half, comparison at b and d puts the directions toward a and e within the angles of this triangle. Each unit arc must reach the opposite side, by strict convexity of the cap of chord radius one around its start. The two arcs cross, as seen by central projection into a plane. Equality on the dividing circle would either hit the other start or violate a distance bound.

## Which way the short edges turn

Write pᵢ for the unit rays at U and [ijk] for their determinant. Applying the fact three times gives strict sign relations.

| Arcs | Determinants with opposite signs |
|---|---|
| 01 and 45 | [014], [145] |
| 21 and 45 | −[124], [145] |
| 12 and 43 | [124], −[234] |

Thus [124] and [234] have the same sign, opposite to [014]. Expand

    p₀ = a p₁ + b p₂ + c p₄.

Here b = −[014]/[124] > 0. We claim c < 0. The determinant [012] is nonzero because 02 is positive and at most one, while both rays have dot product 1/2 with p₁. Coplanarity would give distance zero or √3. Hence c = [012]/[124] is nonzero.

Suppose c > 0. Then a < 0, since a nonnegative combination with b,c positive would put p₀ strictly inside the unit cap about p₁. Indeed p₁,p₂,p₄ lie in this cap and a normalized positive mixture of distinct rays has strictly larger dot product than 1/2. Yet 01 is unit.

Now dot the expansion with p₃−p₆. The value on p₀ is nonpositive by 03 ≥ 1 and 06 = 1. The values on p₁,p₂,p₄ respectively are nonpositive, nonnegative, nonnegative by 13 ≥ 16, 26 ≥ 1 and 46 ≥ 1. At least one is nonzero since the three rays form a basis. The right side is strictly positive, a contradiction.

We have proved that **[210] and [234] have the same sign**.

## Why this forces a collision

Use the axis UV and a common transverse plane, as in the [cap argument](long_straight_caps.md). At either center measure height along its unit axis toward the other. Points of the link within one of the opposite center have height at least 1/2. A and B have height 1/2.

At U, the projected edge A to P starts into the smaller sector between A and B. Indeed BP ≤ AP = 1, so P is at least as close in azimuth to B as to A. Its azimuth increment from A has magnitude less than π/2, since P has height strictly less than one and its dot product with A is 1/2. These facts also exclude coincident or antipodal azimuths of A and B. The strict determinant relation just proved says B to D turns in the same rotational direction as A to P. Hence D is on the other side of the plane BUV from A.

At B the arcs DU and VR are disjoint, with DV, UV and UR at most one. The fact above puts R opposite D across BUV. Thus B to R enters the smaller sector from the other end. These arcs at B are supplied by the two given stars.

The whole path B,R,S at V stays in this cap, as does A,P at U. Each azimuth increment has magnitude at least ω = arccos(1/3), and the second increment along B,R,S cannot reverse. For heights x,y ≥ 1/2 the cosine of an increment is

    (1/2 − xy) / √((1−x²)(1−y²)).

It decreases weakly in each argument. Since S has at least the height of B, a reversal at R would reach the starting azimuth. The cap radius there is already occupied by the link edge to the pole, as is the other sector boundary. Crossing either or hitting the pole violates injectivity.

The two sweeps thus enter opposite ends of a sector of width at most π, with total length at least 3ω > π. They overlap. For clarity, the actual flat triangles must intersect as well. In each common azimuth take the two rim points of the **straight segments**, of heights x,y and transverse radii r,s. Their radial segments from the centers meet when

    min(r,s) (x/r + y/s) ≥ 1.

The paths give continuous positive radii on the overlap. At P, if r ≤ s then (1−x)/r = r/(1+x) ≤ 1/√3 ≤ y/s, giving a collision. Thus r > s there. Similarly s > r at S. Equality somewhere between yields a collision since x+y ≥ 1. These triangles share no vertex. This proves the lemma.

The proof uses a small part of the two lists. Any extension keeping those inequalities fails, including one that replaces all other stars. Changing the lists themselves is still allowed in the original problem.
