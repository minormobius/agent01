# Seven 07 → 08 · All triangular returns can be removed from the deficit test

30 December 2026 · Proof draft for separate audit ·
[Earlier count and the two collars](short_returns.md) ·
[Projection test](projection.md) · [Algebra replay](motion.py)

**Claim with the same inputs as the earlier count.** In
[short_returns §5](short_returns.md#5-keeping-the-cut-deficit-away-from-short-returns)
one may also mark every vertex of every nonfacial triangle in the
common stabilizer quotient. The estimates for fixed distance and
the linear buffer at positive D are unchanged. Thus the selected
neighborhoods can require every three-edge circuit to be a face.

The new cases are 244 and 334. We allow different displacement
directions and arbitrarily different speeds. In 244 a single edge
already fails. In 334 we first restrict the geometry on a single
trace, then bound the number of traces in the remaining family.
This last step uses closure of the three edges on **each trace**
being counted. The edges need not close on its approximants.

This is a restriction on where a cut deficit can occur. It leaves
longer returns open and does not settle the whole tiling question.

## 1. Two comparison rules

Use the setting and inputs of [short_returns §§1–3](short_returns.md).
Start outside the earlier marks and their one-step neighborhood,
so the relevant stars have no shut hinges and we can read triangle
turns without parallel edges. All assertions about a single trace
below use only the marked lifted stars and their prescribed equalities
of positions.

At a center let its weak cone consist of the vectors d satisfying

    (p × q)·d ≥ 0

for consecutive unit spokes p,q in positive link order. Orient the
patch either way throughout. We use these rules.

1. **One edge on one trace.** Each center has a nonzero vector in
   its cone. For an edge ij there are unit vectors dᵢ,dⱼ in the
   respective cones and a,b ≥ 0 with a+b=1 such that

       (a dᵢ − b dⱼ)·(j−i) = 0.                              (1)

   Take a lift of this one edge. Compare two disjoint approximants
   tending to the trace, with coherent positive order on the two
   stars, as in [the parallel-edge argument](short_returns.md#2-two-parallel-edges-force-a-shut-hinge).
   Use the [corner estimate](../../hinges.md#1-moving-in-from-a-corner)
   on each center's own displacement, then use the two exact lengths
   divided in the difference-of-squares equation by the sum of the
   displacement norms. Pass to limits of unit directions and ratios.
   This gives (1) even if one ratio vanishes. No compatibility between
   choices for different edges is assumed.
2. **Many closed traces.** Suppose there are unboundedly many distinct
   line-free traces per spatial unit ball with the same marked
   three-edge circuit ABC, rooted at A. Then at some limiting geometry
   there are vectors v at A,B,C in their weak cones with

       max |vᵢ| = 1,    (vᵢ − vⱼ)·(j−i) = 0    on all three edges.   (2)

   To see this, use the uniform boxes in [short_returns §1](short_returns.md#1-uniform-count-for-one-endpoint)
   with mesh tending to zero. For each mesh, some ball has a box
   with more than two such traces. Choose two with distinct root
   scalars by the bounded oscillation step there. The root positions
   differ. Each trace is supplied by flags within that box, with
   coherent order on the fixed lifted region by the line-free
   chart step. Take it large enough to contain the stars and the
   specified edge lifts.

   Order the traces by their approximating flags, swapping if needed.
   For this pair take limits of the corner estimates on actual flags
   **first**, obtaining the same weak estimates on the two traces
   with error bounded by a constant times mesh times the displacement
   norm at that corner. Indeed one may use the first limiting face
   as template and errors at most twice the mesh. Now the three
   displacements are well defined because repeated lifts agree on
   each trace. Divide by their positive maximum. Subtract the squared
   lengths in the two traces and divide by that same maximum.
   Taking a subsequence as mesh tends to zero gives (2), after common translations for compactness. Zeros
   at individual centers and new shut hinges in this final limit
   are allowed.

For a loop that does not lift to a loop, rule 1 alone gives no
license to sum three axial equations around it.

**A test for other loops.** Rule 2 works verbatim for any fixed
finite connected marked graph, rooted on the graph, with consistent
positions for its repeated labels. Include the tested stars and edge
lifts in the finite comparison region. To bound counts it suffices
that at each possible limiting geometry there exist real edge weights
wᵢⱼ = wⱼᵢ such that at every vertex i

    d · Σⱼ wᵢⱼ (j−i) < 0

for every nonzero d in its weak cone, summing over incident edges.
Indeed summing with the vectors of (2) would give a strictly negative
weighted sum of zeros. The weights can depend on the limiting geometry.
For 334 we will use unit weights.

## 2. A three-sector corner forces radial motion

Translate the center to zero. Write its oriented three-sector fan
as b,p,q,c with b·c = 1/2. Put h = √3/2, k = (b × c)/h. No shut
hinge means p ≠ c and q ≠ b. Use the signed half-angle tangent t
of the tip p about the edge to b, measured from c toward k. Write

    C(t) = (1−t²)/(1+t²),           S(t) = 2t/(1+t²),
    p = (1−C(t)) b/2 + C(t) c + h S(t) k,
    q = C(s) b + (1−C(s)) c/2 + h S(s) k.

Then t and s are nonzero and finite, with ts = 2. Indeed the
[rhombus identity](projection.md#1-an-inward-corner-of-three-sectors)
b+q = λ(p+c), λ > 0, gives

    1+C(s) = λ(1−C(t))/2,     (1−C(s))/2 = λ(1+C(t)),
    S(s) = λ S(t).

Either cosine equal to −1 would force the other to equal 1 and
a shut hinge. The first two equations give t²s² = 4 and the last
fixes the sign.

For any d let z = k·d, r_b = b·d, r_c = c·d. Let g₁,g₂,g₃ be the
oriented unit normal products with d in fan order. Write d = x b +
y c + z k, U = h x, V = h y. Then

    g₁ = C(t) z − S(t) V,      g₃ = C(s) z − S(s) U,
    g₂ = z + g₁ + g₃.

The formula for g₂ follows by crossing the rhombus identity with
p and c. Since h r_b = U + V/2 and h r_c = V + U/2, substitution gives

    −4t h r_b = 3z + (t²+1) g₁ + (t²+4) g₃
               = 3g₂ + (t²−2) g₁ + (t²+1) g₃,                (3)
    −(8/3)t h (r_b+r_c) = (t²+2) g₂ + t² g₁ + 2 g₃.        (4)

The three g's determine d since the two sines are nonzero. For a
nonzero weak direction these consequences are strict where indicated.

* The radial product r_b+r_c has sign opposite to t.
* If r_b = 0 then z < 0, for either sign of t.
* If t > 0 and r_b ≥ 0 then z < 0 and t ≤ √2.

For the last two statements z = 0 would force g₁ = g₃ = 0 and
then g₂ = 0. For t > √2 all coefficients in the second line of
(3) are strictly positive.

## 3. The 244 case fails at the edge opposite the two

Let the two-sector tip at A be X. Around B write b,c,e for the
spokes to C,A,X. The triangle BCX has unit edges, as does BCA.
The link has the form

    b, p, q, c, e, q′, p′, b.

Indeed the 533 side has three sectors from C to A, and deleting
the face BAX from the four on the other side leaves three between
X and C. Choose ambient handedness so det(b,c,e) > 0. In the
plane perpendicular to b the azimuths of c and e can be taken
as 0 and δ = arccos(1/3), since all three pairwise products are
1/2. In particular 0 < δ < π/2.

**No nonzero weak direction d at B is perpendicular to b.** Suppose
it were. Apply (3) first to b,p,q,c with d, then to b,p′,q′,e
with **−d** since this second fan is read backwards. The two strict
z signs say sin ψ < 0 and sin(ψ−δ) > 0 for the azimuth ψ of d.
Thus π < ψ < π+δ. In particular d·c and d·e are both negative.

Here is the winding contradiction, including directions on the
boundary of a weak cone. On the unit sphere split the oriented
link by adding cancelling arcs into the three loops

    L = (b,p,q,c,b),    T = (b,c,e,b),    M = (b,e,q′,p′,b).

All arcs are short. Each quadrilateral is strictly convex in an
open hemisphere. For L use the pole b+q, positive on all four
vertices. In the central projection to pole height one the diagonal
segments meet internally by the rhombus identity, and they are
distinct since p,c are the distinct reflected solutions. The same
proof applies to M.

By (4) the parameter at b in the first fan is positive and in the
reversed second fan it is negative. Both L and M therefore run
clockwise viewed from outside the sphere. At b the turn signs are
det(c,b,p) < 0 and det(p′,b,e) < 0 respectively. The closing arc
of L and the added arc of M also satisfy the weak inequalities
against d, strictly, by the two z signs. Thus **−d/|d| belongs to
both closed spherical quadrilaterals**. Indeed for a clockwise
convex polygon all oriented edge normals face out. Its inward
half-spaces cut out its positive cone, as is seen in the bounded
convex chart or [short_returns §2](short_returns.md#2-two-parallel-edges-force-a-shut-hinge).

Move this common point slightly towards b along the short great
circle. The new point y is interior to both polygons. In either
one the only boundary segments through b go to spokes of product
1/2 with b, so neither contains the original point of product zero.
The antipode −y is outside both by the hemisphere condition.
Both y and −y miss the filled T since T has product at least 1/2
with b and the move is small. The azimuth winding of the link
around the axis y is therefore of magnitude two, by addition on
the three loops. It is stable on nearby links since neither pole
lies on any arc. This contradicts the simple spherical links of
the approximants, which have winding of magnitude at most one by
the Jordan curve theorem.

Consequently all nonzero weak directions at B have the same strict
axial sign by convexity. The cone contains no line by §2. Reflection
in the perpendicular bisector plane of BC maps the B star to the
C star with link order reversed. It fixes A,X and the two tips
across BC. For each remaining spoke the reflected position is forced
by the three unit distances. For example the tip at q is a common
unit neighbor of B, the tip at p, and A. One solution is C, which
would give a shut hinge. The other is unique, and the same argument
applies at C. The three centers are noncollinear since they lie on
a unit sphere and are distinct.

Reflection and reversal cancel in the normal transformation, so
the weak cone at C has the same strict sign **toward B** as the
one at B toward C. This contradicts (1) even if one ratio vanishes.

## 4. The 334 case on one trace

Take three sectors at A and B and four at C on the front side,
called positive in the cyclic order ABC. In particular at A read
from B to C, at B from C to A and at C from A to B. Use k normal
to ABC in that orientation. Use the same tip parametrization on
each edge, from the opposite rim vertex toward k. A tip has the
same parameter viewed from either end of an edge.

The front parameter at AB is t. Reflect the geometry if necessary
so t > 0. Reflection preserves the comparison rules by negating
the reflected directions. The parameters at AC and BC are both
s = 2/t by the two threes. At B the AB spoke is the *last* one
in its fan. Reversing the fan and also reversing the cross-product
convention keeps k and all the normal products unchanged, so (3)
holds at both ends for the products toward the other end of AB.

If t > √2 both products would be strictly negative on nonzero weak
directions. Rule 1 excludes this. Thus t ≤ √2 and s ≥ √2. Moreover
at one of A,B a nonzero weak direction has product ≥ 0 toward the
other, again by (1). Name this vertex A, allowing the same reversal
of conventions. By (3) its z is strictly negative.

The back has three sectors at C. Write u,v for its tip parameters
on CA,CB respectively, still toward k. They satisfy uv = 2 and
u,v are finite and nonzero. We show **both are negative**.

### The same side of the plane is impossible

Suppose u,v > 0. At either end of CA let Y be the component of a
weak direction along the in-plane perpendicular to CA pointing
toward B. The front and back comparisons there give

    cot(u) z ≤ Y ≤ cot(s) z,       cot(w) := C(w)/S(w).

Here cot(w) denotes the cotangent of the angle with half-angle
parameter w. This function decreases strictly for w > 0.
As z < 0 is possible at A, we have u ≤ s. Equality is a shut
hinge at CA. Hence u < s, so **every** weak direction at C has
z ≤ 0.

Take a nonzero one at C by rule 1. Let x be its horizontal component
toward the midpoint of AB. The two in-plane inward perpendiculars
to CA and CB sum to the unit vector along this median. Thus the
back comparisons at the two edges give

    x ≥ (cot(u)+cot(v)) z = −(u+v) z/4 ≥ −z/√2.              (5)

In fact z < 0. If z = 0 both edge components are squeezed to zero
by the front and back comparisons and the direction vanishes.

Use right-handed coordinates at C with the median as x-axis and
k as z-axis. The spokes to A,B are (h,∓1/2,0). The front four
sectors have link A,L,W,R,B where the tips on CA,CB are

    L,R = (h/(1+s²), ∓ℓ/2, 2hs/(1+s²)),    ℓ = (2s²−1)/(1+s²).

In particular ℓ = |L−R|. This formula for the front tips uses
only s ≥ √2 and applies for either sign of u,v. Thus 1 ≤ ℓ ≤ √3.
The upper bound holds since L,R are unit neighbors of both C
and W and the common circle has diameter √3.
The middle spoke W is on the bisector, say (m,0,n). We have

    m²+n² = 1,     m+2sn = (1+s²)/(2h).

In particular n > 0 since m ≤ 1 and the right side exceeds 1.
Viewing the second equation as a quadratic in s gives

    0 ≤ (s−2hn)² = 2 + √3 m − 3m² = (2−√3 m)(√3 m+1).

It follows that m ≥ −1/√3 and −m/n ≤ 1/√2, with equality in
the ratio only for s = √2. The sum L × W + W × R equals
ℓ(−n,0,m), so the middle two front comparisons require

    x ≤ (m/n) z ≤ −z/√2.

Equality throughout this and (5) would require s = √2 and
u = v = √2, a shut hinge. This proves the assertion about signs.

## 5. Uniform count through the remaining limits

Suppose the 334 family outside the earlier marks had unbounded
counts per unit ball. Apply rule 2 with fixed choices of the
turns, orientation and handedness after passing to a subfamily.
In this limit the front parameter s stays in a compact interval
inside (0,∞). Indeed ℓ ≤ √3 gives

    2 ≤ s² ≤ (1+√3)/(2−√3).

Thus t = 2/s stays finite and positive too. At A and B formula
(4) still implies a **strictly negative** product with the sum
of the two outgoing rim edges at each nonzero velocity.

At C we have the same conclusion whenever its velocity is nonzero.

* If both back parameters have finite nonzero limits on a subsequence,
  apply (4) with the fan in front order and with the negated
  velocity, since this is the back fan. The parameter is negative,
  giving exactly the asserted sign for the original velocity.
* Otherwise pass to a subsequence with one tending to zero and the
  other to negative infinity. The back end normals tend to opposite
  verticals, forcing z = 0. The two front edge comparisons with
  S(s) > 0 now give nonpositive products with both in-plane inward
  perpendiculars used in (5). At least one is strictly negative
  unless the velocity vanishes. Their sum is the median direction,
  a positive multiple of the sum of outgoing rim edges.

Other possible new degeneracies in the limit play no role. Now sum
the three edge equations (2) in the form

    0 = Σᵢ vᵢ · Σⱼ≠ᵢ (j−i),      i,j in {A,B,C}.

Every nonzero contribution is negative, and the normalization
ensures at least one. This contradiction proves the uniform count.
It avoids a lower bound on speeds or on the opening of the back fan.

## 6. Consequence and replay

Keep the old marks F of [short_returns §5](short_returns.md#5-keeping-the-cut-deficit-away-from-short-returns)
and add every vertex of a nonfacial three-edge circuit.
Those within one step of F already have the earlier bound with
distance increased by one. For the others, §§2–3 there leave only
244 and 334. Section 3 here excludes 244 and §5 bounds the number
of full marked traces with 334, uniformly per spatial unit ball.
The same count applies rooted at any of the three vertices by a
bounded change of flag. The required lift choices all fit in
a fixed finite ball. Either endpoint of an ordered gap suffices.

Consequently the rerooting cost at distance k is still

    O((1+k)³ ((3+√5)/2)ᵏ).

Use exactly the earlier deletion after selection, retaining the
full cut. In particular every fixed distance remains available at
D = 0, and at D > 0 the same linear buffer and lower exponential
rate hold. No claim is made that any individual quotient has to
supply short loops.

Run `python3 -BS searches/07/motion.py` from `seven/lab/forever/screw`.
It checks polynomial identities in the fan and median computations.
The cone, winding, compactness and counting steps are proofs to audit.

**Next question.** A shortest remaining nonfacial circuit can have
four edges. The radial sum used here is special to the equilateral
triangle. For a quadrilateral, can the two diagonals vary freely
once the four link intervals and their weak cones are specified?
