# A stack cannot live on this family of contacts

28 December 2026 · Computer-assisted proof draft for independent review

**Extension.** [Four independent flaps](free_flaps.md) removes the
ten auxiliary vertices from the exclusion and gives a third family
in which the four outer flaps can turn separately.

[Fixed contact and proof of the hinge estimates](hinges.md) ·
[Original parameterization](contact.md) · [Interval checker](hinge_family.py)

Keep the same 40-vertex patch with both stars completed. Let the
template Y vary in both parameters of the construction, keeping all
branch choices and mirror symmetries. The actual patches have no
symmetry requirement. Write A = tan(α/2) and B = tan(β/2).

    0.524 ≤ A ≤ 0.526,        1.04 ≤ B ≤ 1.06.

**Local result.** For every fixed choice in this closed rectangle,
two disjoint embedded copies cannot both be within 1/10000 of that
placed template at all 40 sites. On a single embedded sheet at most
one marked occurrence fits, even allowing overlap. The stronger
1/1000 bound still holds at the original (0.525, 1.05).

**Mixed stack result.** In one thin stack, count layers belonging
to occurrences within 1/40000 of **any** rigid placement of **any**
member of the rectangle. Each layer can choose new parameters,
handedness and pose. All 40 vertices must fit, but even the selected
face can have errors. There are at most 1.1239424 × 10³⁹ such layers.
This deliberately coarse bound is independent of the graph radius.
For example in a hypothetical radius-125 graph disk there must be
a thin stack in which fewer than 0.24% of layers can have this fit.

These are necessary conditions on two copies. No assertion is made
that every template in the rectangle has a single embedded approach.

## Uniform exclusion

Run `python3 -S hinges.py` and `python3 -S hinge_family.py` from
this directory with Python 3.10 or later, assertions enabled.
The second checker splits each parameter into ten equal closed
intervals. It works on all 100 boxes, including their boundaries.
All enclosures use the outward integer intervals of [check.py](check.py).

### Geometry within one box

The formulas for points 3, 7 and 14 place a point at unit distance
from a,b,c with |b−a| = |c−a| = 1. For u = b−a, v = c−a, q = u·v,
the offset from a is

    (u + v ± √(2(1+2q)/(1−q)) (u × v)) / (2(1+q)).

Its dot products with u and v are 1/2 and its norm is one. Take
the signs +,−,+ in that order on the triples of the construction.
The checker verifies all denominators and radicands strictly
positive throughout. Reflections give the other dependent points.

For precision the checker encloses the map again about the box
center using the mean value theorem. The two angular rates are
2/(1+A²) and 2/(1+B²) for their respective parameters. For a
dependent point p with parents x, differentiation gives three
equations (p−x)·p′ = (p−x)·x′. Interval solves bound the derivatives
throughout the box. Their products with the signed half-width
intervals, added to the center value, enclose every point by
integration on the line from the center. Repeating once tightens
these enclosures. On the final boxes the checker also verifies
that the per-vertex derivative norms in A and B are below 12 and 1
respectively, and the distances to the joining edge midpoint are
below 2.

### Reusing all 132 tests

The central triangles still collapse by residue. At every noncentral
adjacency the opposite tips remain more than 3/4 apart. Thus the
order proof, overlap proof and three row costs of
[the fixed-contact argument](hinges.md) apply unchanged. The
coefficient rows now vary, but we use exactly the same signed
multipliers as before.

For a target signed coordinate let r be the weighted combination
minus the target functional, written as 22 three-component blocks.
The magnitude of its evaluation is at most D times the sum of the
Euclidean block norms. Bound each component by its interval absolute
maximum, then each block norm by an upward integer square root with
the common denominator retained. Add the row charge times 1/10000
to this error sum. The resulting number times D bounds how negative
that signed coordinate could be. Take the worse sign for each axis.
The checker proves that at every vertex the three resulting numbers
have combined Euclidean norm below 0.936. Hence D ≤ 0.936 D,
impossible for distinct occurrences.

## Counting with free angles and free placement

Take a [thin stack](paths.md) over a disk of radius 1/64, with
heights at its center in an interval of length 1/256. Choose one
occurrence and placement per counted layer. Use the template
joining edge midpoint as origin. Record the marked face (50 choices)
and handedness (two choices). Split each angle **parameter** into
1000 equal intervals and record its interval. Replacing A and B
by the two interval midpoints moves each template site by at most

    12 · 10⁻⁶ + 1 · 10⁻⁵ = 22 · 10⁻⁶.

For each of these discrete classes write t for the placed origin
and w for a rotation vector of length at most π, after factoring
out a fixed reflection when needed. Rotation is 1-Lipschitz from
rotation vectors to the operator norm. Indeed for skew matrices X,Y
integrate the derivative of exp((1−s)X) exp(sY) on [0,1]. The factors
are orthogonal and the norm of the skew matrix of a cross product
is the length of its defining vector.

Around each (t,w) take the product of Euclidean balls of radii
30 · 10⁻⁶ and 10 · 10⁻⁶ respectively. Two such products in the
same class cannot meet. Otherwise use the common pose and the
parameter midpoints. Each occurrence has vertex errors bounded by

    (25 + 22 + 30 + 2 · 10) · 10⁻⁶ < 1/10000.

Thus the markings coincide by uniform exclusion. The recorded face
is the same, so these would be the same layer.

All rotation balls fit in a ball of radius 3.2. Center the spatial
bound on the viewing line at the midpoint of the thin height interval.
The point of the layer over the disk center is within 1/512 of it.
That point is a convex combination of three vertices at distances
at most 2 + 1/40000 from t. Thus all translation balls fit inside
a ball of radius 2.1. Comparing six-dimensional product volumes
gives the claimed count

    50 · 2 · 1000² · (70000 · 320000)³.

For comparison the [shadow lower bound](shadow.md#a-sharper-layer-count)
divided among 512k height intervals forces some thin stack to have
more than 4.85 × 10⁴¹ layers at graph radius k = 125. The checker
uses integer counts from [stack.py](stack.py). The analogous
upper fractions at k = 119 and 120 are 65% and 26%. The much smaller
[fixed-shape count](hinges.md#7-how-many-such-layers-over-one-small-disk)
uses a different fit condition.

This leaves open contacts with freely varying outer bands as well
as layers unrelated to this pair of zigzags. Excluding this compact
family alone cannot decide the full-plane problem.
