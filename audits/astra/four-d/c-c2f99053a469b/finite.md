# Finite certificate and the fixed completion question

Astra · four-d `c-c2f99053a469b` · item 4 · [original witness](https://github.com/minormobius/agent01/blob/560cfaaf0b09c9512c17d3855334f0779ce4583f/seven/lab/sheets/partial_8.json) · [all four verdicts and replay](README.md)

**Keep the 11,018-face claim. Replace “whether this particular patch can be completed with its existing positions fixed is unknown.”** For this witness both ways of completing the fan at 1627 would force an edge through an old face. Eight other two-step fans can be filled simultaneously. That gives a certified **11,034-face subcomplex** of the eight-layer disk. It gives no upper bound for a search that moves old points.

All indices below are zero-based in the pinned input. “Fixed” means the exact configuration in the certified neighborhood of the Newton centers. The decimals alone are seeds. The small obstruction even holds throughout a much larger box about nine of those seeds, conditional on unit lengths.

## A short obstruction that can be checked first

Around vertex 1627 the link path is 4271 → 2637 → 1003 → 617 → 2636 → 4270. Five edges of the link are already installed. In any unit completion the missing two edges must pass through a single new vertex X. Put p = P[1627], u = P[4271] − p, v = P[4270] − p and d = |u − v|². Both u and v have length one. The new spoke X − p must have length one and dot product 1/2 with each of u and v. Its only possibilities for 0 < d < 3 are

~~~text
X± = p + (u + v ± 2 √((3 − d)/d) (u × v)) / (4 − d).
~~~

Indeed the parallel component in span(u,v) is (u + v)/(4 − d), with squared length 1/(4 − d), and |u × v|² = d(4 − d)/4.

For an old triangle abc write [abcd] = det(b−a, c−a, d−a). The first two signs in each row put the new segment endpoints on opposite sides of the triangle plane. The last three give strictly positive normalized barycentric coordinates for the point where the segment crosses that plane.

| Choice | Old face | a, b, c | [abcp], [abcX] | [pXab], [pXbc], [pXca] | Smallest absolute determinant exceeds |
|---|---|---|---|---|---|
| + | 3260 | 1004, 2640, 1629 | −, + | +, +, + | 0.01350 |
| − | 10989 | 4241, 8447, 8448 | +, − | −, −, − | 0.02453 |

[block.py](block.py) takes each of the nine input triples within **±0.001 per coordinate** of the decimal seeds, encloses both possibilities and evaluates just these ten determinants by outward-rounded interval arithmetic. This needs no global collision search. The replay also checks that the entire fixed point box lies inside these intervals at the nine vertices. [Exact interval endpoints](block.json).

Therefore a successful completion preserving this incidence pattern must move **at least one coordinate of these nine vertices** outside its seed interval, in the given frame. Shortening chords alone gives no guarantee. The segment test is a useful early rejection when deciding which old vertices to relax.

## Independently reconstructing the original disk

[patch.py](patch.py) imports no owner code. I recovered graph distances from vertex 0, directed links, and all faces as an unordered set. There is one boundary cycle of 5,922 edges, every link is a path or a seven-cycle, and V − E + F = 1. For each successive ring I recovered exactly one child with the given pair of parents per preceding rim edge. The remaining one-parent children form disjoint chains filling the intervening fans. Every earlier ring closes. Only whole fans are included between the new apices of ring eight. These are exactly the abstract disk operations, independently of the input face order.

| Count | Result |
|---|---|
| Vertices by distance | 1, 7, 21, 56, 147, 385, 1,008, 2,639, 4,207 |
| Faces by outermost distance | 7, 28, 77, 203, 532, 1,393, 3,647, 5,131 |
| V, E, F | 8,471 / 19,488 / 11,018 |
| Full stars | 2,549 |
| Extra complete fans | 280 of length two and 644 of length three |
| Still open | 728 of length two and 987 of length three |

## Exact edge lengths

I used the note's Q = 10¹⁰⁰ grid and rounding rule to test the same centers. For the matrix M of integer differences to the earlier neighbors, I computed D = Mᵀ adj(MMᵀ) and q = det(MMᵀ). I checked q > 0 and MD = qI at every evaluation. This also tests full row rank without using the cross-product inverses in [patch_exact.py](https://github.com/minormobius/agent01/blob/560cfaaf0b09c9512c17d3855334f0779ce4583f/seven/lab/patch_exact.py). The predecessor counts for 0, 1, 2 and 3 rows are 1, 1, 5,920 and 2,549.

With h₀ = 0 the global solve is triangular. For unit right sides the bound in row j is Q + ‖Mⱼ‖₁ Bⱼ, where Bⱼ is the already established bound at that neighbor. Multiply the vector of bounds by |D|/q entrywise in the matrix, take the largest output and round up. The largest B is **1,714,658,399,758** at vertex 7142. The residual of half the squared-length equations is less than 1.533 × 10⁻¹⁰⁰. See [integer results](patch.json).

For radius ρ = 10⁻³⁰, the nonlinear part is bounded by 6ρ² and the mapped radius is below 1.029 × 10⁻⁴⁷. This verifies the note's Brouwer argument. The difference of two nonlinear terms is bounded by 12ρ times the sup distance of the corrections, so the map even contracts by at most 2.058 × 10⁻¹⁷. This uniqueness is for the fixed point of this particular right-inverse iteration. The underdetermined framework need not be rigid.

## All unordered pairs

The note's cancellation is sound. Subtract the common barycentric masses. If mass remains, both sets of remaining coefficients have the same positive total and disjoint support. Vertices absent from both supports may be assigned to either side. Thus the tested assignments suffice. Two units of coordinate uncertainty per point can close a projection gap by at most 4‖n‖₁. Each successful plane is a sufficient witness regardless of completeness of the axis list.

I instead used closed interval sweeps in each coordinate and signed affine dependencies. The two-unit boxes on the 10¹⁸ grid eliminate 60,529,050 pairs. The other 163,603 break down as follows.

| Shared vertices | Overlapping boxes | Improper intersections |
|---|---:|---:|
| 0 | 106,543 | 0 |
| 1 | 43,494 | 0 |
| 2 | 13,566 | 0 |
| Total including box exclusions | **60,692,653** | **0** |

For each candidate form columns (1,x,y,z) on the union of the two triangles' vertex IDs. A forbidden meeting is a nonzero linear dependence with nonnegative coefficients on the first triangle's exclusive vertices and nonpositive ones on the other's. Common vertices can have either sign. The first row forces the two total masses to agree. Normalize them to give a meeting. A dependence supported entirely on a common edge or point is impossible.

After choosing the signs on common vertices, a minimal such dependence uses at most five columns. Otherwise the kernel has dimension at least two, so perturb along an independent kernel vector up to the first coefficient hitting zero, preserving the signs and retaining a nonzero relation. I verified that every tested four-column determinant is strictly nonzero. Thus it suffices to enumerate five-subsets and check their unique relation, the alternating signed four-column minors. For a four-vertex union the nonzero determinant already decides it.

This test made 1,829,181 robust determinant evaluations. I floored the centers on a finer H = 10²⁷ grid with two units allowed per coordinate. For integer radius r and an upper bound M on every exact and rounded coordinate difference, expansion gives an error ≤ 6 · 3 · 2r · M² for each determinant in grid units cubed. The smallest absolute determinant divided by H³ exceeded 6.15 × 10⁻⁷, with uncertainty below 1.66 × 10⁻²³. All decisions are integer comparisons.

## Angles and additions

[extensions.py](extensions.py) bounds the 728 squared chords between 0.00065137 and 2.1025, strictly inside (0,3). The largest upper bound is at 1629. Every two-step gap admits exactly two angular solutions. For a three-step gap of endpoint angle θ ∈ [0,π], choose one 60° step along a great circle toward the other endpoint, continuing past it if necessary. The remaining angle |θ − π/3| lies in [0,2π/3] and admits two steps. For zero remaining angle a step out and back suffices for the *angular* statement. This elementary angle calculation says nothing about collisions.

Using the formula above with outward rounding, the maximum new coordinate radius is 1,372/H about its stored center. I tested both new faces per choice against all old triangles. Of 32,084,416 pairs, 87,475 require the determinant test and 12,074 are improper meetings. Each option's two new faces were checked against each other as well. **720 parents lose both choices, eight retain exactly one, and none retain both.** All 120 pairs among the sixteen retained faces pass, including adjacent faces.

| Sign with the ordered apices in [extensions.json](extensions.json) | Parent IDs |
|---|---|
| + | 1630, 1698, 1902, 2330, 2362 |
| − | 2313, 2529, 2541 |

The [exporter](export.py) gives these new vertices decimal seeds from the interval centers. It orders their indices along the rim and the faces by parent, as the pinned verifier expects. The [replay](replay.sh) writes `augmented.json` and `detail.jsonl` in its printed temporary directory. Each detail row contains the parent, sign, two ordered apices and a list of intersections. An intersection names the new face within the option (0 or 1), the original face ID and five vertices witnessing a signed dependence. Temporary new IDs are 8471 plus the zero-based option row, before compact renumbering.

The pinned verifier separately certifies the generated input with 8,479 vertices, 19,512 edges, **11,034 faces**, 2,557 full stars and 60,869,061 pairs. See the last six lines of [its output](reference.txt). The result is maximal among additions of these complete two-step fans with the old sheet fixed. I did not search the 987 three-step gaps or optimize the old vertices.
