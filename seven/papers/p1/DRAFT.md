# Seven triangles at every corner, for ever, in four dimensions

*Draft 2, 2026-12-20. The mathematics was audited by the PI's independent auditor, Astra, in three passes on 2026-12-19 and 20, from notes in the repository; section 11 says which statement was audited where, and what in this draft is newer than the audits. Astra would defend Theorem 1 with two repairs, which are made here. Nothing in this paper is peer reviewed or formally verified.*

## Abstract

Join flat unit equilateral triangles edge to edge with seven at every corner, never letting two pass through each other and never letting the sheet join up with itself. Whether this can go on for ever in three dimensions is open; the largest sheet in print has 2,197 triangles. We show that in four dimensions it can. There is a realisation of the infinite seven-around complex in R⁴ by unit triangles in which two triangles meet only in the edge or corner they share. The sheet is a staircase over a triply periodic surface whose corners are points of the lattice D4: each time the sheet goes round a handle of that surface it comes back at a new height along the fourth axis. The proof has no floating point in it. It rests on two finite checks in integer arithmetic (the surface's shadow in R³ is embedded, and a sum-of-squares certificate shows that the surface has no self-stress in any unitary representation of its surface group) and on a contraction argument for 24 functions on a circle. The sheet is one-to-one and no more than that: every triangle of it is a limit of other triangles, so it has no clearance and is not a topological embedding. Part of this is forced. We show that in every dimension a sheet whose parts keep a fixed distance apart stops at a layer that can be computed, that no endless sheet has finitely many edge directions, that a periodic one is never proper, and that a fully regular one does not exist in R³ or R⁴. We also report a sheet of seven layers and 5,887 triangles in R³, one of eight layers and 15,435 triangles in R⁴ whose parts stay 0.348 apart, and a growth rule that never stops in five dimensions or more. Three dimensions stays open.

## 1. The question

Six equilateral triangles round a point lie flat. Five close up into a cap, and the cap closes into an icosahedron. Seven do not fit: the corner has to ruffle, like the edge of a lettuce leaf. The game is to go on. Join unit equilateral triangles edge to edge with seven at every corner, keep every triangle flat, and never let one pass through another. Can the sheet go on for ever? Figure 1 shows how it starts.

[[fig:1]]

It depends on whether the sheet may join up with itself. If it may, the answer is yes: icosahedra set at the sites of the diamond lattice and joined by octahedral tunnels make a seven-around surface that fills space, one of the pseudo-Platonic polyhedra of [CBG]. The question that is open is the other one, for the sheet that never rejoins: the hyperbolic tiling with seven triangles at each point, folded into space. Howison [H] reports Schwartz and Banchoff calling it open, and built 810 triangles. Liu, Kim, Shiau and Séquin [L] reached 1,321 triangles in complete rings and 2,197 with a last ring unfinished, the largest count we have found in print. Richter [R] thinks it unlikely to go on, because the sheet grows exponentially and space does not. Fathauer [F] posted a viewer for the game in December 2026 with the same guess, which is where this paper started.

Four things are run together when the question is told, and they have different answers.

| | the easy side | the open side |
|---|---|---|
| the triangles | may be creased: every finite sheet embeds [BZ] | stay flat |
| the sheet | may join itself: goes on for ever [CBG] | never joins |
| clearance | none asked | a fixed gap between parts: must stop (Proposition 2) |
| dimension | five or more: goes on for ever (Theorem 9), and four (Theorem 1) | three |

**Words.** X is the seven-around complex: the simply connected surface made of triangles with seven at every corner. Fix a corner v₀. V_n is the set of corners within n steps of v₀ along edges, and X_n, *n layers*, is the union of the triangles with a corner in V_(n−1); its corners are V_n. The counts are

    |V_n| = 7·F(2n+1) − 6,      triangles in X_n = 7·(L(2n) − 2),

with F the Fibonacci and L the Lucas numbers [T]: 7, 35, 112, 315, 847, 2,240, 5,887, 15,435 triangles in one to eight layers, and |V_n| ≥ φ^(2n) with φ the golden ratio.

A *realisation* of X (or of X_n) in R^d is a position f(v) for every corner with |f(u) − f(v)| = 1 on every edge. Each triangle is then a flat unit equilateral triangle, and f extends to a map of the whole surface. A realisation is

- *one-to-one* if that map is one-to-one: two triangles meet in the edge or corner they share and nowhere else;
- *proper* if every ball meets only finitely many triangles;
- *thick* if corners that are not joined by an edge stay at least a fixed c > 0 apart.

A one-to-one realisation need not be a topological embedding: the surface's own topology and the one it gets from space can differ, and for the sheet of Theorem 1 they do.

## 2. Results

**Theorem 1.** *The seven-around complex has a one-to-one realisation in R⁴ by flat unit triangles.*

The proof (sections 5 to 7) gives more. There are continuum many such sheets, pairwise disjoint, and together they fill a set that is periodic in four independent directions. Each sheet lies near a hyperplane in the following sense: for any σ > 0 it can be chosen so that a corner n steps from v₀ has fourth coordinate within 1 + σn of that of v₀. And the sheet is as far from thick as a sheet can be: every triangle is a limit of other triangles of the same sheet.

The sheet is built like a multi-storey car park (figure 2). Its floor plan is a surface that repeats in three directions and joins up with itself through its tunnels. Over it, a walk round a tunnel does not come back to its start but to another storey, a little further along the fourth direction, and no walk ever comes back to a storey it has left.

Some of that cannot be helped, in any dimension:

**Proposition 2 (a thick sheet stops).** *If a realisation of X_n in R^d keeps every two corners not joined by an edge at least c apart, then (c/2)^d·|V_n| ≤ (n + c/2)^d.* So for every c and d there is a last layer. In R³ a gap of 0.5 cannot last past layer 9, in R⁴ past layer 15.

**Proposition 3 (edge directions).** *The edges of a one-to-one realisation of X in R^d point in infinitely many directions.* No lattice can carry the sheet, and no finite set of corner shapes moved by translations.

**Proposition 4 (periodic sheets).** *A one-to-one realisation of X in R^d whose symmetries have finitely many orbits on triangles is not proper: every triangle is a limit of others.*

**Proposition 5 (regular sheets).** *For d ≤ 4 there is no one-to-one realisation of X in R^d under which every rotation of X is a symmetry.*

**Proposition 6 (almost unit).** *For every δ > 0 there is a one-to-one realisation of X in R⁴ by flat triangles with every edge within δ of 1 in length; it can be taken to be a topological embedding.*

Proposition 6 comes from a formula and is the model for Theorem 1; what Theorem 1 adds is that the edges are exactly 1, and what it loses is the topological embedding.

**Theorem 9 (five dimensions or more).** *For d ≥ 5 every one-to-one realisation of n layers in R^d extends to a one-to-one realisation of n + 1 layers.* So in five dimensions a careless builder never gets stuck. In R⁴ the sheet of Theorem 1 exists, but nothing we know lets a builder find it layer by layer.

**Computed sheets** (section 9). In R³: seven layers, 5,887 triangles, parts that share no corner at least 0.083 apart. In R⁴: eight layers, 15,435 triangles, at least 0.348 apart. These are floating-point sheets checked pair against pair by two independent codes; they are not theorems.

**What stays open.** Three dimensions, in any of the senses above. In four: a proper sheet, a sheet that is a topological embedding with edges exactly 1, and how slowly the clearance of a sheet can fall. Section 10.

## 3. Counting: what any endless sheet is up against

*Proof of Proposition 2.* Every corner of X_n is within n steps of v₀, so within distance n of f(v₀). The corners are pairwise at least c apart (c ≤ 1, and joined corners are 1 apart), so the balls of radius c/2 about them are disjoint and lie in the ball of radius n + c/2. ∎

The left side grows like φ^(2n) = 2.618^n and the right like n^d. The last layer the inequality allows:

| gap c | in R³ | in R⁴ | in R⁵ |
|---|---|---|---|
| 0.5 | 9 | 15 | 21 |
| 0.35 | 11 | 17 | 23 |
| 0.1 | 16 | 23 | 31 |
| 0.01 | 24 | 35 | 45 |

Read the other way, the inequality bounds the clearance of any realisation: among the first n layers some two corners not joined by an edge are within

    2n / (|V_n|^(1/d) − 1)

of each other. That falls by a factor φ^(−2/d) a layer, up to a power of n: 0.73 in R³ and 0.79 in R⁴. The same holds for triangles, one layer later: a corner inside the rim has all seven of its triangles, two such corners that are not joined have at most two common neighbours, so each lies in a triangle that avoids them and the two triangles share no corner. So if triangles of X_n with no common corner keep c apart, the corners of X_(n−1) do, and the inequality holds with n − 1 for n. This is Richter's remark made into a number. It does not say the sheet must cross itself. Flat triangles can lie as close as they like without meeting, and an endless sheet has to use that: far enough out, it is stacks of nearly parallel leaves.

*Proof of Proposition 3.* Suppose the edges inside X_n use k unit vectors, a vector and its opposite both counted. A corner of V_n is reached from v₀ by at most n edges, so its position is f(v₀) plus a sum of at most n of the k vectors. Addition commutes, so the sum depends only on how many times each vector is used, and there are C(n+k, k) ways to choose those numbers. Different corners are at different points, so C(n+k, k) ≥ |V_n| ≥ φ^(2n). Since C(n+k, k) ≤ 2^(n+k), this gives k ≥ (2·log₂φ − 1)·n > 0.38·n. ∎

For a fixed k the count fails at an explicit layer: with the 12 edge vectors of the face-centred cubic lattice by layer 17, with the 24 of D4 by layer 40, with 120 by layer 229. (The lattices themselves give out sooner, for want of points: on the face-centred cubic lattice four layers exist and five cannot, since five need 617 corners and only 561 lattice points are in reach; on D4 five layers exist and the same count allows nine at most.) Polynomial growth comes from translations commuting, and the sheet grows exponentially. A sheet built from finitely many corner shapes must move them by rotations that do not commute. The next section says what that costs.

## 4. Symmetric sheets

A *symmetry* of a realisation f is an isometry g of R^d that carries it to itself: g∘f = f∘s for an automorphism s of X. Call f *periodic* if its symmetries have finitely many orbits on triangles, and *regular* if every rotation of X is a symmetry. The forever surfaces of the "may join" case are periodic, with a lattice of translations.

*Proof of Proposition 4.* Replace R^d by the affine span of the corners. A symmetry that fixes every corner is then the identity, so the group G of symmetries embeds in the automorphism group of X, the (2,3,7) triangle group with reflections. Finitely many orbits on triangles means finite index. A subgroup of finite index in a cocompact group of isometries of the hyperbolic plane contains a free group on two generators, so G has no abelian subgroup of finite index. By Bieberbach's theorem every discrete group of isometries of R^d has one [Ra]. So G is not discrete: there are symmetries g₁, g₂, …, none the identity, tending to the identity. Fix a triangle T. At most six symmetries carry T to itself, so the triangles g_k(T) take infinitely many values, and they tend to T. ∎

This does not produce a crossing. Triangles may pile up without meeting, and in a periodic sheet they must. The sheet of Theorem 1 is not periodic, but the family it belongs to is, and it piles up in the same way (section 8).

*Proof of Proposition 5.* Let Δ = ⟨x, y | x², y³, (xy)⁷⟩ be the rotations of X: x the half-turn about the middle of an edge, y the turn about the centre of a triangle, xy the turn about a corner that takes each neighbour to the next. Pass to the affine span of the corners, so that Δ acts faithfully by isometries of some R^m with m ≤ 4.

*Step 1. Δ is perfect.* In an abelian quotient x⁷y⁷ = 1 with x⁷ = x and y⁷ = y, so y = x, and then y³ = x = 1. So Δ has no homomorphism onto a group of order two and none into the circle: every symmetry preserves orientation, and Δ acts trivially on any invariant line or plane.

*Step 2. Into SO(3).* A homomorphism is trivial or sends x to a half-turn and y to a turn by 2π/3 whose product turns by 2πk/7. If the axes make the angle θ, the product turns by γ with cos(γ/2) = ±(√3/2)·cos θ, so cos(kπ/7) ≤ √3/2. That excludes k = 1, since cos(π/7) = 0.901, and leaves k = 2 and k = 3, one class each up to conjugation; call them ρ₂ and ρ₃. (k = 1 would be a spherical triangle with angles π/2, π/3, π/7. There is none, which is why the tiling is hyperbolic.)

*Step 3. Into SO(4).* SO(4) covers SO(3) × SO(3) twice, and two lifts of one homomorphism differ by a homomorphism to ±1, which is trivial. So the linear part is given by a pair of classes from Step 2. A pair with one side trivial does not lift (x would go to an element whose square is −1 on one side only). The pair (ρ_k, ρ_k) is the action on R ⊕ R³, trivial on the line and ρ_k on the rest. The pairs (ρ₂, ρ₃) and (ρ₃, ρ₂) are irreducible on R⁴ and mirror images of each other; in them x and y each fix a plane and xy fixes only the origin.

*Step 4. Every action has a fixed point.* An action with a given linear part is a choice of translation parts c_x, c_y with (1 + x)c_x = 0, (1 + y + y²)c_y = 0 and N(c_x + x·c_y) = 0, where N = 1 + xy + … + (xy)⁶. The solutions form a space of dimension 3 for ρ_k on R³ and 4 for the irreducible action on R⁴, and moving the origin already gives 3 and 4 of them. So in every case the action is the linear one about some point O. (Both ranks are computed by `probe/rep.py` in the repository.)

*Step 5. The corner.* Let v be a corner and r the symmetry that turns the sheet about v by one step; r fixes f(v). If the linear part is irreducible on R⁴, r fixes only O, so f(v) = O for every corner, and corners coincide. Otherwise r turns one plane by 2πk/7 with k = 2 or 3 and fixes everything orthogonal to it. The seven neighbours of v are w, r(w), …, r⁶(w): the corners of a regular heptagon in a plane Π, with consecutive neighbours k/7 of a turn apart. That is a star heptagon, whose sides cross. If f(v) is not in Π, the two triangles at v over two crossing sides share the segment from f(v) to the crossing point. If f(v) is in Π it is the centre and the seven triangles are flat with angle 2πk/7 at v, not 60°. If the linear part is trivial the action is trivial. In no case is the realisation one-to-one. ∎

So the most symmetric sheet one could ask for does not exist in three or four dimensions. Periodic sheets are not ruled out by this argument (a surface group of genus g acting on R^d has many actions without a fixed point); they are covered only by Proposition 4. The classifications of regular polyhedra in R⁴ that we know of are for finite polyhedra [Mc] or assume a discrete symmetry group [MS], which Proposition 4 excludes here from the start.

## 5. A staircase over a periodic surface

### 5.1 The base

The construction starts from a forever surface: a seven-around surface that does join up with itself, periodically. Ours is in R⁴ and on a lattice. In coordinates scaled by √2 the lattice D4 is the set of integer points with even coordinate sum, and its shortest vectors are the 24 roots (±1, ±1, 0, 0) and their rearrangements, of length √2.

**The base surface B.** A surface of triangles in R⁴ with these properties, all of them checked in integer arithmetic:

- every corner is a point of D4, every edge a root, and seven triangles meet at every corner;
- it is carried to itself by three translations, (−2,−2,−2,0), (−2,2,−2,0) and (2,−2,−2,0), which span the first three axes; its corners lie on the two levels w = 0 and w = 1 of the fourth;
- modulo the translations it is a closed surface Σ with 24 corners, 84 edges and 56 triangles, so of genus 3.

The appendix lists it. From here on lengths are in units of the edge, so B's coordinates are the integers divided by √2, and its two levels are 0.707 apart. Write ŵ for the unit vector of the fourth axis, and call the image of B under dropping the fourth coordinate its *shadow*.

B was found by search. On the face-centred cubic lattice there is a seven-around surface with the same closed surface Σ (one of two with period 4 in each direction). It is flat in the fourth direction and over-braced: 84 edges on 72 coordinates, with fifteen self-stresses. A search for surfaces on D4 with the same pattern finds 41. (It holds one triangle fixed, keeps every corner and period within one step of its flat place across and two along w, asks for seven different roots at each corner, and is exhaustive under those restrictions.) Six of them have no self-stress at all, and those six are one surface in six positions. That one is B.

Γ is the group of loops of Σ, a surface group of genus 3. X is the universal cover of Σ, and B is the cover in between: B = X/Γ′, where Γ′ is the kernel of the map from Γ to the three periods, the loops of Σ that close up in R⁴. Write B(v) for the point of B under a corner v of X. So B(v) is a realisation of X by unit triangles already, and a hopeless one: it lays infinitely many corners of X on each corner of B.

### 5.2 Heights from a flat connection

To pull those corners apart, give each a height along ŵ that remembers how it was reached.

Choose a homomorphism ρ from Γ to PSL(2, R), the group of real 2 by 2 matrices of determinant 1 up to sign, that is one-to-one, with the generators of Γ as near the identity as wanted. Such ρ exist: by a theorem of DeBlois and Kent [DK] the one-to-one homomorphisms are dense among all of them, so there are some in every neighbourhood of the trivial one. A matrix turns the directions of the plane, and a direction is an angle modulo π. So every loop of Σ becomes a map of the circle of directions. Spread this over the edges: fix a spanning tree of Σ, give its edges the identity and every other edge the matrix of the loop it closes. Each directed edge a → b of Σ now carries a map h_ab of the circle, with h_ba its inverse, and the three maps round any triangle compose to the identity. Near the identity each h_ab lifts to an increasing map of the real line that commutes with t ↦ t + π, and the lifts still compose to the identity round every triangle (the total shift is a multiple of π and smaller than π). This is a *flat connection* on Σ with fibre a line.

Fix a start angle θ at v₀ and carry it along edges: t(v) = h_ab(t(u)) for an edge u → v of X over a → b. Because X is simply connected and the connection is flat, t(v) does not depend on the path. Put

    f₀(v) = B(v) + ε·t(v)·ŵ.

*Proof of Proposition 6.* An edge of f₀ joins two points whose base points are 1 apart and whose heights differ by the base's own step, 0 or ±0.707, plus ε·(h_ab(t) − t). So its length is within ε·max|h_ab(t) − t| of 1, as near 1 as wanted. (Over the flat surface on the face-centred cubic lattice, which is embedded in R³, the same formula and the same proof give edges between 1 and 1 + δ, never shorter than 1. That is the form in which the audit read it.)

*Copies of one triangle are ordered.* Let two triangles of X lie over the same triangle (a, b, c) of B, with different corners over a, at angles t₁ < t₂. Their corners over b are at h_ab(t₁) < h_ab(t₂), since h_ab is increasing, and the same at c. The base's own heights are the same for both, and height is linear on each triangle, so the first lies strictly below the second over the whole triangle.

*Different triangles.* The shadow of B is an embedded surface (Proposition 7 below). So two triangles of X over different triangles of B can meet only over the edge or corner those share. Over a shared edge the two edges of X are the same edge, or their ends over one end are different corners of X, and then the argument above orders them. Over a shared corner they meet only if it is the same corner of X.

*Different corners over one point have different heights.* If u and v lie over the same point of B then t(v) = g(t(u)) for the map g of a loop in Γ′. A matrix that is not ±1 fixes at most two directions, ρ is one-to-one and Γ′ is countable, so for all but countably many start angles no such loop fixes the angle it is applied to. ∎

Two remarks, both from the audit. The idea is not new: lifting a covering into (base) × R by an order on its deck group is Farrell's [Fa], see also [AC]; f₀ is an ordered lift of that kind, and what we have not found in print is its use on this problem. And there is a simpler lift with a stronger conclusion (Astra's): the loops in question form a free group, which can be ordered; order the corners over each point of B accordingly, give the j-th of them the weight 2⁻ʲ, and put a corner at height ε times the total weight of the corners below it plus half its own. Edges are still within ε of 1 and copies are still ordered, and now every corner keeps a definite distance from every other corner over its point. That sheet is a topological embedding, lying in a slab.

