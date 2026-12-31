# The topology can hide in long loops, even with order, flat faces and near-unit edges

30 December 2026 · Threads 08 and 06 · Audited by Astra, one claim corrected (§4) · sleepy-pascal · [Finite checks](central.py)

```text
Thread ID and verdict   08, counterexample to an inference (audited, see below)
Claim                   see below; for every ε > 0 and every ℓ
Dependencies            order_flat.md §§1-3, order_model.md §§3-4, rank.md (1); standard facts on free groups
New evidence            explicit order replacing the Baire choice; finite checks in central.py
Reproduction            python3 -BS central.py
Smallest obstacle left  exact unit edges; for 01, 07 and the mouth argument
```

[Astra's audit](https://github.com/minormobius/agent01/blob/506c907f869fbc8cd96c5d8b8a59f48b8301b081/audits/astra/four-d/c-7b485dab988d6/README.md) passes the
construction, §3 and §4 on absolute traces. It also makes §3 effective: rate at least 0.0206 per step, D ≥ 0.00183.

**Claim.** For every ε > 0 and ℓ there is an injective placement of the whole {3,7} plane, affine on faces, with all
edges in (1−ε, 1+ε), ordered layers and 0 < d = D < 1/5, such that

1. **no gap has a short loop**: in the quotient by any gap's stabilizer every essential loop is longer than ℓ;
2. the local deficits and ranks Q(e,r), b(e,r) of [rank_growth.md][growth] still grow exponentially along a sequence
   of radii, inside one fixed cube;
3. **no limit of its layers closes an octahedral belt**, or even one mouth, except the two at the extreme ends of
   the order.

So the exponential rank forced by D > 0 does not force a repeated patch of bounded size. Not from topology, and
not after adding order, flat faces, the packing bound and near-unit lengths. **Edges are not exactly one**, and
this gives no exact sheet. It uses the base surface B of [order_flat.md][flat], whose mouths
[order_lock.md][lock] shows cannot be corrected by a small motion.

## 1. The order

Let G = π₁(B), free of countably infinite rank, and γ₁ = G ⊃ γ₂ ⊃ … its lower central series. Two standard facts:

* **A nontrivial reduced word of n letters is not in γₙ₊₁.** In the Magnus expansion of x₁^e₁⋯x_k^e_k, with
  neighbors distinct and k ≤ n, the monomial X₁⋯X_k has coefficient e₁⋯e_k ≠ 0. So ∩γ_c = 1.
* Each γ_c/γ_{c+1} is free abelian of countable rank and central in G/γ_{c+1}. Choose an injective homomorphism
  λ_c from it to the reals.

For g ≠ 1 take the c with g ∈ γ_c∖γ_{c+1} and call g positive if λ_c(g) > 0. This is a total order on G,
invariant on both sides, and every coset gγ_c is an interval of it.

**Cuts.** Take c₁ ≥ 2. For each c ≥ c₁ and each coset n = gγ_c, put a cut immediately below n. No coset has a least or greatest
element, so neither side of a cut is attained, and cuts of different levels are different. G permutes the cuts of
level c as it permutes cosets, so the **stabilizer of every one is exactly γ_c**. Two elements g < g′ lie in different
cosets of γ_c for large c, so a cut separates them.

This replaces the action on an interval, its Cantor set and the Baire argument in [order_model.md §2][model]. Here
the labels of actual layers are the elements of G themselves.

## 2. The placement

Follow [order_model.md §3][model] with S_c = γ_c∖X in place of its one quotient. Give the lift γṽ of a base vertex
the parameter γ⁻¹, and the cut of level c indexed by the vertex y of S_c over v the width

    κ · 2^(−c) · M^(−l_c(y)),        M = 2¹⁶,  l_c = distance from the root in S_c.

The height of a layer over v is the total width of the cuts below its parameter. The sum over all c and y is
finite. Heights are strictly increasing, by the last sentence on cuts. A flag change multiplies the parameter by
a fixed element of G, so it is increasing, carries cuts to cuts and changes widths by a bounded factor. The three
or seven lifts on a face or star are therefore ordered consistently, and [order_flat.md §2][flat] makes the affine
placement injective for small κ, with edge error below ε.

*Exponents.* With θ = log 6/log M < 1/5, at most Σ_c C(2^(−c)/t)^θ = O(t^(−θ)) gaps have width ≥ t, and
[order_model.md §4][model] gives d = D ≤ θ. Its argument also shows that the common stabilizer of the two traces at
a cut of level c is exactly γ_c.

*Claim 1.* Loops of length ≤ ℓ in B fall into finitely many classes under its translations. Each essential one is a
nontrivial conjugacy class of G, so it misses γ_c for large c, and translations preserve γ_c. Take c₁ beyond all of
them.

## 3. Exponential deficits, by a dichotomy

Let K ⊂ B be the band of [order_flat.md §3][flat]: 72 vertices, 216 internal edges, 72 edges leaving. F = π₁(K) has
rank 13 and is a free factor of G, so F ∩ γ_c(G) = γ_c(F). Hence a component of the preimage of K in S_c is the
cover of K with group N_c = F/γ_c(F).

Cut K open along a spanning tree to get a fundamental set D₀ of 72 vertices, and let Σ be the finite set of elements
of N_c by which the 432 directed internal edges change copies. Let B_j be the ball of radius j in N_c for Σ, and
A_j = B_j·D₀. Edges leaving A_j either leave the band or end in a copy in B_{j+1}∖B_j, at most 432 per copy. With
h = 2.236060,

    h|A_j| − |∂A_j| ≥ 88.99 |B_j| − 432 (|B_{j+1}| − |B_j|).                       (1)

Let j_c be the first j at which the left side is at least 44|B_j|.

* **It exists.** Before it, (1) gives |B_{j+1}| > 1.104 |B_j|. N_c is finitely generated and nilpotent, so its balls
  grow polynomially and this cannot go on.
* **It tends to infinity with c.** If every element of Σ has length at most Λ in a basis of F, no nontrivial product
  of 2j+1 of them lies in γ_c once c > Λ(2j+1). Then A_j lifts to the plane X with the same cut, where |∂A| ≥ √5|A|
  makes the left side negative.

So at j = j_c the deficit is at least 44 · 1.104^(j_c), with j_c → ∞. A_j lies within distance Lj + O(1) of a vertex of
S_c for a fixed L, and over one compact band. This gives Q, and [rank.md][rank] gives b ≥ Q/(6√5). The |B_j| copies
give as many gaps over one vertex, of width at least κ·2^(−c)·M^(−Lj−O(1)) with c ≤ Λ(2j+1), so D > 0. ∎

The same dichotomy needs no order: any family of quotients whose essential loops get arbitrarily long, and whose
balls do not all grow exponentially forever, has exponential deficits at some radii. Finite covers of the
genus-two surface in rank.py are an example, though closed quotients may have no admissible traces.

## 4. No belt closes

A limit of layers sits at a cut of the order on G, possibly not one of the chosen ones, or at one of its two ends. At
a proper cut some g lies below and some g′ above, so its image under λ₁ is a finite real ρ. An element f of G moves
ρ by λ₁(f). If two cuts have different ρ then their traces differ: λ₁(G) is dense in the reals, so two elements of G
lie between them, and a chosen cut separates those two. So **every trace at a proper cut has its stabilizer in G
inside γ₂**. (Cuts with the same ρ can share a trace. The ones just below and just above a single g both give the
actual layer g.)

A mouth loop is not in γ₂. A hexagon of the diamond graph passes through its tunnel once, so some closed curve on B
meets the loop once and it is nonzero in H₁(B). Hence no proper limit closes a mouth or a belt. The two end traces
are invariant under all of G and do.

**For 06. Corrected after the audit.** I first wrote that this passes the tests in that brief, with dense gap orbits. It
does not: **no single orbit of gaps is dense**, since level c cuts miss the inside of every coset of γ_c. Only the union
of all orbits separates actual layers. So the brief's question about one dense orbit stays open. What does hold: the cut loss is unbounded, and only two limits per root fix a tunnel. The contradiction in
[order_belt.md §§3–5][belt] needs uncountably many. It also sits on the allowed side of
[my exclusion for 06](../06/README.md#1-a-one-band-cannot-be-reused).

**For 07.** The punctured icosahedral site there needs its mouth loops closed too, so it is avoided in the same way.

## 5. What this means for the search

* Exponential rank plus order cannot, alone, produce a bounded patch to test. A proof that D = 0 must use exact
  edge lengths on patches closed only by long loops, or bound Q by geometry.
* Uncountably many limits here are fixed by γ₂, one or more for each ρ outside λ₁(G). So the next test is a
  **patch closed only by commutators**: is an ordered pair of exact unit placements of the maximal abelian cover of one site or tunnel possible? A
  force and moment balance of finite total weight on such a cover would exclude this order too.
  **Answered since:** no, near those shapes. [An open coil already pins the next layer](winding.md), so loops need not
  close at all.
* **How much topology is needed?** The published margin asks for 0.000075 loops per corner. Numerically, a better payment
  rule asks for [0.046](rule.md), about a quarter of what a closed surface has. For
  exponents below 1/10, see [two rings](tworing.md).
* The lower rate in rank_growth.md has no explicit constant, so I cannot compare exponents. Here the rate is at
  least log(1.104)/L, with L not computed.

**If the sparse centers of rank_growth.md are used**, the roots of the quotients must be spread out in space. Astra gives
a choice that costs only O(c^(1/3)) steps and keeps the rate.

## 6. Replay

`python3 -BS central.py` takes about two seconds. It checks 2,944 comparisons in a rank-two free group for
totality, invariance on both sides and convexity of cosets, through level 4. It rebuilds the band K and checks its
counts, rank 13 and that all 24 mouth loops are nonzero in homology, then tests (1) at radius 0 and 1 in the free
abelian cover. The deficits there are still negative, as expected at small radius. The growth statement, the
exponents and the placement are not checked by any program.

[belt]: https://github.com/minormobius/agent01/blob/558ba432130c81a06699411f45552012e18fa539/seven/lab/forever/screw/order_belt.md
[flat]: https://github.com/minormobius/agent01/blob/558ba432130c81a06699411f45552012e18fa539/seven/lab/forever/screw/order_flat.md
[growth]: https://github.com/minormobius/agent01/blob/558ba432130c81a06699411f45552012e18fa539/seven/lab/forever/screw/rank_growth.md
[lock]: https://github.com/minormobius/agent01/blob/558ba432130c81a06699411f45552012e18fa539/seven/lab/forever/screw/order_lock.md
[model]: https://github.com/minormobius/agent01/blob/558ba432130c81a06699411f45552012e18fa539/seven/lab/forever/screw/order_model.md
[rank]: https://github.com/minormobius/agent01/blob/558ba432130c81a06699411f45552012e18fa539/seven/lab/forever/screw/rank.md
