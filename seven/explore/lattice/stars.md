# Disk 1094 and a common obstruction to closing the sheet

Computer-assisted proof draft for independent review. The unrestricted seven-triangle problem in three dimensions remains open.

## What the browser measures

A star consists of the seven oriented unit equilateral triangles around a vertex. The original disk has 85 vertices, 112 triangles and 29 complete stars, with ten different shapes up to rigid motion and reflection. The refitted pair has 433 complete stars per sheet. All vertex numbers start at zero. The original data and growth data order the second and third rings differently. To switch between them, the browser matches the oriented edge (0,1) and traces faces.

The 29 stars have 63 edges between them and 77 spokes going out to the rim. Take the particular 29 velocities in islands.json for 1094. They preserve the 63 lengths to first order and point strictly to the positive side of all incident faces at each complete star. No velocity is asserted on the rim. Each star has a positive weighted sum, yet all 63 interior pairs cancel. Exactly 48 of the 77 rim terms are nonzero. In the browser's common integer units,

    sum over the 29 stars = 17,157,964,885 = sum over the 77 exposed spokes.

For example, edge (0,1) contributes +120,864,240 at vertex 0 and −120,864,240 at vertex 1. This calculation is separate from the two-parameter separation of the entire 85-vertex disk, which permits a small change of base before the two sheets move apart. Both earlier finite results survive.

The 486 stored periodic bases give a useful comparison. Of these, 478 use only shapes in the disk. None uses all ten. Only 17 of the disk's 63 pairs of adjacent complete stars recur with the same join anywhere in the sample. A single trial matches at most six such edges, possibly in unrelated places. At the central star, 120 trials match the shape. The best simultaneous fit is three of seven neighbors, achieved by 29 trials. One is trial 131407, site 19, matching neighbors 1, 6 and 7. For centers 0 through 7 the best respective scores are 3, 2, 0, 1, 1, 1, 2, 3. These counts are for a finite sample. The argument below covers arbitrary compatible assemblies of the indicated local shapes.

## Claim and hypotheses

Let B be a connected boundaryless simplicial surface with degree seven, with a reference map p into Euclidean three-space that is affine and unit equilateral on every face. Global injectivity of p is unnecessary. Suppose graph balls grow subexponentially, meaning that the limsup of their n-th root sizes is one. This includes finite B and periodic bases with finitely many vertex types under a finite-rank translation lattice. Each graph step then changes the integral translation indices by bounded amounts.

Use the following library of ordered lists of seven outgoing vectors.

* All 492 indexed cycles obtained from the four close-packing registers, giving 13 shapes. This includes each complete star of the original 1094 disk.
* All 433 complete stars of each of the two stored refits outer and outerB.

The precise library consists of the grid lists in robust.py. Each reference star may independently choose one list, a cyclic starting point, traversal direction and orthogonal frame. Each of its seven unit vectors must differ from the corresponding transformed grid vector by at most 10⁻⁹ in Euclidean norm. No global packing chart or agreement between local frame choices is imposed.

Under these hypotheses the following conclusions hold.

1. On an oriented B, every bounded infinitesimal field that preserves all edge lengths to first order and has nonnegative dot product with every incident oriented face normal at every vertex vanishes. This includes fixed-period fields on an oriented periodic base.
2. Let π be any simplicial covering of B with at least two sheets. There is no injective facewise affine unit-edge placement x in three-space of the covering surface with |x(v) − p(πv)| ≤ η = 10⁻¹³ at every vertex. No periodicity of x, minimum gap, or differentiable deformation is assumed. B may be nonorientable.

For the simply connected regular triangular complex X with valence seven the successive nonzero ring sizes start with 7 and 21 and obey aₖ₊₁ = 3aₖ − aₖ₋₁. Thus X grows exponentially and cannot be a finite-sheet cover of a subexponential B. Indeed a ball in a finite-sheet cover has size bounded by the number of sheets times the size of the projected ball. The second claim therefore applies to rolling X out over any such base within the stated error.

These conclusions leave open a base outside this library, a construction whose lifts drift away from it, or a single growing sheet without a subexponential base. In particular there is no restriction here on the size of a finite disk with a free boundary.

