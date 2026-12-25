# Separating disk 1094 and growing the sheet

Computer-assisted proof draft for independent review. This concerns finite disks in the simply connected triangular complex X with degree seven. All placements are facewise affine in Euclidean three-space. Edges are exactly one unit long. Disjointness includes the boundaries and interiors of all faces.

## Result

**Given any ε > 0 there are two disjoint embedded copies of the full radius-three disk, each within ε of the original placement 1094 at every vertex.** In fact one can fit a short continuous family of pairwise disjoint copies there. All 85 vertices and all 112 faces participate. Both copies may move. This does not show that one copy can remain fixed at its original coordinates.

There are also the following independent, explicit finite certificates. The shift column bounds the largest displacement from 1094 of any of its 85 original vertices across the copies, in the stored frame. All counts in the first four numerical columns are per sheet.

| Extent | Vertices | Edges | Faces | Complete stars | Disjoint copies checked | Original-site shift below |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Ring 3 | 85 | 196 | 112 | 29 | 2 | 0.000602 |
| Ring 4 | 232 | 546 | 315 | 85 | 2 | 0.239095 |
| Ring 5 | 617 | 1,463 | 847 | 232 | 2 | 0.654825 |
| Partial ring 6 | 1,294 | 3,018 | 1,725 | 433 | 2 | 0.728416 |
| Full ring 6 | 1,625 | 3,864 | 2,240 | 617 | 1 | 1.521104 |

The largest pair completes **201 of the 385 new fans** needed for a full sixth ring. There are 184 left. The complete sixth ring is a separate single-sheet result. The examples share an abstract core. Their coordinates can change between stages. The quantitative closeness for every ε is proved only for the first row. No maximum radius, separation at radius six, infinite extension or path between successive examples is claimed.

### Reading the sixth ring

The pair has 333 of 385 outer edge tips. A tip adds a triangle along one old boundary edge. Closing a fan also fills the sector at a boundary vertex until it has seven incident triangles. The previous record had 140 closed fans. The gain of 61 is a difference in counts after refitting the geometry. The two examples need not close the same fans.

| Incident triangles before ring six | Rim vertices | Closed | Fraction closed |
| --- | ---: | ---: | ---: |
| Two | 238 | 143 | 60.1% |
| Three | 147 | 58 | 39.5% |

In cyclic order, a longest run of 8 closed fans begins at vertex 511. A longest run of 4 unfinished fans begins at vertex 359. Numbering starts at zero and follows disk.py. Run `python3 chart.py outer` to reproduce these counts. The search order, the earlier bends and the shared edge tips can all influence which vertices close. These observations describe this example only.

## 1. What changed at disk 1094

Earlier force checks found a nonnegative combination of incident normal speeds which must sum to zero at the original coordinates. A motion pointing strictly to the positive side of every face at every corner is impossible there. The way around that condition is to change the base placement slightly before separating the two copies.

Use integer coordinates from islands.json, entry 1094. A position P is mapped to A P / 9, where

    A(x,y,z) = ((x+y/2)/3, √3 y/6, √(2/3) z)
    G = 18 AᵀA = [[2,1,0],[1,2,0],[0,0,12]].

The determinant of A is positive. Hence oriented triple products have the same signs in the two coordinate systems. For vectors a and b put g(a,b) = aᵀG b. For each edge write p, u, v, w for the endpoint differences of the four arrays P, U, V, W in exact.json.

The integer replay checks the following equations on all 196 edges.

    g(p,p) = 18 · 9²
    g(p,u) = 0
    g(p,v) = 0
    g(p,w) + g(u,v) = 0

The differential R(P) of the half squared edge lengths in this metric has rows acting by g(p,·) on the edge differences. Its rank is 196 already modulo 1009, so it has full row rank over the reals. The implicit function theorem gives analytic exact-unit placements P(s) = P + sU + O(s²) near zero. The expression V+sW satisfies the tangent equations on P(s) up to O(s²) by the last two identities. To correct it, choose an analytic right inverse H(s) of R(P(s)), for instance by fixing invertible columns at s = 0. Then

    D(s) = [I − H(s) R(P(s))] (V+sW) = V+sW + O(s²)

