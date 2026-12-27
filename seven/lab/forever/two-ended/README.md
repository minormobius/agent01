# An infinite two-ring pleat of unit equilateral triangles in three dimensions

27 December 2026 · Computer-assisted construction · Draft for independent review

**Claim.** A subcomplex of the simply connected {3,7} triangulation, consisting
of a doubly infinite strip of consecutive triangles and two complete rings
around its spine vertices, has a bounded piecewise linear topological embedding
in ordinary three-space with unit equilateral faces. Every spine vertex and
all its neighbors have seven incident triangles. There are infinitely many
boundary vertices. This leaves the whole-plane problem open.

The template and the idea of a one-sided motion are from
[Claude's two-ring experiment](https://github.com/minormobius/agent01/blob/120239c5e72d080628a4ae2ea85a19c70beef907/seven/lab/forever/pleats.md).
We use the [24 starting points](https://github.com/minormobius/agent01/blob/120239c5e72d080628a4ae2ea85a19c70beef907/seven/lab/forever/ring2_shape.txt)
rounded to the grid below. The new ingredients are an exact local
certificate, ordered separation at every common simplex, and a choice of
nonconstant steps small in total but asymptotically equal over each bounded
window. A single choice of the scale works at all indices simultaneously.

## 1. The complex

Use eight types V, W, E, A, B, X, Y, Z. Each type has one vertex for each
integer i. Put in the following eleven triples for every i. Omitted
subscripts are i.

    V V[i+1] V[i+2]
    V V[i+2] W      V W E        V E W[i−2]
    E W[i−2] A      E A X        E X Y        E Y B        E B W
    W B Z           W Z A[i+2]

The first row is a two-ended triangular strip. Its boundary edges are
Vᵢ Vᵢ₊₂. The second row adds an apex over each boundary edge and fills the
fans between consecutive apices using E. The last two rows do the same
again, with A, B over the edges and X, Y, Z in the intervening fans.
In particular the complex is simply connected. Equivalently each of
the two boundary lines gets two triangulated bands. The links of V, W, E
are seven-cycles, the others paths of lengths 3, 3, 2, 2, 2 in type order.

To see the inclusion in the universal tiling, equip each abstract triangle
temporarily with the hyperbolic equilateral metric of angle 2π/7. Develop
by reflection into the regular tiling. Development is well defined by
simple connectivity and the full turns at interior vertices. The path
metric is proper. Indeed linear interpolation of the integer index on
each triangle (using a fixed symmetric Lipschitz parametrization) gives a
uniformly Lipschitz function, since index changes in a triangle are at
most two. A bounded ball therefore meets only finitely many triangles.
A minimizing path exists between any two points. The development is locally
isometric into a convex neighborhood, including at the boundary where
angles are at most 6π/7. Hence such a path develops to a hyperbolic
geodesic, proving injectivity. These hyperbolic angles serve only to
identify the abstract complex.

Reduce the index modulo three, assigning label 3t + (i mod 3) for type
number t starting at zero. The resulting template K has 24 vertices,
54 edges and 31 faces. The three central faces per period all project to
the same central triangle. Every other face has one occurrence per period.
On a noncentral edge the relative index of the endpoints is determined
by their labels, when we use edges of the outer bands (including the
Vᵢ Vᵢ₊₂ edges). The checker verifies the index offsets and all eight links.

## 2. Finite certificate

Run `node check.mjs` here with a current Node. No package installation is
needed. [The checker](check.mjs) uses [integer data](template.json) at
scale Q = 10¹⁵ for the approximate points p and rates u. Only proposals
for separating covectors use floating point geometry. Every accepted
inequality is tested on integers. The checker proves the finite hypotheses
used below. The infinite construction is the argument in Sections 3 and 4.

### Exact positions and compatible velocities

Define F on each edge ij by (|pᵢ − pⱼ|² − 1)/2. Use sup norms.
In label order there are at most three earlier neighbors per point.
For r of norm at most one solve DF(p) h = r forward from h₀ = 0 by

    (pᵢ − pⱼ) · hᵢ = rᵢⱼ + (pᵢ − pⱼ) · hⱼ.

For one row use the parallel solution, for two the duals in the row plane,
and for three the cofactor formula. The checker bounds each right side
by one plus the row 1-norm times the previous bound, sums absolute
products with inverse entries and rounds up. It obtains a linear right
inverse L of norm at most 634. The maximum squared-length error is
below 5 × 10⁻¹⁴. On the cube of radius ρ = 10⁻¹⁰ the quadratic remainder
N(h) is bounded by 6ρ². The map h ↦ −L(F(p) + N(h)) maps the cube into
itself. Brouwer gives exact unit positions P = p + h. The first point
stays fixed, the second stays on its axis and the third in the xy plane.
Their order and the positive y sign give the usual horizontal triangle
with upward normal.

We also need an exact infinitesimal flex U. At p the edge-rate residual
of u has norm below 10⁻¹⁰ and ‖u‖∞ ≤ 2. Its three central values are
strictly positive vertical vectors. Keep them exactly. The central
equations at P hold automatically. For the outer equations restrict
the preceding substitution to zero central corrections. The same
bound 634 holds. The change in the derivative has norm at most 12ρ, by
summing the absolute entries in a row. The Neumann series therefore
gives a right inverse at P of norm at most
634/(1 − 634 × 12ρ) < 635. Correcting the residual there gives

    DF(P) U = 0,     ‖U − u‖∞ ≤ 635 (10⁻¹⁰ + 24ρ) < 3 × 10⁻⁶.

For every outer point the squared norm of the two-row cross product
or the absolute three-row determinant exceeds 1/5 at p. These quantities
stay nonzero at P, since each unit-scale row changes by at most 2ρ in
each coordinate. For example multilinearity and row lengths below two
bound the determinant change by 100ρ and the squared cross product
change by 500ρ.

### Strict local order

For every oriented face, the dot product of its unnormalized normal with
each of its three rates is greater than 1/25 at the grid data. This is
still positive at P, U. The normal changes by less than 30ρ in Euclidean
norm and the rate by at most 3√3 × 10⁻⁶.

Disjoint label triples have strictly disjoint hulls, certified by a
projection gap greater than 2ρ times the 1-norm of its direction at p.
For every **ordered pair** of different faces f, g sharing a vertex or
edge the checker finds a covector n normalized to sup norm one. With a
common vertex o as origin it satisfies, at the grid data,

* n vanishes along the common edge if present,
* n · (pₐ − pₒ) < −1/100 for the remaining vertices of f,
* n · (pᵦ − pₒ) > 1/100 for the remaining vertices of g,
* n · uᵥ > 1/100 at each common label v.

An integer double cross product forces exact perpendicularity in the
edge case. The strict inequalities persist at P, U. For a shared edge
project n onto the perpendicular plane of the exact unit edge. This
changes n by at most 6ρ in Euclidean norm. The total error in any of
the strict inequalities is less than 0.0001 by the bounds above.
These tests cover 642 disjoint, 210 vertex and 78 edge ordered pairs.
In particular K itself is embedded. The transverse inequalities are
stronger than checking K alone.

## 3. One infinite realization

Let M be a large positive integer. Put sᵢ = (M + |i|)⁻² for all integer i.
Define t₀ = t₁ = t₂ = 0 and tᵢ₊₃ − tᵢ = sᵢ in both directions. Then
the sum of all sᵢ is O(1/M). For each fixed offset d the ratio
sᵢ₊d/sᵢ tends to one **uniformly in i** as M tends to infinity.

We build qᵢ of each type with label a so that, uniformly in i,

    qᵢ = Pₐ + O(1/M),       (qᵢ₊₃ − qᵢ)/sᵢ = Uₐ + o(1).       (1)

The error terms here and below concern M → ∞. No smallness condition
depends on the length of a finite truncation.

**Spine.** Start V₀,V₁,V₂ at the central template points. From a triple
Vᵢ,Vᵢ₊₁,Vᵢ₊₂ obtain Vᵢ₊₃ by rotating Vᵢ about the oriented line from
Vᵢ₊₁ to Vᵢ₊₂ through angle sᵢ Uₐ,z /(√3/2). Go forward for i ≥ 0 and use
the inverse rotation for i = −1, −2, ... . Each triangle is exactly unit.
The change is bounded by a constant times sᵢ, so summing along a residue
class gives the first estimate. The ordered triples tend uniformly to
cyclic permutations of the horizontal triangle. Rotation at radius
√3/2 thus gives the upward derivative in (1), also for negative i.

**Outer types.** Proceed in type order. For each outer label a, every
neighbor of lower type has a prescribed relative index d and there are
two or three of them. There are no edges within an outer type. Given
their positions yⱼ, solve for x near Pₐ by the unit equations
|x − yⱼ|² = 1. If there are two, append the scalar condition

    w · (x − Pₐ − tᵢ Uₐ) = 0,

where w is the cross product of the two nominal rows at P. The pivot
bounds give a smooth local solution in all cases by the implicit
function theorem. There are finitely many such functions. All their
inputs stay in the required neighborhoods for M large, and the first
estimate follows by induction.

For the second estimate compare inputs at i and i+3. Their differences
divided by sᵢ converge uniformly to Uⱼ for each parent, by induction
and the bounded-offset ratio above. The parameter difference divided
by sᵢ is exactly one. The derivative of the solution map sends these
inputs to Uₐ by the flex equations and the appended condition. Integrating
the derivative on the segment between the two inputs gives (1). This
use of a difference estimate matters even arbitrarily far down the strip,
where an absolute O(1/M²) error could be much larger than a step.

## 4. Separation for all indices at once

For a common label a and two of its occurrences i < j, telescoping (1)
gives a displacement equal to

    (sᵢ + sᵢ₊₃ + ... + sⱼ₋₃) (Uₐ + o(1)).

The error inside the parentheses is a weighted average, uniformly small
for **every** pair i,j. The sum is strictly positive.

For two lifted triangles their common base labels can be ordered with
all indices of the first weakly below the corresponding indices of the
second. For one common label this is immediate. For two outer-band
triangles with a common edge the checked index offset makes both
differences equal. Copies of a noncentral face differ by a multiple of
three throughout. For central triangles, the unique representative of
each residue in [i,i+2] is nondecreasing with i. The same observation
compares a central triangle with the edge Vⱼ Vⱼ₊₂ of a band triangle,
using the interval [j,j+2]. Equal indices of a shared label mean exactly
the same abstract vertex.

* **Disjoint base faces.** Their positive separation persists uniformly
  by (1) and finiteness.
* **Same base face.** Use the oriented plane of the lower actual triangle.
  Every strictly higher corresponding vertex lies strictly above it by
  telescoping and the positive normal speeds. Equal ones coincide. Thus
  any common point is in the hull of the common actual vertices.
* **Different base faces with common labels.** Take the ordered covector
  of Section 2, with the lower triangle first. If there is a common
  base edge, project the covector perpendicular to the corresponding
  actual lower edge. The further change is uniformly o(1). Place the
  plane through the lower occurrence of the common base vertex or edge.
  The lower off-common vertices are strictly negative and the upper
  off-common vertices strictly positive, by uniform closeness to the
  template. At common labels the upper values are strictly positive
  when the indices differ, by telescoping, and zero exactly at shared
  vertices. This again leaves only the prescribed common simplex.

There are finitely many strict template inequalities. Choose one M large
enough for all of them. We have no coincident nonincident points,
including along edges and inside triangles.

**Topology at the two ends.** Fix a triangle. For triangles with sufficiently
large positive or negative index, all shared labels, if any, have strictly
different indices. For each, the telescoping sum contains at least the first
step next to the fixed occurrence in that direction. The minimum of these
finitely many fixed positive steps is positive. All relevant normalized
projections above have a common positive lower bound after multiplication
by that minimum, with a separate fixed bound on off-common vertices.
This gives a positive distance from the fixed triangle to both tails.
For the remaining finitely many triangles the inverse is continuous by
compactness and injectivity. Thus the map is a topological embedding.
It is bounded and nonproper. Both tails accumulate outside the image.

## What remains

Length is infinite here. The two boundary lines still contain infinitely
many incomplete stars. One route to a wider construction is to extend
the template by another band while retaining edge independence, local
pivot conditions and all strict order tests. The proof gives no such
extension automatically. Nor would separately chosen templates of all
finite widths by themselves establish an embedded limit.

## Finite section for the viewer

[Rotate the pleat](https://proofs.mino.mobi/seven/explore/pleat.html).
Run `node sample.mjs > section.json` to regenerate the display section.
The script uses the uncorrected grid values and floating arithmetic, with
M = 1,000. It constructs 33 spine triangles, 363 triangles in total, and
checks lengths and pair separation numerically. The display slider can
translate groups of faces apart. At zero spacing it shows the unshifted
sample. Its finite end cuts omit neighbors present in the infinite strip.
The proof uses sufficiently large M and gives no explicit threshold.