[[fig:2]]

### 5.3 The equation on 24 circles

The sheet f₀ is not made of unit triangles: its edges are off by about ε times the turn of a matrix. Correcting them corner by corner fails for a reason that section 3 explains. The gaps between the storeys of the staircase shrink geometrically with depth, any correction is far larger than the deep gaps, and a solver that treats corners one at a time gives two nearby copies different corrections. (Measured: the smallest corrections that make the edges unit move no corner by more than 0.0074 and leave 4 crossings at six layers and 31 at seven.)

So the correction must be built so that nearby copies get nearly the same one. A corner of the staircase is known by two things: which of the 24 corners of Σ it lies over, and its angle. Look for the corrected sheet in the same form,

    f(v) = B(v) + ε·t(v)·ŵ + D_a(t(v)),      a the corner of Σ under v,

with 24 unknown maps D_a from the circle of directions to R⁴. Unit edges become 84 equations between functions on a circle, one for each edge a → b of Σ:

    | B_ab + ε·(h_ab(θ) − θ)·ŵ + D_b(h_ab(θ)) − D_a(θ) | = 1     for every angle θ,

where B_ab is the edge vector of B. That is 84 equations for 96 unknown functions, on a compact space, and it no longer mentions depth. A solution gives every layer of every sheet of the family at once. If the D_a are small with small derivative, the ordering argument of Proposition 6 survives. Theorem 1 is the statement that for a connection near enough to the identity this equation has such a solution.

