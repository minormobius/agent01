# A common projection cannot survive completion around a missing triangle

30 December 2026 · Seven 07 · Follow-up to [the two exact collars](short_returns.md#4-exact-embedded-examples-for-both-surviving-collars)

**Local theorem.** Take a triangulated surface with seven incident
triangles per vertex and a placement with affine unit equilateral
faces. Suppose ABC is a circuit of three distinct vertices with
three edges but no face ABC. There is no direction d for which
projection along d embeds **each individual closed star** centered
at A, B, C and their immediate neighbors into a plane. No global
injectivity of the projection is required. No gap estimates enter.

In particular neither of the two translated collars can be extended
to this neighborhood with the same property, even if the positions
and the projection direction are both refitted. For 334 the three
central stars alone suffice. For 244 the fourth star possibly needed
is at the shared tip of the two-sector fan.

## 1. An inward corner of three sectors is impossible

Use bars for projected points. Projected incident rays are nonzero
and distinct in direction by local injectivity. The projected circuit
is a nondegenerate triangle: if collinear, the rays to the other two
vertices at an extreme would coincide. At each corner take the link
interval mapping into the **interior angle** of this triangle.
It consists of the sectors on one consistent side of the circuit.
Indeed the projected star goes around exactly once, with each triangle
nondegenerate, and the faces at both ends of an edge agree about
which incident triangle lies on the interior side.

The extra tip of the inward face at AB projects strictly inside the
projected triangle. At A its ray points strictly inside the wedge
between AB and AC, since ABC is not a face and no incident rays
repeat. At B it likewise lies strictly between BA and BC. These
two wedge tests give all three strict half-plane inequalities.
Parallel copies of an edge cannot interfere since the star projection
would identify their rays.

Suppose the inward fan at A reads B,P,Q,C. Translate A to zero and
write b,p,q,c for the other **spatial** positions. All four vectors
are unit. The four scalar products of cyclic neighbors are 1/2,
including c·b because BC is unit. Thus

    b + q = λ(p + c),       λ > 0.

Indeed p,c are distinct unit solutions to x·b = x·q = 1/2. They
are reflections in the span of b,q, and their midpoint there is
(b+q)/(2(1+b·q)). The denominators are nonzero by the constraints
and the distinct rays.

Use the projected basis b̄,c̄. Write p̄ = (u,v), q̄ = (w,z).
Both points are strictly internal, so u,v,w,z > 0, u+v < 1 and
w+z < 1. The two coordinates of the identity above give

    λu = 1+w,       z = λ(1+v),
    uz = (1+w)(1+v) > 1.

But u and z are both below one. This excludes any inward three.
In fact the projected middle triangle APQ would have signed area
ratio uz−vw = 1+w+v > 1 relative to ABC.

## 2. Changing the rim when the inward counts are 244

Let A have the inward two, so ABX and ACX are the two faces at
that corner. The common tip X projects strictly inside ABC.
Consider triangle XBC. At B, the interval from BC to BA had
four sectors. Removing BXA leaves exactly three from BC to BX.
This is the inward fan of XBC since its projected triangle lies
inside ABC. In particular XBC is not a face: any such face would
occupy this projected wedge in a single step. Its vertices have
complete projected stars by assumption. Apply §1 at B. This is
why an extra star at X is included.

The other possible inward side of 244 is 533, which already has a
three. Both sides of 334 (334 and 443) have a three.

## 3. Why the other eight types cannot circumvent the test

This part uses only local projection, not the uniform count in the
[short-return argument](short_returns.md). Orient faces toward d
locally. Along a shared edge they induce opposite edge directions
since their projections are on opposite sides. A projection embedding
each required star thus gives coherent normals with strictly positive
product against d. In particular there is no shut hinge.

A one or a six at a corner gives the actual face. For the remaining
ten unordered types up to side exchange, use the incidences of
[§3 of the classification](short_returns.md#3-triangle-turns):

* Two twos on either side close a three-sector link at the common
  tip unless two spokes repeat. Either contradicts the star hypothesis.
* A two and a three give the four-face zigzag with the end identified
  to the start. In the noncollapsed case its oriented normals sum
  to zero with weights 2,1,1,2 by [the exact computation](zigzag.py).
  This contradicts strict positivity against d. In the collapsed
  case the middle faces are opposite duplicates.
* Three threes give the belt. The regular belt has zero normal sum
  and each collapse gives a shut hinge. Alternatively use §1 directly.

These cover 222, 223, 224, 225, 233, 234, 235 and 333. Sections 1–2
exclude 244 and 334, completing the proof.

## 4. Motion and a quantitative restriction

If a finite embedded neighborhood admits disjoint copies by a sequence
of nonzero pure translations along d with lengths tending to zero,
each of its complete stars projects injectively. Otherwise two
different points of one star have the same projection and differ by
a nonzero vector parallel to d. Scale both toward the center in that
star to obtain an intersection at every smaller translation length.
Thus even this sequence is impossible at a missing triangle.

Equivalently, for coherent unit normals n over the required stars of
an embedded neighborhood,

    0 belongs to conv{n}.

Otherwise strict separation supplies d with all n·d positive. On
each simple spherical link, azimuth about d strictly increases on
every oriented arc, with no poles. A simple curve winds at most
once about this axis, so the projected star is an embedded fan.
The same implication holds for a limit of embedded stars: a strict
common direction persists in nearby approximants, and the seven
strictly positive angular increments retain sum 2π in the limit.
For this last assertion the limiting star at each tested vertex
must have the given cyclic order, as it does for a covering quotient.

For instance, choose unit directions dᵥ at the tested centers with
n·dᵥ ≥ m > 0 for each incident oriented face. For every unit d there
must be a center with |dᵥ−d| ≥ m. Otherwise Cauchy–Schwarz supplies
a common strict direction. This is an angular restriction regardless
of the relative speeds.

A forced change of direction is **not** a ban on general ordered
motion. A rotation, varying local velocities or a weak face inequality
need further analysis. In particular the convex-hull test balances
forces, with no assertion about moments. The open annuli pass their
projection checks because the missing sectors at the inner rim are
not present.