## 1. One weight per shared edge

Orient a star locally. For three successive outgoing unit vectors a, b, c define

    q = a · c,     h = det(a,b,c),     z = 3 + 6q.
    w(b) = −sign(h) W(z).

Here W interpolates linearly between the following values.

| z | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| W | 0 | 21 | 29 | 22 | 35 | 28 | 42 | 43 | 63 | 73 |

For grid evaluations clamp the argument to [0,9]. Since a · b = b · c = 1/2, the oriented unit normals on the two faces have dot product (1−4q)/3. Thus z is nine times the squared sine of half the angle between them. With consistent orientations the triple at the other end is (c−b, −b, a−b). Direct expansion preserves q and h. Both ends therefore assign the same signed weight, even across a cell seam. Reversing all face orientations changes the signs of both the weights and the oriented normals.

Write F = Σ w(b)b at a star. Its norm is at most 7 × 73 = 511. We will prove the following common inequality for each allowed star and any vector u, with N ranging over its oriented unit face normals.

    If N · u ≥ −10⁻¹⁰ |u| for every face, then F · u ≥ |u| / 250.    (1)

The coefficients were found by searching linear inequalities numerically and then choosing integer values. Only integer arithmetic enters the certificate tests.

## 2. Finite verification and error bounds

The physical chart for the packing library is

    A(x,y,z) = ((x+y/2)/3, √3 y/6, √(2/3) z).
    G = 18 AᵀA = [[2,1,0],[1,2,0],[0,0,12]].

In the current layer both horizontal step coordinates are 0 modulo 3. In the layers just below and above, each pair shares residue 1 or 2 modulo 3, giving four choices of register. Unit steps satisfy x²+xy+y²+6z²=9, so |x|,|y|≤4 and |z|≤1. The verifier check.py regenerates the twelve directions in each register and all simple seven-cycles with unit successive differences, up to rotation and reversal. Counts are 126, 120, 120 and 126. Full Gram matrices of the lists up to dihedral permutation classify the 13 shapes. This also checks each actual star of 1094, including the ones whose local frames differ.

The original vertex chart is A P/9. For its complete stars the possible z values are 0, 1, 3 and 6. The browser uses the exact edge contribution w · (Pⱼ−Pᵢ)ᵀ G vᵢ / 648 with v from islands.json. The common divisor is for display. The verifier checks all normal signs, tangent equations and cancellations directly.

For robust.py, put H = 10¹⁰. The close-packing steps are rounded by the integer square-root formulas in pack. Coordinate errors are at most (1, 1+4/6, 1+1/3)/H, so the Euclidean error is below 3/H. The refit steps are obtained from the stored position differences with denominator 10¹⁴⁰ by rounding each component down to a multiple of 1/H. The earlier finite verifier, included as verifygrow.py, gives a nearby exact placement within 10⁻⁶⁰ per position coordinate for each sheet. In brief, the half-squared-length residuals are below 10⁻¹¹⁰ and the triangular right inverse has sup norm below 10³⁵. On a box of sup radius r = 10⁻⁶⁰ the nonlinear remainder is at most 6r². Applying the negative right inverse to residual plus remainder maps this box into itself, so a fixed point solves the length equations. These exact steps are also within 3/H of the library.

For each grid star S let nⱼ = Sⱼ × Sⱼ₊₁ and compute F₀ by the same rule on the grid. The verifier checks the following six inclusions, one for each coordinate vector e and sign.

    F₀ ± e/100 = Σ λⱼ nⱼ,     λⱼ ≥ 0,     Σ λⱼ ≤ 100,000.

It tries triples of normals and verifies the determinant formulas by cross multiplication. No floating-point feasibility threshold is used. There are 1,358 lists and 8,148 inclusions. A reversal changes the signs of the normals and the force and permutes the tests. Under an orthogonal transformation R both normals and force transform by det(R)R, so one may work in the chosen frame.

Put δ = 10⁻⁹. A true star within δ of the grid has each outgoing vector of length one. Replacing the grid vectors changes each cross product by less than 3δ, each h by less than 4δ, and each z by less than 13δ. The grid check gives z < 8.999990. Hence for every adjacent pair of true unit normals the normalized sum e satisfies N · e = √(1−z/9) > 0.001 for both normals.