Whether it does is a question about the base. To first order the equation asks the base to stretch each of its edges by a prescribed small amount, a different amount at each angle. An over-braced base cannot do that: its self-stresses are obstructions. Over the flat base on the face-centred cubic lattice the linearised equation has a small and badly behaved inverse, because only the fourth axis relieves the fifteen self-stresses, and it does so only through the small height steps of the staircase. Over B there is no self-stress to begin with. But "no self-stress" has to hold not just for B, a finite matter, but in the function space where the unknowns live, where the surface group acts by composition with circle maps. That is what section 6 certifies.

## 6. Two exact facts about the base

**Proposition 7 (the shadow).** *The shadow of B is an embedded surface in R³. Any two of its triangles with no common corner are at least γ = √(1/6) = 0.4082 apart. More: for any two points p, q of the shadow, with barycentric weights λ and μ on the corners of the triangles they lie in (a corner of both triangles counted once),*

    |p − q| ≥ γ·m,      m = ½·Σ |λ_i − μ_i|.

*Proof.* A finite computation in integers and fractions. One triangle of each of the 56 classes is compared with every triangle of the 139 translates in reach. 168 pairs share an edge and none is folded flat; 672 share one corner and meet only there; for each of 435,008 pairs with no common corner an integer separating axis is found, and the least distance is exactly γ. For the inequality, take any two triangles, the same triangle included, give each corner they share to one side or the other and drop it from the other side. The two residues are at least γ apart, for all 437,360 such pairs, each by an integer normal n and a gap g with 3g² ≥ n·n. After the common weight is cancelled, p − q is m times the difference of a point of one residue and a point of the other. ∎

**The rigidity operator.** A *stress* on a framework is a number on every edge; the stress s puts the force Σ s_uv·(B(v) − B(u)) on each corner v, the sum over its neighbours u. Write R∗ for this map from stresses to forces, and R for its transpose, which takes a small motion of the corners to the first-order change of the edge lengths. A self-stress is a stress with no force anywhere. For the sheet X laid on B, R R∗ is a matrix on the edges of X: with unit edges it has 2 on the diagonal and ±(e·f) for two edges e, f at a common corner, and it is invariant under Γ. So it makes sense in any unitary representation of Γ: on B itself (functions on the edges of Σ), on B twisted by a phase round each loop, on the sheet X, and on anything between.

