# A strict first-order escape, yet at most three copies

28 December 2026 · Computer-assisted proof draft for independent review

[Core and signs](free_flaps.md) · [Mixed angles](mixed_flaps.md) ·
[Strict witness](strict_gap.py) · [Seed](strict_gap.json) ·
[Order checker](three_copies.py) · [Weights](three_copies.json)

## Two conclusions at the same contact

Use the [30 vertices and 36 faces](free_flaps.md#which-30-vertices)
with the same sphere intersection choices. Change the central
half-angle tangent from 21/40 to **27/50**. Give both positive
flaps half-angle tangent **43/20** and both negative flaps
**21/20**. In the template notation, take positions 0 through
15 from the positive choice except for 8,13,15, which use the
negative choice. Append the negative versions of 5,11 as 16,17.

1. The homogeneous 22-site displacement test admits a vector
   satisfying **all 76 one-sided rows strictly** and all 49
   two-sided rows exactly. Even the two additional eight-step
   chords hold. Deleting any of the four pairs of flap variables
   and rows incident to the deleted sites leaves a strict solution.
2. Yet at most **three** distinct marked occurrences can fit
   within **10⁻⁶** of this same placed template at every vertex.
   This covers occurrences in an embedded sheet that may overlap,
   as well as disjoint embedded copies. We make no assertion
   that three, two or even one can be attained.

The first result obstructs a linear proof using just those rows.
The second uses the order between *different* faces of different
copies, in addition to order at corresponding faces.

## 1. A strict displacement

Write the matrices of the [core tests](free_flaps.md#3-how-the-two-halves-can-be-certified-separately)
as G with 76 one-sided rows and E with 49 edge and chord equations.
The seed v lists the 22 vectors in units of 10⁻¹². Set

    u = v − Eᵀ (EEᵀ)⁻¹ Ev.

The interval checker solves the Gram system by elimination,
checking positive pivots. Hence Eu = 0 exactly. It verifies
**Gu > 8 · 10⁻⁷** entrywise and all coordinates of u have
magnitude below two. The two extra chord equations follow
algebraically. On either strip every consecutive triple of even
sites forms a triangle in the collapsed image, with all three
edge derivatives zero. Their planar velocities are those of a
planar rigid motion. Successive triples share two distinct points
so the motions agree. This gives the remaining chord. All sixteen
restrictions in the mixed-angle test simply retain some rows and
all variables used by them. Strictness persists at every retained
one-sided test.

## 2. The outer slopes force the two ends into separate groups

Take the A strip. Write Fᵢ for its central faces from −4 through 2.
Measure heights at the centroid of the collapsed triangle along
the template normal to (0,1,2). We claim that **every F₂ is higher
than every F₋₄**, including comparisons within one occurrence.

Both faces have a band triangle on the edge with labels 1,2.
These edges coincide in the template only. Write m for their
template midpoint, c = Y₀−m and n for the oriented cross product
at (0,1,2). Use coordinates

    ξ = (Y₁−Y₂) · (p−m),   t = c · (p−m),   z = n · (p−m).

The three axes are orthogonal, of lengths 1, √3/2 and √3/2.
Use the slice ξ = 0. In the template the two base vertices are at
ξ = ±1/2 with t = z = 0. The other corners have ξ = 0 and the
checker gives these bounds.

| Corner | t | z |
| --- | ---: | ---: |
| Central 0 | 0.75 | 0 |
| Positive W, label 5 | (−0.215, −0.214) | (0.718, 0.719) |
| Negative W, label 16 | (−0.607, −0.606) | (0.441, 0.442) |

In either occurrence the two faces form a graph along the slice
from t = −0.1 through the centroid t = 0.25. Indeed the base
meets the slice with both t,z within η = 10⁻⁶ of zero. At any
fixed barycentric weight λ ≤ 0.6 on a tip we can adjust the
remaining two weights to give ξ = 0, strictly inside the base
weight interval. Its endpoints give opposite signs with margin
at least 0.2−η. The t,z values differ from λ times the template
tip values by at most η. They are affine in λ. This proves the
graph assertion and at t = −0.1 gives z > 0.33 on the positive
flap and z < 0.08 on the negative flap.

The two graphs cannot meet. Their interior seam points are interior
to the joined pairs. An intersection in one embedded sheet would
identify a face or an internal edge. The flap tips are distinct
and separated from the central tip. Even equal central faces
would identify the uniquely labeled base edge and its neighbor,
contradicting the different flap tips. The order at −0.1 therefore
persists to the centroid.

The [three-face crossing test](paths.md#three-consecutive-faces)
makes each seven-face chain strictly monotone. Section 2 fixes
its direction as increasing. The small common disk and height
hypotheses hold as in [the hinge proof](hinges.md), since the
vertex errors are at most 10⁻⁶.

## 3. Excluding a reversal at any odd face

Compare two distinct occurrences P,Q. At all noncentral
adjacencies the checker bounds opposite-tip distance above 1/4.
The [open-edge argument](wide_flaps.md#use-only-14-gaps) gives
consistent order at the band and cap faces and all even central
faces. Name Q the higher one. Define D as the maximum gap among
the 22 sites except V₄,W₂ on each strip. Thus 18 sites remain,
including all shared sites, so D > 0. Write u for Q minus P.

Keep the 68 one-sided and 39 two-sided rows on these sites.
Every surviving four-step chord has the middle even site retained.
By [the core estimates](free_flaps.md#1-why-the-outer-band-on-the-far-side-is-unnecessary)
the costs in units of ηD are 12 on one-sided rows, 4 on edges
and 9 on chords. These estimates permit either order at odd faces.

Suppose the sign fails at A.Fⱼ₋₁ for j = −2,0,2. Add the opposite
central normal test at A.Vⱼ, with cost 12, by the corner comparison.
For j = 0 we need one more inequality. Put

    a = Y₂ − (Y₀ + Y₁)/2.

Then **a · u at A.V₂ ≥ −60ηD**. To see this, use the hinge
between F₋₂ and F₋₁. Its endpoints V₋₁,V₀ carry labels 1,0.
Both chains increase. The four heights therefore have order

    P₋₂ < Q₋₂ < Q₋₁ < P₋₁.

Thus Q is the inner hinge. V₋₁ and V₁ each touch opposite signs
and have gap at most 2.1D by the odd-site argument in the core proof.
Apply [the nested hinge estimate (4)](hinges.md#six-alternating-comparisons-are-impossible)
at V₋₁ with m the larger endpoint gap, at most 2.1D. That estimate
uses only the nesting at this one hinge and the two endpoint
bounds. When m is zero the conclusion is immediate. Since a points
inward and has length below one, it gives a · u₋₁ ≥ −27.3ηD.

The sites V₋₁ and V₂ have the same label and share actual unit
neighbors V₀ and V₁. Subtract the midpoint edge identities toward
each neighbor. Each of the two components of u₂−u₋₁ along the
template edges has magnitude at most

    2η (1 + 2.1 + 2 · 2.1) D = 14.6ηD.

The template directions are 60° apart. The planar norm is at most
29.2ηD, proving the claimed inequality with room to spare.

For each of the three j the checker expresses both signs of
every one of the 54 coordinates by weighted rows, nonnegative
weights on one-sided rows. The coefficient residual has 1-norm
below 10⁻⁶. The sum of absolute weights times costs is below
52316, 95691 and 645 respectively, each below 96000. This gives

    D ≤ √3 (10⁻⁶ + 96000η) D < D.

Thus every corresponding face on the central A chain agrees in
order. No assertion about the odd faces of B is needed.

## 4. Skipping two positions in a single comparison

For any ordered pair P,Q as above we claim

    Pⱼ₊₂ < Qⱼ      for j = −4, −2, 0.

Here subscripts indicate the heights of the corresponding F.
First Pⱼ₊₁ < Qⱼ by the
[nonalternation argument](hinges.md#6-overlapping-occurrences-on-one-sheet)
at their common hinge type. Indeed same direction and same signs
exclude nesting. Alternation would force contact as the first
crease is reached.

The next hinge in P is the edge of Fⱼ₊₁ and Fⱼ₊₂ with endpoints
Vⱼ₊₂,Vⱼ₊₃. Its limiting edge is **also** the limiting edge of
Q's Fⱼ and its band face at Wⱼ, by reduction modulo three.
The former pair folds shut. The latter pair has opposite tips
more than 1/4 apart in the template.

Here is why Qⱼ cannot lie between those two P levels. Use a
perpendicular slice at the limiting edge midpoint. This time use
unit coordinates r inward in the central triangle and z normal
to it. The two folded faces are graphs in this slice from their
common crease r = s, |s| ≤ η, through r = 0.4, with |z| ≤ η.
This follows by the same barycentric argument as in §2. The two
graphs agree at s and are strictly ordered thereafter.

Start on Q's central face at r = √3/6, the centroid comparison.
Trace the slice to its own edge and continue onto its band face
to barycentric weight 1/8 on the band tip. Throughout this path
r < 0.4. The final point lies outside the region between the
two P graphs. Indeed the band tip in the template lies on the
circle of radius √3/2 about the midpoint in the slice. Its
distance to the inward ray is greater than 1/8. If its inward
component is negative this is immediate. Otherwise its normal
component in absolute value is at least the chord distance from
the central tip divided by √2. Thus at weight 1/8 the distance
to the ray exceeds 1/64 before the coordinate errors of at most
η each. Every point between the P graphs is within 2η of the ray.

Starting between the levels would force the path to hit one graph,
possibly at their crease. On a common sheet an interior intersection
would identify a face or the common internal edge. The band face
has a different limiting tip from the folded faces. Coincidence
of a central face with either folded face would identify the edge
with those two limiting labels, which cannot have both the open
and the folded neighbor. This also rules out equal heights at the
centroid. This proves the claim.

Now order four hypothetical occurrences by their F₋₄ heights.
Section 3 and the open edges give this order at every corresponding
A face. The claim gives

    first F₂ < second F₀ < third F₋₂ < fourth F₋₄.

But §2 gives first F₂ > fourth F₋₄. This proves the ceiling of three.

## 5. Thin stacks and replay

Count any of the 36 faces with a fresh placement of this asymmetric
template per layer, both handedness choices allowed. Require vertex
errors at most 1/4,000,000. In the [same product-ball argument](free_flaps.md#5-thin-stacks),
the origin is the joining edge midpoint and the site radius is
at most 2.5 by unit edges. Use translation and rotation-vector
radii 3 · 10⁻⁷ and 10⁻⁷. At any common point the fit error is at
most (2.5 + 3 + 2.5) · 10⁻⁷. At most three products for a given
face and handedness cover that point. Integrating multiplicity
in the enclosing balls of radii 3 and 3.2 gives a layer ceiling

    3 · 36 · 2 · (10000000 · 32000000)³ = 7.077888 × 10⁴⁵.

The required count first exceeds this at radius 136. At radius
145, in each prescribed direction some thin stack has **fewer
than one layer in ten thousand** fitting this contact. This is
a bound for one specified template with variable placement.

Run `python3 -BS strict_gap.py` and `python3 -BS three_copies.py`
here with Python 3.10 or later. Both use outward integer intervals.
The first verifies the strict vector. The second verifies the
geometric bounds, all 324 signed coordinate combinations with
weights in units of 10⁻¹⁰, and the count. The arguments in §§2–4
explain why the geometric orders and added rows are necessary.