If the grid |h| exceeds 10⁻⁷, its sign is stable and the weight changes by less than 21 × 13δ, by the slope bound on W. Otherwise the grid check gives clamped z ≤ 10⁻⁶, so even a sign change alters the weight by less than 0.000043. Summing the errors of seven weighted vectors gives |F−F₀| < 0.0004. Under the premise of (1) we have nⱼ · u ≥ −(3δ+10⁻¹⁰)|u| because the true cross product has norm √3/2. Use the coordinate of u with largest absolute value and the inclusion subtracting its signed coordinate vector. This yields

    F · u ≥ [1/(100√3) − 100,000(3δ+10⁻¹⁰) − 0.0004] |u| > |u|/250

for u nonzero, proving (1).

## 3. Cancellation and growth

Here is the counting argument used twice below. Suppose there are bounded vectors Dᵢ and antisymmetric edge steps Mᵢⱼ of norm at most one with

    Mᵢⱼ · (Dⱼ − Dᵢ) = 0,
    Σⱼ wᵢⱼ Mᵢⱼ · Dᵢ ≥ |Dᵢ|/500.

On an oriented surface the weights are symmetric. If D is nonzero, center graph balls at a nonzero vertex and write Sₙ = Σ |Dᵢ| over the radius-n ball. On summing the second inequality the internal edges cancel by the first identity. Edges leaving the ball start on its last ring. Consequently

    Sₙ/500 ≤ 511 (Sₙ − Sₙ₋₁),     Sₙ ≥ (255500/255499) Sₙ₋₁.

This forces exponential growth in contradiction to bounded D and the volume hypothesis. For the first claim take D equal to the field and Mᵢⱼ = pⱼ − pᵢ. Apply (1). On a fixed finite repeat one can simply sum over the cell, including edges crossing its seams.

## 4. Comparing different lifts without a gap assumption

Assume for contradiction an injective placement as in the second claim. For a chosen local orientation at a vertex, order the lifts of that vertex by the relative heights of the corresponding lifted triangles over any one incident face. We justify that this defines a total order, agrees across adjacent faces, and is preserved by following an edge with its orientation transported.

Two different lifted copies of a given face are disjoint. The same holds for two different lifts of the two-face disk across an edge, by the covering property and injectivity. Over a unit equilateral face the displacement from the reference triangle is affine with Lipschitz constant at most 4η, by the three barycentric gradients of norm 2/√3. Projection onto the reference plane therefore has lower Lipschitz bound 1−4η and the graph of the lifted face has slope below 5η. All lifts cover the reference centroid in projection, since the reference margin √3/6 is much larger than η. The strict height order of any two lifts is constant throughout their common projected interior by convexity and disjointness.

Across an edge use the projection along the normalized sum e of the two consistently oriented reference normals. Both normals have dot product greater than 0.001 with e. The reference projection is a rhombus with the common unit edge as a diagonal. The tips have opposite signed altitudes of magnitude greater than 0.00086, with feet at the midpoint. This follows by resolving each unit triangle's altitude into the direction perpendicular to both the edge and e. The four consecutive signed double areas have the same sign and magnitudes greater than 0.00086. Each changes by less than 10η under the vertex shifts. The lifted pair therefore projects to a convex quadrilateral with its two triangles on opposite sides of the shared diagonal. It is a graph there.

At the centroid of either lifted triangle of the first pair, the other pair's corresponding triangle covers its projection in both charts, along e and along the individual reference normal. For example the reference projected centroid has margin above 0.0002 since each projected edge length is at most one and its double area is above 0.00086. Vertex moves of size η cannot exhaust this margin. Both projection directions have positive dot product with the perturbed oriented normal, so both comparisons measure the same side of the second triangle's plane. The order therefore transfers across the edge. Around each star this gives one order on the vertex fiber. Following any edge gives an order-preserving bijection between the two fibers.

