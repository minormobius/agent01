# What an endless sheet cannot be, and one that is nearly there

Draft of 2026-12-19 and 20. **Audited twice by Astra on 2026-12-20** ([A to D and the computed sheets](https://github.com/minormobius/agent01/blob/c7398197f45868274e3a3144f0ae6e7b29591e13/audits/astra/four-d/c-a0b3edfda7318/README.md); [Proposition E](https://github.com/minormobius/agent01/blob/75aa17883527c88f7e076723fd7e0db442851f2f/audits/astra/four-d/c-e446a0a837c57/README.md)): A to D
survive, and Astra would defend E with repairs, which are made in the text and marked. Nothing here is peer reviewed. Three short arguments on what an endless sheet cannot be (A, B, C), one
construction in R^4 that holds for ever with edges as near unit as wanted (D), what they mean for a proof, and
an argument for one (E): exactly unit, one-to-one, in R^4, resting on two exact finite checks and four lemmas.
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

**What it says.** No lattice and no finite set of prototile orientations moved by translations alone can carry
the sheet. Nor can a finite union of lattices, for a plainer reason (several lattices together need not have
finitely many edge directions, but they have only polynomially many points in a ball). Polynomial growth comes from translations commuting, and the sheet grows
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
neighbours k/7 of a turn apart, up to orientation. That is the star heptagon {7/k}, whose sides cross. If f(v) is not in Π, the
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

## Proposition D: almost unit, for ever, in R^4

Written the same day, after the three above. Not audited. `lab/leaf4.py` builds the sheet and checks it.

**Statement.** For every δ > 0 there is a one-to-one realisation of X in R^4 by flat triangles whose edges all
have length between 1 and 1 + δ.

It is not a seven-around sheet of unit triangles: the edges are off by up to δ. It is the first statement here
about R^4 that holds for ever, and it comes from a formula, with no solver.

**Construction.** Let S be a forever surface in R^3 (a "may join" surface: unit triangles, seven at each corner,
no crossing, periodic under a lattice Λ), P its corner positions, and π: X → S the covering that lays the
never-rejoining sheet onto it. S₀ = S/Λ is a closed surface; for the lattice surfaces of the page it has 24
corners, 56 triangles and genus 3.

Choose a matrix M_ab in SL(2,R) near the identity for every directed edge a→b of S₀, with M_ba = M_ab⁻¹ and
M_ca·M_bc·M_ab = 1 round every triangle. (That is a homomorphism ρ from the group of loops of S₀ to SL(2,R)
near the trivial one: six free loops and one relation.) A matrix turns the directions of the plane, so near the
identity it acts on the angle of a direction, as an increasing map h_ab of the real line. Fix a starting angle
t(v₀) and carry it along edges: t(v) = h_ab(t(u)) for an edge u→v of X over a→b. The relation on triangles
makes t independent of the path. Put

    f(v) = ( P(π(v)), ε·t(v) )   in R^3 × R.

**Proof.** *Lengths.* An edge of X lies over a unit edge of S, so its length is √(1 + ε²·Δt²), and |Δt| is
bounded by the largest turn of any M_ab. Take ε small.

*Copies of one triangle are ordered.* Let A and B be triangles of X over the same triangle (a, b, c) of S, with
different corners over a, and say t_A(a) < t_B(a). Then t_A(b) = h_ab(t_A(a)) < h_ab(t_B(a)) = t_B(b), and the
same at c. The fourth coordinate is linear on each, so A lies strictly below B over the whole triangle.

*Different triangles.* Two triangles of X over different triangles of S can meet only over the edge or corner
those share, since S does not cross itself. Over a shared edge the two edges of X are the same edge, or their
ends over one end are different corners of X, and then the argument above orders them. Over a shared corner
they meet only if it is the same corner of X.

*Different corners over one point have different heights.* If u and v lie over the same point of S, then
t(v) = g(t(u)) with g the map of a loop of S, and by the choice of t(v₀) this is the statement that a
non-trivial loop does not fix the starting angle. A matrix that is not ±1 fixes at most two directions, so
if ρ sends no non-trivial loop to ±1, all but countably many starting angles will do. Such ρ exist
arbitrarily near the trivial one: DeBlois and Kent, *Surface groups are frequently faithful*, Duke Math. J.
131 (2006) 351–362, [arXiv:math/0411270](https://arxiv.org/abs/math/0411270). Astra read the paper (second and
third audits): Theorem 1 on its first page, with the real case in Section 3, gives density of the faithful
representations in Hom(π, PSL₂(K)) in the classical topology for K = R as well as C, so in every neighbourhood
of the trivial representation. The lifts: take real lifts of the maps near the identity and inverse lifts on
reversed edges; round a triangle the total shift is a multiple of π and smaller than π, so it is zero. ∎

**Prior art for the idea** (found by Astra). Lifting a covering into (base) × R by an order on the deck group
is Farrell, *Right-orderable deck transformation groups*, Rocky Mountain J. Math. 6 (1976) 441, Theorem 2.3;
see Anel and Clay, *Orderable groups and bundles*, [arXiv:1208.5844](https://arxiv.org/abs/1208.5844), Theorem
4.5 and Corollary 4.6. The construction above is an ordered lift of that kind and should be credited so. Its
use for seven-around sheets with a length bound was not found in print.

**A stronger form, and simpler** (Astra's, second audit). The loops of S form a free group, which can be
ordered. Order the corners over each point of S accordingly, give the j-th of them the weight 2⁻ʲ, and put a
corner at height ε × (the total weight of the corners below it + half its own). Edges are then between 1 and
√(1 + ε²), copies are ordered as before, and every corner keeps a height gap of at least ε × half its own weight
from every other corner over its point. So the inverse map is continuous: this is a topological embedding, in a
slab, though still not proper. The exactly unit sheet of Proposition E does not have this property.

**Checked by machine** (`leaf4.py`, ε = 0.1, matrices within 0.47 of the identity unless said):

| layers | triangles | edge lengths | most copies over one triangle of S | copies out of order | smallest height gap between two corners over one point |
|---|---|---|---|---|---|
| 5 | 847 | 1 to 1.00133 | 4 | 0 | 2.2·10⁻⁵; pair against pair: no crossing |
| 9 | 40,432 | 1 to 1.00133 | 45 | 0 | 1.0·10⁻⁶; pair against pair: no crossing (83 s) |
| 9, the other lattice surface | 40,432 | 1 to 1.00034 | 68 | 0 | 3.0·10⁻⁷ |
| 11 | 277,207 | 1 to 1.00133 | 238 | 0 | 3.4·10⁻¹⁰ |
| 12, smaller matrices | 725,760 | 1 to 1.00007 | 504 | 0 | 1.1·10⁻⁹ |

Twelve layers take 40 seconds. Past that the gaps reach the rounding error of the arithmetic, and a check would
need exact numbers.

**What breaks when the edges are forced to exactly 1.** The cheapest correction, Newton's method on the lengths
with the smallest moves, takes the edges to unit within 10⁻¹⁵ and moves no corner more than 0.0074. It leaves no
crossing at 5 layers, 4 at 6 and 31 at 7. The corrections are a thousand times the gaps, and that solver gives
two nearby copies different corrections. So the correction has to be built so that nearby copies get nearly the
same one. That is the next section.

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

**The proof-shaped object: an equation on 24 circles.** In Proposition D a corner is known by two things: which
of the 24 corners of S₀ it lies over, and its angle t. Look for the corrected sheet in the same form,

    f(v) = ( P(π(v)), ε·t(v) ) + D_a(t(v)),      a the corner of S₀ under v,

with 24 unknown maps D_a from the circle to R^4. Then every copy gets its correction from the same functions,
nearby copies get nearby corrections, and if the D_a are small with small derivative, f is still one-to-one by
the argument of D. Unit edges become 84 equations between functions on circles, one for each edge a→b of S₀:

    | P_b − P_a + ( 0, ε·(h_ab(θ) − θ) ) + D_b(h_ab(θ)) − D_a(θ) | = 1     for every angle θ.

This is a problem on a compact space. It can be solved numerically with Fourier series. The hope was that a
numerical solution could then be turned into a proof by the standard a-posteriori method (a Newton step with
rigorous bounds, as in computer-assisted proofs of invariant circles), the finite object to check being the list
of Fourier coefficients and one contraction bound. The measurements below say the standard form of that method
does not apply over the flat base S, and that over a base surface which itself uses the fourth axis it looks as if
it does.

Whether it has a solution is not known. Two things stand in the way and both can be tested. The surface S₀ is
over-braced in R^3 (84 edges, 72 coordinates), so shrinking its edges by the amounts ε²·Δt² is obstructed by
its self-stresses, and the choice of matrices and heights must be made so that the obstruction vanishes. And
near the trivial ρ the equation degenerates, so the estimates get worse as the matrices get closer to the
identity, while Proposition D wants them close.

**Numbers on the equation, 2026-12-20** (`lab/circle.py`). The D_a are Fourier series with K modes; the
equations are imposed on their modes up to K and solved by Newton's method, which converges to rounding error in
about ten steps. What is left is the part of the equations above mode K, measured on a fine grid. Each Newton
step is the smallest one in a norm that charges mode k by (1 + k²)^(s/2); a larger s picks a smoother solution
out of the many there are (96 unknown functions, 84 equations).

Plain lattice surface, matrices within 0.47 of the identity, ε = 0.2, largest error in an edge's length squared
(root mean square in brackets):

| K | 8 | 16 | 32 | 64 | 128 |
|---|---|---|---|---|---|
| s = 3 | 9.1·10⁻⁴ (7.6·10⁻⁵) | 2.5·10⁻⁴ (1.4·10⁻⁵) | 2.8·10⁻⁵ (1.9·10⁻⁶) | 1.7·10⁻⁶ (9.3·10⁻⁸) | 9.7·10⁻⁸ (3.8·10⁻⁹) |
| s = 2 | 4.3·10⁻⁴ | 3.7·10⁻⁴ | 8.8·10⁻⁵ | 1.4·10⁻⁵ | |
| s = 1 | 1.1·10⁻³ | 6.3·10⁻⁴ | 3.4·10⁻⁴ | | |

Other choices, s = 2: matrices within 0.22 of the identity, 1.2·10⁻⁴, 4.9·10⁻⁵, 7.8·10⁻⁶ at K = 8, 16, 32; the
other lattice surface, 1.0·10⁻⁴, 1.3·10⁻⁵, 6.2·10⁻⁷.

Every matrix sends θ + π to h(θ) + π, and the solution found has even modes only (odd ones below 10⁻⁹). A second
run keeps just the even modes (`--even`), which halves the work for the same resolution. It starts from a
different first level, and since there are many solutions it lands on a slightly different one. Its errors, and
the mean-square sizes of the solution and its derivatives, by the highest frequency kept:

| highest frequency | 16 | 32 | 64 | 128 | 256 |
|---|---|---|---|---|---|
| largest error (s = 3) | 6.1·10⁻⁴ | 5.1·10⁻⁵ | 2.5·10⁻⁶ | 1.9·10⁻⁷ | 8.0·10⁻⁹ |
| change in D from the level before | | 1.5·10⁻² | 6.8·10⁻³ | 1.7·10⁻³ | 2.6·10⁻⁴ |
| D, without its constant part | 0.1152 | 0.1115 | 0.1175 | 0.1169 | 0.1167 |
| first derivative | 0.2610 | 0.2623 | 0.2776 | 0.2774 | 0.2771 |
| second | 0.901 | 0.995 | 1.048 | 1.056 | 1.055 |
| third | 5.84 | 7.11 | 7.33 | 7.38 | 7.37 |
| fourth | 54 | 85 | 93 | 95 | 96 |
| height rises with the angle at least | 0.072 | 0.082 | 0.066 | 0.0627 | 0.0627 |

The first three derivatives settle to three figures and the fourth is settling. The last doubling changed the
solution by 2.6·10⁻⁴ and left the smallest rate of rise where it was. So the computed solutions are not merely
small: they are bounded in a norm with four derivatives as modes are added, which is what a smooth exact solution
would look like. This solution is stored as `lab/sheets/circle_plain_even_256.npz`; a 9-layer sheet built from it
is within 4·10⁻⁹ of unit before the finishing steps, which then move corners by 1.9·10⁻⁸ (no crossing, closest
approach 2.25·10⁻⁶).

With s = 3 the error falls by a factor of 16 to 18 each time K doubles, over the last three doublings. The rate
follows s, which is what one sees when smooth solutions exist and the method is choosing among them. The
solution settles: from K = 64 to 128 it changes by 0.003, against 0.017 for each earlier doubling. At K = 128
the corrections are at most 0.004 across the surface and 0.08 along the fourth axis, and the height still rises
with the angle everywhere, at a rate of at least 0.071, where ε = 0.2 is the rate before correction. That is
what the argument of D needs.

**The linearised equation: a bounded right inverse in mean square, not with derivatives.** Its smallest
singular value on square-integrable functions (at D = 0) is 1.4·10⁻³, 1.5·10⁻³, 1.6·10⁻³, 1.4·10⁻³, 0.9·10⁻³ at
K = 4, 8, 16, 32, 64: small, and falling slowly if at all. Small because the surface is over-braced in R^3 and only
the fourth axis, through the small height steps, relieves it. It is proportional to ε, and falls steeply as the matrices approach the identity: 1.4·10⁻⁴, 1.6·10⁻³, 2.2·10⁻³
at η = 0.05, 0.15, 0.3 (K = 16, ε = 0.2).

Measured in a norm with one derivative on both sides, the picture changes. The smallest singular value is then
2.1·10⁻³, 1.1·10⁻³, 5.5·10⁻⁴ at K = 8, 16, 32 (equations up to mode K, unknowns allowed up to mode 8K, so it is
not the cut-off of the unknowns), and 2.8·10⁻³, 1.5·10⁻³, 7.6·10⁻⁴ linearised at the computed solution: it
halves each time K doubles. With two derivatives it falls by about three each time. The right-hand sides that
cause this are smooth (mostly constant in the angle, in the pattern of a self-stress of the surface), and their
smallest solutions lie almost wholly along the fourth axis with the same size in every octave of frequency. So
**on these truncations some smooth right-hand sides have only rough smallest solutions.** That is not a proof
that the full equation fails for smooth data (Astra, second audit): the worst right-hand side can be a
different one at each cut-off, the unknowns left out matter, composition and squaring send high modes back to
low ones, and a loss of one derivative is compatible with smooth solutions when a tame estimate holds. An earlier version of this note said the right inverse was bounded and gave a Newton–Kantorovich number
of 0.05; that was the mean-square norm, in which the equation is not even differentiable, and it does not
survive the change to a norm a proof could use.

Why the computed solutions are smooth all the same: once the equations up to some mode are solved, adding
modes only asks the linearised equation for right-hand sides at the new, high frequencies, and those are cheap
in every norm. The hard, low-frequency directions are met once, at the first level. Measured: with the
equations restricted to the top octave of modes (above K/2) the smallest singular value, linearised at the
computed solution, is 0.051, 0.044, 0.026 at K = 16, 32, 64, ten to twenty times that of the whole system. It is
still falling at K = 64, so "cheap at high frequency, uniformly" is not established either. One fact that may be behind
the loss, not tested: the fourth coordinate enters an edge's equation only through the square of the height
difference between its ends, so its first-order effect vanishes wherever the two ends are level.

**Exactly unit sheets.** The sheet built from the stored solution, finished with plain Newton steps, is unit to
10⁻¹⁵:

| layers | triangles | from K | finishing moves at most | crossings | closest approach | `verify4.py` |
|---|---|---|---|---|---|---|
| 6 | 2,240 | 64 | 10⁻⁵ | 0 | 4.1·10⁻⁵ | |
| 7 | 5,887 | 64 | 10⁻⁵ | 0 | 7.3·10⁻⁶ | |
| 8 | 15,435 | 64 | 9.0·10⁻⁶ | 0 | 3.3·10⁻⁶ | 0 of 5,299,462 pairs meeting (`lab/sheets/four_exact_8.json`) |
| 9 | 40,432 | 128 | 4.1·10⁻⁷ | 0 | 2.3·10⁻⁶ | 0 of 29,060,513 pairs meeting, closest approach 2.277·10⁻⁶ |
| 10 | 105,875 | 128 | 1.2 to 2.1·10⁻⁷ | 0 of 37,056,738 pairs, at four of five start angles | 2.3 to 3.5·10⁻⁷ | running |
| 11 | 277,207 | 256 (even modes) | 9.9·10⁻⁹ | 0 | 5.6·10⁻⁸ | |

At 10 layers the first start angle (0.3, the one used above) fails: before the finishing steps the sheet has no
crossing but two copies lie 1.4·10⁻⁹ apart, the finishing steps move corners by 5·10⁻⁷, and one pair of
triangles ends up crossing (Astra, by exact signs: triangles 29853 and 97055, counted from 0, meet in the
interior of both). Start angles 0.7, 1.1, 2.0 and 2.7 have no such pair and come out clean, in Astra's check
too. This is the
limit of a finite resolution, as it should be: the gaps shrink with depth without bound, the error of a computed
solution does not, so each solution is good for a certain depth and no further. Only an exact solution of the
equation gives every layer at once.

Do neighbouring copies fold over? Over one triangle of the closed surface the copies form a family of triangles
moving with the angle. They sweep without folding if the three corners always move off the triangle's plane to
the same side. The smallest such speed, over all 56 triangles and 720 angles, is 0.065 for the stored solution
(0.085 before the correction; 0.051 for the even-mode run at frequency 128 and 0.052 at 256): positive, with room.

Any of these sheets is rebuilt from the stored solution by
`python3 circle.py plain --load sheets/circle_plain_128.npz --layers 10 --angle 1.1 --polish --sheet out.json`.

Without the circle correction the same finishing steps made 4 crossings at 6 layers and 31 at 7 (above). The
whole computation takes minutes, against hours for 7 layers by the grower. The solutions are stored as
`lab/sheets/circle_plain_64.npz` and `circle_plain_128.npz` (coefficients and matrices).

**A base that uses the fourth axis: the loss goes away** (`lab/base4.py`, 2026-12-20). The trouble above comes
from the base surface, not from the method. S lies in R^3, where its closed quotient is over-braced: 84 edges on
72 coordinates, and its rigidity matrix has rank 69, so fifteen self-stresses. The fourth axis cannot relieve
them to first order, because the surface is flat in it. With the periods fixed, sixteen starts of Newton's method off S
all fell back towards it, so S looks isolated there (not proved). With the periods free it is not. Send a corner
at P to L·P + u_c, with L a 4×3 matrix near the inclusion of R^3 and u_c in R^4 the same for every copy of corner
c: unit edges are 84 equations in 108 unknowns, and from a random start along w Newton's method converges in six
steps to a surface S′ whose edges are unit to 10⁻¹⁵, rise and fall along w by up to 0.4, and whose periods have
shrunk by a few per cent. Eighteen starts gave eighteen such surfaces. For every one:

- the rigidity matrix (84 rows, 96 columns) has rank 84: **no self-stress**. Its smallest singular value is 0.045
  to 0.11; the one kept (`lab/sheets/base4_plain.npz`) has 0.092;
- a block of 19,208 triangles has no crossing in R^4 (gap 0.61), and none after w is dropped (gap 0.60, edges
  0.92 to 1). The second is what Proposition D needs: copies over different triangles of S′ lie over different
  triangles of an embedded surface in R^3 and cannot meet whatever their heights, and copies over one triangle
  are ordered as before. So Proposition D holds over S′ word for word, with edges now off by a first-order amount
  (0.963 to 1.033 at ε = 0.2).

The equation on 24 circles over S′ (the same matrices, ε = 0.2):

| highest frequency | 8 | 16 | 32 | 64 | 128 |
|---|---|---|---|---|---|
| largest error | 2.6·10⁻⁴ | 2.5·10⁻⁵ | 2.2·10⁻⁶ | 6.8·10⁻⁸ | 4.4·10⁻⁹ |
| change in D from the level before | | 5.1·10⁻³ | 8.6·10⁻⁴ | 8.1·10⁻⁵ | 4.4·10⁻⁶ |
| D, without its constant part, mean square | 0.0706 | 0.0711 | 0.0711 | 0.0711 | 0.0711 |
| first derivative | 0.1427 | 0.1436 | 0.1438 | 0.1438 | 0.1438 |
| second | 0.2983 | 0.3003 | 0.3005 | 0.3005 | 0.3005 |
| third | 0.7236 | 0.7283 | 0.7290 | 0.7290 | 0.7290 |
| fourth | 2.637 | 2.830 | 2.883 | 2.890 | 2.891 |
| height rises with the angle at least | 0.1295 | 0.1305 | 0.1304 | 0.1304 | 0.1304 |

The solution settles to four figures in every derivative through the third by frequency 32. The corrections are
at most 0.061 across and 0.165 along w, with derivative at most 0.098 along w against ε = 0.2, so the height
still rises everywhere; copies of a triangle move apart at 0.090 (0.076 before the correction). A 9-layer sheet
built from it is within 2.2·10⁻⁹ of unit, the finishing steps move corners by 2.4·10⁻⁹, and it has no crossing
(40,432 triangles, closest approach 2.2·10⁻⁶). The 8-layer one passes `verify4.py`: 15,435 triangles, unit to
10⁻¹⁵, 0 of 6,303,311 pairs meeting, closest approach 3.947·10⁻⁶. The solution is
`lab/sheets/circle_base4_128.npz`.

Other choices behave the same way. The other lattice surface: flat rank 69 again, four starts of four give a
stress-free embedded base, and over the best of them (smallest singular value 0.075; matrices within 0.31 of the
identity) the error is 2.7·10⁻⁵, 7.1·10⁻⁷, 7.7·10⁻⁹ at frequencies 8, 16, 32, the solution settled to four
figures. A steeper base (edges rising up to 0.59) with matrices within 1.03 of the identity: 3.3·10⁻³, 2.8·10⁻⁴,
4.4·10⁻⁵, slower because the circle maps are far from rotations, and the 7-layer sheets have no crossing in
either case.

And the linearised equation, smallest singular value (equations up to mode K, unknowns to 2K):

| norm | where | K = 8 | 16 | 32 |
|---|---|---|---|---|
| mean square | D = 0 | 0.0970 | 0.0963 | 0.0961 |
| one derivative | D = 0 | 0.0912 | 0.0903 | 0.0900 |
| two derivatives | D = 0 | 0.0773 | 0.0761 | 0.0759 |
| mean square | the solution | 0.0771 | 0.0748 | 0.0739 |
| one derivative | the solution | 0.0640 | 0.0632 | 0.0631 |
| two derivatives | the solution | 0.0521 | 0.0518 | 0.0518 |

Steady as modes are added, in norms with derivatives, and about the size of the base surface's own rigidity
(0.092). Over the flat base the same numbers were 0.0014 and falling. So over S′ the linearised equation has, as
far as it was measured, a bounded right inverse in the norms a proof needs, of norm about 8 for the length-squared
equations. With an error of 4.4·10⁻⁹ and a second derivative bounded by 8, the product Newton–Kantorovich asks
to be below one half is of the order of 10⁻⁶ (norms not matched; an order of magnitude, with five to spare).

**The base can be a lattice surface** (`lab/d4base.py`, 2026-12-20). S′ came from Newton's method, so its
coordinates are floating point numbers. The same pattern exists on the lattice D4 itself. In coordinates scaled
by √2, D4 is the integer points with even sum and the unit steps are its 24 roots (±1, ±1, 0, 0). Ask for a
lattice point q_c for each of the 24 corner classes and three period vectors in D4, such that each of the 84
edges is a root. A search with one triangle held (corners 0, 2, 6), one representative of each corner class, every corner and
every period within one step of its flat place in x, y, z and within two in w, and distinct roots at each corner,
exhaustive under those restrictions, finds 41 such surfaces:

| rigidity rank (of 84, periods fixed) | surfaces | |
|---|---|---|
| 69 | 1 | the flat surface |
| 77, 79, 80 | 8, 8, 10 | embedded, shadow embedded, still over-braced |
| 83 | 8 | meet themselves |
| **84** | **6** | embedded in R⁴, and embedded after the direction normal to the three periods is dropped (gap 0.408) |

The ranks are computed in integer arithmetic modulo a prime, which can only undercount, so 84 is exact. The six
of rank 84 have the same singular values (smallest 0.09998) and are one surface in six positions: Astra matched
their 84 edge vectors by exact Gram matrices under the 24 automorphisms of the closed surface, and reproduced
the 41 surfaces and their ranks with an independent search and exact elimination. With the box widened to two steps there are 173 surfaces, 98 of rank 84, 90 of those with
an embedded shadow; the best braced has smallest singular value 0.109.

The one kept (`sheets/base_d4.npz`), turned by a symmetry of D4 so that the normal to its periods is the fourth
axis: periods (−2, −2, −2, 0), (−2, 2, −2, 0), (2, −2, −2, 0), a body-centred cubic lattice of cube edge 4, and
its 24 corners on the two levels w = 0 and w = 1. So the base of the construction can be taken exact, with
integer coordinates, no self-stress, and nothing to enclose.

Over it the circle equation behaves as over S′, a little better (ε = 0.2, same matrices, even modes):

| highest frequency | 8 | 16 | 32 | 64 | 128 |
|---|---|---|---|---|---|
| error of the lengths | 7.2·10⁻⁴ | 6.1·10⁻⁵ | 2.9·10⁻⁶ | 5.4·10⁻⁸ | 1.4·10⁻⁹ |

The mean-square sizes of D without its constant part and of its first four derivatives settle to 0.1172,
0.2398, 0.5283, 1.504, 7.02 (with the constants D is 0.304 here and 0.333 over S′; Astra's correction: the rows
called D in these tables leave the constant mode out). The
height rises with the angle at a rate of at least 0.122 and copies of a triangle move apart at 0.031 per unit of
angle (0.049 before the correction; smaller than over S′, still positive). The linearised equation at the
solution has smallest singular value 0.115, 0.110, 0.108 in mean square at 8, 16, 32 modes, 0.109, 0.102, 0.100
with one derivative and 0.095, 0.089, 0.088 with two. The 8-layer sheet (15,435 triangles,
`sheets/circle_d4_8.json`) is within 7·10⁻¹⁰ of unit before the last Newton step, moves 7·10⁻¹⁰ in it, and has
no crossing in the lab's test or in `verify4.py` (7,995,790 pairs of triangles), closest approach 2.0·10⁻⁶.

**What is a lattice here and what cannot be.** The base is a lattice surface. The family of all the sheets
together is periodic too: the three periods of the base, and ε·π along w (a start angle larger by π gives the
same sheet moved by ε·π; checked to 10⁻¹⁵). One sheet is not periodic and its corners are on no lattice:
Proposition A forbids it in every dimension. It is a leaf winding through a periodic family, as a line of
irrational slope winds round a torus. What the periodicity buys is that the unknowns are 24 functions on a
circle and not one position for each of infinitely many corners.

The corrections do not look like a closed formula. Measured on the solution over S′: their Fourier coefficients fall like 0.72^k with no cut-off,
and the Hankel matrices of the coefficients, which have finite rank for a rational function of e^(2iθ), have
singular values falling steadily through 14 places with no gap.

**Storeys pass through each other as the start angle turns.** Two corners over one point of the base have
angles t and g(t), g the rule of the loop between them. Where t is a fixed point of g the two corners are the
same point, and the sheet has joined up with itself. A hyperbolic g has two fixed points in a turn. Measured on
the sheet: with 4 layers 53 of the 61 pairs of corners over one point swap order twice as the start
angle runs through one period π (106 swaps) and 8 never do; with 5 layers 722 swaps, with 6 layers 4,304. A
full turn of 2π doubles these. Astra finds the same from the matrices: 53 of 61, 361 of 421 and 2,152 of 2,444
loops are hyperbolic. So the statement to prove is for
all start angles outside a countable set, dense as far as one can see, and at a fixed good angle the storeys
still come close: the closest two corners over one point are 3·10⁻³ apart at 3 layers, 6·10⁻⁵ at 5, 4·10⁻⁶ at 8
(start angle 0.3, over S′). That is the fall Proposition A's count forces, not a defect of the method.

**The base has no self-stress in any unitary representation: an exact certificate** (`lab/sos.py`,
`lab/sos_check.py`, 2026-12-20). Item 1 of the list below asked for a lower bound on the linearised operator that
holds on the whole function space. At ε = 0 and D = 0 that operator is the rigidity operator R of the base,
acting through a representation of the surface group Γ of the closed surface (24 corners, genus 3). Three
measurements first, all on the lattice base, in units of the edge (`lab/sheetgap.py`):

- *the base itself* (the trivial representation): least singular value 0.09998;
- *the base twisted by a character* (a flat phase on every edge; the characters form a 6-torus): 40 descents end at
  0.0559 (25 times) or 0.0606 (15 times). So no bound that holds in every unitary representation can exceed 0.0559;
- *the never-rejoining sheet itself* (the regular representation): stresses on the edges of the n-layer sheet,
  forces at every corner they touch. Each value is an upper bound for the infinite sheet, and they fall to its value:

| layers | 4 | 6 | 8 | 10 | 11 | 12 | 13 |
|---|---|---|---|---|---|---|---|
| edges | 546 | 3,864 | 26,607 | 182,490 | 477,799 | 1,250,928 | 3,275,006 |
| least singular value | 0.1857 | 0.1388 | 0.1179 | 0.1063 | 0.1016 | 0.0983 | 0.0958 |

  Fits of the form a + c/(n − k)², the law for the lowest mode on hyperbolic balls, put the limit between 0.07 and
  0.09. The lowest stress is spread over 26 edges at 4 layers and 196 at 13: it lives in the bulk, not at the rim.

Then the certificate. R R* is a matrix on the edges of the sheet, invariant under Γ, with 2 on the diagonal and
±(e · f) for two edges e, f at a common corner. A semidefinite program finds 24 positive semidefinite matrices
P_c of size 63, one for each corner of the closed surface, with

  R R* − λ = Σ over corners v of the sheet of P_(class of v), placed on the 63 edges within two steps of v,

for λ up to 0.002493. The right side is a sum of squares in the matrix ring over the group ring of Γ (the form
used in the computer proofs of property (T) and, for matrices over a group ring, by Kaluba, Mizerka and Nowak), so
in every unitary representation of Γ the operator R R* is at least λ. Windows of one step give only λ = 0.

The certificate is stored in integers (`lab/sheets/sos_d4_2.npz`: lower triangular L_c with P_c = L_c L_cᵀ/4⁴⁰,
positive semidefinite by its form). `lab/sos_check.py` rebuilds the sheet and the windows, forms the remainder
r = R R* − Σ P in exact arithmetic for one edge of each of the 84 classes, and bounds it: its diagonal is
0.004983612 in lattice units and its rows sum to at most 7.2·10⁻¹¹ off the diagonal. Hence

  **in every unitary representation of Γ, |R* s| ≥ 0.04991 |s| for every stress s.**

That is within 11% of the ceiling 0.0559 set by the characters. The check takes two seconds and uses integers
only. It covers the base, every cover of it, the infinite sheet, and any representation on functions on a circle
in which the surface group acts by maps that preserve the norm.

Astra checked it independently from the triangle list, the integer positions and the stored factors alone
(third audit): 18 windows for every edge, 84 rows, and the exact bound
μ = 3012408755766615655311 / 1208925819614629174706176 > 0.0024918 with unit edges, so 0.0499179. Attempts to
break it: characters 0.0558984 at best; flat transports that do not commute, in dimensions 2 and 3, 0.0665 and
0.0734 at least in 20 trials each.

**The shadow of the lattice base is embedded: exact** (`lab/shadow_exact.py`). With the fourth coordinate dropped
the base is a periodic surface in R³ with integer corners. One triangle of each of the 56 classes against every
triangle of the 139 translates in reach: 168 pairs share an edge and none is folded flat, 672 share one corner
and meet only there, and for each of 435,008 pairs with no common corner an integer separating axis is found.
The least distance between two triangles with no common corner is exactly γ = √(1/6) = 0.4082 of an edge.

A stronger form (Astra's test, now also in `shadow_exact.py`): take any two triangles of the shadow, the same
one included, give each corner they share to one side or the other, and drop it from the other side. The two
residues are at least γ apart, for all 437,360 such pairs. Consequence, used in Lemma 4: for two points p, q of
the shadow with barycentric weights λ, μ on the corners of their triangles,

  |p − q| ≥ γ m,  m = ½ Σ |λ_i − μ_i|,

because after the common weight is cancelled p − q is m times the difference of a point of one residue and a
point of the other.

## Proposition E: a one-to-one sheet in R^4 with unit edges, with no floating point in the proof

**Audited once** (Astra, 2026-12-20, card `c-e446a0a837c57`, [report](https://github.com/minormobius/agent01/blob/75aa17883527c88f7e076723fd7e0db442851f2f/audits/astra/four-d/c-e446a0a837c57/README.md)): "I would defend the existence of an
injective, facewise isometric realization of the simply connected {3,7} complex in Euclidean four-space with
these repairs." Astra checked both exact inputs with independent code and asked for Lemma 2 and Lemma 4 to be
revised and the second sentence of the statement to be qualified. The text below is the repaired one; the
repairs are Astra's and are marked. It is a mathematical review with computer-checked finite steps. The analysis
is not formally verified and nothing here is peer reviewed. Each constant C depends on s, ε and the base only,
and none has been worked out.

**Statement.** There is a realisation of X in R^4 by unit equilateral triangles, seven at every corner, in which
no two triangles meet except in a common edge or corner. There are continuum many such sheets, pairwise
disjoint. *(Qualified after the audit:)* they are indexed by the free orbits of a countable group on the start
angles, not by the start angle itself: two start angles in one orbit give the same sheet. Together with
countably many exceptional leaves, which are quotients of X, they fill a set that is locally three-dimensional
and periodic in four directions.

**What goes in.**

1. *The base* B: the lattice surface above, with its fourth axis ŵ across its three periods, the separation
   |p − q| ≥ γ m of its shadow (exact, γ = √(1/6)) and R R* ≥ μ = 0.0024918 in every unitary representation of Γ
   (exact).
2. *A flat connection.* A homomorphism ρ of Γ into PSL(2, R) that is one-to-one, with the generators as near the
   identity as wanted: DeBlois and Kent, Theorem 1, as in Proposition D. Fix a spanning tree of the closed
   surface; every edge then carries a word in the generators from a finite list, so all the edge maps are small
   together. Write η for their distance from the identity in C^(s+1). Each edge a → b carries a map h_ab of the
   circle of directions, lifted to the real line near the identity, and the lifts compose to the identity round
   every triangle (the total shift is a multiple of π and smaller than π).
3. *The unknowns*, as in Proposition D and the circle equation: corner v of the sheet over base corner a, with
   angle t(v), is put at B(v) + ε t(v) ŵ + D_a(t(v)), with 24 unknown maps D_a from the circle to R^4.

Throughout, **ε > 0 is fixed and η is taken small.** Small εη alone is not enough: Lemma 2 needs η small.

**Notation.** Γ acts freely on the corners and edges of X with 24 and 84 orbits. Each directed edge a → b of
the closed surface carries h_ab; along a path of X the maps compose, and round a closed path of X they give the
identity. H is H^s of the circle of directions (functions of period π), s ≥ 2 an integer, with the norm whose
square is the sum of the squared L² norms of the derivatives up to order s, and U_ab f = f∘h_ab. For a path p
write U_p for the product along it, taken in the order of the path. A Γ-invariant matrix M on the edges of X
with finite reach acts on H^84 by π(M)_(e f̄) = Σ over edges f in the class f̄ of M(e, f) U_(e→f), where e is the
chosen edge of its class and e → f any path between their first corners. π respects sums and products. If every
U_ab is unitary it also respects adjoints, with (U_p)* = U of the reversed path. Write ♯ for the adjoint in the
group ring: the transpose with every transport replaced by its inverse.

**Lemma 1 (the maps almost preserve the norm).** If h is within η of the identity in C^(s+1) then
(1 − Cη)‖f‖² ≤ ‖f∘h‖² ≤ (1 + Cη)‖f‖² in H, with C depending on s only. So ‖U*U − 1‖ ≤ Cη and
‖U* − U⁻¹‖ ≤ Cη. *Proof.* (f∘h)^(j) = (h′)^j f^(j)∘h + Σ over i < j of c_ij f^(i)∘h, where every c_ij contains
a derivative of h of order at least two, so |c_ij| ≤ Cη; and ∫|g∘h|² = ∫|g|²/h′∘h⁻¹ lies between (1 ± Cη)∫|g|².
The leading terms give (1 + O(η))‖f‖², the cross terms are O(η)‖f‖² by Cauchy–Schwarz; first for smooth f, then
by density. U*U − 1 is self-adjoint with quadratic form ‖Uf‖² − ‖f‖², and U* − U⁻¹ = (U*U − 1)U⁻¹. Nothing is
claimed about U − 1, which is not small in norm. ∎

**Lemma 2 (the certificate survives).** *(Proof revised after the audit: the diagonal of the remainder is kept
as it is and its off-diagonal part is charged once.)* For η small, R_π R_π* ≥ μ − Cη on H^84, where R_π is R
in this representation and R_π* its adjoint in H. *Proof.* Fix for each class c one corner v_c and its window
W_c of 63 edges. Define A_c : H^84 → H^63 by (A_c ξ)_j = U_(v_c→j) ξ_(class of j) and A_c^♯ : H^63 → H^84 by
(A_c^♯ ζ)_e = Σ over slots j of W_c of class e of (U_(v_c→j))⁻¹ ζ_j. For each window class and each slot over
a given edge class exactly one deck translate puts that slot on a given edge of X, because Γ acts freely and
transitively on the edges of a class; so collecting the sum over corners by the class of the corner and the slot
gives, with unit edges,

  R_π R_π^♯ = Σ_c A_c^♯ (P_c/2 ⊗ 1) A_c + diag(d_i) + E_π,

where the d_i are the diagonal entries of the remainder (all at least 0.0024918) and E its off-diagonal part,
whose rows sum in absolute value to at most e = 3.6·10⁻¹¹ after equal columns are collected. A path from the
centre of a window to a slot has at most two edges and a path between two slots at most four, so every transport
that occurs has norm 1 + O(η), and the block form of Schur's test gives ‖E_π‖ ≤ (1 + Cη) e. Now replace ♯ by *
in each factor: by Lemma 1 each replacement costs O(η) in norm times the norms of the remaining factors, which
are bounded, and there are finitely many factors. Sum the norms of the individual terms here, since
cancellations inside a collected row need not survive the replacement. The first sum becomes
Σ_c A_c* (P_c/2 ⊗ 1) A_c, which is positive, and taking real parts
R_π R_π* ≥ min d_i − e − Cη = μ − Cη. ∎

So for η small R_π has the right inverse J = R_π*(R_π R_π*)⁻¹, of norm at most (μ − Cη)^(−1/2).

**Lemma 3 (the equation has a solution).** Write τ_ab(t) = h_ab(t) − t, a smooth function of period π with
all derivatives O(η). The equation for the edge a → b is

  F(D)_ab = |B_ab + ε τ_ab ŵ + D_b∘h_ab − D_a|² − 1 = F(0)_ab + (L D)_ab + Q(D)_ab,

with F(0)_ab = 2ε τ_ab (B_ab · ŵ) + ε² τ_ab², of norm at most C εη in H; L = 2R_π + W with ‖W‖ ≤ C εη; and
Q(D)_ab = |D_b∘h_ab − D_a|². L has the right inverse A = (J/2)(1 + WJ/2)⁻¹, by a Neumann series, with a bound
a that does not depend on η. H is an algebra and the U_ab are bounded, so by polarisation
‖Q(x) − Q(y)‖ ≤ β(‖x‖ + ‖y‖)‖x − y‖. The map D ↦ −A(F(0) + Q(D)) sends the ball of radius 2a‖F(0)‖ to itself
and contracts it when 4a²β‖F(0)‖ < 1. Its fixed point has F(D) = 0, because L A = 1, and ‖D‖ ≤ 2aCεη. H²
controls the C¹ norm on the circle, so D and D′ are continuous and at most C′εη pointwise. There is no loss of
derivatives here, and no claim that the solution is unique: L has a kernel. ∎

Corner v of X, of class a and with angle t(v), is put at f(v) = B(v) + ε t(v) ŵ + D_a(t(v)). Every edge is then
exactly 1, the triangles are flat and equilateral, and seven meet at every corner because the complex is X.

**Lemma 4 (nothing meets).** *(Rewritten after the audit with Astra's estimate, which keeps every factor and
needs no constant of the star.)* Let Γ′ be the kernel of the map from Γ to the periods of B: the loops that close
up in R^4. Γ′ acts on X by deck transformations and on the start angles through the lifted maps (for δ in Γ′,
move the start angle to the old angle at δ⁻¹ of the base corner, so that the angle carried to δv is the old one
at v). Let N = (X × R)/Γ′. A point of N is a point of the sheet with a start angle, and Φ : N → R^4 sends it to
its place; Φ is well defined because f depends on a corner only through its class and its angle. Over the star
of a corner c of B, N is the product star × R, with coordinates the point p of the star and the angle s at c;
this holds across the edges of the star too. There

  Φ(p, s) = B(p) + ε g(p, s) ŵ + Ψ(p, s),  g = Σ λ_i(p) h_i(s),  Ψ = Σ λ_i(p) D_i(h_i(s)),

λ_i the barycentric coordinates of p in its triangle and h_i the transport from c to corner i. Put
b₀ = max |D|, b₁ = max |D′|, H = max |h_i(s) − s| and b₋ ≤ h_i′ ≤ b₊ over the finitely many transports of a
star. H = O(η), b₋ and b₊ tend to 1, and b₀, b₁ ≤ C′εη by Lemma 3. Suppose Φ(x) = Φ(y).

*They lie over one star.* The shadows of B(x) and B(y) are within 2b₀. Triangles of the shadow with no common
corner are at least γ apart, so if 2b₀ < γ the two base triangles share a corner c.

*In one star they are the same point.* Let Δ be the difference of the angles at c and m = ½ Σ |λ_i(p) − λ_i(q)|.
Compare first at a fixed angle, then at fixed weights. The shadow of B moves by at least γ m, and Ψ by at most
2b₀ m and then b₁ b₊ |Δ|; the fourth coordinates of the base lie in an interval of length 1/√2, so the height of
B moves by at most m/√2, ε g by at most 2εH m and then at least ε b₋ |Δ|. Equal shadows and equal heights give

  (γ − 2b₀) m ≤ b₁ b₊ |Δ|,
  (ε b₋ − b₁ b₊) |Δ| ≤ (1/√2 + 2εH + 2b₀) m.

For η small at fixed ε the product of the two left coefficients exceeds the product of the two right ones
(the left tends to γ ε, the right to 0), so m = 0 and Δ = 0. ∎

*Leaves.* For a start angle θ the sheet is the image of X × {θ} in N. Two start angles give the same leaf
exactly when they are in one orbit of Γ′. The leaf is a copy of X exactly when no element of Γ′ other than the
identity fixes θ. ρ is one-to-one, a non-trivial element of PSL(2, R) fixes at most two directions, and Γ′ is
countable, so the exceptional set is countable. For every other θ, Φ restricted to the leaf is a one-to-one map
of X, and leaves of different orbits are disjoint. There are continuum many orbits.

**The regime, seen in numbers** (`lab/circle.py`, lattice base, ε = 0.2; the solution is archived as
`lab/sheets/circle_d4_near.npz`, matrices within 0.0189 of the identity). The solver reaches an error of
1.4·10⁻¹⁴ with 16 modes; |D| ≤ 0.0027 and |D′| ≤ 0.0041, which is 0.7·εη and 2% of ε; the height rises at 0.196
against ε = 0.2 and copies of a triangle move apart at 0.1107 (0.1119 without D). With matrices 0.132 and 0.223
from the identity |D| is 0.0144 and 0.0318: linear in η, as Lemma 3 says. The 8-layer sheet built from it
(15,435 triangles) is unit to 6·10⁻¹⁵ with no polishing step and has no crossing in the lab's test or in
`verify4.py` (8,216,299 pairs of triangles); its closest approach is 8.5·10⁻⁸, small because loops turn the
angle by little when the matrices are small. A fresh run from the seed does not give the same matrices: Astra's
gave 0.0249 from the identity and a closest approach of 3.04·10⁻⁸, again with no crossing (exact signs on the
stored coordinates), and bounds 0.00355 and 0.00513 on |D| and |D′| from the coefficients. So load the archived
file to reproduce these figures. They are the conclusion observed at one small η. They do not enter the proof
and are no threshold for η: the lemmas' constants would ask for far smaller η.

**What the statement does not say.**

- *The sheet is not a topological embedding and not proper.* Every triangle is a limit of other triangles of
  its own leaf. Astra's argument: take two free handle loops a, b of the closed surface and put u₀ = b,
  u_(j+1) = [a, u_j]. For j ≥ 1 these lie in Γ′, because the periods commute, and none is trivial. With a and b
  near the identity a commutator is at most a constant times the product of the two distances from the
  identity, so the u_j tend to the identity in the lifted action, and by faithfulness infinitely many of them
  are different. Their translates of a triangle converge to it corner by corner and leave every compact part of
  X. (Proposition B says the same of any periodic one-to-one sheet; here it is the family that is periodic.)
- *So state the open problem by its intersection condition.* What is shown is: no two triangles meet except in
  a common edge or corner. A question that asks for a topological embedding, for local finiteness in space, or
  for a positive clearance is not answered by this, in R^4 either. The grown sheets with the gap held at 0.35
  are the evidence on that question. Proposition D's almost-unit sheet can be made a topological embedding
  (Astra's stronger form above); the exactly unit one here cannot, by this construction.
- *Nothing about R^3.* There the base has no fourth axis to stack along and the count of unknowns against
  equations is −18, not +2.

**What is new, as far as a limited search shows** (Astra's, not a determination of priority). No precedent or
contradiction was found. Lee's infinite {3,7} surface (arXiv:2112.10246) is an immersed cover of the Klein
quartic in three-space, a different cover and a different condition. McMullen's four-dimensional regular
polyhedra (Discrete Comput. Geom. 2007) are finite, and McMullen and Schulte require discreteness. Sums of
squares over a matrix ring of a group ring are Kaluba, Mizerka and Nowak's (arXiv:2207.02783); what would be
new is their use on a rigidity operator, and the perturbation to maps of a circle. Power's crystal frameworks
(arXiv:1103.1914) are the context for periodic rigidity, under other hypotheses.

## The computed sheets as evidence, and what a proof by numbers would need

**What this is and is not.** It is evidence that the equation has a smooth solution: the error falls fast, the
derivatives settle, and the sheets built from it are unit and one-to-one as deep as the resolution reaches (11
layers over the flat base, 9 over S′). Over S′ it is also the right kind of evidence: the standard way to turn
such a computation into a proof (one Newton step with rigorous bounds, in a space of functions with a bounded
derivative) needs a bounded right inverse in that space, and over S′ the truncations have one with room to
spare. It is not a proof. Proposition E is a different route, with small matrices and no numerics. What a proof
at these particular numbers (ε = 0.2, matrices 0.47 from the identity) would still need (Astra adds: the
two-point estimate in a common star, rigorous bounds on the transports and lifts, and either a proof that these
matrices are faithful or a perturbation to faithful ones with uniform bounds; an interval solution of the
surface relation alone does not give faithfulness):

1. a rigorous lower bound for the linearised operator on the whole function space, not on truncations. At
   ε = 0 and D = 0 this is now done, for every unitary representation at once, by the certificate above
   (0.0499). At ε = 0.2 with matrices 0.47 from the identity the maps of the circle do not preserve any one norm
   closely, so the certificate does not transfer as it stands: Proposition E avoids this by taking the matrices
   near the identity. For the computed sheets themselves the bound is still only measured (0.088 to 0.115);
2. exact data: the six matrices with the group relation holding exactly (interval Newton). The base needs
   nothing: it is the lattice surface, and its shadow is proved embedded in exact arithmetic (gap √(1/6));
3. a rigorous bound on the error of the computed solution in the chosen norm (interval arithmetic on the Fourier
   coefficients), and on the constants in the Newton–Kantorovich inequality;
4. the one-to-one argument made rigorous: the projection of S′ embedded (a finite check on one period), the fold
   speed positive (from the derivative bounds), ρ one-to-one on the loops of S and the starting angle generic.

**Three other shapes a proof could take.**

1. *Induction with a schedule.* A statement of the form "an n-layer sheet with clearance at least g_n and such
   and such room at the rim extends to n + 1 layers with g_(n+1)", with g_n falling no faster than the counts
   above demand. The grower's chains are the data to look for the statement in: layers 4 to 8 with the gap held
   at 0.35 each grew without the gap being forced down (8 layers, 15,435 triangles, closest approach 0.348, on
   three chains; `lab/sheets/four_held35_8.json`), and layer 9 is growing.
2. *An exact unzip.* A fanning whose edges are unit by construction, so that no correction is needed. One free
   number a corner is what there is to build it from.
3. *A finite certificate.* By A the sheet cannot repeat by translations, by C it cannot be regular, and by B a
   periodic one piles up on itself. A periodic one-to-one sheet is not excluded, and for one the claim "no two
   triangles meet" might reduce to finitely many checks on generators with algebraic entries. That is the route
   a proof assistant could check. It asks for a sheet nobody has, and B says it would look nothing like the
   ones grown here.