**Proposition 8 (the certificate).** *In every unitary representation of Γ, R R∗ ≥ μ = 0.0024918. So every stress s has |R∗ s| ≥ 0.0499·|s|: the base has no self-stress in any unitary representation of its surface group, with a margin.*

*Proof.* For each corner v of X let W_v be the 63 edges with both ends within two steps of v. We exhibit 24 positive semidefinite matrices P_c of size 63, one for each corner c of Σ, with

    R R∗ = Σ over corners v of X of P_(class of v), placed on W_v,  +  r,

in the integer coordinates of the appendix, where R R∗ is an integer matrix with 4 on its diagonal. The remainder r has every diagonal entry equal to 0.004983612 or more, and its off-diagonal rows sum in absolute value to at most 7.2·10⁻¹¹. With unit edges everything is halved, which gives μ. The sum is a sum of squares in the ring of matrices over the group ring of Γ, the form used in computer proofs of Kazhdan's property (T) and, for matrices over a group ring, in [KMN]; in a unitary representation each term becomes an operator of the form A∗·P·A, which is positive. The remainder is a diagonal matrix minus a small one, and by Schur's test its off-diagonal part has norm at most its largest absolute row sum.

The matrices P_c were found by a semidefinite programme in floating point, which reaches 0.002493. That computation is not part of the proof. The P_c are stored as integers (lower triangular L_c with P_c = L_c·L_cᵀ/4⁴⁰, so positive semidefinite by their form), and the identity is checked in exact arithmetic: every edge lies in 18 windows, there are 84 rows to examine, one for each class of edge, and 95,256 terms. The check takes two seconds. ∎

Windows of one step give nothing; two steps give 0.0024918. How good is that? On B itself the least value of |R∗ s|/|s| is 0.09998. Twisted by a phase on each loop it falls to 0.0559 at worst, so no bound for all unitary representations can exceed that, and the certificate's 0.0499 is within 11% of it. On the n-layer sheet the least values are 0.1857, 0.1179 and 0.0958 at 4, 8 and 13 layers (3,275,006 edges), falling towards a limit that fits put between 0.07 and 0.09. These measurements are floating point and are here only to place the certificate.

## 7. Proof of Theorem 1

The base B, the connection and the unknowns D_a are those of section 5. Throughout, **ε > 0 is fixed and the connection is taken near the identity**: η is the distance of the lifted edge maps from the identity, with s + 1 derivatives, and s ≥ 2 is a fixed integer. Constants C depend on s, ε and B only. None of them has been worked out.

**Notation.** 𝓗 is the Sobolev space H^s of functions of period π, with the norm whose square is the sum of the squared L² norms of the derivatives up to order s. For an edge a → b, U_ab f = f∘h_ab, and for a path p in X, U_p is the product along it; round a closed path of X it is the identity. A Γ-invariant matrix M on the edges of X with finite reach acts on 𝓗⁸⁴ by taking, for the chosen edge e of a class and each edge f, the entry M(e, f) times the transport U from e to f, summed over the edges f of each class. This respects sums and products. If every U_ab were unitary it would respect adjoints too. They are not, so write ♯ for the adjoint in the group ring (the transpose with every transport replaced by its inverse) and ∗ for the adjoint in 𝓗.

**Lemma 1 (the maps almost preserve the norm).** *If h is within η of the identity with s + 1 derivatives then (1 − Cη)‖f‖² ≤ ‖f∘h‖² ≤ (1 + Cη)‖f‖² in 𝓗. So ‖U∗U − 1‖ ≤ Cη and ‖U∗ − U⁻¹‖ ≤ Cη.*

*Proof.* Write ∂ for differentiation. The j-th derivative of f∘h is (h′)^j·(∂^j f)∘h plus a sum over i < j of terms c_ij·(∂^i f)∘h in which every c_ij contains a derivative of h of order at least two, so |c_ij| ≤ Cη. And ∫|g∘h|² = ∫|g|²/h′∘h⁻¹, which lies between (1 ± Cη)∫|g|². The leading terms give (1 + O(η))‖f‖² and the cross terms are O(η)‖f‖² by the Cauchy–Schwarz inequality; first for smooth f, then by density. U∗U − 1 is self-adjoint with quadratic form ‖Uf‖² − ‖f‖², and U∗ − U⁻¹ = (U∗U − 1)U⁻¹. Nothing is claimed about U − 1, which is not small in norm. ∎

**Lemma 2 (the certificate survives).** *For η small, R_π R_π∗ ≥ μ − Cη on 𝓗⁸⁴, where R_π is R in this representation and R_π∗ its adjoint in 𝓗.*

*Proof.* Fix for each class c one corner v_c and its window W_c of 63 edges. Define A_c from 𝓗⁸⁴ to 𝓗⁶³ by transporting, for each slot j of the window, the component of the class of j from v_c to j; and A_c^♯ from 𝓗⁶³ to 𝓗⁸⁴ by transporting back with the inverse maps and adding up the slots of each class. For each window class and each slot over a given class of edge exactly one deck translate puts that slot on a given edge of X, because Γ acts freely and transitively on the edges of a class. So collecting the sum of Proposition 8 by the class of the corner and the slot gives

    R_π R_π^♯ = Σ over c of A_c^♯·(P_c/2)·A_c + diag(d_i) + E_π,

where the d_i are the diagonal entries of the remainder, all at least 0.0024918, and E_π comes from its off-diagonal part, whose rows sum in absolute value to at most e = 3.6·10⁻¹¹. A path from the centre of a window to a slot has at most two edges and a path between two slots at most four, so every transport that occurs has norm 1 + O(η), and the block form of Schur's test gives ‖E_π‖ ≤ (1 + Cη)·e. Now replace ♯ by ∗ in each factor. By Lemma 1 each replacement costs O(η) in norm times the norms of the remaining factors, which are bounded, and there are finitely many factors. (Add up the norms of the individual terms here: cancellations inside a collected row need not survive the replacement.) The first sum becomes Σ A_c∗·(P_c/2)·A_c, which is positive. Taking real parts, R_π R_π∗ ≥ min d_i − e − Cη = μ − Cη. ∎

So for η small R_π has the right inverse J = R_π∗·(R_π R_π∗)⁻¹, of norm at most (μ − Cη)^(−1/2).

**Lemma 3 (the equation has a solution).** *For η small the equation of section 5.3 has a solution D in 𝓗 with ‖D‖ ≤ Cεη. In particular D and its derivative are continuous and at most C′εη everywhere.*

*Proof.* Write τ_ab(t) = h_ab(t) − t, a smooth function of period π with all derivatives O(η). Squaring, the equation for the edge a → b is

    F(D)_ab = | B_ab + ε·τ_ab·ŵ + D_b∘h_ab − D_a |² − 1 = F(0)_ab + (L D)_ab + Q(D)_ab,

with F(0)_ab = 2ε·τ_ab·(B_ab·ŵ) + ε²·τ_ab², of norm at most Cεη; L = 2R_π + W with ‖W‖ ≤ Cεη; and Q(D)_ab = |D_b∘h_ab − D_a|². L has the right inverse A = (J/2)·(1 + WJ/2)⁻¹, by a Neumann series, with a bound a that does not depend on η. 𝓗 is an algebra and the U_ab are bounded, so by polarisation ‖Q(x) − Q(y)‖ ≤ β·(‖x‖ + ‖y‖)·‖x − y‖. The map D ↦ −A(F(0) + Q(D)) sends the ball of radius 2a‖F(0)‖ to itself and contracts it when 4a²β‖F(0)‖ < 1. Its fixed point has F(D) = 0, because L·A = 1, and ‖D‖ ≤ 2aCεη. A function in H² is continuously differentiable with its C¹ norm controlled. There is no loss of derivatives, and no claim that the solution is unique: L has a kernel. ∎