Let y be above x in a vertex fiber, and put d = y − x at that vertex, with 0 < |d| ≤ 2η. In one incident triangle choose the point at fraction t = 32|d| of the way from the vertex to the centroid. The points with those barycentric coordinates in the two lifts differ by d plus an error of norm at most 4ηt. In projection to the reference face their respective margins are at least (1−4η)t√3/6 > 8|d|. Their projected separation is below 2|d|, so we can compare them at a common projection. The slope bound gives, for each incident unit normal,

    N · d ≥ −4ηt − 10η |d| ≥ −200η |d|.

This estimate is relative to the gap itself. In particular (1) yields Fᵢ · d ≥ |d|/250 even if there is no smallest positive gap.

## 5. Two limiting positions in every fiber

The scalar Fᵢ · x is strictly increasing along the fiber order and bounded because all its points are within η of pᵢ. By the last inequality its inverse on this subset of the real line is 250-Lipschitz. It extends to the supremum and infimum by taking limits. Call the two limiting positions xᵢ⁺ and xᵢ⁻. They are distinct since there are at least two lifts. Their difference Dᵢ has norm at most 2η and Fᵢ · Dᵢ ≥ |Dᵢ|/250.

An order-preserving bijection sends any increasing cofinal sequence to a cofinal sequence, with the same fact at the lower end. If an extremum is attained, take the constant sequence there. Following the edge from i to j therefore gives |xⱼ⁺ − xᵢ⁺| = |xⱼ⁻ − xᵢ⁻| = 1 by continuity. This works simultaneously for every edge, regardless of the permutation of the lifts around a loop. Define

    Mᵢⱼ = ((xⱼ⁺ − xᵢ⁺) + (xⱼ⁻ − xᵢ⁻))/2.

The difference of the two squared lengths gives Mᵢⱼ · (Dⱼ − Dᵢ) = 0. The norm of Mᵢⱼ is at most one and its distance to the reference step is at most 2η. Thus

    Σⱼ wᵢⱼ Mᵢⱼ · Dᵢ ≥ (1/250 − 1022η) |Dᵢ| ≥ |Dᵢ|/500.

Apply §3. For a nonorientable B, run this calculation on the orientation double cover of B. Each oriented vertex uses the entire original fiber, ordered using that orientation. Reversing orientation exchanges the two limits. Adjacent oriented vertices have the required bijections, and ball sizes at most double. No lift of the map π to the orientation double cover is required. The resulting contradiction proves the second claim.

## 6. Reproducing the comparison and proof

Run these in the unpacked proof directory with Python 3.10 or later and assertions enabled. No third-party libraries are needed.

    python3 check.py
    python3 robust.py
    python3 scan.py
    python3 verifyjet.py
    python3 verifygrow.py outer

The first two scripts check the packing enumeration, original force sums and all six inclusions for each list. The last two replay the earlier finite certificates. The separation argument in §§4–5 uses the local projection estimates from the earlier crystal work with new angle bounds and the order on an entire fiber.

For the catalog scan the signed fold codes are 0 for a flat edge and sign(h) times 1, 2 or 3 for z = 1, 3 or 6. Starting from an oriented face the next tip is determined uniquely by such a code. Indeed its dot products with the two preceding spokes fix its in-plane component, and the signed determinant chooses the normal component. The zero code has a unique coplanar continuation. For a pair, start both words on their shared edge, transporting orientation. Allow a simultaneous cyclic-order reversal fixing that starting spoke, and an overall sign change, accounting for choice of orientation and a possible reflection. For a neighborhood, try every alignment of the center with one common choice for all seven neighbors. Each neighbor's word starts back toward the center. The verifier also reconstructs each retained overlay by an exact change of basis from three independent center directions and tests equality of the full neighbor coordinates. The displayed coordinates may be rounded only after these comparisons.

The saved disk.json contains the arrays for the interior field and original stars. In repeats.json the pairs array lists original edges with a matching join somewhere in the trial. Each best entry records a trial site, the simultaneous matching neighbor IDs, and the changed coordinates in the original chart. A null entry means the center shape does not occur. The extra field counts sites outside the ten shapes and the orientable field refers to the stored finite cell with its translations identified.

The negative result is conditional on the stated library, growth and proximity hypotheses. The catalog frequencies are not used to prove it. The finite pair does not supply a contradiction because its free rim has no opposite endpoints in the sum over complete stars.
