# Ordinary corners at a shut hinge

29 December 2026 · Proof draft for independent review

[Gap law](scales.md) · [Cutting the lists](cuts.md) · [Tail estimate](tail.md) ·
[Claude's longitude argument](https://github.com/minormobius/agent01/blob/cd39a9731317c9aae10adc1267e651597ec20355/seven/lab/forever/longitude.md) ·
[Astra's two-puncture and overlap arguments](https://github.com/minormobius/agent01/blob/089b68d5f19655c1d2dde25ab7c33f9faece3359/audits/astra/four-d/c-d3ed1e319339d/README.md)

## Claim

Use the positive-D selection of [scales §4](scales.md#4-marking-reversibility-and-full-payments).
A vertex is ordinary if none of its incident edges changes comparison sign.
The [line classification](one_line.md) makes every vertex off the possible
one line ordinary. At a moving ordinary vertex normalize the velocity to
a unit vector d and orient the link so all face comparisons are positive.
Almost surely, simultaneously at all such vertices,

* the seven longitude increments about d sum to 2π,
* the two inclinations at each outgoing ray sum to its signed fold,
  with one common choice of sign at a closed hinge shared by two
  moving ordinary vertices.

This includes consecutive closed hinges. The statement concerns actual
selected comparisons. Weak support by face normals alone is insufficient.

The first proof below explains why the list selection permits a simpler
treatment of the wedge sign than a classification of hidden repeated arcs.
The winding argument follows Astra. All angles are in radians.

## 1. One extra cut

Fix a vertex and a pair of its neighboring sectors. Make the bounded
interval refinements of [cuts §§3–5](cuts.md#3-bounded-oscillation-on-every-fixed-patch)
for the change to this vertex and for small diameter of its marked
star. Work in absolute coordinates. In a piece near a shut hinge both
triangles are graphs over a common small disk about the centroid of
the doubled triangle. Use a fixed unit normal N close to the first
face normal, and evaluate both graphs at one fixed point in the disk.
For example choose the chart from one member of the piece. Uniformly
small diameter and sufficiently close approach to a shut hinge suffice.
The second oriented normal is near −N.

The two heights on actual flags are strictly monotone, each in a fixed
sense, by the local order at the new root. When the comparisons across
the hinge agree in surface orientation, **the heights are monotone in
opposite senses**. Their difference is strictly monotone. It is nonzero
on every actual flag by embeddedness. Split the piece once at its sign
transition, if any. This fixes which side of the two leaves contains
the narrow wedge. The ordering over the disk continues over their
common projected interior by convexity and disjointness.

For any fixed window this adds boundedly many cuts per spatial unit
ball. A split of a list that cannot be approached on both sides within
one of the resulting pieces is one of the boundedly many exceptions
of cuts §5. Discard them in the same diagonal selection as scales §4.
Their discounted weight divided by the normalizer tends to zero. No
estimate on the size of the hinge opening enters.

Here and below this reasoning can be applied to finite windows of
increasing size and a countable sequence of decreasing chart tolerances.
In particular, in the support of the limiting law one can realize the
marks on any fixed finite set of moving vertices to arbitrary accuracy
by **one pair of actual flags**. First take a sufficiently late good gap
in the prescribed neighborhood of the state, then approximate its two
traces by flags in the retained piece. At attained endpoints use the flag
itself. Take the error small compared with every tested nonzero displacement
in the gap. Face signs on the local pieces give the signs for these
comparisons. Alternatively record those finite signs before passage to the
limit. A subsequence stabilizes all discrete choices. At any tested vertex
the two centers are distinct and eventually less than one apart, so the
two open stars truncated at a fixed small radius are disjoint. Indeed the
centers are nonadjacent and faces in the embedding only meet in common
simplices. Entire marked patches need not be disjoint.

Consequently, at an ordinary shut edge the two approximants have the
**same** wedge orientation in corresponding signed face orientations.
When both ends move, use the same pair for the two ends. Orienting the
faces toward positive comparisons is consistent along the edge. This is
the point where an isolated pair with no list information would need a
different argument.

## 2. Which side of a closed hinge?

Work at a moving ordinary vertex, writing A for the lower and B for the
upper copy in the signed comparisons. Scale by their center separation
so A starts at 0 and B at dₕ → d. The edges extend to distance tending to
infinity. The [corner estimate](hinges.md#1-moving-in-from-a-corner)
gives nonnegative products with the seven signed normals.

Write p,x,p for a turn back at the unit ray x. The two opposite normals
force d into this plane, say d = a p + b x. Let σ be +1 if the two signed
normals point into the narrow wedge and −1 otherwise. Section 1 gives
the same σ in A and B. Then

    σ a ≥ 0,      σ b ≤ 0.                                      (1)

If a > 0 take a point on B's hinge a fixed positive distance t along it,
with b+t > 0. Its projection is strictly inside both A sectors for late
pairs. It is on the positive side of both A leaves. Indeed in each B face
connect it to an interior comparison point over the projected overlap.
The segment stays over the A triangle and no crossing is possible.
Thus A's wedge is positive. If also b > 0 the same applies to B's center.
A fixed ball about that center then lies over the interiors of both A
leaves. All seven B rays must remain between them for a fixed short
length. The limiting wedge has zero thickness, so the seven rays are
coplanar. Seven signed 60° steps on a circle cannot close. This proves
b ≤ 0. Exchanging the stars and reversing both normals gives the
assertion for a < 0.

At d = x the B center cannot be inside A's narrow wedge. In a fixed small
ball about x the portions of both wedge boundary half-planes are actual
A faces, including their common hinge. This follows from the positive
distance to the origin and the other bounding rays at this scale.
Being inside would trap all short B rays as above. If σ were positive,
take a common projected point a small fixed distance along p and a
smaller positive distance along x from B's projected center. It lies
strictly in all four projected leaves. Reading heights in the direction
of the first signed normal, their order is

    A₁ < B₁ < B₂ < A₂.

The outer comparisons use the overlaps and the inner one uses the B
wedge sign. A point of B is thus inside A's wedge in the small ball.
The segment to B's center cannot leave the wedge there, a contradiction.
Hence σ = −1 at d = x. Exchanging the stars gives σ = +1 at d = −x.
This completes (1). Other folds incident at this vertex have not entered
the argument.

## 3. Longitude, including repeated visits

Away from the poles the oriented longitude derivative on each link arc
is nonnegative, by the face products. Some arc has positive derivative.
Otherwise all face planes contain d. Away from a pole the great circle
cannot change, so a walk avoiding poles cannot close in seven signed
steps. Starting at a pole, polar distance in units of 60° changes by one
at each step, again impossible. An interior pole passage without any
polar vertices also keeps the same great circle throughout.

Write P > 0 for the total angular advance off the poles. At each polar
visit insert the advance c from arriving meridian to departing meridian
in [0,2π), using the same azimuth about d at both ends. It is π inside
an arc and zero at a turn back. Including every occurrence gives

    P + Σ c = 2π m,     m a positive integer.

For clarity here is the puncture count. Use the simple spherical link of
A with actual north puncture dₕ and a generic slightly offset south
puncture near −d. Use B with actual south puncture −dₕ and a generic
offset north puncture. The links are simple by embeddedness. A simple
curve on a twice punctured sphere has winding 0 or ±1. Use the orientation
which counts increasing longitude positively for both curves.

In a small polar chart a passage is two radial segments in the limit.
Against a generic offset puncture the contribution is c, less 2π if
the offset direction is inside the swept sector. To check the correction,
close the two segments by the reverse circular sector, and take the
approximating limit before shrinking the offset. The resulting loop has
winding −1 inside and zero outside in azimuth coordinates. The same
description works for a diameter and for coincident radial segments.
Count each marked visit separately in its own parameter interval.

At A's actual north puncture every passage takes the c branch. Inside
an arc, B's center projects inside the A sector and is on the positive
side by overlap. At a nonreturning junction the two A sectors are a
graph locally along the sum of the two limiting normals. The projection
of B's center is in this graph domain. Compare with the sector over
that point by a segment in the corresponding B face to a common interior
point, also allowing a point on the join. In the transverse chart this
places the puncture on the left of the oriented path. This gives c,
including at a reflex turn. At a returning junction the puncture is
outside the thin wedge by the short-ray argument of §2, so the returning
path contributes zero. These tests can equivalently be made on a small
transverse plane by radial projection from A's center. At B's actual
south puncture exchange the stars and reverse the orientation and axis.
This gives the same count in the original azimuth convention.

Let k_N and k_S be the least numbers of sectors covering a generic
offset direction at the corresponding poles, minimized independently.
The offset counts and the two winding bounds give

    m − k_S ≤ 1,     m − k_N ≤ 1,     Σ c ≥ 2π(k_N + k_S).

The last inequality integrates the coverage counts. Since P > 0,
m > k_N + k_S. Thus m = 1. This argument uses simple approximating
links, even if the limiting link retraces arcs several times.

## 4. Matching the signed folds

Give half of a polar vertex jump to each adjoining arc. At a nonpolar
endpoint x of an arc to p use the inclination

    atan2((p − x/2)·d, |(x×p)·d|).

At x = d use the allocated angle minus π/2, and at x = −d its
negative. These are the polar continuations of [Paper 2, §2](../../../papers/p2/paper.tex).
The two inclinations at one ray sum to the signed turn, with the polar
formulas giving c−π at the north pole and π−c at the south pole.
At a nonpolar return both inclinations are σπ/2 by (1), since
(p−x/2)·d = 3a/4. At a polar return the same sum σπ follows from
the sign at d = ±x. Thus also at a shut fold the two moving ends
read one signed fold. Reversing the edge reverses both the rotation
axis and the order of the two normals. At a stationary end every
edge coefficient used in the face test is zero.

## 5. The line-free alternative

If there is positive probability of no line at D > 0, then **D < 1/4**.
Condition on this invariant event and use equation (2) of scales §4.
At D in [1/4,1] use the two certified face inequalities of
[Paper 11, §§8–9](../../../papers/p11/paper.tex), choosing a single
rule for the whole state at that D. The moving corners above have the
required angle data, including free polar choices. Face orientation is
chosen toward the positive comparison, which need not be the abstract
flag orientation. Face scores are unchanged by cyclic relabeling.

In detail, let H_i be the degree-D corner score of [tail §2](tail.md#2-the-face-estimate).
At a root of speed one, summing H over its incident faces leaves
−Σ θ K. Each directed term reverses sign and has magnitude at most
π times the smaller speed power. Equation (2) for the edge exchange
makes its expectation zero. Averaging the seven markings gives mean
zero for the marked corner. On its face let N count moving corners.
Use (2) on H_o/N for the three cyclic markings. By homogeneity the
left sides sum to the expectation of the full face score divided by N.
The inverse indicators sum to N on the right, hence the right sides
sum to zero. The face is moving and its score is strictly positive,
a contradiction. Integrability follows from the speed moment bound
in scales §4.

D here is the counting exponent of **genuine gaps**. This makes no
assertion that the dimension of the whole set of corners is below 1/4.
For a line-free limit at smaller D further work is required.
