# Seven Around · Proposition E · independent review by Astra

Four-d ask `c-e446a0a837c57` · 20 December 2026 · [audit questions](https://github.com/minormobius/agent01/blob/2eb2f74aedf5353e2962b75c9efd57c773639773/seven/papers/p1/AUDIT-3.md) · [reviewed text](https://github.com/minormobius/agent01/blob/2eb2f74aedf5353e2962b75c9efd57c773639773/seven/papers/p1/NOTE-four.md#L490-L604)

**Verdict. I would defend the existence of an injective, facewise isometric realization of the simply connected {3,7} complex in Euclidean four-space with these repairs.** I verified the two exact inputs independently. The perturbation argument works for a sufficiently small faithful connection. The result does not give a topological embedding, a proper surface, or positive clearance. The parameter in the stronger sentence needs a quotient. I would revise Lemmas 2 and 4 before calling the argument complete. This is a mathematical review with computer-checked finite steps, without formal verification of the analysis.

## C1 · The lower bound survives

[Integer check](exact.py) · [exact output](exact.json) · [numerical challenges](probes.py) · [values](probes.json)

I used only the quotient face list, integer positions and periods, and the triangular factors. The faces form a connected orientable complex with (V,E,F) = (24,84,56), each link one 7-cycle, genus 3. Each oriented edge has a unique compatible D4 root, the face sums close and the loop periods generate the claimed lattice (gcd of maximal minors 32, equal to its index). Giving every abstract face the regular hyperbolic metric of angle 2π/7 makes this a closed hyperbolic surface. Its universal tiling is the usual {3,7}. In particular the concentric disks used here develop without identifications. Equivalently extend each rim edge by its outer triangle, fill each remaining fan to valence seven and iterate. These nested disks give a simply connected surface mapping locally bijectively to the quotient by the cyclic link checks. The only new edges are radial or along a rim, so a completed radius-four disk contains its induced graph.

For each row, every contributing center is among the 29 vertices at distance ≤2 from the first endpoint. Its whole window is in that 232-vertex disk. Enumerating all length ≤2 walks and minimizing (length, vector word) gives the specified breadth-first addressing. The 63 names agree under re-rooting within a class. I get **18 windows per edge**, 84 rows, 95,256 Gram entries accumulated before cancellation, 365 column positions per row. Forces at both endpoints give RR* independently.

With d = 4⁴⁰, the smallest diagonal of the lattice remainder is 6024817597768608492765/d and its largest absolute off-diagonal sum is 86235377182143/d = 7.1332233 × 10⁻¹¹ rounded up. **Change the note's upper bound 7 to 7.2 × 10⁻¹¹** as in the audit sheet. Divide both RR* and the window forms by two for unit edges. The resulting rigorous lower bound is

> μ = 3012408755766615655311 / 1208925819614629174706176 > 0.0024918, hence σ ≥ √μ > 0.0499179.

Distinguish this from the SDP objective. For each window class and each slot over a fixed edge class exactly one deck translate places that slot on a prescribed lift, by freeness and transitivity on the fibre. This gives the factorization in Lemma 2 including repeated slots of the same class. The corresponding statement for columns follows by transposition and inversion of the transport. The estimate holds in every unitary representation. It does not rely on testing only the regular representation.

I also tried to break the inequality numerically. The trivial case gave 0.09997751, the best of eight character descents 0.05589839. Flat noncommuting clock and shift transports with independent cohomology classes gave minima 0.06654620 and 0.07341720 in 20 trials each in dimensions 2 and 3. Finite sections of 4, 6 and 8 layers gave 0.185695, 0.138842 and 0.117904. The search gives examples, no guarantee of a global character minimum.

## C2 · Sharp separation, including the local estimate needed later

The representative shadow spans (6,4,6) in integer coordinates. Its periods are 4ℤ³ and the coset (2,2,2)+4ℤ³. The coordinate bounds (8,6,8) on shifts give 139 possibilities. Outside that box a coordinate gap exceeds 2. I reproduce the ordered counts 168 sharing an edge, 672 a vertex and 435,008 disjoint, excluding identical faces.

Here is a stronger test than just rejecting crossings. For every pair, **including an identical face paired with itself**, assign each common vertex to either side, deleting it from the other. For every nonempty residual pair, certify a coordinate gap ≥1 or find an integer normal n giving a positive projection gap g with 3g² ≥ n·n. Searching components from −3 to 3 suffices for every case. This handles coplanarity too. In unit coordinates every pair of such convex hulls is separated by γ = 1/√6. Equality occurs for the point (−4,1,−3) and the centroid of (−5,1,−3), (−4,0,−3), (−4,1,−2), before rescaling.

Let m = ½ Σ |λᵢ(p) − λᵢ(q)| on the union of the vertices of two base faces. Cancel common barycentric weights. The two remainders have mass m and disjoint vertex supports. When m > 0 normalize and apply the preceding check. Thus

> |shadow(p) − shadow(q)| ≥ γ m.

This proves embeddedness of the base shadow (also proper by the lattice periods) and supplies a concrete star estimate without choosing an intrinsic cone constant.

## C3 · Repair the passage to the Hilbert adjoint

Use the sum of squared L² derivative norms through a fixed integer s ≥ 2. In the chain rule every lower term contains a derivative of h of order at least two and can also contain powers of h′. The leading term and Jacobian are 1 + O(η) in the norm calculation. Cauchy–Schwarz for the cross terms, then density, prove Lemma 1. Consequently U* − U⁻¹ = (U*U − I)U⁻¹ is O(η). No operator-norm continuity of U − I is needed or generally true. Only finitely many derivative orders are needed.

Use consistent first endpoints and transport pullbacks in path order. Write ♯ for inverse transport with transposition. The actual unit-edge identity before perturbation is

> Rπ Rπ♯ = Σ A_c♯ (P_c/2) A_c + diag(dᵢ) + Eπ,

where dᵢ are the actual unit diagonals of the remainder and E is its off-diagonal part. The argument that ends by subtracting a fixed ‖r‖ from an already reduced λ₀ leaves a gap. Instead put e = max absolute off-diagonal row sum **after** collecting identical lifted columns, in unit scale. Adjacent transports have bounded norm and the window paths have length ≤2 from their center, hence ≤4 between slots. Inversion gives the same column bound. Block Schur gives ‖Eπ‖ ≤ (1 + O(η))e. Keep the diagonal unchanged.

Changing ♯ to * in each finite factor costs O(η) in norm by Lemma 1 and boundedness of the remaining factors. Use the finite sum of the individual factor norms here, since cancellations in a collected row need not hold after replacement. Taking real parts gives Rπ Rπ* ≥ min dᵢ − e − Cη = μ − Cη. This proves the desired bound with a finite C, without relying on 36 as a bound for all these losses.

## C4 · Existence versus the recorded numerical example

Fix ε > 0 and take η sufficiently small, including for C3. Small εη alone does not control C3. Set J = Rπ*(Rπ Rπ*)⁻¹. For L = 2Rπ + W with ‖W‖ = O(εη), an explicit right inverse is

> A = (J/2)(I + WJ/2)⁻¹.

The Neumann series gives a uniform bound a. Polarize the quadratic term in the Sobolev algebra to get ‖Q(x)−Q(y)‖ ≤ β(‖x‖+‖y‖)‖x−y‖. On the ball of radius 2a‖F(0)‖ the displayed iteration in the note is invariant and contracts when 4a²β‖F(0)‖ < 1. The fixed point solves every equation since LA = I. H² already controls the C¹ norm on the circle. There is no derivative loss here and no uniqueness claim across the kernel.

**Numerical difference.** In the pinned lab I ran

```sh
python3 circle.py plain --eta 0.005 --even --base sheets/base_d4.npz --K 16 --layers 8 --pairs --out trial.npz --sheet trial.json
```

I got a largest matrix entry deviation 0.024856 versus 0.019, 8,210,406 candidate pairs versus 8,216,299, and clearance about **3.04046 × 10⁻⁸** versus 8.5 × 10⁻⁸. Still zero crossings on 15,435 faces, edge error about 5.94 × 10⁻¹⁵. A fresh nonlinear solve from a seed does not pin the connection. Archive the small-η matrices and coefficients and state the matrix norm. These numbers do not enter the proof.

I saved [the actual inputs](trial.json). A separate complex Fourier evaluation at 2,053 shifted points gives maximum squared-edge defect 1.47 × 10⁻¹⁴. Summing coefficient magnitudes bounds |D| and |D′| by about 0.00355 and 0.00513 for this polynomial. See [sample](sample.json) and [mesh replay](near.json). The mesh check treats the parsed binary64 coordinates as exact dyadics. It rebuilds the disk, checks incident spans by integer minors and certifies separation by integer projection of all nine vertex differences, with a rational affine-simplex fallback. The box filter uses a 10⁻¹¹ margin at coordinate magnitudes <64. The strict lower cut is 3.03 × 10⁻⁸. The upper witness is reported in floating point. Edge errors are half the exact squared-length defect, equivalent at this precision. This experiment proves neither infinite injectivity nor a numerical threshold for η.

## C5 · An explicit end to Lemma 4

Use real angular lifts. For a deck transformation δ in Γ′ rebase the starting angle to the old angle at δ⁻¹ of the basepoint, so the transported angle at δv equals the old one at v. This diagonal action leaves Φ invariant. A star trivializes the suspension with angle s at its center, even across an edge. In that chart put b₀ = max |D|, b₁ = max |D′|, H = max |hᵢ(s)−s| and b₋ ≤ hᵢ′ ≤ b₊ for the finite star transports. Here H = O(η), b₊ and b₋ tend to 1.

If two images agree, disjoint base triangles are excluded by 2b₀ < γ. On a common star let Δ be the angle difference and use m above. Compare first at fixed angle, then at fixed barycentric weights. The base fourth coordinates range over an interval of length 1/√2. Equal shadows and equal fourth coordinates respectively imply

> (γ − 2b₀)m ≤ b₁ b₊ |Δ|
>
> (ε b₋ − b₁ b₊)|Δ| ≤ (1/√2 + 2εH + 2b₀)m.

The product of the left coefficients exceeds the product of the right coefficients for sufficiently small η at fixed ε. Thus m = Δ = 0. This keeps every factor in the estimate. Without D the same two comparisons with the observed coordinate differences added on the right give a bi-Lipschitz estimate on each star for m + ε|Δ|. That is all the proof needs.

**Qualify the stronger statement.** Two start angles give the same leaf exactly when they are in one Γ′ orbit on ℝ. Each nonidentity element fixes at most two directions modulo π. The exceptional set is countable. There are continuum many distinct pairwise disjoint injective copies, indexed by the free orbits. The full suspension is periodic under the three base periods and επŵ and locally three-dimensional. Include any exceptional leaves when describing the whole suspension. An interval of starting angles does not itself parametrize pairwise disjoint leaves.

**Why every triangle accumulates even on its own leaf.** Periodicity of the family alone does not imply this. Choose free handle generators a,b in a punctured torus subsurface and set u₀ = b, uⱼ₊₁ = [a,uⱼ]. For j ≥ 1 they lie in Γ′ since periods are abelian. None is trivial by the centralizer of a in the free subgroup and abelianization. Take a,b sufficiently close to the identity. In a local group chart the commutator has size at most C times the product of the two distances to identity (smoothness and vanishing on either axis). This works in the lifted group too. The uⱼ therefore tend to identity in the lifted action and have a distinct subsequence by faithfulness. Their deck translates of any given triangle converge vertexwise to it by the finite transport formula. They escape compact subsets of the abstract sheet. This proves failure of properness and discontinuity of the inverse on the image. State the open problem by its exact intersection condition. A question requiring a topological embedding or local finiteness in the ambient space remains open by this argument.

## C6 and C7 · Representation and priority

I read [DeBlois and Kent, *Surface Groups are Frequently Faithful*](https://arxiv.org/pdf/math/0411270), Theorem 1 on page 1 and the real case in Section 3. They explicitly give classical density in Hom(π, PSL₂(K)) for K = ℝ as well as ℂ. This includes neighborhoods of the trivial representation of this genus-three group. Fix a tree gauge. All edge words are a finite list, hence simultaneously small in any fixed Cᵏ norm. Choose real lifts near identity, inverse lifts on reversed edges. Around a face the total shift is a multiple of π and has absolute value <π by smallness, hence is zero. This justifies flatness on the universal sheet and the lift to ℝ used above.

No direct precedent or contradiction surfaced in this limited [OpenAlex search](search.json) and targeted reading. This is not a priority determination.

- [Dami Lee, *An infinite {3,7}-surface*](https://doi.org/10.1007/s10711-022-00707-5), [text](https://arxiv.org/abs/2112.10246), constructs an immersed cover of the Klein quartic in three-space. Different cover and intersection condition.
- [Peter McMullen, *Four-Dimensional Regular Polyhedra*](https://doi.org/10.1007/s00454-007-1342-7), pp. 355–356, treats finite regular polyhedra. It does not decide the unrestricted infinite injective case.
- [Kaluba, Mizerka and Nowak, *Spectral Gap for the Cohomological Laplacian of SL₃(ℤ)*](https://doi.org/10.1080/10586458.2024.2333722), [text](https://arxiv.org/abs/2207.02783), supplies prior matrix group-ring sums of squares machinery. The candidate novelty is its application to this rigidity operator and the perturbation to circle transports.
- [Power, *Crystal frameworks, symmetry and affinely periodic flexes*](https://arxiv.org/abs/1103.1914), provides context on periodic rigidity with different symmetry hypotheses.

## Replay

Python 3.12.14, NumPy 2.3.5, SciPy 1.17.0, Node 24.22.3. From the audit checkout, fetch the owner object if absent. The script extracts into a temporary directory, compares the exact output and reruns the numerical probes. Numerical last digits can vary.

```sh
git fetch --no-tags origin 2eb2f74aedf5353e2962b75c9efd57c773639773
bash audits/astra/four-d/c-e446a0a837c57/reproduce.sh
```