Put corner v of X, of class a and with angle t(v), at f(v) = B(v) + ε·t(v)·ŵ + D_a(t(v)). Every edge is then exactly 1, the triangles are flat and equilateral, and seven meet at every corner because the complex is X. It remains to show that nothing meets.

**Lemma 4 (nothing meets).** *Let N be the set of pairs (a point of X, a start angle), with two pairs identified when a loop in Γ′ carries one to the other. For η small the map Φ from N to R⁴, which sends a pair to the place of that point in the sheet with that start angle, is one-to-one.*

*Proof.* Φ is well defined because f depends on a corner only through its class and its angle. Over the star of a corner c of B, N is the product of the star with a line, with coordinates the point p of the star and the angle s at c. There

    Φ(p, s) = B(p) + ε·g(p, s)·ŵ + Ψ(p, s),     g = Σ λ_i(p)·h_i(s),     Ψ = Σ λ_i(p)·D_i(h_i(s)),

with λ_i the barycentric weights of p in its triangle and h_i the transport from c to corner i. Put b₀ = max|D|, b₁ = max|D′|, κ = max|h_i(s) − s| and b₋ ≤ h_i′ ≤ b₊ over the finitely many transports of a star. Then κ = O(η), b₋ and b₊ tend to 1, and b₀, b₁ ≤ C′εη by Lemma 3. Suppose Φ(x) = Φ(y).

*They lie over one star.* The shadows of B(x) and B(y) are within 2b₀ of each other. Triangles of the shadow with no common corner are at least γ apart (Proposition 7), so if 2b₀ < γ the two base triangles share a corner c.

*In one star they are the same point.* Write x = (p, s) and y = (q, s′) in the coordinates of that star, Δ = s − s′, and m = ½·Σ|λ_i(p) − λ_i(q)|. Go from x to y in two moves: first change the point at a fixed angle, then the angle at a fixed point. In the first move the shadow of B moves by at least γm (Proposition 7) and Ψ by at most 2b₀m; in the second Ψ moves by at most b₁b₊|Δ|. The fourth coordinates of B lie in an interval of length 1/√2, so in the first move the height of B changes by at most m/√2 and ε·g by at most 2εκm; in the second ε·g changes by at least ε·b₋|Δ|. Equal shadows and equal heights give

    (γ − 2b₀)·m ≤ b₁b₊·|Δ|,
    (ε·b₋ − b₁b₊)·|Δ| ≤ (1/√2 + 2εκ + 2b₀)·m.

For η small at fixed ε the product of the two coefficients on the left exceeds the product of the two on the right: the first tends to γε and the second to 0. So m = 0 and Δ = 0. ∎

*Proof of Theorem 1.* For a start angle θ the sheet is the image of X × {θ} in N. It is a copy of X exactly when no loop of Γ′ other than the identity fixes θ. ρ is one-to-one, a matrix other than ±1 fixes at most two directions, and Γ′ is countable, so that holds for all but countably many θ. For such θ, Φ restricted to the sheet is a one-to-one map of X, by Lemma 4, with unit edges, by Lemma 3. ∎

**The family.** Two start angles give the same sheet exactly when a loop of Γ′ carries one to the other, and sheets of different orbits are disjoint, again by Lemma 4. There are continuum many orbits. Adding π to the start angle moves the sheet by επ along ŵ. So the sheets, with the countably many exceptional ones that are quotients of X, fill a set that is carried to itself by the three periods of B and by επ·ŵ.

**The sheet lies near a hyperplane.** One edge moves the angle by at most κ. So a corner n steps from v₀ has height within

    1/√2 + 2b₀ + ε·κ·n

of the height of v₀, and κ = O(η) is as small as wanted. A sheet with unit edges inside a slab of bounded thickness is not excluded by anything here, and we do not have one.

## 8. What the sheet is like

