# What an endless sheet cannot be: few directions, symmetric, regular

Draft of 2026-12-19. **Not audited.** Three short arguments and what they mean for a proof in four dimensions.
They came out of two questions: why can the edge directions not live in a small set, as a lattice's do, and
could a sheet in R^4 be both endless and symmetric. `probe/rep.py` checks the numbers used in Proposition C.

The setting and the words *one-to-one*, *proper* and *thick* are those of [`NOTE-dimensions.md`](NOTE-dimensions.md)
and the plan's P1. X is the seven-around complex, B_n its corners within n steps of v₀, and
|B_n| = 7·F(2n+1) − 6 ≥ φ^(2n), with φ the golden ratio.

## Proposition A: finitely many edge directions is not enough, in any dimension

**Statement.** Let f be a realisation of X in R^d in which different corners sit at different points. Then the
edges of f point in infinitely many directions. More exactly, the edges of the first n layers use more than
0.38·n unit vectors, a vector and its opposite counted separately.

**Proof.** Let the edges inside B_n use k unit vectors in all, a vector and its opposite both counted. A corner
of B_n is reached from v₀ by at most n edges, so its position is f(v₀) plus a sum of at most n of the k vectors.
Addition of vectors commutes, so the sum depends only on how many times each vector is used. There are C(n+k, k)
ways to choose those numbers, so C(n+k, k) ≥ |B_n| ≥ φ^(2n). Since C(n+k, k) ≤ 2^(n+k), this gives
k ≥ (2·log₂φ − 1)·n > 0.38·n. ∎

For a fixed k the count fails at an explicit layer: with the 12 directions of the FCC lattice, by layer 17 (the
true answer there is 5, for the sharper reason that the lattice has only 561 points in reach). With the 24 of
the D4 lattice by layer 40, with 120 by layer 229.

**What it says.** No lattice, no finite union of lattices and no finite set of prototile orientations moved by
translations alone can carry the sheet. Polynomial growth comes from translations commuting, and the sheet grows
exponentially. A sheet built from finitely many corner shapes must therefore move them by rotations that do not
commute, and Propositions B and C say what that costs.

## Proposition B: a periodic sheet is not proper, in any dimension

A **symmetry** of a realisation f is an isometry g of R^d that carries f to itself: g∘f = f∘s for an automorphism
s of X. Call f **periodic** if its symmetries have finitely many orbits on triangles. The forever surfaces of
the "may join" case are periodic in this sense, with a lattice of translations.

**Statement.** A one-to-one periodic realisation of X in R^d is not proper: every triangle of it is the limit
of infinitely many others.

**Proof.** Replace R^d by the affine span of the corners. Then a symmetry that fixes every corner is the identity,
so the group G of symmetries embeds in Aut(X), the (2,3,7) triangle group with reflections. Finitely many
orbits on triangles means finite index. A subgroup of finite index in a cocompact group of isometries of the
hyperbolic plane contains a free group on two generators, so G has no abelian subgroup of finite index. By
Bieberbach's theorem every discrete group of isometries of R^d has one. So G is not discrete: there are
symmetries g₁, g₂, … , none the identity, tending to the identity. Fix a triangle T. At most six symmetries
carry T to itself, so the triangles g_k(T) take infinitely many values, and they tend to T. ∎

**What it does not say.** It does not produce a crossing. Triangles may pile up on one another without meeting,
and in a non-proper sheet they must. Whether a one-to-one periodic sheet exists in R^4 is not settled by this.
It says such a sheet is one-to-one at best, with no clearance anywhere, not even locally.

## Proposition C: no regular sheet in R^3 or R^4

Let Δ = ⟨x, y | x², y³, (xy)⁷⟩ be the rotations of X: x the half-turn about the middle of an edge, y the turn
about the centre of a triangle, xy the turn about a corner that takes each neighbour to the next. Call a
realisation **regular** if every rotation of X is a symmetry.

**Statement.** For d ≤ 4 there is no one-to-one regular realisation of X in R^d.

**Proof.** As in B, pass to the affine span of the corners, so Δ acts faithfully by isometries of some R^m, m ≤ 4.

*Step 1. Δ is perfect.* In an abelian quotient x⁷y⁷ = 1 with x⁷ = x and y⁷ = y, so y = x, and then y³ = x = 1.
So Δ has no homomorphism onto a group of order two and none into R or the circle: every symmetry preserves
orientation, and Δ acts trivially on any invariant line or plane.

*Step 2. Into SO(3).* A homomorphism is trivial or sends x to a half-turn and y to a turn by 2π/3 whose
product turns by 2πk/7. If the axes make the angle θ, the product turns by γ with cos(γ/2) = ±(√3/2)·cos θ, so
cos(kπ/7) ≤ √3/2. That excludes k = 1 (cos(π/7) = 0.901) and leaves k = 2 and k = 3, one class each up to
conjugation; call them ρ₂ and ρ₃. (k = 1 would be a spherical triangle with angles π/2, π/3, π/7. There is
none, which is why the tiling is hyperbolic.)

