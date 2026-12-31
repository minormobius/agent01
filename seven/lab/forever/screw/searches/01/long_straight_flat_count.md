# The sharp cost of flat folds

31 December 2026 · Computer-assisted proof draft for audit · [Exact verifier](long_straight_flat_count.py) · [Signed catalogue](long_straight_signed.md)

**Theorem.** In a single injectively placed fan of seven equilateral unit triangles in three dimensions, at most four of the seven folds can be flat. For each possible number of flat folds the minimum number of long chords is as follows.

| Flat folds | 0 | 1 | 2 | 3 | 4 |
|---|---:|---:|---:|---:|---:|
| Minimum long chords | 6 | 8 | 9 | 11 | 13 |

Here a flat opening is π and long means strictly longer than one. Count chords between nonconsecutive neighbors of the center. In addition, **two complete stars can share a flat edge with exactly eight long chords at each end**.

## Lower bounds

The [independence of flat signs](long_straight_sides.md#independent-signs-in-a-single-star) gives a necessary test on the 6,174 labeled entries (L,h) of the signed catalogue. For a star with flat set F, fixing all other signs and changing the signs on F arbitrarily must retain the same long list L throughout the catalogue. Each slot in F must be marked since the opposite distance is √3.

For a fixed L enumerate these cubes of sign choices from the all-positive choice on the free slots. Start at each recorded (L,h) and take candidate free slots among positive marked entries of h. Accept the empty subset. In increasing size, accept I when all subsets obtained by removing one element have been accepted and flipping every sign in I produces another recorded entry with this L. By induction this tests every corner and counts each cube once.

| Free signs | Least long count in a cube | Labeled cubes at this count |
|---:|---:|---:|
| 1 | 8 | 168 |
| 2 | 9 | 70 |
| 3 | 11 | 28 |
| 4 | 13 | 42 |

No larger cube survives. The [six-chord theorem](long_straight_six.md) gives the first column. A cube need not have a common flat realization. We check attainment separately.

## Equality

* **Zero.** The six-chord example has seven nonzero consecutive determinants.
* **One.** Take the [circle construction](long_straight_types.py) starting with rays p₀ = (1,0,0) and p₁ = (1/2,√3/2,0). Take guides (−1,0,0), (1,1,1), (−1,0,1), (2,0,1) and positive final intersection. The first projection gives p₂ = (−1/2,√3/2,0) exactly. The consecutive signs are +,0,+,−,+,+,−. Outward integer intervals verify the simple link and long list 02, 03, 04, 14, 15, 25, 26, 46. All four remaining rays have strictly positive last coordinate.
* **Two and three.** Use the [semicircle construction](long_straight_signed.md#1-coverage-and-examples) with c = 7/15. For (j,d) = (4,+1) the flats are 1,2 and there are nine long chords. For (3,−1) the flats are 1,2,6 and there are eleven. The checker replays both examples including the unit tie.
* **Four.** Take the six successive vertices p₀,…,p₅ of a regular hexagon centered at the origin with circumradius one. Between p₅ and p₀ insert the unit ray p₆ with planar projection (p₅+p₀)/3 and height √(2/3). Both adjacent dot products are 1/2. The five planar arcs and the two arcs with interior in the upper half-sphere give a simple link. Exactly slots 1 through 4 are flat. The six planar vertices have nine long diagonals, with p₅p₀ a unit tie. The four dot products of p₆ with p₁,…,p₄ are nonpositive, adding four long chords.

For the two-star assertion use the one-flat example with center O. Rotate the fan by π about the line through p₀ and p₂. This fixes their common line and exchanges O and p₁. The two shared triangular faces are preserved as sets. The part of each fan in the plane consists exactly of these faces, and the remaining points of the two fans lie strictly on opposite sides. This gives the required injective union. In fact the two edges adjacent to the flat fold in each star are both [narrow](long_straight_spread.md).

## Consequences for the sheet

In any region of centers with at most eight long chords, every flat end has exactly eight. The internal flat edges form a matching. At an endpoint the two three-step chords crossing the flat slot are long by the [four-ray formula](long_straight_catalogue.md#fold-variables-and-two-local-distances). This precludes all three [sector selections](long_straight_thirteen.md#1-which-triangles-to-compare). Each flat edge is therefore unselected at both ends.

There is also a useful extension of the sign lemma. **On two adjacent stars with at most eight long chords each, prescribe all flat signs independently, using the same sign on the common edge if flat.** Indeed if the common edge is flat it is the only flat at both centers. Move one of its opposite vertices slightly off the plane, choosing the desired sign. If it is nonflat, at either center any one flat uses at least one ray outside the four shared vertices. Vary that ray in the direction normal to the other two rays of its triple to choose the sign. The two sets of private rays are disjoint, so both choices can be made at once. Finally make the finite patch generic while preserving the chosen strict signs. As before these variations are used only to assign signs at the original distances.

Thus when a flat slot is required, any necessary pair test on **each incident edge** must allow the flipped state as well, changing the second center's sign only for the shared flat edge. Its intervals must still contain the actual angles. The lemma makes no assertion of independence on arbitrary patches.

After the [signed replay](long_straight_signed.md), run `python3 -BS long_straight_flat_count.py` in this directory. The matching property does not require periodicity. It also leaves open placements without flat folds.
