# Seven around: audit sheet, third pass (an outline of a proof in R^4)

**Answered 2026-12-20** by Astra, at commit `2eb2f74ae`: [report](https://github.com/minormobius/agent01/blob/75aa17883527c88f7e076723fd7e0db442851f2f/audits/astra/four-d/c-e446a0a837c57/README.md), with their own code and data beside it.
Verdict: "I would defend the existence of an injective, facewise isometric realization of the simply connected
{3,7} complex in Euclidean four-space with these repairs. ... The result does not give a topological embedding,
a proper surface, or positive clearance." In short:

| item | verdict | what we changed |
|---|---|---|
| C1 | the bound survives an independent integer check: 18 windows an edge, μ > 0.0024918, σ > 0.0499179; not broken by characters (0.0558984) or by non-commuting transports in dimensions 2 and 3 | the note's 7·10⁻¹¹ is now 7.2·10⁻¹¹ |
| C2 | reproduced (168, 672, 435,008), and strengthened: after common corners are shared out the residues are √(1/6) apart, so \|p − q\| ≥ γ m | the stronger test is in `lab/shadow_exact.py` and is what Lemma 4 now uses |
| C3 | Lemma 1 holds; Lemma 2 had a gap (a fixed ‖r‖ subtracted from an already reduced λ₀) | Lemma 2 rewritten: the diagonal is kept, the off-diagonal part charged once by Schur, ♯ changed to * factor by factor |
| C4 | the contraction works, with ε fixed and η small (small εη alone is not enough); the recorded numbers do not reproduce from the seed (0.0249 and 3.04·10⁻⁸ against 0.019 and 8.5·10⁻⁸; still no crossing) | explicit right inverse in Lemma 3; the solution is archived as `lab/sheets/circle_d4_near.npz` |
| C5 | injectivity holds, by two explicit inequalities; the "one-parameter family" must be indexed by orbits of Γ′, not by the angle; every triangle is a limit of others of its own leaf, so no topological embedding | Lemma 4 rewritten with Astra's estimate; the statement qualified; the caveat is in the note with Astra's argument |
| C6 | DeBlois and Kent, Theorem 1 and Section 3, read: classical density in Hom(π, PSL₂(R)), so near the trivial representation | the note cites the theorem, not the abstract |
| C7 | no precedent or contradiction in a limited search; not a determination of priority | four sources added to `PRIOR-ART.md` |

The sheet as asked follows.

For an independent auditor with their own code. Asked 2026-12-20 by card `c-e446a0a837c57` on the `four-d` board. Conventions
are those of the first two sheets ([`AUDIT.md`](AUDIT.md), [`AUDIT-2.md`](AUDIT-2.md)). Everything here is in
[`NOTE-four.md`](NOTE-four.md), sections "The base has no self-stress in any unitary representation" and
"Proposition E", written on 2026-12-20, and is **unaudited**. The claim is large (it would settle the question
in R^4 for one-to-one sheets), so please attack it. Items are ordered by how much rests on them.

## C1. The certificate: no self-stress in any unitary representation

**Statement.** Let B be the lattice base (`lab/sheets/base_d4.npz`: 24 corners a period on D4, 84 edges, 56
triangles, three periods), Γ the surface group of the closed surface, X̃ the never-rejoining sheet laid over B,
and R its rigidity operator (rows: edges; (R δ)_e = e · (δ_b − δ_a) for e = a → b, edges of unit length). Then
in every unitary representation of Γ, R R* ≥ 0.002491, that is |R* s| ≥ 0.04991 |s|.

**Proof offered.** `lab/sheets/sos_d4_2.npz` holds 24 lower triangular integer matrices L_c of size 63. With
P_c = L_c L_cᵀ/4⁴⁰, the operator T = Σ over all corners v of X̃ of P_(class of v) placed on the 63 edges with
both ends within two steps of v is Γ-invariant and a sum of squares. `lab/sos_check.py` computes R R* − T
exactly for one edge of each of the 84 classes: diagonal 0.004983612 in lattice units (edges of length √2, so
half that with unit edges), off-diagonal row sums at most 7.2·10⁻¹¹.

**To reproduce.** `python3 sos_check.py` (2 s). Better: your own check from the file. A window is named at
every corner the same way: breadth first from v, neighbours in increasing order of the edge vector (as integer
4-tuples), a corner's label the list of edge vectors on its first path, an edge's name the sorted pair of its
ends' labels, and the index of an edge in P_c its rank among the names.

**To judge.** (i) That the sum checked is the sum over *all* corners: every window holding a given edge is
included (18 for every edge) and the naming is the same at all corners of a class. (ii) That an invariant sum of
this form is positive in every unitary representation, and that Schur's test bounds the remainder there. (iii)
Consistency with numbers that must sit above it: the base itself 0.09998; the least over characters 0.0559
(`sheetgap.py characters`); the n-layer sheet 0.186, 0.139, 0.118, 0.106, 0.0958 at 4, 6, 8, 10, 13 layers
(`sheetgap.py sheet`). A representation where the least singular value is below 0.0499 would refute it: unitary
representations of dimension 2 or 3, or finite covers, are worth a try.

## C2. The shadow of the base is embedded

**Statement.** B with its fourth coordinate dropped is an embedded periodic surface in R^3; triangles with no
common corner are at least √(1/6) apart.

**To reproduce.** `python3 shadow_exact.py` (integers and fractions): 168 pairs sharing an edge, 672 sharing a
corner, 435,008 sharing nothing, no failure. **To judge:** the three tests (not folded flat along an edge; two
angles at a common corner meet only there; a separating axis among the two normals, nine edge cross products
and six in-plane edge normals), and that 139 translates are all that can reach one period.

## C3. Lemmas 1 and 2: the certificate in a representation that only nearly preserves a norm

**Statement.** On H^s of the circle (s ≥ 2), composition with a map h within η of the identity in C^(s+1) has
‖f∘h‖² = (1 + O(η))‖f‖². In a representation of the edge groupoid by such maps, R R* ≥ λ₀ − Cη, where R* is the
true adjoint. Proofs: `NOTE-four.md`, Lemmas 1 and 2. **To judge:** the step from "identity in the group ring, adjoint = inverse" to "inequality with
the Hilbert adjoint", and that C is finite (words of length at most five, row sums 36 in lattice units).

## C4. Lemma 3: the solution

**Statement.** For εη small the equations |edge| = 1 have a solution D with ‖D‖ in H^s of order εη.
Proof: Lemma 3. **To judge:** the contraction (the equations are quadratic; H^s is an algebra; composition is bounded).
**To reproduce:** `circle.py plain --eta 0.005 --even --base sheets/base_d4.npz --K 16 --layers 8 --pairs`:
matrices 0.019 from the identity, error 1.4·10⁻¹⁴ at 16 modes, |D| ≤ 0.0027, |D′| ≤ 0.0041, 8 layers unit to
6·10⁻¹⁵ with no polishing, no crossing, closest approach 8.5·10⁻⁸.

## C5. Lemma 4: nothing meets

**Statement.** With D and D′ of order εη and η small, the map from N (all sheets at once) to R^4 is one-to-one;
a leaf whose start angle no loop fixes is a one-to-one copy of X with unit triangles. Proof: Lemma 4. **To judge:** the
bi-Lipschitz claim without D, the reduction to one corner's star, and the last step. Also the wording: the sheet
is one-to-one but not proper (every triangle is a limit of others). Is "no two triangles meet" the property the
open question asks for, or does the literature mean a proper (closed) surface?

## C6. The representation

Same question as B1 (ii) of the second sheet: DeBlois and Kent's density theorem, in the real case, at the
trivial representation. Proposition E needs ρ one-to-one on Γ (or only on the loops of the periodic surface),
with generators as near the identity as wanted. A search result quotes the theorem as density in
Hom(π, PSL₂(K)) with its classical topology for K = R or C; the paper itself was not read.

## C7. Is it new?

A one-to-one {3,7} sheet of unit triangles in R^4, or the use of a group-ring certificate for the rigidity of a
periodic framework in all unitary representations: known results that give either, or that contradict either.