*Step 3. Into SO(4).* SO(4) covers SO(3) × SO(3) twice, and two lifts of one homomorphism differ by a
homomorphism to ±1, which is trivial. So the linear part is given by a pair of classes from Step 2. A pair with
one side trivial does not lift (x would go to an element whose square is −1 on one side only). The pair (ρ_k, ρ_k)
is the action on R ⊕ R³, trivial on the line and ρ_k on the rest. The pairs (ρ₂, ρ₃) and (ρ₃, ρ₂) are
irreducible on R⁴ and mirror images of each other; in them x and y each fix a plane and xy fixes only the
origin.

*Step 4. Every action has a fixed point.* An action with a given linear part is a choice of translation parts
c_x, c_y with (1 + x)c_x = 0, (1 + y + y²)c_y = 0 and N(c_x + x·c_y) = 0, where N = 1 + xy + … + (xy)⁶. The
solutions form a space of dimension 3 for ρ_k on R³ and 4 for the irreducible action on R⁴. Moving the origin
already gives 3 and 4 of them. So in every case the action is the linear one about some point O (`probe/rep.py`
computes both ranks).

*Step 5. The corner.* Let v be a corner and r the symmetry that turns the sheet about v by one step; r fixes
f(v). If the linear part is irreducible on R⁴, r fixes only O, so f(v) = O for every corner, and corners
coincide. Otherwise r turns one plane by 2πk/7 with k = 2 or 3 and fixes everything orthogonal to it. The seven
neighbours of v are w, r(w), …, r⁶(w): the corners of a regular heptagon in a plane Π, with consecutive
neighbours 2k/7 of a turn apart. That is the star heptagon {7/k}, whose sides cross. If f(v) is not in Π, the
two triangles at v over two crossing sides share the segment from f(v) to the crossing point. If f(v) is in Π
it is the centre and the seven triangles are flat with angle 2πk/7 at v, not 60°. If the linear part is trivial
the action is trivial. In no case is the realisation one-to-one. ∎

**What it says.** The most symmetric sheet one could ask for, with every corner like every other and the full
seven-fold turn at each, does not exist in three or four dimensions. Periodic sheets (finite index in Δ) are not
ruled out by this argument: a surface group of genus g acting on R^d can have (2g − 2)·d dimensions of actions
without a fixed point. They are covered only by Proposition B. The same computation can be run for d ≥ 5; it has not
been.

Not searched: whether C is in the literature on regular polyhedra in R^4. The classifications I know of are
for discrete symmetry groups, which B excludes here from the start.

## What this means for a proof in four dimensions

**Freedom.** A corner has d coordinates and, on average, three edges. That leaves d − 3 free numbers a corner:
none in R^3, one in R^4, two in R^5. The theorem for d ≥ 5 spends two. In R^4 two triangles that cross keep
crossing when moved a little, so the positions to avoid fill open sets, and one number a corner has to steer
round them. That is why nothing is automatic there.

**The clearance must fall, at a known rate.** |B_n| ≥ φ^(2n) corners lie in a ball of radius n, so in R^d the
closest two are within about n·φ^(−2n/d): the clearance falls by at least 0.79 a layer in R^4 and 0.73 in R^3,
up to a power of n. For an unzip the rate is worse. The forever surface has at most C·n³ corners within n, so
some place on it carries φ^(2n)/(C·n³) copies of the sheet, and if they are told apart inside a disc of fixed
size across the surface, two of them are within about n^(3/2)·φ^(−n): 0.62 a layer. The disc coordinate used by
`unzip4.py` gives 0.037, 0.0031 and 0.00034 at 5, 7 and 9 layers, about 0.3 a layer, because the hyperbolic disc
crowds its points at the rim.

**So the measured unzip is a start for a solver and not yet the shape of a proof.** The fanned sheet has no
crossing at 3 to 9 layers, and the solver turns it into a unit sheet at 5 and 6 layers (gaps 0.82 and 0.81). But
its edge lengths are off by an amount that does not shrink with depth (0.49 to 1.51 at every depth tried), while
its gaps shrink geometrically. A proof by correction needs the corrections below the gaps at every depth. The
solver gets round this by moving corners far from the surface (2.5 at 5 layers, 2.9 at 6), which is exactly
what a proof could not follow.

**Three shapes a proof could take.**

1. *Induction with a schedule.* A statement of the form "an n-layer sheet with clearance at least g_n and such
   and such room at the rim extends to n + 1 layers with g_(n+1)", with g_n falling no faster than the counts
   above demand. The grower's chains are the data to look for the statement in: layers 4 to 7 with the gap held
   at 0.35 each grew without the gap being forced down.
2. *An exact unzip.* A fanning whose edges are unit by construction, so that no correction is needed. One free
   number a corner is what there is to build it from.
3. *A finite certificate.* By A the sheet cannot repeat by translations, by C it cannot be regular, and by B a
   periodic one piles up on itself. A periodic one-to-one sheet is not excluded, and for one the claim "no two
   triangles meet" might reduce to finitely many checks on generators with algebraic entries. That is the route
   a proof assistant could check. It asks for a sheet nobody has, and B says it would look nothing like the
   ones grown here.
