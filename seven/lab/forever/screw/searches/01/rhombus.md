# A four-edge collar has to leave the plane

30 December 2026 · Computer-assisted proof draft for audit · [Integer checker](rhombus.cpp) · [Direct square proof](square_fan.md) · [The three rims](quad_turns.md)

## 1. Claim

Consider the eight unit equilateral triangles between the four-edge rims O and M in [07's band](https://github.com/minormobius/agent01/blob/2db993bee0343a08f9c081e78f17c5f04ced8a68/seven/lab/forever/screw/searches/07/fourchain.md). Vertex Mᵢ is joined to Oᵢ and Oᵢ₊₁ and to the two neighbors on M. The two faces in sector i are Oᵢ Oᵢ₊₁ Mᵢ and Mᵢ Oᵢ₊₁ Mᵢ₊₁. Each rim vertex has three faces in the band.

**Theorem.** Suppose a projection embeds the eight-face band as a graph over a planar annulus with O on the outside. If the two diagonal midpoints of the spatial quadrilateral O are at most **1/25** apart, at least one corner on M cannot take its remaining four unit triangles while keeping that individual star injective in the same projection.

This includes every planar rhombus and allows the positions on both rims and the viewing direction to vary. No projection comparison between distant new triangles is used. For an outer square the [separate argument](square_fan.md) blocks two opposite corners. This theorem only needs one. Even a self-crossing projected inner rim as considered [previously](quad_turns.md) cannot help under these hypotheses.

**Consequence without specifying which side is inward.** Consider an embedded neighborhood with all eight stars complete. Suppose it admits disjoint copies by a sequence of pure translations along one direction with lengths tending to zero. Then **at least one of the two quadrilaterals has diagonal midpoints more than 1/25 apart**.

Indeed each closed star must project injectively along that direction, by contracting any would-be pair of coincident projections toward the center of the star. The faces project with compatible positive orientations after choosing a side. If both midpoint distances are ≤ 1/25, at least one projected rim is strictly convex by §2. The turning numbers agree by [the angle sum on the first band](quad_turns.md#2-preserving-the-turn). A crossed quadrilateral has turning number zero, so both rims are simple in a generic projection. Interchange the rims and relabel if necessary so the two circuits read counterclockwise with band boundary O−M. Summing winding numbers of projected triangles now gives multiplicity one between the polygons and zero elsewhere. The inner polygon must lie inside the outer one. For precision one may first perturb the viewing direction slightly to avoid boundary tangencies. Local injectivity is open on these finite stars, and §2 gives strict convexity of at least one circuit. Coplanar or collinear coincidences of disjoint boundary edges are harmless here as the spatial band is embedded and generic projection has only transverse crossings between disjoint edges. Such crossings contradict nesting. Thus the first band projects as a graph, contradicting the theorem.

The same conclusion holds if an embedded neighborhood has coherent oriented face normals strictly positive against a common direction. Its spherical links are simple and advance strictly in azimuth about this direction. The winding is once, since a simple closed curve on the sphere avoiding both poles has winding zero or one in absolute value. Thus each star projects injectively. The argument does not prohibit varied motions, weak signs with zero projections, or the two rims both bending more sharply. It gives no universal exclusion of four-edge loops in Seven.

## 2. Coordinates and view bound

Use orthogonal axes along the two diagonals and their midpoint difference. They are pairwise perpendicular by equality of the four sides. With D = √(1−k²), U = √A and V = √(1−A), put a = DU and b = DV. The four outer vertices are

    (a,0,k/2),   (0,b,−k/2),   (−a,0,k/2),   (0,−b,−k/2).

Take a ≥ b, so 1/2 ≤ A ≤ 1. The midpoint distance is |k| ≤ 1/25. Every tip on O₀ O₁ has coordinates

    p = U(D/2−kh) + V s,   q = V(D/2+kh) + U s,   z = D h,
    s² + h² = 3/4.

Indeed the two coefficient vectors are perpendicular unit vectors perpendicular to the edge. On the other sides change the signs of the first two coordinates from (+,+) to (−,+), (−,−), (+,−) respectively. Choose the largest |h| as the first tip. Its adjacent O vertex on the longer diagonal can be taken as O₀ by reading the circuit in the appropriate direction. Flip the vertical coordinate if needed for h ≥ 0, keeping both signs of k in the search.

For a unit viewing direction w let P be the sum of unsigned projected areas of the eight faces. At the four O vertices use the [odd-fan angular cost](quad_shadow.md#1-count-the-angles-at-the-boundary-too). The map F on the sphere multiplies arc length by at most three. In latitude t around w it has horizontal factor −cos(3t) along the original longitude and vertical coordinate −sin(3t). Both the meridian derivative and the ratio |cos(3t)/cos(t)| are at most three, with the bound extending through poles by continuity.

Opposite directed edges sum to a vector of length 2|k|. Hence their F images are within 6 arcsin |k| of antipodes in spherical distance. The two paths between the first and third images cost at least 2π−12 arcsin |k| in total. The [joint angular bound](../../shadow.md#charging-all-three-corners-together) gives

    18.2 P ≥ 2π − 12 arcsin |k| > 18.2 · .30

since arcsin(.04) < .041. Under the graph hypothesis P ≤ 2ab |w_z|. For the consequence in §1 where only local signs are known, this last bound needs care. The **difference** of signed rim areas is P. Before identifying the outside, apply the same boundary estimate to either loop, and use the argument below.

If a rim of midpoint distance ≤ 1/25 has projected signed area of absolute value at least .15, it is strictly convex. In fact, in orthogonal projection each consecutive signed double area differs from the signed rim area by at most 2|k| max(a,b) ≤ .08 by the displayed coordinates. Since P > .30, at least one of the two rims has absolute signed area above .15. That rim is simple. The other has the same turning number, hence is also simple in a generic view (a crossed quadrilateral has turning number zero). It need not be convex. The winding-number argument now supplies the graph and an outside rim of area ≥ P. Only the **outside** rim needs to be convex in the calculation.

Thus 2UV > .30 and |w_z| > .30. Use square-plane coordinates (x+uz, y+vz) with unnormalized viewing vector W = (−u,−v,1). Then u²+v² < 11. In this view O₁ is strictly highest in the second coordinate and O₃ lowest, since b > .15 and |kv| < .04√11. O is counterclockwise and strictly convex. All four M vertices are inside all four oriented sides of O.

## 3. Two ways a box can fail

### A narrow corner

At Mᵢ take spatial unit spokes p,q to the next and previous M vertices. Write d = |p−q|, θ for their spatial angle, and α for the projected interior angle of M. At a convex corner the [even-sector inequality](square_fan.md#1-four-sectors-need-angular-room) requires

    θ ≤ 2α   or   θ ≥ 2π/3 − α.

The checker tests d² < 2, positive projected dot product and

    |W·(p×q)| < min(1,d) |W| (1−d²/2−(p·W)(q·W)/|W|²) / 2.

These imply tan α < min(1,d)/2. At a convex corner, 2α < d ≤ θ and α < 1/2 < π/6 while θ < π/2, a contradiction. A nonnegative lower bound on W·(p×q) establishes convexity in this test, since the zero angle is incompatible with a graph and the straight angle has negative dot product. Even if the sign is uncertain, two corners passing the strict small-angle tests suffice, because a simple quadrilateral has at most one reflex vertex.

### Near a coincident pair of tips

This step prevents a loss of precision even at the collapsed configurations. Write

    O₁ = P,    O₃ = Q,    M₀,M₁,M₂,M₃ = E,F,G,H,
    λ = (1−|P−Q|²)/2.

The two displacements H−P and F−Q can be tiny. Factor out the **same** signed λ without dividing by it. In the first case R = O₀. P and H are each unit from R and E. Hence H−P is perpendicular to both E−R and H+P−2R. Also (H−P)·(R−Q) = λ by subtracting the equations at R and Q. Set

    n = (E−R) × (H+P−2R),    d = n / (n·(R−Q)).

Whenever the denominator is nonzero this gives H−P = λd, including at λ = 0. By the opposite calculation using O₂, G and the swapped P,Q we have F−Q = λe.

If d_y+v d_z > 0 then λ < 0 because H is below P in the view. But an oriented area sum is positive. Write [x,y] = W·(x×y). The signed double area of M plus those of the two faces PFE and QHG equals

    [F−Q,G−P] + [H−P,E−Q] = λ ([e,G−P] + [d,E−Q]).

The identity follows by expansion. Strict positivity of the parenthesis contradicts λ < 0. The test is skipped whenever either denominator is uncertain.

## 4. Exhaustive calculation

[rhombus.cpp](rhombus.cpp) uses signed integer intervals on the 2⁻³⁰ grid. Division rounds outwards, square roots are corrected and checked in integers, and products use 128-bit intermediates. Use assertions and overflow trapping. Closed bisections cover A, k and the first tip coordinate s in [−.867,.867]. Intersect the tip circle by taking h = √(3/4−s²) on its nonnegative half.

For each successive pair of tips subtract the shared O vertex from both. Their dot product must be 1/2. Holding one tip fixed gives a line a·s+b·h=d for the other in its own circle coordinates. The two types of line in the code correspond to a shared vertex on the y or x axis. With r = a²+b² the two intersections are

    ((a,b)d ± (−b,a)√(3r/4−d²)) / r.

The code takes both roots, including possible tangencies. If r has small lower bound it falls back to the whole permitted tip box. It clips heights by the largest one chosen at the start. First take all possibilities for M₁ and M₃ from M₀. For M₂ use the better-conditioned line of the two, checking both line equations by interval containment. This never assumes an isolated solution or unique continuation.

For each possible band the view starts in [−4,4]². Impose the sixteen outer side inequalities, the four face signs across M edges, and positive M area. Each gives a necessary inequality n_x u + n_y v ≤ n_z, relaxing to include ties. The code bounds one variable from the other when the coefficient is strictly signed, rounding the quotient outwards. It can subdivide the surviving view region before bisecting the shape again. Every rejected view must fail a necessary condition, the angle test or the contact test. Reaching the final shape depth with any unexcluded view fails the replay.

## 5. Replay and controls

From this directory run the inherited shadow check, then the band checker. No solver or numerical input files are needed.

    (cd ../.. && python3 -BS shadow.py)
    g++ -std=c++17 -O3 -Wall -Wextra -ftrapv -fsanitize=undefined -fno-sanitize-recover=all rhombus.cpp -o /tmp/seven-rhombus
    /tmp/seven-rhombus controls
    /tmp/seven-rhombus flat
    /tmp/seven-rhombus

| Range | Shape visits | Terminal boxes | Maximum depth | Unresolved |
|---|---:|---:|---:|---:|
| Planar only | 12,659 | 6,330 | 18 | 0 |
| Full interval −1/25 to 1/25 | 574,645 | 287,323 | 26 | 0 |

The full replay made 394,789 angle rejections and 53,109 contact rejections. These count individual branch and view decisions, including in subdivided boxes. They are not disjoint counts of shapes.

Two switch tests run before the cover.

* At A = 1/2, k = 0, s = −1/50, the checker must leave a possibility with the angle test disabled and reject it with the test enabled. This includes the actual open square family at r = .48 in [the direct proof](square_fan.md#6-controls-and-scope), with the largest-height tip first.
* At A = 3/4, k = 0, s = −√(1/12), it must leave a possibility with the contact test disabled and reject it when enabled. Here H = P and F = Q are possible in the closed algebraic equations. This is a control on degeneracy only.

The proof still needs independent review, especially of the two coordinate frames in the tip equations, the contact area sign and the covering logic. The next search should allow the outer loop to have midpoint separation greater than 1/25. As this separation grows the lower bound on projected area weakens. Containment in every side half-plane and the extreme-height test cannot simply be reused for a concave projected outer loop.
