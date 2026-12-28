# Four outer flaps can vary independently

28 December 2026 · Computer-assisted proof draft for independent review

[Mix all four angles](mixed_flaps.md) · [Extension through 180°](wide_flaps.md) · [Original join](contact.md) · [Hinge estimates](hinges.md) · [Two-angle family](hinge_family.md) ·
[Checker](free_flaps.py) · [Weights](free_flaps.json) · [Explore](https://proofs.mino.mobi/seven/explore/contact.html#test)

## Result

Take only the **30-vertex core** of the completed join. It has
36 triangles. There are two central zigzags, the bands facing
the join and the two seven-stars opposite the joining edge.
Delete the ten auxiliary vertices on the far sides of the zigzags
and all their incident faces. They are unconstrained in this result.

* The [fixed-template exclusion](hinges.md) within 1/1000 and the
  [two-angle exclusion](hinge_family.md) within 1/10000 both hold
  on this core **without prescribing any face order**.
* Keep the central geometry of the fixed template. Give the four
  outer flaps independent angles, each with half-angle tangent in
  **[7/8, 15/8]**, about 82.37° to 123.86° for the angle itself.
  For every such choice, at most one marked occurrence in an
  embedded sheet fits the placed template within **1/1000000**
  at every core vertex. The same exclusion holds for two disjoint
  embedded copies.

Lengths use unit triangle edges. The templates use chosen branches
of three-sphere intersections. We do not assume symmetry, a ratio
of separation rates, or differentiable motions of actual copies.
The central geometry and branch choices in the second result
remain restrictions. We make no existence claim for a single
embedding approaching every member of the family.

### Which 30 vertices?

Use the [indexing of the two strips](contact.md#1-the-patch).
On each take V at −4 through 4, W at −4, −2, 0, 2 and E at −2,
0, 2. Make the four literal identifications at the join and include
both X tips. Include all central triangles Fᵢ for −4 ≤ i ≤ 2,
the four even W triangles and the pairs of band triangles at the
three even E on each strip. The pair at E₀ is shared. Include the
four cap triangles. The 22 sites other than odd V form S.

## 1. Why the outer band on the far side is unnecessary

Assume two copies P,Q fit within η ≤ 1/1000 of a common template.
Write uⱼ = Qⱼ−Pⱼ and D = max on S of |uⱼ|. We use only
templates with the central collapse and with opposite tips more
than 3/4 apart at each adjacency outside the central hinges. The
[open-edge argument](hinges.md#the-bands-carry-order) carries the
same template order across all band and cap faces and all **even**
central faces. Choose Q above P on these. In particular every
even V is tested by an even central face.

In the proof of the [four-step chord estimate](hinges.md#3-the-chord-identity)
consider each window Vᵢ through Vᵢ₊₄ separately, with i even.
Temporarily number these sites 0 through 4. The outer faces F₀,F₂
already have positive order. When F₁ agrees, the two-hinge proof
works as written. It uses just this triple.

Suppose instead F₁ has negative order. The two odd sites j = 1,3
each belong to both a positive and a negative face. Apply
[the corner estimate (1)](hinges.md#1-moving-in-from-a-corner)
at the scale m = |uⱼ|, using zero trivially. With n the **unit**
template normal we obtain

    |n · uⱼ| ≤ 14η |uⱼ|.

The two adjacent even sites give unit edges from j with template
directions 60° apart. On each such direction e the midpoint edge
identity gives

    |e · uⱼ| ≤ D + 2η (D + |uⱼ|).

Two such planar components bounded by b give planar norm at most
2b. Adding the height estimate yields

    |uⱼ| ≤ (2 + 4η) D + 18η |uⱼ|,     hence |uⱼ| ≤ 2.1 D.

Now a = V₃−V₀ and b = V₄−V₁ in either copy have lengths at most
2η. Each has planar part of length at most **4η times its own
length**. Indeed the two tips giving a return are equidistant
from each of their two common neighbors. Thus the return is
perpendicular to both vectors from its midpoint to those neighbors.
These vectors are within 2η of two unit template edges 60° apart.

Consequently for either return v and either odd j,

    |v · uⱼ| ≤ |v| (14η + 4η) 2.1 D ≤ 0.038 |v| D.

In the difference of products use

    a_Q · b_Q − a_P · b_P = a_Q · (u₄−u₁) + (u₃−u₀) · b_P.

Its absolute value is at most 4.152η D. This fits inside the
previous allowance 4.4η D. The exact chord identity and changing
the midpoint chord to the template chord therefore still give
error at most **9η D**. The same three costs 12, 4 and 9 apply
to all rows. This proves the first result by the old certificates.

For distinct markings on one embedded surface, coincidence of a
corresponding face identifies the marking by edge adjacency. Thus
D > 0 and corresponding face interiors are disjoint. The
[overlap proof](hinges.md#6-overlapping-occurrences-on-one-sheet)
applies to the open edges and each agreeing triple. The new
opposite-order case compares only corresponding faces. It permits
even a shared hinge with its two incident faces exchanged.

## 2. The four parameters

Keep positions 0,1,2,3,4,6,9,10 of [the original template](contact.md#2-a-finite-template-with-two-motions).
They describe the eight shared vertices V₋₂,V₀,V₂ of A and B
and the two shared W. Use the same central residue rule for every
V. The following two sectors share exactly the eight listed sites
within S.

In the positive sector take independent parameters u,v in [7/8,15/8].
Put θ = 2 arctan u, φ = 2 arctan v, h = √3/2. Use the labels

    Y₅  = Y₁ + (−h cos θ, −1/2, h sin θ),
    Y₁₁ = Y₉ + ( h cos φ, −1/2, h sin φ).

These are A.W₂ and B.W₂. Place A.E₂, B.E₂ and X₂ at unit distance
from triples (1,3,5), (9,3,11), (3,7,12) respectively, calling
these new points 7,12,14 and using signs −,+,+. See the
[explicit three-sphere formula](hinge_family.md#geometry-within-one-box).
For the negative sector **choose two fresh parameters**, perform
the same construction and reflect in y = 0. This supplies the two
W₋₄, two E₋₂ and X₋₂. The two W choices on one line no longer
have to land at the same point. Reflection exchanges the sides
of the join in the index direction. Reversing face order at the
same time makes the template normals transform as vectors.

The checker verifies all denominators, roots and the 3/4 clearance
at noncentral adjacencies. Each such adjacency lies in the shared
part plus one sector, with the central faces represented by their
collapsed triangles.

## 3. How the two halves can be certified separately

Write a row value as hᵢ. There are 76 inequalities hᵢ ≥ −12η D
from the 22 band and cap faces at all corners, and ten central
normals at even V. There are 43 distinct actual edge tests on
these band and cap triangles, and six four-step chord tests, in
absolute value at most 4η D and 9η D respectively. Use unnormalized
face cross products and template edge vectors. Group the rows as
follows.

| Part | One-sided | Two-sided | Displacement coordinates |
| --- | ---: | ---: | ---: |
| Shared | 24 | 15 | 24 |
| Positive sector | 26 | 17 | 32 |
| Negative sector | 26 | 17 | 32 |

The shared matrix uses the eight shared sites. Include the six
band faces there, six central normals and the chords from −2 to 2.
The positive sector adds seven private vertices in S, namely V₄,
W₂,E₂ on each strip and X₂. Its matrix M uses their 21 coordinates
and only 11 shared quantities. In order these are

1. (Y₀−Y₂) · u at A.V₀,
2. the three coordinates at A.V₂ and the three at W₀,
3. (Y₆−Y₁₀) · u at B.V₀,
4. the three coordinates at B.V₂.

The two scalar terms come from the chords to V₄. The new V₄ sites
are **different vertices** from V₋₂ despite their equal template
labels. Reflect to read the negative sector in the same coordinates.
Every component of u on S appears directly in at least one matrix.

The key is one **fixed linear functional** t on the 11 shared
quantities, independent of the two parameters. Pad it with 21
zeros. For every point of the parameter square the checker proves
there exist weights w giving

    Mᵀ w = t.

Thus the contribution of one sector to the weighted sum of rows
depends only on the shared variables. The other sector can use
an entirely different parameter pair. The shared rows receive
fixed weights that cancel these two functionals up to coefficient
1-norm below 10⁻⁷. The total signed sum has magnitude at most
10⁻⁷ D.

For each of the three matrices M the checker verifies, with its
own approximate left inverse R and row weights w,

    Σ |wᵢ| ≤ 3000,
    wᵢ > 0 and maxⱼ |Rⱼᵢ| ≤ 2 wᵢ on one-sided rows,
    ‖R‖∞ ≤ 32,        ‖I − RM‖∞ ≤ 1/2.

Matrix infinity norms are maximum absolute row sums. The total
weighted positive part of the one-sided rows is bounded by

    Σ wᵢ max(0,hᵢ) ≤ (10⁻⁷ + 3 · 3000 · 12η) D,

since every other contribution is bounded below by minus its
cost times its absolute weight times η D. In each block h = Mx,
applying R to this positive part costs at most twice the displayed
bound. The remaining entries of h have magnitudes at most 12η D.
Absorb the defect of RM to get

    ‖x‖∞ ≤ 2 (2 · (10⁻⁷ + 108000η) + 32 · 12η) D.

All components are covered, allowing the reflection which merely
changes a coordinate sign. Thus D is at most √3 times the right
side. At η ≤ 10⁻⁶ this is less than 0.75 D, a contradiction.

## 4. Checking the continuous square

Run `python3 -BS free_flaps.py` in this directory with Python 3.10
or later. Use `hinges.py` and `hinge_family.py` for the earlier two
certificates. All three use the standard library.

The functional and shared weights came from a linear program on
a grid, with the same target at every point. The stored sector
grid only supplies starting guesses. Floating point proposes
approximate left inverses. The proof checks the resulting integers
on entire closed squares. In one replay 252 squares of side 1/32
passed directly and the others were split into 3088 squares of
side 1/64. The same covering works separately in both sectors.

**Interval arithmetic.** In a box with coordinates s,t in [−1,1]
the class Jet represents (v + xs + yt + [−r,r])/L with L = 10¹².
Values from the original template are enclosed at this scale.
For a product retain the constant and linear terms, charging
the two center times remainder terms and the product of total
widths. Three rounding units cover flooring the three coefficients.

In real units, for center c, total width b and remainder a, the
reciprocal remainder is bounded by a/c² + b²/(c²(c−b)).
For square root use a/(2q) + b²/(8q³) with q a rounded-down
lower bound on √(c−b). These follow by expansion and Taylor's
theorem. The reciprocal calculation adds four last-place units
for the three coefficients and the remainder. Square root adds
six, including two floors in the remainder and at most one extra
unit for using the rounded-down center root d in the two linear
coefficients. The latter follows from b ≤ 2d², checked before use.

**Correcting a proposed combination.** For one sector let w₀ be
the proposed affine weights on a box. The checker bounds

    |Mᵀ w₀ − t| ≤ e,       |I − Mᵀ Rᵀ| ≤ Z

entrywise, with nonnegative Z of maximum column sum at most 1/2.
Thus the correction to w₀ needed for exact equality is bounded by

    |Rᵀ| (e + Ze + Z²e + …).

Indeed multiply the residual by the inverse of MᵀRᵀ and subtract
Rᵀ times the result from w₀. The checker sums ten terms with upward
integer rounding and bounds the remaining 1-norm by twice that
of the next term. It charges this tail times the largest absolute
entry of the relevant column of R. It tests the weight restrictions
of §3 even after allowing that correction and the variation of w₀.
In the shared matrix no correction is needed. The checker instead
embeds t and its reflection back in the 24 shared coordinates and
bounds the uncancelled coefficients directly.

## 5. Thin stacks

Count a layer when its face is one of the **36 retained faces**
of a fitting occurrence. This changes the question slightly from
the previous count, which also counted the 14 faces now deleted
and required a fit at ten additional vertices. A thin stack uses
a disk of radius 1/64 and center heights within 1/256.

| Fit of the core | Uniform upper bound on fitted layers | First graph radius where the lower bound exceeds it |
| --- | ---: | ---: |
| Fixed template, selected triangle exact, vertex errors ≤ 1/2000 | 483,183,820,800,000,000 | 66 |
| Previous two-angle rectangle, errors ≤ 1/40000 | 8.09238528 × 10³⁸ | 119 |
| Four independent flaps, errors ≤ 1/4000000 | 3.7748736 × 10⁷⁴ | 206 |

For the first two rows repeat the [fixed count](hinges.md#7-how-many-such-layers-over-one-small-disk)
and [mixed count](hinge_family.md#counting-with-free-angles-and-free-placement)
with 36 choices of face. The last row allows a fresh choice of all
four parameters and a fresh placement, including handedness, for
each counted layer.

Here are the details of that count. Each moving W has speed
√3/(1+u²) < 1 in its parameter. For each of the three dependent
points the matrix of unit vectors from the parents to the point
has absolute determinant above 1/2, by the checker. The inverse
columns have length below two by the cross product formula. In
one parameter just one parent of E moves, then just one parent
of X. Differentiating squared distances bounds the speeds of E
and X by 2 and 4. Each site depends on at most two parameters.
Bin each parameter into 20 million equal intervals. Replacing
parameters by bin midpoints changes each position by at most
2 · 4/(40 million) = 2 · 10⁻⁷.

Use the joining edge midpoint as origin. Every site is at most
2.5 from it by unit edges in the template, using the central
collapse for V. For each discrete class of face, handedness and
parameter bins, take the product of a translation ball of radius
3 · 10⁻⁷ and a rotation-vector ball of radius 10⁻⁷ about each
witness, as in the mixed count. If two products meet, use the
common pose and the bin midpoints. The fit error is at most

    (2.5 + 2 + 3 + 2.5) · 10⁻⁷ = 10⁻⁶.

By the new exclusion the two marks and hence the counted faces
agree. Translation balls fit in a ball of radius 3 about the
middle of the stack on the viewing line, since the center lift is
a convex combination of the three actual corners. Rotation balls
fit in radius 3.2. The product-volume bound is therefore

    36 · 2 · 20000000⁴ · (10000000 · 32000000)³.

Divide the [shadow count](shadow.md#a-sharper-layer-count) among
512k height intervals for graph radius k. For example at radius
210 some thin stack needs more than 3.45 × 10⁷⁶ layers in each
prescribed viewing direction. Fewer than 1.10% can meet the
four-flap fit. This counts one restricted kind of layer. Other
central triangles, other intersection branches and other kinds of
layers are still available to a hypothetical infinite plane.
