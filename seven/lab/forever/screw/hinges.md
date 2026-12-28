# Two copies cannot both complete this contact

28 December 2026 · Computer-assisted proof draft for independent review

**Extension.** [Four independent flaps](free_flaps.md) removes the
ten auxiliary vertices from the exclusion and gives a third family
in which the four outer flaps can turn separately.

[The construction and exact template](contact.md) · [Earlier scale bound](contact_lock.md) ·
[Integer checker](hinges.py) · [Certificate](hinges.json) · [Two-angle extension](hinge_family.md) ·
[Explore the join](https://proofs.mino.mobi/seven/explore/contact.html)

## A local upper bound of one

Take the completed contact Y in the construction. It has two zigzag
lines one edge apart, with both stars opposite that edge filled to
seven. A single embedded patch can approach Y arbitrarily closely.
**Two disjoint embedded patches cannot both be within 1/1000 of Y**
at the 40 vertices specified below. Use unit equilateral faces, a
common coordinate system and Euclidean errors per vertex. No order,
smooth deformation or minimum gap is assumed.

Thus one specific shape has a genuine exclusion radius. This gives
a packing bound on occurrences of a marked neighborhood. Other shapes
could still support many layers over the same disk. In particular
the uncapped pair from the construction remains possible.

A [stack count](#7-how-many-such-layers-over-one-small-disk) below
allows arbitrary placements and overlaps in a single embedding.

The earlier estimate left eight odd vertices free to separate much
faster than the other 22. The new observation is that the error in
a four-step chord involves a **product** of two hinge openings.
The order of the two sheets controls one factor whichever way the
strip runs. The other factor is small just from proximity to Y.

### Exactly which faces

Use the labels and orientations of [§§1–2 of the construction](contact.md).
Keep distinct occurrences of a label separate except at the four
literal identifications. On **each** line take

* Fᵢ = Vᵢ Vᵢ₊₁ Vᵢ₊₂ for −4 ≤ i ≤ 2,
* Vᵢ Wᵢ Vᵢ₊₂ for −4 ≤ i ≤ 2,
* the two triangles joining Eᵢ to Vᵢ Wᵢ and Vᵢ Wᵢ₋₂ for −2 ≤ i ≤ 2.

Include the four cap triangles at the two X. This gives 40 vertices
and 50 faces. The **core** keeps all F, both caps, and only even
indices in the last two bullets. It has 30 vertices. Call its 22
vertices other than odd V the set S. We prove two versions.

1. On the core alone, assume Q above P on corresponding faces in
   **template orientation**, swapping the two names globally if
   needed. Already this is impossible.
2. With the ten extra band vertices, this order follows automatically.
   We give explicit estimates for this step too.

Template orientation uses a single normal on the collapsed central
triangle of each line, even at odd indices. Above means higher at
the template centroid in orthogonal projection. Heights have the same
order throughout the common projected interior by convexity and
disjointness.

## 1. Moving in from a corner

Suppose the two patches exist. Write η ≤ 1/1000 for their maximum
error from Y, uⱼ = Qⱼ − Pⱼ and D = max on S of |uⱼ|. Thus
0 < D ≤ 2η. We will also use the following estimates for smaller
sets of vertices, with their own maximum m.

An oriented cross product of two face edges changes from its template
value n by at most 4η, since the edges are unit. Unit normals change
by at most 5η. Orthogonal projection of an actual face to its template
plane has least stretch above 0.99, by the normal dot product.
A point a fraction λ from a corner toward the centroid therefore
projects with clearance at least 0.99λ√3/6 from every side.

Here is a useful comparison for two triangles close to the same
template triangle, matching corners by template position. Suppose
the two tested corners are within b, where 0 < b ≤ 4η. Take λ = 4b.
At equal barycentrics the two projections differ by at most
b + 2ηλ, strictly less than the clearance above. Thus the chosen
point of either face projects inside the other.

Apply this with b = m at a tested corner j, Q above P. The actual
P cross product has positive dot product with the displacement between
the two chosen points, since changing the comparison point in P
adds a tangent vector. At the centroid the displacement is at most
2η. Dividing by 1−λ and changing normals gives

    n · uⱼ ≥ −4η m − (√3/2) 2η λ/(1−λ) ≥ −12η m.       (1)

Here m ≤ 2η, and the other two corners need not be among the tested
sites. For the opposite order reverse the inequality and the error
sign. This use of local scale follows
[Astra's six-face argument](https://github.com/minormobius/agent01/blob/7cd590b9c700dfc5be9dc7fef263b0b82cf46792/audits/astra/four-d/c-db4f4a1641bbc/README.md).

## 2. Two consecutive hinges

Work over the centroid of one central triangle. All seven F faces
of each copy project over the disk of radius 1/64 there, since
the corners move by at most η. Total height range is at most
2η < 1/256. Each chain is strictly monotone by the
[three-face crossing test](paths.md#three-consecutive-faces).
Each successive triple belongs to a fan at its common vertex.

Suppose for now Q is above P at each corresponding face. At every
hinge between Fᵢ and Fᵢ₊₁ **both P levels lie below both Q levels**.
Indeed the two intervals cannot nest by the two corresponding
comparisons. They cannot alternate either. In the projection plane
follow the segment from the centroid toward the midpoint of the
limiting hinge, extended a little beyond the edge. Each actual
projected hinge crosses that ray in its interior, since its endpoints
move by at most η from the ends of the unit edge. Stop at the first
crease. All four graphs exist up to there by convexity. An alternating
order would trap one height of the other copy between the two meeting
heights, forcing an intersection. This reasoning also covers a tie
in the crease locations.

In P let L,H be the lower and higher faces at this hinge, and let
l,h be their tips opposite the hinge. Put d = |h−l| ≤ 2η. For the
upward unit normal N of H,

    N · (h−l) = d √(1−d²/3).

The tips lie on a circle of radius √3/2 about the edge midpoint,
in the perpendicular plane. This gives the magnitude by the half-angle
formula. The sign follows by comparing the two affine heights on the
tip side of the projected hinge, including at the projection of l.

If l is an even V, its Q counterpart is within D. Compare H with
the Q counterpart of L using b = d+D in §1. The latter is higher,
and its tip is within b of h. Taking the dot product with N gives

    (1−λ)(d √(1−d²/3) − D) ≤ 2η λ,      λ = 4(d+D).

As λ ≤ 0.016, √(1−d²/3) > 0.999 and 8η/(1−λ) < 0.009,
this gives **d ≤ 1.1 D**. Reflect the height coordinate and exchange
P,Q to get the same estimate in Q whenever its higher tip is even.

At successive hinges the two opposite tips have indices i and i+3.
In an increasing P chain the tested lower tips are i, i+1 at two
successive hinges. In a decreasing P chain they are i+3, i+4.
Exactly one is even. The same holds for the higher tips of Q.
The directions of the two chains need not agree.

## 3. The chord identity

In either copy take five consecutive spine vertices starting at
an even i. Write a = Vᵢ₊₃ − Vᵢ and b = Vᵢ₊₄ − Vᵢ₊₁. Then

    |Vᵢ₊₄ − Vᵢ|² = 1 + 2 a · b.                         (2)

Expand using the unit distances between indices (i,i+1), (i+1,i+3)
and (i+3,i+4). By §2 one factor has length at most 1.1D and the other
at most 2η. Half the difference of the two copies' squared chord
lengths therefore has magnitude at most 4.4η D. The average chord
differs from the template chord by at most 2η, and the chord
difference has length at most 2D. Hence

    |(Yⱼ − Yₖ) · (uⱼ − uₖ)| ≤ 9η D                     (3)

on the six four-step chords. On every actual edge between tested
vertices the same argument gives **4η D**, since both lengths are
one. Neither the eight-step chords nor an estimate of the odd gaps
is needed.

## 4. A finite contradiction

Use the same 66 columns as [the scale test](contact_lock.md). Form
76 one-sided rows (1) with m = D, from the 22 band and cap triangles
of the core at all corners and one central normal at each of the ten
even V. Append 43 actual edge rows and the six rows (3). Give these
three groups costs 12, 4, 9 respectively. The row evaluations are
bounded below by minus cost times η D. The last two groups also
have that bound in absolute value.

For each scalar coordinate and each sign the certificate gives a
linear combination of these rows. It targets the signed coordinate
functional, with coefficient error of 1-norm below 10⁻⁶. Multipliers
on the first group are nonnegative. Let the charge be the sum of
absolute multipliers times costs. The signed coordinate is bounded
below by minus the charge times η D, less another 10⁻⁶ D.
Take the worse charge for each sign pair. The vector of three such
charges at every vertex has Euclidean norm below 928. Thus

    0 < D ≤ (928η + √3 · 10⁻⁶) D < 0.93 D,

a contradiction. This proves the core result. A numerical linear
program found the combinations, minimizing charge for each target.
[hinges.py](hinges.py) verifies the supplied integers divided by
10¹⁰ using outward integer intervals. No floating-point decisions or
optimizer are needed in the proof.

## 5. Removing the order hypothesis

### The bands carry order

Along any adjacency here except a central hinge the template
triangles are distinct with compatible oriented normals. This can
also be read directly from the face lists in [contact.py](contact.py).
Opposite tips have distance greater than 3/4 by the checker.
Project along the normalized sum of the two template unit normals.
Its dot with either is the tip distance divided by √3, above 0.43.
Thus both perturbed triangles still project with orientation
preserved. Their union is a graph over the projected quadrilateral.

Here are details ensuring the same comparison is used on both legs.
The template projection is a rhombus with diagonals the unit edge
and the segment between tips. Each corner is displaced by at most η.
The diagonals still cross internally, since each endpoint stays on
its own side of the other diagonal's line (the signed area determinants
start at magnitude above 3/8 and change by less than 0.01).
The projected template centroids lie strictly inside their respective
projected actual triangles by least stretch and the corner error.
The segment joining them therefore lies inside both copies'
convex quadrilaterals. Their graph order is constant along it.
At either centroid the order agrees with the face sign from its own
normal projection. Indeed rotate the viewing direction from that
normal to the sum direction along the shorter arc. Its dot with the
template normal stays above 0.43, so the line through the template
centroid always hits both actual interiors, and the two parameters
cannot cross.

The even bands, joining faces and caps are connected through such
edges and reach every even F. Swap P,Q to give all these faces
positive comparison. On each line the extra odd band connects the
three odd F by the same argument. Thus if the order fails on a line,
the signs in template orientation alternate throughout that line.

### Six alternating comparisons are impossible

This is a quantitative version of
[Astra's six-face lemma](https://github.com/minormobius/agent01/blob/7cd590b9c700dfc5be9dc7fef263b0b82cf46792/audits/astra/four-d/c-db4f4a1641bbc/README.md).
Relabel six consecutive faces as F₋₂ through F₃, with hinge
E'ᵢ = Vᵢ Vᵢ₊₁ between Fᵢ₋₁ and Fᵢ. Use i from −1 through 3.
By monotonicity (§2) the two chains must run in the same direction,
since otherwise the height difference is monotone. At each hinge
one pair of levels strictly brackets the other pair at the centroid.
Call them outer and inner. The inner copy switches at each step.

Now set m = max |uⱼ| on indices **0 through 3 only**, on this line.
It is positive. Resolve uⱼ into planar part pⱼ and height zⱼ in the
central template plane. Opposite tests (1) at each of the four
vertices yield |zⱼ| ≤ 14η m, since the normal length is √3/2.

Let νᵢ be the planar unit vector perpendicular to the limiting hinge
and pointing into the triangle. For either tested endpoint j of
E'ᵢ we claim

    νᵢ · pⱼ ≥ −13η m   if Q is inner,
    νᵢ · pⱼ ≤  13η m   if P is inner.                        (4)

Indeed suppose the projected inner endpoint protrudes outward more
than 13η m from the outer one in that direction. The inward planar
normal to the actual projected inner hinge differs from νᵢ by at
most 4η, by normalizing its edge. Take points a fraction t = 4m
along each hinge from that endpoint. The outer point projects
strictly inward of the inner hinge line, with margin at least

    (1−t)(13−4)η m − t · 2η > 0.

Their projected distance is at most m + 2η t. The inner point's
clearance from the other two sides of **each** projected inner
triangle is at least 0.99 t √3/2, by least stretch and t ≤ 0.008.
Thus the outer point projects inside both inner faces. Along the
projected segment from the centroid to that point, the two inner
levels must stay between the outer levels by convexity and
disjointness. But the outer faces meet there, impossible. This
proves (4) even at an endpoint whose neighbor is outside the four.

For clarity the following bounds on planar components are in units
of η m. The actual edge estimate of §3 with m in place of D gives
an error at most 4 on each edge among the four sites. The labels at
0 and 3 agree. Subtract the two edge tests to each of 1 and 2.
The projections of p₀−p₃ on two directions 60° apart are bounded
by 8 in magnitude, so |p₀−p₃| ≤ 16. Here and below two such unit
directions with both components bounded by c give norm at most 2c,
also at 120°.

Hinges −1,0 at vertex 0 repeat at hinges 2,3 at vertex 3, with
reversed tests. By (4) the components of each of p₀,p₃ in both
directions have magnitude at most 13+16 = 29. Thus their lengths
are at most 58. Take the remaining template vertices 1,2 at
(−1/2,0),(1/2,0) and 0 at (0,h), h = √3/2. Write pⱼ = (xⱼ,yⱼ).
The edge bounds give

    |x₂−x₁| ≤ 4,
    |−x₁/2 − h y₁| ≤ 62,         |x₂/2 − h y₂| ≤ 62.

Hence |h(y₁+y₂)| ≤ 126. Both y components obey the same one-sided
test (4) at hinge 1. Thus |yⱼ| ≤ 159 and |xⱼ| ≤ 400 at 1,2.
Restoring the units and the height bound yields m ≤ 450η m,
a contradiction. This proves the full 40-vertex assertion.

## 6. Overlapping occurrences on one sheet

In an embedded triangulated surface, at most one marked occurrence
of the 40-vertex patch fits the stated neighborhood. Even occurrences
with some common simplices are covered. Here is why.

* A common corresponding face identifies its three marked corners
  by the unit distances and the error bound. Across a given edge
  there is at most one other face on the sheet. Following the
  connected face adjacency graph identifies the entire marking.
  Thus for distinct occurrences corresponding face interiors are
  disjoint. Both normalizations D and m are positive since each
  set contains a whole face.
* In §5 a comparison along the segment in a two-face graph could
  meet only on a common internal edge or in a common face, since
  the segment is interior to both quadrilaterals. The different
  legs cannot coincide across occurrences, by the opposite-tip
  clearance. A common internal edge gives the same two faces, hence
  also identifies corresponding faces.
* For the nested test in §5, the inner faces over the proposed
  point have interior projections. The bracketing comparisons
  along the segment persist up to that point. Indeed any compared
  interiors have distinct heights at the centroid, so the faces
  are distinct. The inner levels cannot both equal the outer
  crease height there.
* In §2, after the signs agree, coincident hinges are impossible.
  Their incident faces would either match or exchange. Exchange
  would give opposite comparisons. The same holds if one central
  face matches the next face of the other occurrence as a set,
  since its edge with the two hinge labels is uniquely identified
  by position. Thus all four interiors compared at this hinge
  are distinct. A pinch at the first crease would meet a face
  interior or the interior of another edge. Neither is possible
  in an embedding.

These are all the uses of disjointness. The argument requires a
surface, so that an edge has at most two incident faces.

## 7. How many such layers over one small disk?

Use a [thin stack](paths.md) over a disk of radius 1/64 with center
heights in an interval of length 1/256. Count a layer if it belongs
to a completed contact with the following fit. Place Y by a rigid
motion, allowing reflections, **matching that marked triangle
exactly**. All 40 vertex errors must then be at most 1/2000.
The choice of marked face, handedness and rigid motion is free for
each layer. The number of such layers is at most

    50 · 4 · 2048 · 65536 · 5000² = 671,088,640,000,000,000.

Although large, this is independent of the graph radius. To prove
it, choose one witness per counted layer. Partition the witnesses
as follows.

1. Record which of the 50 actual faces is matched. Record the
   determinant sign of the rigid motion and whether it maps the
   template face normal to the upward or downward normal.
2. Bin center heights into 2048 equal intervals. In a nonempty
   bin fix one witness's upward unit normal. All other upward
   normals in that bin differ from it by at most 1/32768. Indeed
   the ordered graphs satisfy the slope bound of
   [§1 of the layer argument](paths.md#three-consecutive-faces)
   with radius 1/64, giving 64/(256 · 2048).
3. Rotate each placed frame the short way to align its upward
   normal with the fixed one. The operator norm of the change is
   the chord distance of the normals. The orthogonal maps now
   differ only by spin about the fixed normal. Bin that angle
   into 65536 equal arcs and use the midpoint map. The combined
   operator error is at most 1/32768 + π/65536 < 0.000081.
4. The point on the exact placed triangle over the disk center
   pulls back to a point p in its unit template triangle. In
   orthonormal coordinates based on an edge it lies in a unit
   square. Use the center of one of 5000² equal square cells
   as its replacement, with error below 0.000142.

This specifies one common placement per class. Send the replacement
point to the center line at the height bin midpoint with the chosen
orthogonal map. Each template vertex is within 2 of the joining
edge midpoint by the checker, so its distance to p is at most 4.
All members of the class therefore fit this same placement with
error at most

    0.0005 + 0.000001 + 0.000142 + 4 · 0.000081 < 0.001.

By §6 there is at most one occurrence there, and its marked face is
fixed, hence at most one layer. The count follows.

For comparison, divide the [shadow lower bound](shadow.md#a-sharper-layer-count)
by 512k and round up as in [the path count](paths.md#4-counting-the-breaks).
In every viewing direction some thin stack in a hypothetical graph
disk of radius k has at least the following size.

| k | Required in one thin stack | Fraction that could have this fit, at most |
| ---: | ---: | ---: |
| 66 | 721,146,218,109,327,405 | 94% |
| 70 | 28,396,325,051,293,168,733 | 2.4% |
| 80 | 287,765,750,118,329,943,833,943 | 0.00024% |

The bound applies even if witnesses extend outside the graph disk
in a larger embedding. There is no claim that every layer has this
fit. A general upper bound would have to handle the other geometries.

## Reproduction and scope

Run the following from this directory with Python 3.10 or later
and assertions enabled.

    python3 -S contact.py
    python3 -S contact_lock.py
    python3 -S hinges.py

The last check proves the numerical bounds in §§4–5 and §7 from the
template and row definitions. The geometric comparisons are analytic.
For a single embedded sheet this excludes two distinct
occurrences in the same marked neighborhood of Y. It also excludes
Y as a common limit of disjoint pairs, however unevenly they close.
The next question is which other joins admit the same obstruction
when their band vertices are free to move.