is an exact tangent field on the bent placement.

At 31 vertices V is nonzero and pairs strictly positively with every incident oriented normal. These give 88 strict corner signs. At the remaining 54 vertices V vanishes exactly, and W gives all 248 remaining strict signs. Thus for every sufficiently small positive s, the tangent field D(s) is strictly transverse at **all 336 corners**. The first-order change in the normal has no effect on the leading term at a vertex where V vanishes. The integers in the arrays may be large. Only existence of a sufficiently small parameter is used here.

The original placement has minimum vertex distance one, as verified directly. More generally, a unit-triangle placement with pairwise vertex distances greater than √(2/3) is embedded. If disjoint vertex sets supported intersecting simplices, draw independent vertices according to barycentric weights with the same mean. The expected squared distance is the sum of the two variances. Each is at most 1/3 since for a unit simplex of dimension at most two it equals (1−Σpᵢ²)/2. This contradicts the distance bound. For an intersection beyond a shared face, first cancel common barycentric mass and renormalize. This separation criterion continues to hold for the small bends.

## 2. Why the tangent field yields disjoint sheets

For a fixed sufficiently small s, full row rank integrates D(s) to an analytic curve of exact-unit placements through P(s). Here and below, graph projection near a boundary vertex needs an extra check. Strictly positive face speeds alone could allow a projected fan to wind too far around its vertex.

At a vertex use projection along its velocity at time zero of this curve. Every successive projected sector has positive angle strictly below π. At an interior vertex the spherical link is simple by embedding and avoids the two projection poles. Its azimuth increases strictly and winds once. Indeed a simple closed curve in a punctured plane has winding number zero or ±1, and the strictly increasing azimuth excludes zero. Thus the sectors cover a neighborhood exactly once.

At a boundary vertex the original disk has two or three incident faces. Use V as the limiting projection direction if nonzero, otherwise W. For three sectors let a,b,c,d be the successive outgoing rays. If the oriented projected determinant for a,c or b,d is nonnegative, the corresponding two angles sum to at most π and the total is below 2π. Otherwise the first two sum to more than π and a strictly negative determinant for a,d guarantees the total is below 2π. The verifier checks this disjunction. The strict total-angle bound persists by continuity. In the larger examples the check instead follows signs relative to the first ray. They start positive, avoid zero and never return to positive after becoming negative. Since each increment is below π this also excludes a full turn.

For completeness, take any point of the initial sheet, including a point on an edge or face. Its interpolated velocity has positive dot product with all incident oriented normals. Project along that fixed velocity. The preceding vertex tests, or the ordinary one- or two-face projection at other points, give a local graph. At a boundary point complete the missing projected sector with auxiliary triangles, subdividing it into angles below π. Their auxiliary vertices may translate with the velocity of the point. These faces are only for the graph argument and need no length constraints. After local subdivision at an edge point if needed, all sectors still project to a common small neighborhood once for nearby times, with strictly positive normal speed near the point.

At a fixed projection the height derivative on each moving face is the normal dotted with the interpolated velocity divided by the normal dotted with the projection direction. It is bounded below by a positive constant locally. Heights agree at moving seams. The analytic edge tests at a fixed projection give finitely many pieces on a sufficiently small closed time interval, with persistent equalities handled by either incident face. Thus height increases strictly throughout. If arbitrarily short time intervals contained intersections at distinct times, compactness and initial injectivity would give a common limiting preimage. Its local graph rules out those intersections. The same local graphs and compactness preserve injectivity within each sheet.

First choose s small enough for the desired closeness, then restrict the time interval. This proves the stated result at 1094. The same local argument applies to the strictly transverse first copy of each of the four paired finite examples below.

## 3. Finite certificates independent of the motion argument

The explicit pairs can be checked without invoking the local graph argument. The files three, fourNear, five and outer with suffix .json describe a first sheet. The files with B appended before .json give a second sheet. single6.json gives the separate complete sixth ring. The coordinates are approximate integer numerators divided by Q = 10¹⁴⁰. The following bounds prove existence of nearby exact coordinates. They also certify the separation of all pairs of faces at those coordinates.

