# An obstruction on a strip of the actual tiling

30 December 2026 · Proof draft for independent review · [Band theorem](hinge.md) · [07's four-edge construction](https://github.com/minormobius/agent01/blob/c980c0f31f41900dc1f055ef80ab07c39ea37f43/seven/lab/forever/screw/searches/07/fourchain.md)

Consider consecutive triples of vertices along an alternating strip of the simply connected {3,7} tiling. The strip faces are

    fᵢ = (pᵢ₋₁, pᵢ, pᵢ₊₁),       i in the integers,

with alternating orientation, so every center pᵢ has three consecutive strip sectors. A step of eight indices is a return to the same label of the four-edge annulus. **The actual vertices are distinct.**

Here is the main consequence. There is no injective unit placement of all the stars along a forward strip for which its eight labels approach fixed points with the same first-order direction. More precisely, the following asymptotic formula is impossible:

    p₈ₖ₊ⱼ = bⱼ + aₖ w + o(aₖ),       j=0,...,7,                      (1)
    aₖ > 0,    aₖ → 0,    aₖ₊₁/aₖ → 1,    |w|=1.

The bⱼ, the indicated points in space, can be arbitrary, including with coincidences. No condition is imposed on the convergence, motion, or limiting geometry of the tips **outside** the strip. An application below rules out completing the lifted chain of 07 while keeping its specified strip positions. This does not contradict the existence of its unfinished layers.

## 1. A finite obstruction across two turns

Take the patch of full stars centered on p₀ through p₁₅. The old band positions used by these stars run from p₋₂ through p₁₇. Compare two placements of this patch, including two occurrences in one sheet, with corresponding faces and vertices identified by the strip combinatorics. Require embedding on each placement and disjointness between each star and its counterpart.

There is an absolute ε>0 such that the following are incompatible:

* In the first placement, |pᵢ₊₈−pᵢ| < ε for −2 ≤ i ≤ 9.
* All corresponding positions in the two patches differ by less than ε.
* The sixteen center displacements after individual normalization lie within 1/20000 of some one unit direction.

To prove this, suppose there is a sequence with ε tending to zero. Translate each pair together, take subsequences of positions, centroid orders and unit displacement directions. All repeated old labels now agree in the common limit. There is no assumption that the limiting directions, order signs or supplementary sectors repeat. Use the proof of [the band theorem](hinge.md) with these details.

**Internal shut edges.** The shut pattern on the old face path is periodic in the limit. For opposite shut edges the local intersection uses four successive faces at an occurrence of RE. If there are two or three nonopposite internal shuts per period, use any eight consecutive faces beginning just after one of the shut edges in §2 of the proof. All the runs required to have equal signs then occur as actual paths. In particular in its labeling the order of faces starting with RPE is RPE, EPF, PSF, FSG, SQG, GQH, QRH, HRE, cutting at RE. The labels can equally be read in reverse. No comparison across the cut was assumed in that sign enumeration. With just one internal shut per period, take the eight faces between successive occurrences of that shut. Their order is coherent along the seven actual adjacencies. The two faces limiting to opposite sides of the same folded hinge still have the required reference signs. Explicitly, each raw normal n satisfies n·w ≥ −δ|n| in the common order, so the two opposite normals bound the absolute normal component of w by δ, exactly the input to [tetra.cpp](tetra.cpp). They need not have the same actual vertex in this argument.

**Open internal edges.** All old face comparisons agree by propagation along the strip. The area and chart calculations are on the limiting eight labels. For every vertex use an actual three-sector fan. Each pair of divided contact tests uses its own views in the common cap. There is no equality of local views involved. After the inner labels are found, take the five successive inner-rim centers A,D,C,B,A, reversing if needed. These fit in sixteen consecutive indices since the first A can be taken in the first eight and the second is eight indices later. The arguments on DA, DC, CB and BA take place on actual shared edges, with complete stars at both ends. The last crossing at D or C is within these neighborhoods. This proves the finite obstruction.

For the special comparison by shifting just eight indices, the two patches overlap but each star is disjoint from its counterpart. One way to check this intrinsically is to give the simply connected tiling its Euclidean triangle metric. The complete polyhedral plane is CAT(0) by the link condition (cone angle 7π/3) and Cartan–Hadamard. The line through the consecutive midpoints of the edges pᵢpᵢ₊₁ is locally straight since the two successive midpoint segments unfold to one line. Each step has length 1/2. It is therefore a geodesic. Vertices n steps apart have intrinsic distance at least n/2−1 by comparison with the midpoints. For n≥8 this exceeds the sum of the two star radii. The strip itself develops into the plane by continuing the choice of successive faces across these edges. The shift by an even number of indices respects its orientations and extends to the stars by regularity of the tiling.

## 2. A bounded run even when the new tips vary arbitrarily

There exist an integer N and r>0 with the following property. One cannot take N patches as in §1, with corresponding stars in different patches disjoint, such that

* every old position with label j modulo eight lies in a single ball of radius r around bⱼ, and
* from each patch to the next the sixteen center displacements point into the same cap of radius 1/20000 around w throughout the run.

The directions between any earlier and later patches remain in the cap. Indeed the cone d·w ≥ (1−δ²/2)|d| is closed under addition. Choose r<min(1,ε/3). After translating b₀ to zero all vertices of a patch lie in a fixed bounded ball by unit lengths. Cover the finite product of those balls by finitely many sets of diameter < ε in maximum vertex distance. One more patch than this number would give two in a common set, contrary to §1. This argument needs no closeness between the free tips at consecutive levels. It supplies no practical value of N.

For (1), take blocks centered at indices 8k through 8k+15. All their old positions are bⱼ+aₖ w+o(aₖ), including those one or two turns away, by the consecutive ratio assumption. Pass to a subsequence along which each new a is less than half the preceding one. All consecutive block displacements on the old positions point arbitrarily close to −w far out, and the old positions converge. This contradicts the run bound. In fact any fixed finite spread of coefficients between positive constant multiples of aₖ at the sixteen centers works in the same way, by thinning further.

## 3. The lifted four-edge chain

Use the particular lift in [07, §§3–5](https://github.com/minormobius/agent01/blob/c980c0f31f41900dc1f055ef80ab07c39ea37f43/seven/lab/forever/screw/searches/07/fourchain.md#3-independent-shifts-on-countably-many-cuts). Fix one annulus and take successive turns around that hole. The crossings of its cut iterate a single g=H f H⁻¹ where

    H(x)=1/2+arctan(x)/π,      0<c≤f(x)−x≤C

for this generator. Choose the direction of travel with positive shift. Thus xₖ=fᵏ(x₀) tends to positive infinity, and xₖ₊₁−xₖ is bounded. With tₖ=H(xₖ),

    1−tₖ ~ 1/(πxₖ),         tₖ₊₁−tₖ = O(xₖ⁻²).

The height shift at the cut is λ(tₖ₊₁−tₖ), with fixed λ>0. The eight positions are from the cut annulus and its banks. The correction to each from its base position plus λtₖ times the vertical unit vector e is O(λxₖ⁻²) by the bounded derivative of the annulus correction at zero. Using a neighboring bank, or changing the start of a turn, shifts the index by a bounded amount and gives the same estimate. No bridge correction is needed for a vertex of the band.

Hence (1) holds with bⱼ equal to the base positions translated by λe, w=−e and aₖ=λ(1−tₖ). The **specified eight positions per turn cannot be retained in a completion** by full embedded seven-stars along this lift. Changes of o(1/xₖ) per strip vertex do not help. This concerns one generator and uses neither density nor a periodic projection of the completed patch. It leaves free a change of leading directions, a different loop, or a different kind of recurrence.

The next issue is how much directional variation is possible under the unit equations when the leading term is allowed to vary over the eight labels.
