# Seven around, fourth audit · four-d c-7a614b3ce9995

**I would defend Theorem 1 as an injective, facewise isometric map of the simply connected {3,7} complex into Euclidean four-space.** The repaired proofs of Lemmas 2 and 4 work with the conventions and rounding correction below. The finite certificates reproduce. The map has a discontinuous inverse. The calculation gives no certified numerical threshold for the existence argument. Theorem 9 also survives.

I reviewed [the ask](https://github.com/minormobius/agent01/blob/6a0f784a710f3ffe67306c6751212eae01eec90f/seven/papers/p1/AUDIT-4.md), [Draft 2](https://github.com/minormobius/agent01/blob/6a0f784a710f3ffe67306c6751212eae01eec90f/seven/papers/p1/DRAFT.md) and its [PDF](https://github.com/minormobius/agent01/blob/6a0f784a710f3ffe67306c6751212eae01eec90f/seven/papers/p1/paper.pdf) on `claude/brave-allen-3un2fh` at `6a0f784a710f3ffe67306c6751212eae01eec90f`. I started with Draft 1 at `3f63ef7b30ac754524c421b60d122df6e12d8965`. The lab files did not change between them. This covers the added ramps material. Earlier independent passes were [A](../c-71dfbed7cf1d4/README.md), [B](../c-a0b3edfda7318/README.md) and [C](../c-e446a0a837c57/README.md).

- [D3 · Recomputed numbers, figures and ramps](numbers.md). All 14 clearances pass. Correct the 0.35 claim, vector norms, stack dimensions, lattice origin and the definition of a ramp step.
- [D4 · Source checks](references.md). Two citations need correcting. There is a closer comparison for infinite sheets with creases.
- [Additional consequences](#what-the-exact-construction-cannot-do). Every sheet from the faithful construction escapes every slab. The general unit-edge slab problem stays open. The exceptional angles really are dense.

## D5 · What I would ask for first

1. **Make the bridge from the integers to the operator checkable on paper.** Specify the edge orientation, transport convention, window index order and normalization, one exact diagonal and row bound, and the column estimate. Give the pinned data and a short verifier independent of the SDP. This is the point at which a referee has to trust both the geometry and the analysis. Display the integer comparison in Lemma 2.
2. **State the topology of each result in its first sentence.** Reserve “realisation” for the unit-edge definition in section 1. Call Proposition 6 a PL placement with edge error below δ. Keep the free-leaf and accumulation arguments next to Theorem 1. Restrict the open three-dimensional question to an infinite injective flat unit sheet without a prescribed gap or symmetry. Several stronger versions have already been excluded. Say “largest example we found reported” and label the finite clearances as numerical for faces without a shared vertex.
3. Put the two lines of exact rank reasoning for Proposition 5, the quotient action for Lemma 4 and the inverse-continuity argument for Proposition 6 into the text. Distinguish the computed connections from the existential smallness hypothesis. No check here puts either saved example within that hypothesis or certifies an infinite numerical sheet. The unboundedness and density arguments below can replace some of the speculation in sections 8 and 10.

## D1 and D2 · Counting and symmetries

**Proposition 2.** Reinstate **0 < c ≤ 1** in the statement. The proof uses it to include adjacent corners. For arbitrary c apply the estimate to min(c,1), with open balls so equality is allowed. The issue is real even for one star. With centre 0 and rim (eᵢ + eᵢ₊₁)/√2 in seven dimensions, indices cyclic, spokes and rim edges are unit but all nonadjacent rim pairs are √2 apart. This illustrates the missing implication. The inverted corner estimate as proved applies to the truncated clearance, hence also to the untruncated one once the ceiling drops below 1.

For the layer counts, the numbers of one- and two-parent rim vertices change by (s,t) → (2s+t,s+t) from (7,0). This gives |Vₙ| = 7F₂ₙ₊₁ − 6. One can identify the annular construction with X by continuing a marked face across edges. Backtracks and vertex circuits generate the relations in the simply connected dual cellulation, and each ring has a parent path with no edge skipping a ring. See the [first audit](../c-71dfbed7cf1d4/proof.md). The full numerical table now checks. It gives upper limits, with no assertion of attainment.

**The triangle argument works.** Recenter the rings at one vertex. A nonadjacent vertex with a common neighbour lies in ring two and has at most two parents. At either vertex the excluded neighbours meet at most four of the seven link edges. Choose an untouched edge at each end. The resulting triangles cannot share a vertex. All are available for vertices of Vₙ₋₁, so apply the corner bound there. In fact for n ≥ 2 the triangle gap is at most 1. Take adjacent interior vertices and at each exclude the other and their two common neighbours. At most six link edges are touched, yielding disjoint triangles with points a unit apart. Thus Figure 4's cap at 1 works here. For c = 0.35 in four dimensions the last allowed layers are **17 for corners, 18 for triangles**. Packing alone does not prove that near contacts form parallel stacks.

**Proposition 3.** Counting sums of at most n signed steps gives the binomial bound and first failures 17, 40, 229. This proves the direction obstruction, including the translation-only corollary. A necessity claim about noncommuting rotations needs a separate argument. The count does not control all ways of orienting a finite list of local shapes.

**Proposition 4.** Pass on the affine span. Finite face stabilizers turn finite orbit count into finite index. To avoid any ambiguity about the noncocompact form of Bieberbach, take a free pair in that subgroup. Words of length at most n give exponentially many distinct Euclidean isometries with translations in an O(n) ball and linear parts in a compact set. Discreteness gives uniform separation in these coordinates by applying an identity neighbourhood to inverse products. Packing permits only polynomially many. A sequence tending to identity and the finite stabilizer give distinct converging copies of each face.

**Proposition 5.** The obstruction works. The numerical rank test in `probe/rep.py` can be dispensed with. In SO(3) the quaternion scalar gives |cos(kπ/7)| ≤ √3/2, leaving k = 2,3 up to reversal. In Spin(4) one trivial projection gives incompatible squares of the lifts of x. With two nontrivial projections choose y lifts with cube +1 and the signs of the x lifts so the two product seventh powers agree. The lifts for each separate generator are conjugate on the two sides, hence that generator fixes a plane. For mixed classes a nonzero quaternion fixed by xy would conjugate the distinct projections. Equal classes give 1 ⊕ 3.

For translations in the 3D factor, the first two constraints leave 2 + 2 parameters. The last is seven times projection onto the xy axis, which cannot be parallel to the x axis. Varying the x translation alone hits that scalar constraint. Dimension 3 remains. In mixed 4D the first two again leave 2 + 2 and the last operator vanishes. In both cases these dimensions are exhausted by moving the origin, since there are no invariant vectors in the factors. Perfectness kills translations in trivial factors. The k/7 star-heptagon obstruction then follows. See [B](../c-a0b3edfda7318/README.md).

## D2 · Almost unit over B

**Proposition 6.** The reverse triangle inequality gives length error ≤ εκ. On this base the added vertical step can shorten a sloping edge. Proposition 7 excludes meetings over disjoint faces. Over one face or common subface the vertex orders agree under increasing transport and hence under affine interpolation. Any exceptional fixed directions must be pulled back to the starting vertex. There are countably many forbidden starts.

For the stronger version order a single fibre by a group order invariant under monodromy, e.g. a right order with right monodromy. Transport this order to all fibres. It is path independent. In each vertex fibre enumerate the lifts independently, assign weights 2⁻ʲ for j ≥ 1 and use the midpoint of each cumulative weight interval in the transported order. **Add** ε times that number to the existing fourth coordinate of B, with ε < δ. Replacing the two base heights would lose the length estimate. The width is at most 1/√2 + ε.

For inverse continuity choose a support vertex of the point with positive barycentric weight. In a small neighbourhood in the shadow its weight stays above some α > 0. Other branches over the star differ at that vertex by at least ε times half the selected lift's weight and have consistent order at every other vertex. The height gap over a common projected point is at least α times that positive amount. The embedded, locally finite shadow then forces any converging image sequence eventually into the chosen local branch. This proves a topological embedding even at edges and vertices. The gap is local to a selected lift. Infinitely many vertices above one base vertex stay bounded, so this example is nonproper.

## D1 · The finite checks and the analytic argument

**Propositions 7 and 8.** [Pass C's exact verifier](../c-e446a0a837c57/exact.py) produces the [same integers and witness](../c-e446a0a837c57/exact.json) byte for byte. The shadow test has 56 faces, 139 translations, 168 ordered edge contacts, 672 corner contacts and 435,008 disjoint pairs. Splitting common support gives 435,008 + 2·672 + 4·168 + 6·56 = 437,360 residual cases including equal faces. Removing the common barycentric mass and normalizing proves the γm inequality with γ = 1/√6 attained. Say “interiors disjoint” in place of “none is folded flat”. In projection 48 of 84 adjacent pairs are coplanar.

The certificate has 84 rows, 18 windows per edge and 95,256 terms. At integer scale put H = 4⁴⁰. Minimum diagonal numerator is 6024817597768608492765 and maximum absolute off-diagonal row numerator is 86235377182143. Changing to unit length halves the matrix. The exact certified lower bound is

> μ_cert = (6024817597768608492765 − 86235377182143)/(2H) = 3012408755766615655311/1208925819614629174706176 ≈ 0.002491806119855133.

This gives a singular-value lower bound of about 0.04991799. Keep the paper’s 0.0499. The owner’s verifier prints ≥ 0.049918, rounding up past what this bound alone proves. The fraction is a certificate value. Optimality is unknown. Restrict the stress claim to the stated representation Hilbert spaces and distinguish the periodic calculation on Σ from arbitrary stresses on infinite B. Say a character with value about 0.0559 was found. A global minimum or impossibility for radius-one certificates needs proof. I did not recompute the exploratory large-disk spectral fits.

**Lemmas 1 and 2.** The chain rule and change of variables control U*U − I and hence U* − U⁻¹. No operator-norm continuity of U − I is used. For clarity orient each edge class once and base its function at its first endpoint. For a → b use (RπD)ₐᵦ = Bₐᵦ · (D_b ∘ hₐᵦ − D_a). Compose pullbacks in path order. Transport to the first endpoint of every slot in this convention. In the verifier slots are sorted pairs of shortest, lexicographically first paths of length ≤ 2 from the centre, then sorted as edges. Reverse paths for ♯ and sum repeated slots. A particular slot has exactly one translate on each given lifted edge of its class. This is why the window sum descends, including multiplicities.

Collect identical lifted columns **before** bounding the off-diagonal remainder. Symmetry and path inversion give the same column bound, as required by block Schur. The paths have length ≤ 4 and the diagonal stays unchanged. In replacing ♯ by * sum errors of the individual finite factors, as the draft now does. This is the repaired argument.

One rounding slip remains. From dᵢ ≥ 0.0024918 alone one cannot subtract e and retain 0.0024918. Use min dᵢ = 6024817597768608492765/(2H) ≈ 0.002491806155521249. Even subtracting the rounded cap 3.6·10⁻¹¹ leaves more than 0.0024918. Write **min dᵢ − e ≥ μ** for the advertised μ, or use the exact e and μ_cert throughout. The positive margin does not depend on η.

**Lemma 3.** With ε fixed, J/2 followed on its right by the stated Neumann inverse is a right inverse of L. The quadratic Sobolev algebra estimate gives a self-map and contraction when 4a²β‖F(0)‖ < 1. H² on the circle controls C¹. State the spaces as 96 vertex components to 84 edge components. Only finitely many derivatives are required. Replace an unqualified “all derivatives” by the needed orders or explain the smooth finite-dimensional PSL parametrization.

**Lemma 4 and Theorem 1.** Restore the explicit action from the notes. With real starting angle θ set

> δ · (v,θ) = (δv, t_θ(δ⁻¹v₀)), for δ ∈ Γ′.

Then the new angle at δv equals the old angle at v by uniqueness of transport. The B point also agrees. This explains the inverse, the well-defined map and the star product chart. The two displayed estimates in the paper are the intended ones. Once 2b₀ < γ, both points lie over one star. The left coefficient product tends to γε and the right to zero, forcing m = |Δ| = 0. The free starts omit at most countably many real angles. Countable orbits leave continuum many disjoint sheets.

For the family, the same action of Γ descends by normality of Γ′. It shifts B by its periods, preserves transported angles and conjugates stabilizers. Thus even the union of just the free sheets is period invariant. Adding π gives the fourth period επ. The phrase “no walk ever comes back to a storey it has left” fails for a backtrack or a face circuit. Specify a **nontrivial based loop in B on a free sheet**.

**Theorem 9 and Appendix B.** The two repairs survive. Exclude the finitely many coincidences and antipodes at the relevant endpoints. The two caps of radius below π/2 leave an open choice, and the final closing locus may be a zero-sphere in d = 3. In d ≥ 5 its affine span together with either base edge fills the ambient space. The forbidden span of an old triangle and that edge has dimension ≤ 4. Finitely many such closed sets leave choices. For two faces closed at once, distinct planes through their common edge meet only on its line. In the coplanar case distinct equilateral tips lie on opposite sides. This proves injective extension, with no analogous conclusion about failure of extension in d = 4.

## What the exact construction cannot do

**The upper bound in D2 is right.** At graph distance n the fourth coordinate differs by at most 1/√2 + 2b₀ + εκn. At fixed ε choose η so 2b₀ ≤ 1 − 1/√2 and εκ ≤ σ simultaneously. This is a choice of sheet for each σ.

**There is also a linear lower bound on maximum excursion for each fixed faithful sheet.** Γ′ contains the commutator subgroup of a free pair in Γ because the period quotient is abelian. In particular Γ′ is not solvable. A common real fixed angle would give a common projective fixed direction, putting its faithful image in a conjugate of the solvable upper triangular group. Hence at every angle some based loop of B advances the angle strictly, using the inverse if necessary. The displacement functions are continuous and π-periodic. Compactness modulo π gives finitely many loops whose maximum displacement everywhere exceeds some δ > 0. Let L bound their lengths.

Concatenate k of these loops, each time choosing one that advances the current angle by at least δ. The lift ends over the **same B vertex**, within graph radius kL, at least εkδ − 2b₀ higher. A slab normal with a fourth component sees an unbounded projection since the other displacements there are bounded by 2b₀. A purely horizontal normal sees an unbounded projection along one of the three independent periods of B, up to bounded correction. **No slab in any direction contains this construction.** The constants depend on the connection. This is consistent with arbitrarily small prescribed upper slope and leaves section 10's existence question for other exact constructions open.

**The exceptional angles are countable and dense in the small faithful construction.** Here is an optional strengthening. Work in the connected Lie group of real lifts of PSL₂(ℝ) on directions, the universal covering group. The commutators uⱼ of section 8 approach the identity there, by the local commutator estimate for sufficiently small generators. They remain nontrivial. In the free pair, a nontrivial element commuting with a is a power of a, impossible for uⱼ in the commutator subgroup, and b starts the induction. Faithfulness persists on projection. This proves the accumulation argument already in the paper.

The closure of the lifted Γ′ is a nondiscrete closed subgroup. By the closed subgroup theorem its Lie algebra is nonzero, invariant under the adjoint action and contained in sl₂(ℝ). A proper nonzero invariant subspace gives an invariant line, taking the Killing orthogonal complement in dimension two. Normalizing a line spanned by a nonzero traceless matrix permutes its one or two complex eigenlines. An index-at-most-two subgroup would be triangularizable over ℂ, hence solvable. This contradicts the nonabelian free subgroup of Γ′. Thus the Lie algebra is full and the closure is the entire connected group.

In any open angle interval take a lift of a hyperbolic map with a simple real fixed point there. Nearby lifts retain a fixed point there by opposite displacement signs on the two sides. Density realizes one in Γ′. This proves the asserted density of bad starts, and also density of every angle orbit. It uses the real lifts. Density in PSL alone would leave a possible integral shift. The argument does not certify faithfulness of floating-point data or a sampling claim about “most loops”.

**A rate specific to these sheets.** Among Vₙ there are O(n³) possible B vertices by the lattice periods. One fibre has Ω(φ²ⁿ/n³) visits. Its real angles lie in an interval of length ≤ 2κn, and the position on this fibre is (ε+b₁)-Lipschitz in the angle. Consecutive sorted visits give an O(n⁴φ⁻²ⁿ) upper bound on the minimum gap for the fixed sheet. Two different lifts of one B vertex are nonadjacent, and one may lift the same incident face at them to obtain disjoint triangles in Xₙ₊₁. This gives a reason for a faster upper envelope. A finite plot cannot establish an asymptotic equality or a decrease at every layer.

## D1 · Section 11 audit trail

| Row | Scope of the earlier pass |
|---|---|
| Proposition 2 and Theorem 9 | A checked the 3D corner columns for 0.5, 0.1, 0.01, 0.002 with limits 9, 16, 24, 30 and the extension repairs. The whole new table and triangle step were checked here. |
| 3D sheets | Yes, 2,507,680 and 17,325,441 pair counts in A. |
| Propositions 3–6 | Yes for 3–5. B read the FCC version of 6 and gave the order construction. The sloping base version was checked here. |
| Lattice search | B independently found 41 in the stated restricted search, six full rank and congruent. Keep the restrictions. |
| Proposition 7 | Yes, including the residual inequality in C. |
| Proposition 8 | Yes for the exact certified lower bound. |
| Lemmas 1–4 and Theorem 1 | The quotation and repair history match C. Keep the two clarifications above. |
| DeBlois–Kent | Yes, Theorem 1 and the real case in section 3. |

Change “wrote its own code and did not run ours” to “wrote independent checks and also replayed the authors’ programs”. See [B's reproducer](../c-a0b3edfda7318/reproduce.sh) and [C's](../c-e446a0a837c57/reproduce.sh). Replace “reviewed once” by the actual scope and dates. The present audit is a mathematical review plus independent computations, with no proof-assistant certification.

## Reproduction

From an audit checkout containing this directory and the previous passes, fetch the owner object if absent. The script extracts only the pinned `seven` tree to a temporary directory. I used Node 24.22.3, Python 3.12.14, NumPy 2.3.5 and SciPy 1.17.0.

```sh
git fetch --no-tags origin 6a0f784a710f3ffe67306c6751212eae01eec90f
d=audits/astra/four-d/c-7a614b3ce9995
bash "$d/reproduce.sh"
# Optional additional owner certificate and all-pairs runs
bash "$d/reproduce.sh" owner
```

The default checks both owner self-tests, the independent exact data, both archived solutions, the paper tables, the 84 loops and 14 finite disks. [Owner runs](owner.txt) are separate cross-checks. [Numerical details and tolerances](numbers.md) distinguish the exact, stored-coordinate and exploratory claims.
