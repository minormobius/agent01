# Arbitrarily dense stacks in one proper strip

28 December 2026 · Computer-assisted proof draft for independent review

[What seven around bounds](paths.md) · [Earlier two-ended strip](../two-ended/README.md) ·
[Four-ring construction](README.md) · [Combinatorics of the fifth band](gates.md)

## Statement

There is a single proper embedded strip of unit equilateral triangles in
three-space with four complete rings about every spine vertex and 18
of 34 stars completed into the fifth band. For one fixed vertical
view and one fixed planar disk of radius 1/64, for **every** integer
N and every δ > 0, N consecutive spine triangles project over this
disk with their graphs contained in a slab of thickness δ. The slab
may move. The triangles can be taken arbitrarily far along the strip.

Consequently no absolute cap on a stack, or even on an edge-connected
thin stack, follows from these local collars. A finite piece around
any N of these triangles already exhibits the same phenomenon. These
pieces can be long and narrow. This says nothing about their ability
to grow into complete graph disks of comparable radius.

The construction changes the [bounded pleat](../two-ended/README.md)
in two ways. It uses a template that projects without crossings and
a motion with nonsummable height increments but summable angular
drift. Every bounded region still meets only finitely many faces.

## 1. Static template

Use the same abstract strip as [the 167-face construction](gates.md)
with the same choices of retained private vertices. Its index shifts
are now combinatorial. Put a = −1/2, b = √3/2 and R the rotation
about the vertical axis with cosine a and sine b. The three spine
labels have positions

    P₀ = (a,−b/3,0),       P₁ = R P₀,       P₂ = R P₁.

For a vertex of type t and index i the label is (t, i mod 3).
Build the remaining positions of residue zero in parent order by
[the circle and sphere rules](check.py), with the [new record](packed.json).
Use R for the other residues. The central faces have the same three
labels and give a single template face. No other face repeats among
the three residues.

Run `python3 -S packed.py` with assertions enabled. This checks the
following facts, using only standard Python and the files in this
directory.

* There are 128 vertex types and 167 face types per index. The abstract
  complex passes the same link and parent tests as in [gates.py](gates.py).
* The static computations use outward integer intervals. Every
  construction denominator and square-root argument required to be
  positive has a strict positive lower bound. Hence the construction
  functions of the earlier positions are smooth in a neighborhood of
  the template. All template edges are unit by construction.
* The 384 labels give 499 template faces. The checker verifies their
  nonzero horizontal areas and separates every pair of projected
  triangles. There are 121,686 disjoint-label pairs, 1,950 with one
  common label and 615 with two. The separating line is an edge line
  of one triangle, containing all common labels, with the other
  noncommon vertices of the second triangle strictly on the opposite
  side from the first triangle's remaining corner. The integer grid
  unit is 10⁻¹⁵. Each coordinate error is at most two grid units.
  The determinant error is below the checked integer margin.
* In noncentral faces every ordered edge between given labels has
  a unique relative index. This concerns edges of those faces,
  including the two-step spine edges.

To obtain these data I fitted the earlier gap template numerically
at zero rise, with a temporary collar and positive projected
triangle determinants, then extracted guides. Only the checked
guides enter the proof. The static pattern by itself has repeated
positions in the infinite abstract strip.

## 2. Advance three spine vertices at a time

Let m run over all integers and set σₘ = 1/(H+|m|), for a sufficiently
large fixed H. Then Σ σₘ² = O(1/H), both one-sided sums of σₘ diverge,
and for any fixed offset j,

    σₘ₊ⱼ = σₘ + O(σₘ²).

All estimates below are uniform in m as H grows.

On a positively ordered horizontal unit triangle advance the three
vertices in cyclic order. First rotate vertex zero around the oriented
line from vertex one to vertex two through angle σ/(√3/2). For the
next rotation use the current vertices two and zero as the axis,
then the current zero and one. This is exactly three steps of the
spine recurrence. Each replacement preserves the distances to the
two other vertices. The unique orientation-preserving rigid motion
taking the initial ordered triple to the final one is D(σ). It is
smooth near zero, with D(0) the identity.

Each replaced point has first derivative e₃ at zero. In fact the
signed rotation moves it normally by radius √3/2 times the angle
to first order. The derivative from varying the axis is zero at
angle zero. A rigid velocity taking this same value at three
noncollinear points is a translation. Thus the rotation and
translation parts of D(σ) satisfy

    rot D(σ) = I + O(σ²),     trans D(σ) = σ e₃ + O(σ²).

Define rigid frames Tₘ by T₀ initially the identity and

    Tₘ₊₁ = Tₘ D(σₘ)