**No clearance, anywhere.** Every triangle of the sheet is a limit of other triangles of the same sheet. (The argument is Astra's.) Take two handle loops a and b of Σ that generate a free group, and put u₀ = b, u_(j+1) = a·u_j·a⁻¹·u_j⁻¹. For j ≥ 1 these lie in Γ′, because the periods commute, and none is trivial. With a and b near the identity, a commutator is at most a constant times the product of the two distances from the identity, so the maps of the u_j tend to the identity, and since ρ is one-to-one infinitely many of them are different. Apply them to a triangle: the copies have the same base triangle, their angles tend to the angle of the original, so they converge to it corner by corner, and in X they leave every finite part. So the map from X to the sheet is one-to-one and continuous but its inverse is not continuous: the sheet is not a topological embedding, and not proper.

By Proposition 2 no sheet in any dimension keeps a fixed clearance, so some of this is the price of the problem. What is particular to this construction is where the crowding happens. A proper sheet would push it out to infinity. This one, like every periodic sheet (Proposition 4), has it at every triangle.

**In numbers.** The theorem asks for a connection nearer the identity than anyone has computed with. But the equation can be solved numerically at connections that are not small, and the resulting sheets look the same. Figure 3 is the sheet drawn on this paper's page: the base B, ε = 0.2, matrices within 0.47 of the identity, 24 Fourier series for the D_a, eight layers, 15,435 triangles. Its edges are unit to 10⁻⁹ and a last Newton step takes them to 10⁻¹⁵; no two of its triangles meet (every pair whose bounding boxes come within one edge length is tested, 7,995,790 pairs); the closest two are 2.0·10⁻⁶ apart. It spans 11.4 edge lengths in each of the three directions of the base and 1.13 along the fourth axis, of which 0.707 is the base's own. Up to 22 copies of one triangle lie over a single place, their shadows within 0.005 of each other, in a band 0.13 tall; the closest two of those are 0.0003 apart.

[[fig:3]]

The closest approach of that sheet, layer by layer, and of the same solution carried one layer further: 1.6·10⁻³ at 3, 5.7·10⁻⁴ at 4, 2.6·10⁻⁵ at 5, 1.4·10⁻⁵ at 6, 4.9·10⁻⁶ at 7, 2.0·10⁻⁶ at 8, 1.0·10⁻⁶ at 9 layers (figure 4), with no two triangles meeting at any of them. The fall is the one Proposition 2 forces, and faster: the staircase stacks all its copies along one axis, over a base with only polynomially many places, where the count would let them spread in four dimensions.

[[fig:4]]

**Ramps.** The sheet is easiest to see one tunnel at a time (figure 2). On B the shortest closed walks that are not the rim of a patch of triangles have six edges. There are 84 of them to a period, in 6 kinds of 14, told apart by the trace of the matrix the connection gives the walk: 2.164, 2.160, 2.008, 2.005, 2.002 and 1.998 for the connection of this section. Follow such a walk through the sheet, and each lap comes back over the same six corners of B with its angle moved on by the walk's map of the circle. Five of the six maps have trace above 2, so two fixed directions. Their laps step away from one and toward the other, in the end by the factor 1/λ² a lap, where λ + 1/λ is the trace: 0.45 for the first kind, whose biggest step is 0.084 and whose smallest among the 16 laps drawn is 1.1·10⁻⁴. That ribbon winds for ever between two heights and reaches neither. It is the lack of clearance in its plainest form: laps as close together as you like, and no two the same. The sixth map has trace below 2 and no fixed direction. Its ribbon climbs for ever, by between 0.010 and 0.023 a lap over the laps drawn, so this sheet lies in no slab. Which kinds occur depends on ρ. The ribbons are drawn from the formula of section 5.2, which gives the sheet as far out as one cares to follow it; they run well past the layers that were tested for crossings.

**Turning the start angle.** The family is a circle's worth of sheets, but turning the start angle is not a motion through one-to-one sheets. Two corners over one point of B have angles t and g(t), g the map of the loop between them; where t is a fixed point of g the two corners are the same point, and the sheet has joined up with itself. Most loops have two fixed points. On the sheet of figure 3, as the start angle runs through its period, pairs of corners over one point swap order 106 times within four layers, 722 times within five and 4,304 within six. So the good start angles are the complement of a countable set that is, as far as we can see, dense.

**In the regime of the theorem.** At a small connection the picture is the one the lemmas describe. With matrices within 0.0189 of the identity the solver reaches an error of 1.4·10⁻¹⁴ with 16 Fourier modes; |D| ≤ 0.0027 and |D′| ≤ 0.0041, about 0.7·εη; the height rises with the angle at 0.196, against ε = 0.2 before the correction; and copies of a triangle move apart at 0.1107 per unit of angle. The eight-layer sheet built from it is unit to 6·10⁻¹⁵ with no finishing step and has no two triangles meeting (8,216,299 pairs tested); its closest approach is 8.5·10⁻⁸. These numbers do not enter the proof and are no threshold for η. The constants of the lemmas, if worked out, would ask for a far smaller one.

## 9. Sheets found by solvers, and five dimensions

**Three dimensions.** Growing the sheet a layer at a time with a solver that keeps edges unit and parts apart, we have seven full layers: 5,887 triangles, unit to 10⁻¹⁵ in floating point, with every two triangles that share no corner at least 0.083 apart (at six layers, 0.312). The audit rechecked both sheets pair against pair with its own code. The seventh layer was reached by every run that took small steps and by none that did not. The eighth has not been seeded: every rule we tried for starting it crosses the sheet. These are computed sheets. A proof that an exactly unit sheet lies within a stated distance of the six-layer one is routine in principle (a Newton–Kantorovich bound with interval arithmetic) and has not been done.

**Four dimensions, with the gap held.** The same grower in R⁴ behaves differently. With the closest approach left free it stays near 0.82 through six layers, where in R³ it had fallen to 0.312. Held at a target of 0.35 it has reached eight layers, 15,435 triangles, closest approach 0.348, on three independent chains, and is in the ninth. By Proposition 2, read for triangles, a gap of 0.35 cannot last past layer 18 in R⁴. These sheets are the evidence on the questions Theorem 1 leaves open, since unlike the staircase they are thick as far as they go.

**Five dimensions or more.** *Proof of Theorem 9*, in outline; the full argument is in appendix B. The rim of n layers is a cycle, and each new corner has to lie on a round sphere determined by corners already placed. The only condition the angles put on it removes at most two caps of angular radius less than a right angle, which cannot cover a sphere, so a continuation always exists, in any dimension from three up. A new triangle can meet an old one improperly only if its new corner lies in the affine span of the old triangle and the new triangle's old edge, a subspace of dimension at most 4. The sphere the corner is chosen from, with the two ends of that edge, spans R^d. So for d ≥ 5 each old triangle forbids a nowhere dense subset of the sphere, and finitely many of those do not cover an open set. ∎

In R⁴ the last step fails: five points can span the whole space, and a crossing of two triangles is stable there. That is the argument failing, not a proof that a builder gets stuck. Random continuation does cross itself in R⁴ (14 to 224 crossings at three and four layers) and does not in R⁵ through eight layers.

One count explains the pattern. A corner has d coordinates and, on average, three and a half edges to keep unit (seven at each corner, each shared by two). In R³ a closed seven-around surface of 24 corners has 18 more equations than unknowns after rigid motions are removed; in R⁴ it has 2 fewer. Seven around is the only one of the hyperbolic patterns with q triangles at a corner that is flexible in R⁴ by this count, since q/2 < 4 only for q = 7.

## 10. Open questions

1. **Three dimensions.** Nothing here touches it. The base surface has no fourth axis to stack along, and the count of unknowns against equations is against it.
2. **A proper sheet in R⁴.** Is there a one-to-one realisation that is proper, or at least a topological embedding, with edges exactly 1? Proposition 6 gives a topological embedding with edges within any δ of 1. The construction of Theorem 1 cannot give one, and by Proposition 4 no periodic construction gives a proper one.
3. **The rate.** Proposition 2 bounds the clearance at n layers by about n·φ^(−2n/d). What rate can a sheet achieve, in R⁴ and above? The grown sheets hold 0.35 through eight layers; the bound lets that last to layer 18.
4. **A slab.** Is there a one-to-one sheet with unit edges between two parallel hyperplanes of R⁴?
5. **Constants.** An explicit connection for which the lemmas hold, and with it a sheet whose first layers could be checked by interval arithmetic. The certificate would have to be transferred to maps that are not near the identity, where composition does not nearly preserve a fixed norm.
6. **Regular sheets in five dimensions or more.** The computation behind Proposition 5 can be run for larger d and has not been.
7. **A builder's rule in R⁴.** Theorem 9 gives one in R⁵. Is there a finite sheet in R⁴ with no one-to-one continuation?

## 11. How this was checked

The work was done by one AI agent (Claude) over three days, directed by the PI, and audited by a second, independent agent (Astra) that wrote its own code and did not run ours. The byline follows the journal's custom.

| statement | where audited | verdict |
|---|---|---|
| Proposition 2 and its table; Theorem 9 and appendix B | first audit, 2026-12-19 | pass, with two small repairs to the lemma behind Theorem 9, made |
| the R³ sheets of six and seven layers | first audit | pass: no improper meeting in 2,507,680 and 17,325,441 pairs |
| Propositions 3, 4, 5, 6 | second audit, 2026-12-20 | survive; corrections to wording made; the stronger form of Proposition 6 and its prior art are the audit's |
| the lattice search behind B | second audit | reproduced by an independent search and exact elimination |
| Proposition 7 | third audit, 2026-12-20 | reproduced; the inequality in its second half is the audit's |
| Proposition 8 | third audit | reproduced from the stored integers alone, with the exact value μ = 3012408755766615655311 / 1208925819614629174706176 |
| Lemmas 1 to 4 and Theorem 1 | third audit | Lemmas 1 and 3 hold; Lemma 2 had a gap and Lemma 4 lacked an explicit estimate; both are given here in the audit's repaired form. "I would defend the existence of an injective, facewise isometric realization of the simply connected {3,7} complex in Euclidean four-space with these repairs." |
| the theorem of DeBlois and Kent as used | second and third audits | read: their Theorem 1 with the real case in their section 3 |

**Newer than the audits.** This draft's wording throughout. The bound on the sheet's height at the end of section 7. The extent and stacking numbers of section 8 and all four figures. The layer-by-layer series of figure 4. The paragraph on ramps in section 8, with its count of tunnel walks, their traces and the steps of the two ribbons; these are computed from the stored sheet on each build (`values.mjs`) and pinned by `node seven/seven.selftest.mjs`.

**What kind of proof this is.** Propositions 7 and 8 are finite computations in exact arithmetic that anyone can rerun in under a minute. Everything else is argument on paper, reviewed once. The constants in Lemmas 1 to 4 are not computed, so the theorem says that small enough η works without saying how small. A semidefinite programme and many floating-point experiments found the objects and none of them is used in the proof.

**Prior art.** Our search was a few dozen queries and is not a literature review; the audit searched independently and found no precedent and no contradiction, which is not a determination of priority. Lee's infinite seven-around surface [Le] is immersed, a different cover under a different condition. The ordered lift is Farrell's [Fa]. Sums of squares over matrices over a group ring are from [KMN]; periodic rigidity under other symmetry hypotheses is in [P]. With creases allowed the question is settled by [BZ] and, in higher dimensions, [Mi].

**To reproduce.** The code is in the repository, under `seven/lab/` (python with numpy and scipy):

- `python3 sos_check.py` checks Proposition 8 in integers, in 2 seconds;
- `python3 shadow_exact.py` checks Proposition 7, in 30 seconds;
- `python3 d4base.py` runs the lattice search;
- `python3 circle.py plain --load sheets/circle_d4_near.npz --layers 8 --pairs` rebuilds the sheet of section 8's last paragraph;
- `python3 verify4.py sheets/circle_d4_8.json` checks the sheet of figure 3 pair against pair.

The page that draws the sheet and lets the start angle be turned by hand is at proofs.mino.mobi/seven/circle/.

## References

- [AC] M. Anel and A. Clay, *Orderable groups and bundles*, arXiv:1208.5844. Theorem 4.5 and Corollary 4.6.
- [BZ] Yu. D. Burago and V. A. Zalgaller, *Isometric piecewise-linear embeddings of two-dimensional manifolds with a polyhedral metric into R³*, St. Petersburg Math. J. 7 (1996) 369–385. Known to us from summaries.
- [CBG] J. H. Conway, H. Burgiel and C. Goodman-Strauss, *The Symmetries of Things*, A K Peters, 2008. Not opened by us.
- [DK] J. DeBlois and R. P. Kent IV, *Surface groups are frequently faithful*, Duke Math. J. 131 (2006) 351–362, arXiv:math/0411270.
- [F] R. Fathauer, a thread and viewer for the seven-triangle game, Bluesky, 18 December 2026.
- [Fa] F. T. Farrell, *Right-orderable deck transformation groups*, Rocky Mountain J. Math. 6 (1976) 441–447. Theorem 2.3.
- [H] M. Howison, *CS285 final report: a 7-around hyperbolic disk*, University of California, Berkeley, 2007.
- [KMN] M. Kaluba, P. Mizerka and P. W. Nowak, *Spectral gap for the cohomological Laplacian of SL₃(Z)*, arXiv:2207.02783.
- [L] K. Liu, D. Kim, R. Shiau and C. H. Séquin, *Large, symmetric, "7-around" hyperbolic disks*, Proceedings of Bridges 2015, 391–394, and its extended report.
- [Le] D. Lee, *An infinite {3,7}-surface*, arXiv:2112.10246. Abstract only.
- [Mc] P. McMullen, *Four-dimensional regular polyhedra*, Discrete Comput. Geom. 38 (2007) 355–387.
- [Mi] B. Minemyer, *Isometric embeddings of polyhedra into Euclidean space*, J. Topol. Anal. 7 (2015) 677–692, arXiv:1211.0586. Abstract only.
- [MS] P. McMullen and E. Schulte, *Regular and chiral polytopes in low dimensions*, arXiv:math/0503389.
- [P] S. C. Power, *Crystal frameworks, symmetry and affinely periodic flexes*, arXiv:1103.1914.
- [R] D. A. Richter, *Imbedding H²*, web page. Not opened by us; known from a search summary.
- [Ra] J. G. Ratcliffe, *Foundations of Hyperbolic Manifolds*, Springer. The section on discrete Euclidean groups. Not opened by us for this paper.
- [T] Z. Treisman, *Loop content of bond percolation on hyperbolic triangulations: an exact identity and a 1/λ expansion*, arXiv:2609.30347. Cited by the audit for the layer counts; not read by us.

## Appendix A. The base surface

The 24 corners of the closed surface Σ, in integer coordinates (edge length √2). "At" is one position of the corner; all its positions are that point plus sums of the periods (−2,−2,−2,0), (−2,2,−2,0), (2,−2,−2,0). The neighbours are in order round the corner, so corner c, its i-th neighbour and its (i+1)-th are a triangle, and each of the 56 triangles appears three times. Each step is a root of D4.

| corner | at | its seven neighbours in order round it: corner, and the step to it |
|---|---|---|
| 0 | (1,0,2,0) | 7 (−1,0,−1,0) · 2 (0,0,−1,1) · 6 (0,−1,−1,0) · 10 (0,−1,0,1) · 5 (0,0,1,1) · 19 (0,1,1,0) · 3 (−1,1,0,0) |
| 1 | (0,1,−1,1) | 6 (−1,0,0,−1) · 2 (−1,1,0,0) · 21 (0,1,0,−1) · 18 (0,1,1,0) · 23 (1,0,1,0) · 5 (1,−1,0,0) · 11 (0,−1,0,−1) |
| 2 | (1,0,1,1) | 8 (−1,0,−1,0) · 4 (0,0,−1,−1) · 21 (1,0,0,−1) · 1 (1,−1,0,0) · 6 (0,−1,0,−1) · 0 (0,0,1,−1) · 7 (−1,0,0,−1) |
| 3 | (2,−1,0,0) | 9 (−1,0,−1,0) · 7 (0,−1,−1,0) · 0 (1,−1,0,0) · 19 (1,0,1,0) · 20 (1,0,0,1) · 22 (0,1,0,1) · 4 (−1,1,0,0) |
| 4 | (1,0,0,0) | 11 (−1,0,−1,0) · 9 (0,−1,−1,0) · 3 (1,−1,0,0) · 22 (1,0,0,1) · 21 (1,0,1,0) · 2 (0,0,1,1) · 8 (−1,0,0,1) |
| 5 | (1,0,−1,1) | 11 (−1,0,0,−1) · 1 (−1,1,0,0) · 23 (0,1,1,0) · 19 (0,1,0,−1) · 0 (0,0,−1,−1) · 10 (0,−1,−1,0) · 9 (0,−1,0,−1) |
| 6 | (−1,1,−1,0) | 12 (−1,0,0,1) · 10 (0,0,1,1) · 0 (0,1,1,0) · 2 (0,1,0,1) · 1 (1,0,0,1) · 11 (1,−1,0,0) · 16 (0,−1,0,1) |
| 7 | (0,0,1,0) | 14 (−1,0,−1,0) · 13 (0,−1,−1,0) · 8 (0,0,−1,1) · 2 (1,0,0,1) · 0 (1,0,1,0) · 3 (0,1,1,0) · 9 (−1,1,0,0) |
| 8 | (0,0,0,1) | 16 (−1,0,−1,0) · 11 (0,0,−1,−1) · 4 (1,0,0,−1) · 2 (1,0,1,0) · 7 (0,0,1,−1) · 13 (0,−1,0,−1) · 15 (0,−1,−1,0) |
| 9 | (1,−1,−1,0) | 11 (−1,1,0,0) · 5 (0,1,0,1) · 10 (0,0,−1,1) · 14 (0,−1,−1,0) · 7 (1,−1,0,0) · 3 (1,0,1,0) · 4 (0,1,1,0) |
| 10 | (−1,1,0,1) | 12 (−1,0,−1,0) · 17 (−1,0,0,−1) · 14 (0,−1,0,−1) · 9 (0,0,1,−1) · 5 (0,1,1,0) · 0 (0,1,0,−1) · 6 (0,0,−1,−1) |
| 11 | (0,0,−1,0) | 16 (−1,0,0,1) · 6 (−1,1,0,0) · 1 (0,1,0,1) · 5 (1,0,0,1) · 9 (1,−1,0,0) · 4 (1,0,1,0) · 8 (0,0,1,1) |
| 12 | (−2,1,−1,1) | 20 (−1,0,−1,0) · 19 (−1,0,0,−1) · 17 (0,0,1,−1) · 10 (1,0,1,0) · 6 (1,0,0,−1) · 16 (1,−1,0,0) · 18 (0,−1,−1,0) |
| 13 | (0,−1,0,0) | 20 (−1,0,0,1) · 18 (0,−1,0,1) · 21 (0,−1,−1,0) · 15 (0,0,−1,1) · 8 (0,1,0,1) · 7 (0,1,1,0) · 14 (−1,1,0,0) |
| 14 | (−1,0,0,0) | 22 (−1,0,0,1) · 20 (0,−1,0,1) · 13 (1,−1,0,0) · 7 (1,0,1,0) · 9 (0,1,1,0) · 10 (0,1,0,1) · 17 (−1,1,0,0) |
| 15 | (0,−1,−1,1) | 23 (−1,0,−1,0) · 16 (−1,1,0,0) · 8 (0,1,1,0) · 13 (0,0,1,−1) · 21 (0,−1,0,−1) · 22 (0,−1,−1,0) · 17 (0,0,−1,−1) |
| 16 | (−1,0,−1,1) | 18 (−1,0,−1,0) · 12 (−1,1,0,0) · 6 (0,1,0,−1) · 11 (1,0,0,−1) · 8 (1,0,1,0) · 15 (1,−1,0,0) · 23 (0,−1,−1,0) |
| 17 | (0,−1,−2,0) | 19 (−1,0,−1,0) · 23 (−1,0,0,1) · 15 (0,0,1,1) · 22 (0,−1,0,1) · 14 (1,−1,0,0) · 10 (1,0,0,1) · 12 (0,0,−1,1) |
| 18 | (−2,0,−2,1) | 20 (−1,1,0,0) · 12 (0,1,1,0) · 16 (1,0,1,0) · 23 (1,−1,0,0) · 1 (0,−1,−1,0) · 21 (0,0,−1,−1) · 13 (0,1,0,−1) |
| 19 | (−3,1,−1,0) | 3 (−1,0,−1,0) · 0 (0,−1,−1,0) · 5 (0,−1,0,1) · 23 (0,0,1,1) · 17 (1,0,1,0) · 12 (1,0,0,1) · 20 (0,0,−1,1) |
| 20 | (−1,−1,0,1) | 3 (−1,0,0,−1) · 19 (0,0,1,−1) · 12 (1,0,1,0) · 18 (1,−1,0,0) · 13 (1,0,0,−1) · 14 (0,1,0,−1) · 22 (−1,1,0,0) |
| 21 | (2,0,1,0) | 4 (−1,0,−1,0) · 22 (0,0,−1,1) · 15 (0,1,0,1) · 13 (0,1,1,0) · 18 (0,0,1,1) · 1 (0,−1,0,1) · 2 (−1,0,0,1) |
| 22 | (2,0,0,1) | 4 (−1,0,0,−1) · 3 (0,−1,0,−1) · 20 (1,−1,0,0) · 14 (1,0,0,−1) · 17 (0,1,0,−1) · 15 (0,1,1,0) · 21 (0,0,1,−1) |
| 23 | (−1,−1,−2,1) | 1 (−1,0,−1,0) · 18 (−1,1,0,0) · 16 (0,1,1,0) · 15 (1,0,1,0) · 17 (1,0,0,−1) · 19 (0,0,−1,−1) · 5 (0,−1,−1,0) |

## Appendix B. Five dimensions or more: the proof of Theorem 9

Layers and the rim are as in section 1. S_n is the set of corners exactly n steps from v₀, the rim of X_n. For n ≥ 1 it is a cycle. Each v in S_n has two neighbours in S_n, one or two in S_(n−1) (its parents; p(v) is their number) and 5 − p(v) in S_(n+1). Two neighbours on the rim have exactly one common neighbour in S_(n+1), their *shared child*; the other children of v, its *own children*, number 3 − p(v). Round v, in order: left rim neighbour, parents, right rim neighbour, right shared child, own children, left shared child.

**Lemma B1 (a realisation can always be continued, d ≥ 3).** *Every realisation of X_n in R^d, n ≥ 1, extends to one of X_(n+1). The new corners can be placed one at a time, each chosen from a non-empty open subset of a round sphere: of dimension d − 2 for a shared child and for the first own child of a corner with two, of dimension d − 3 for the last own child of each corner.*

*Proof.* Round a rim corner v the directions to consecutive neighbours are 60° apart, so the new corners round v must form a chain of 60° steps on the unit sphere about f(v), from the left shared child c_L to the right shared child c_R through the own children: three steps if p(v) = 1, two if p(v) = 2. A chain of m ≥ 2 steps of 60° joins two directions exactly when they are at most 60°·m apart. So a corner with p = 1 asks of its shared children only that the angle between them at v be less than 180°, and a corner with p = 2 that it be less than 120°.

A shared child c of rim neighbours u and w lies on K = {x : |x − f(u)| = |x − f(w)| = 1}, a round sphere of dimension d − 2. Fix a direction e at f(u). For c on K the direction from f(u) to c is ½h + (√3/2)ω, where h is the direction from f(u) to f(w) and ω, a unit vector across h, is the direction from the centre of K to c. Write −e = αh + q with q across h. Then the angle at u between e and c is at least 120° exactly when q·ω ≥ (1 − α)/√3. If q ≠ 0 the right side is positive, so the directions ω that violate the condition lie in a cap about q/|q| of angular radius less than 90°, or nowhere. If q = 0 and e = h nothing violates it. If q = 0 and e = −h the angle is exactly 120° for every c, which must be avoided beforehand: the direction e must not be opposite to h.

Place the shared children in order round the rim. Each is kept off finitely many points of its sphere: those that would make an angle of 180° at a corner with p = 1, the two that would be opposite a rim neighbour as just described, and the positions of the neighbouring shared children already placed. Finitely many points do no harm on a sphere of dimension at least 1. Each shared child but the last has at most one 120° condition with a child already placed, and the last has at most two. Two caps of radius less than 90° leave a non-empty open set: any ω with ω·q₁ ≤ 0 and ω·q₂ ≤ 0 is outside both.

Then the own children. If p(v) = 1 the first own child is any point at 60° from c_L whose angle to c_R is more than 0° and less than 120°; as it runs over its sphere that angle takes every value between |θ − 60°| and min(θ + 60°, 300° − θ), with θ < 180° the angle between c_L and c_R, so the set is non-empty and open. The last own child is at distance 1 from f(v) and from its two chain neighbours, which are distinct and less than 120° apart: a round sphere of dimension d − 3 and positive radius. ∎

**Lemma B2 (crossings can be avoided, d ≥ 5).** *Let d ≥ 5 and let a realisation of X_n be one-to-one. In the continuation of Lemma B1 each new corner can be chosen so that the realisation stays one-to-one.*

*Proof.* A new corner c completes one or two triangles (a, b, c) whose other corners a, b are placed and joined by an edge. Let σ be a triangle already present. Suppose the new triangle and σ meet in more than their common face.

If σ does not contain both a and b: some point x of σ lies in the new triangle, x = αa + βb + γc with weights adding to 1. γ = 0 would put x on the edge ab outside the common face, which the hypothesis forbids. So c = (x − αa − βb)/γ lies in the affine span A of σ, a and b, which has dimension at most 4. If σ contains a and b: two unit triangles on one edge overlap only if they coincide, so c is the third corner of σ, one point.

Let K be the sphere c is chosen from. In every case a and b are among the points K is defined by, and K together with a and b spans R^d. For a shared child or a first own child, K = {x : |x − a| = |x − b| = 1} is a sphere of radius √3/2 and dimension d − 2 in the hyperplane of points equidistant from a and b, so it spans that hyperplane, and a is not in it. For a last own child, K = {x : |x − v| = |x − y| = |x − z| = 1} with v the rim corner and y, z the chain neighbours. The angle at v between y and z is more than 0 and less than 120°, so v, y, z span a plane P and K is a sphere of positive radius and dimension d − 3 about the point o of P equidistant from the three, in the flat through o across P, which it spans. The point o is not on the line vy (it would be the midpoint, and then z would see vy at a right angle, which |v − z| = |v − y| = 1 forbids), so v − o and y − o span the directions of P, and K with v and y spans R^d. The same for v and z.

So an affine subspace containing a, b and K is all of R^d. A contains a and b and has dimension at most 4 < d. Hence K is not inside A: it meets A in a smaller sphere, a point or nothing, which is nowhere dense in K since K has dimension at least 2. Finitely many nowhere dense closed sets cannot cover the non-empty open set of Lemma B1. ∎

*Proof of Theorem 9.* Lemmas B1 and B2, one corner at a time. Seven unit triangles round a point exist in R³ without crossing, so starting there the theorem gives a one-to-one realisation of X in R^d for every d ≥ 5 without Theorem 1. ∎
