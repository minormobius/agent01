# What would a four-edge collar with a common direction have to do?

30 December 2026 · Draft for audit · [Shadow bound](quad_shadow.md) · [Exact controls](quad_turns.py) · [Starting coordinates](quad_turns.json)

**Necessary test.** Suppose the twenty triangles of the completed 3333 collar have strictly positive oriented area in one projection. Assume their projection is injective on each individual vertex star, the four-edge outer loop projects to a simple counterclockwise polygon, and boundary crossings are in general position as below. Then

1. the first eight triangles together project injectively, between two nested counterclockwise quadrilaterals,
2. the next eight-edge rim has turning number +1 but signed area below −1/40, and
3. that rim has at least two transverse self-crossings. Somewhere at least two projected face interiors overlap.

This is a test of the escape left by [the area calculation](quad_shadow.md#6-a-direction-test-even-when-projections-overlap). We do not know if that escape can be realized by an embedded collar with unit edges. We give exact examples showing how searches can report strictly positive normals while missing a winding defect.

## 1. The three circuits

Use the [four-edge band of 07](https://github.com/minormobius/agent01/blob/2db993bee0343a08f9c081e78f17c5f04ced8a68/seven/lab/forever/screw/searches/07/fourchain.md) on vertices 0 through 7. Use indices modulo four. In this file the eight added vertices are Pᵢ = 8+i and Wᵢ = 12+i. The twenty oriented faces are

* the consecutive triples mod eight, reversing odd starts,
* (2i, 2i+2, Pᵢ), (2i, Pᵢ, Wᵢ), (2i, Wᵢ, Pᵢ₋₁), with even labels reduced mod eight.

Read the circuits in these directions.

| Circuit | Vertices |
|---|---|
| Outer O | 1,3,5,7 |
| Middle M | 0,2,4,6 |
| Inner I | P₀,W₁,P₁,W₂,P₂,W₃,P₃,W₀ |

The face sums on the two bands have oriented boundaries O−M and M−I. Throughout the first result the projected circuits have no doubled vertices, vertex on nonincident edge, overlapping edges, triple crossings or straight corners. These are genericity assumptions on the test. The area bound itself needs none of them.

Local injectivity here is necessary for disjoint copies under arbitrarily small translations parallel to the common direction. Two different points in one closed star with the same projection in an embedded patch would differ by a nonzero vector along the translation axis. Contract both segments to their shared center by the same factor. All smaller translations then give contacts. This uses the star shape and is the [07 local observation](https://github.com/minormobius/agent01/blob/2db993bee0343a08f9c081e78f17c5f04ced8a68/seven/lab/forever/screw/searches/07/projection.md#4-motion-and-a-quantitative-restriction).

## 2. Preserving the turn

On a band with directed boundary A−B the projected triangles have positive orientation. At the first boundary each fan of angles sums to π minus the signed exterior turn of A. At the second it sums to π plus the signed exterior turn of B. Indeed each fan follows consecutive positive arcs, with total strictly between zero and 2π by local injectivity. Summing these identities proves equality of the turning numbers. There are no interior vertices in either band separately, and the counts of triangles equal the total boundary sizes, 8 and 12 respectively. Thus the angle sums are 8π and 12π.

It follows that M has turning number +1. A quadrilateral with a proper crossing has turning number zero. For example, splitting there gives two triangles of opposite orientation with cancelling added turns. A simple quadrilateral therefore results and it is counterclockwise.

For a point off the projected edges, the number of preimages on the first band equals the winding of O minus the winding of M. Sum the boundaries of the oriented triangles to see this. Thus M lies inside O. The number of preimages is one between the two polygons and zero elsewhere. This gives injectivity on the first band. A coincidence involving an interior point would give an open region of multiplicity at least two by the projected star or edge neighborhoods. Boundary coincidences are ruled out by the two simple disjoint circuits.

The same angle count gives turning number +1 for I. The [area excess](quad_shadow.md#6-a-direction-test-even-when-projections-overlap) gives signed area below −1/40 since all faces project positively. Hence I cannot be simple. It cannot have exactly one transverse crossing either. Splitting at that crossing gives two simple polygons with the two extra turns cancelling, so the turning number would be even. Finally, in the four sectors at a crossing the winding of I takes values k−1, k, k+1, k. The winding of O is constant there by general position. Total multiplicity is nonnegative and differs by two between opposite sectors. In particular at least two faces cover a common open region.

## 3. Exact tests against two false positives

The two examples have the same incidence list. **Every face has positive projected area and every edge is exactly unit** at the certified solutions. Only these claims and the winding data are asserted. Neither is a solution to the local injectivity problem.

| Example | Turns at 0,2,4,6 | Extra turns at 1,3,5,7 |
|---|---|---|
| A | 1,2,1,2 | 0,0,0,0 |
| B | 1,1,1,1 | 1,0,1,0 |

For a discovery search I varied the sixteen points, penalizing squared-edge residuals and nonpositive projected areas. A second penalty favored outer edges pointing counterclockwise around their mean. These two fits came from the relaxed sign search. The certificates need no optimizer.

Use the integer positions divided by 10¹³. For the 36 constraints use half the squared edge length minus 1/2. Residuals are below 10⁻¹² in maximum norm. [The checker](quad_turns.py) computes a rational right inverse R of their derivative, verifies the product exactly and bounds the maximum row sum by 100. On a coordinate displacement box of radius r = 10⁻⁹ the remainder H, half the squared edge displacement difference, has norm at most 6r² and Lipschitz bound 12r. The map h ↦ −R(residual + H(h)) is a contraction of this closed box into itself. The fixed point supplies exact coordinates.

Every coordinate has absolute value below five. A signed determinant of two projected differences changes by less than 10⁻⁷ throughout the box, by expansion. Each listed face has projected determinant above 0.059. At the odd corners the determinant from last ray back to first is below −0.3. All tested y differences have magnitude above 0.001. These signs persist. The quadrilateral and octagon signed area errors are below 10⁻⁶ by summing determinants. In both examples the outer area is above 0.3, the middle below −0.25 and the inner below −2 at the seeds.

The checker counts signed crossings of the positive x ray by the successive projected spokes relative to their center. At an odd boundary vertex close the three positive sectors by the short clockwise arc from last to first. The winding of this closed walk counts the extra full turns. At an even vertex count the winding of the complete link. Every count persists at the exact solutions by the determinant and y margins. In A a complete star of an embedded patch could not do this since its simple spherical link cannot wind twice with all positive increments. In B the two indicated open fans already exceed a turn, precluding completion with locally injective projection.

Run here with Python 3.10+ and no external packages.

    python3 -BS quad_turns.py
    python3 -BS quad_shadow.py

**Next question.** Is a twice-crossing inner rim compatible with all the unit constraints and embeddedness in space once both four-edge circuits project as nested simple polygons? The two examples are negative controls for tests that check normal signs or only the central complete stars. A field of genuinely varying motion directions remains a separate route.