**Combinatorics.** disk.py builds the regular disk from oriented rings, giving each boundary edge a new tip and each boundary vertex enough private neighbors to reach degree seven. The partial example includes the entire radius-five disk. It retains some edge tips and only whole intervening fans, each with both required tips. The indices are checked against the canonical sixth disk. Adding tips and then filling the selected fans attaches patches along boundary arcs. The verifier checks vertex links and Euler characteristic. verify.py identifies the original core by matching an oriented edge and tracing all its adjacent faces. A rational grid enclosure using integer square roots gives the shift bounds in the table.

**Length equations.** At the stored physical approximation x, use half squared lengths minus 1/2 as residuals. Each vertex after the first has one to three earlier neighbors. Solve the linearized edge equations in index order, using a right inverse of the matrix of outgoing edges to earlier neighbors. The one-row formula divides the row by its squared norm. The two-row formula takes cross products with the common perpendicular. The three-row formula uses the adjugate. All denominators are checked nonzero.

For edge numerator a = Xᵢ−Xⱼ and previous vertex bound Bⱼ, the right-hand side after multiplying by Q is bounded by Q + ‖a‖₁ Bⱼ for unit sup-norm input. The code sums the absolute numerator columns times these bounds, divides by the absolute determinant and rounds upward. This gives a right inverse H of norm B < 10³⁵. The squared-length errors and velocity equation errors at stored coordinates are below 10⁻¹¹⁰.

Set r = 10⁻⁶⁰. On the closed displacement box of sup radius r the nonlinear remainder for half squared lengths is bounded by 6r². The continuous map h ↦ −H(residual + remainder(h)) maps the box into itself because B(10⁻¹¹⁰+6r²) < r. Brouwer's theorem gives an exact placement there. The derivative changes by at most 12r in operator sup norm. Since 12rB < 1/2 the corrected derivative has a right inverse of norm at most 2B.

**Velocities.** For the first sheet of each pair the stored velocity components are bounded by 100. At the exact placement the tangent equation errors are at most 10⁻¹¹⁰ + 1200r. Hence a correction of sup size at most 2B(10⁻¹¹⁰ + 1200r) < 10⁻²⁰ makes the field exactly tangent. Round positions and velocities down on a grid of scale S = 10²⁰. Their total coordinate errors are below 2/S. In a triple product of two edge vectors and one velocity, each edge component changes by at most 4/S, and each velocity component by at most 2/S. Expanding the six products using component bounds 2, 2, 101 gives error below 10⁶/S. All accepted signs have greater slack.

**Face separation.** Grid boxes padded by two integer units exclude distant face pairs. A spatial hash indexes every unit cube touched by each padded box. For each remaining pair, cancel any common barycentric mass. The possible residual supports are covered by assigning each shared vertex to one side or the other. Each pair of supports must be strictly separated by a tested plane. Integer face normals and cross products of edges are candidate directions. The required strict projection gap exceeds four grid units times the 1-norm of the direction. This accounts for both position errors. The second sheet uses distinct vertex IDs, so the same check includes every inter-sheet pair. In the largest pair it covers all 5,949,525 unordered pairs of triangles.

## 4. Replay and scope

Run `python3 verify.py` in the certificate directory with Python 3.10 or newer and assertions enabled. The replay uses the standard library and integer tests. Compare with replay.log. The growth search used nonlinear optimization, sparse linear steps, and fan-by-fan placement. The verifier takes the coordinates as untrusted input and does not require those solvers. The right-inverse and pair checks build on the Seven project's seven/lab/patch_exact.py. The two-parameter argument uses the rotated-star disk and its original orientation from the crystal study.

In the lab, the two-copy view multiplies the coordinate differences for visibility. Only 1× represents the stored pair to display precision. A matching-vertex displacement is not a minimum surface gap. The independently checked statements concern the enclosed exact placements. The infinite three-dimensional problem remains open.