in both directions. Write Tₘ(x) = Aₘ x + bₘ. The products of
rotations converge at both ends by summability of the successive
norm differences. Rotate all space once so that A₊∞ = I.
Then Aₘ = I + O(1/H) for every m. At the positive end the stronger
estimate Aₘ = I + O(σₘ) holds by the tail sum of squares. It follows
that

    bₘ₊₁ − bₘ = σₘ Aₘ e₃ + O(σₘ²).

In particular heights escape to opposite infinities and the horizontal
coordinates of bₘ converge at the positive end, since their increments
there are O(σₘ²). Set the spine vertex of index 3m+r to Tₘ(Pᵣ),
r = 0,1,2. The three-step construction gives all intermediate unit
triangles, including across consecutive triples.

## 3. Carrying the outer bands

For a vertex with index 3m+r work in frame Tₘ. Solve for its position
Yₘ by the same circle or sphere function as in the template. For a
circle use the guide rotated by Rʳ in this frame. For three parents
use the given sign. Parent coordinates from block m+j are brought
into this frame with Tₘ⁻¹ Tₘ₊ⱼ. All such relative frames are finite
products of D and its inverse with nearby step inputs. The finite
parent recursion therefore gives a smooth function of a bounded
window of step inputs for each label. At zero inputs the value is
its template point P. The exact functions remain defined for H
large, by the strict static tests and finiteness. We obtain

    Yₘ = P + O(σₘ),         Yₘ₊₁ − Yₘ = O(σₘ²).

The second estimate uses the difference between corresponding inputs
in the two windows and bounded first derivatives. In space this gives

    Tₘ₊₁(Yₘ₊₁) − Tₘ(Yₘ) = σₘ (e₃ + O(1/H)).               (1)

The same estimate holds on the spine. Telescoping, the displacement
between any earlier and later occurrence of one label lies in a
uniformly narrow upward cone. The bound on the error relative to
the positive sum of steps does not grow with the number of terms.
Each actual face, up to translation by the frame origin of its block,
differs by O(1/H) from the template face, including corners from
neighboring blocks.

## 4. Separation

For any two faces with common labels we may order them so that all
common-label indices of the first are weakly below their counterparts
in the second. For distinct noncentral faces sharing two labels this
uses the relative-index check. Copies of a noncentral face have all
offsets equal. The three residues in a consecutive central triple
have nondecreasing representatives as the triple slides forward.
The two-step spine edge in a noncentral face is a subset of just such
a triple. Equal indices at a common label mean a shared vertex.

* With no common labels the strict planar gaps suffice. If the two
  actual faces could meet, their frame origins would differ by bounded
  distance because all local coordinates are bounded. The vertical
  increments of bₘ are at least σₘ/2, so the sum of intervening steps
  would be bounded. The horizontal difference of the origins would
  then be O(1/H). This preserves the planar gaps for large H.
* For copies of the same template face, use the upward normal to
  the first actual face. Its vertical component has a positive
  uniform lower bound from the finite static checks. By (1) every
  later corresponding vertex lies strictly above that plane. Ties
  are precisely common vertices.
* For distinct template faces with one or two common labels, first
  choose a horizontal covector strictly separating all noncommon
  vertices, negative on the first side. In the one-label case turn
  the tested line slightly about that label to move its other
  endpoint strictly to the required side. Add a small positive
  vertical component. For a shared base edge adjust the horizontal
  component to keep the covector perpendicular to that edge, possible
  since its horizontal projection is nonzero. All strict inequalities
  persist. In actual space use the corresponding first occurrence
  of the common vertex or edge. For an edge project the covector
  perpendicular to this first actual edge. This is an O(1/H) change,
  so the vertical component stays positive. The common-label points
  on the second face are on or strictly above the plane by (1),
  with equality precisely at ties. Its noncommon vertices are strictly
  above by comparison to its own common-label point. Thus the
  intersection is exactly the prescribed common simplex.

There are finitely many choices of labels and orders. A single H
suffices. Escape of both ends gives properness, hence a topological
embedding. Finally the triangles of consecutive spine triples tend
horizontally to the triangle P₀P₁P₂ translated by the limiting
horizontal offset, and their vertical extents tend to zero. The same
holds over any fixed finite number of successive spine steps. The
limiting triangle has inradius √3/6. Take the disk of radius 1/64
at its center. For any N and δ the entire chosen run eventually
projects over that fixed disk and lies in a slab of thickness δ,
as claimed.

This is an existence proof for sufficiently large H. It gives no
specific numerical cutoff. The rapidly closing hinges along the
spine are essential to this example. There are boundary vertices
throughout the strip.
