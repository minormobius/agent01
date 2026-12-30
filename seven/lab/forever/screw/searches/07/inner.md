# Seven 07 · One layer can complete the inner ring

30 December 2026 · Draft for independent review ·
[Exact checker](inner.py) · [Base chain](fourchain.md) · [Comparison rules](motion.md)

The four-edge loops of [fourchain](fourchain.md) have a 3333 band.
The odd circuit already has full stars. What happens if we also
complete the four even vertices on the other rim?

* **A single copy works.** All four stars can be completed at once
  on every annulus, keeping the entire exact chain and all bridges
  fixed. The resulting periodic surface is embedded in three-space.
* **Layers fail already at 0.** Even allowing a different velocity at
  every vertex, no completion at 0 admits the nonzero weak comparison
  field specified below. The exclusion covers a box of refits, a
  lifted path without any velocity identifications, and limits with
  the seven spoke hinges at 0 open.

In particular, two disjoint embedded patches cannot converge to the
same such completed patch. This strengthens the common projection
obstruction of [fourchain §6](fourchain.md#6-the-next-inner-corner-fails-in-every-projection).
The old band is restricted to a neighborhood of that example.
Other 3333 shapes and limits with a shut hinge at 0 remain open.

Run both checks from this directory with Python 3.10 or later.

    python3 -BS fourchain.py
    python3 -BS inner.py

## 1. Adding the ring in space

Keep the 19 old vertices per period, with the same translation and
the same bridge to the next period. With j modulo four, put
Eⱼ = 2j, Pⱼ = 19+j and Wⱼ = 23+j. Add the oriented faces

    (Eⱼ,Eⱼ₊₁,Pⱼ),   (Eⱼ,Pⱼ,Wⱼ),   (Eⱼ,Wⱼ,Pⱼ₋₁).

These 12 faces insert an annular collar. The old even links close
to seven-cycles. The new boundary alternates P and W, with three
and two incident faces respectively. The checker traverses the links.
This leaves the holes and their fundamental group intact.

To find the shape, sample P on the four circles of unit neighbors
of the rim edges, discarding triangles that meet the old patch
improperly. For each surviving choice test the two sphere-intersection
choices of W at each corner and check the faces together. Only the
eight triples in `EXTRA`, divided by 10¹⁵, are needed for verification.

Fix **any** exact periodic realization from fourchain §2 within its
10⁻⁹ coordinate bound. Use half the squared length minus 1/2 on
each of the 20 new edges. At the listed coordinates the residual
is below 10⁻¹³ and the derivative in the 24 new coordinates has a
right inverse D of maximum row sum at most 12. The linear term b
from correcting the old vertices is bounded by 2·10⁻⁹ since each
new edge has at most one old end and its listed difference has
absolute sum below two. In the box of radius r = 10⁻⁷ for the new
corrections u, the quadratic terms Q, including the old corrections,
have norm at most 6r². Thus

    u ↦ −D (residual + b + Q(u))

maps that closed box into itself. A fixed point solves the equations.
Repeat it by translation.

For each pair involving a new face in one period, compare within
the period and with both neighbors. Further periods are disjoint
by the y range (−1,4) and period increment greater than four.
For faces sharing an edge, check that the two tips stay distinct.
Two equilateral triangles on the same edge can meet beyond that
edge only if their tips coincide. For every other pair f,g find
an integer normal h with

    h·(Xᵢ−Xⱼ) > 2r ‖h‖₁      for i in f, j in g, i ≠ j

at the listed positions. The strict signs survive correction.
A pair of barycentric combinations can then coincide only at a
shared vertex, by taking products of their weights. The checker
sums supporting cross products to find h and verifies the final
inequalities directly. All 1,254 comparisons pass. Old pairs were
checked in fourchain §2. Local finiteness follows from the translation.

## 2. What a second layer would require

Use eleven successive labelled occurrences Xᵢ for −5 ≤ i ≤ 5.
The nine old faces Fᵢ have vertices i,i+1,i+2 in that order for i
even and reversed for i odd. Index the listed positions modulo eight
only to define the reference coordinates. Subtract vertex 0, then
rotate horizontally by the matrix

    [ c  −s ]      c = (1−t²)/(1+t²),   s = 2t/(1+t²),
    [ s   c ]      t = 0.505819933.

Require X₀ = 0 and every coordinate of each Xᵢ within δ = 10⁻⁷ of
its reference in this frame. The exact old realization lies inside
this box since translating and rotating its coordinate errors costs
less than 4·10⁻⁹. Repeated labels may vary independently. Add four
faces at 0 in positive order with successive spokes

    X₂, P, W, Q, X₋₂.

Here P,W,Q are entirely free. All faces must be unit equilateral.
Allow any limit of embedded placements of this finite patch, with
no shut hinge at a spoke from 0, meaning that the two tips opposite
that spoke are distinct. This includes embedded placements themselves.
The argument also applies with the old band closed modulo eight by
using its links locally. In that case the segment 0W and face 345
still have no common vertex.

Write Nᵢ for the oriented cross product of the two sides of Fᵢ at
its first vertex. On J = {−3,…,3} seek velocities vⱼ, not all zero,
satisfying

    Nᵢ·vⱼ ≥ 0                      j in J, j−2 ≤ i ≤ j,
    (Xᵢ−Xⱼ)·(vᵢ−vⱼ) = 0            i,j in J, 1 ≤ j−i ≤ 2,
    (S × T)·v₀ ≥ 0                 successive new pairs S,T above.

**Claim.** No such field exists. No velocity is tested at any of the
new vertices or at the four end occurrences outside J.

To see why this suffices, take two disjoint embedded unit copies
converging to the same limit as above. On old faces the oriented
normals have positive vertical component throughout the box by
fourchain §2 and the normal error bound below. Adjacent old faces
therefore cannot be shut. The [transverse disk argument](../../triples.md#1-three-local-facts)
propagates the same order over all the faces, after interchanging
copies if needed. Normalize corresponding displacements by their
maximum coordinate magnitude on J, which is positive. Pass to a
subsequence. The difference of squared lengths gives the eleven
equalities. The [corner estimate](../../hinges.md#1-moving-in-from-a-corner)
gives the weak inequalities. Its error is bounded by a constant times
the convergence error times the displacement magnitude at the tested
corner. This permits arbitrary ratios of speeds, even outside J.
The normalized limit is nonzero.

Consequently for each fixed positive lower bound on the seven
opposite-tip separations, there is a positive lower bound on the
maximum corresponding vertex distance between disjoint copies in
the stated frame and box. Otherwise compactness gives the forbidden
pair of sequences. Equivalently, only boundedly many pairwise
disjoint patches with this clearance fit there, by finite packing
of their coordinate tuples. The bound on δ concerns the **old**
geometry. The compactness argument gives no numerical pair distance.

## 3. Confining the velocity at 0

Normalize the field to maximum absolute coordinate one. At each j
the three old comparisons have a 3 by 3 matrix of normals. At the
listed positions all seven inverse maximum row sums are below 5.5.
Each normal changes in absolute sum by at most 30δ. Indeed each side
changes in Euclidean norm by at most 2√3 δ and starts shorter than
1.001. Expand the cross product and multiply by √3 to pass to
absolute sum. Each bar row changes by at most 12δ in absolute sum.
The inverse norms therefore stay below 6 by the geometric series.
Some old comparison is at least 1/6.

Use six linear combinations of the 21 old comparison rows and
11 bar rows. At the listed positions their targets, supported
only on v₀, are

    (1,0,.045), (−1,0,.040), (0,±1,.040), (−1,±1,.040).

In [inner.py](inner.py), `dual` checks the rows of `WEIGHTS` divided
by 10¹⁰ against these targets by rational arithmetic. They were
found by linear programming with positive lower bounds on the
comparison coefficients. Each combination has absolute coefficient
sum below six, comparison coefficients at least 0.00019 and row
error in absolute sum below 10⁻⁷. Thus each target evaluates to
at least

    0.00019/6 − 10⁻⁷ − 6·30δ > 0.

The first two force a positive vertical component. Rescale v₀
to d = (a,b,1). We get

    −.045 < a < .040,    |b| < .040,    a ± b < .040.          (1)

No equation was summed across an unlifted closing edge.

## 4. The two tips beside the rim

Let A = X₁, U = X₂, B = X₃, C = X₄. Write

    m = A−U/2,    n = U × m,
    P = U/2 + m cos θ + n sin θ.

The two perpendicular vectors m,n both have length √3/2. Since
the hinge on 0U is open, 0 < θ < 2π. Put t = −cot(θ/2), increasing
from −∞ to +∞. Thus

    cos θ = (t²−1)/(1+t²),    sin θ = −2t/(1+t²).

The old and new comparisons on 0U and the bounds in (1) give

    −.068 < n·d ≤ 0,     m·d > .68,
    (t²−1) n·d + 2t m·d ≥ 0.

Indeed the old normal is −n and the new one is U × P. These
inequalities exclude t ≤ −1 and also −1 ≤ t ≤ −1/16 since
2·.68/16 > .068.

**The other bound comes from the link at U.** In the unit sphere
of directions there, take −U as pole. The old arcs go from A−U
to L = B−U to K = C−U. The pole products are 1/2, greater than
.86 and greater than .61, respectively. Both short arcs therefore
lie strictly inside the cap of radius π/3 except at the first
endpoint, by normalizing positive convex combinations.

Measure azimuth using products with (m,n). It starts at zero,
then travels clockwise through quadrant IV at L and into quadrant
III at K. Indeed

    m·L > 0,    n·L < 0,    m·K < −.68,    −.053 < n·K < 0.

Neither arc passes through the pole and azimuth varies strictly
on both, by taking the planar projections of the same positive
combinations. At t = 1/20 the angle θ lies in quadrant III with
sine/cosine ratio 40/399 > .053/.68. Thus for every finite
t ≥ 1/20 the azimuth θ lies strictly inside the swept interval,
read modulo 2π. The new short arc from −U to P−U goes radially
out to radius π/3 at exactly that azimuth. It must cross the old
arcs. This persists in nearby links, including when the crossing
is at L, because the old path passes from one side of the radial
arc to the other in its interior. This contradicts simplicity of
the approximating links. Hence

    −1/16 < t < 1/20.

On this interval use the numerator

    (1+t²) P = U−A − 2tn + t²A.

Bounding the linear term at both endpoints and using 0 ≤ t² ≤ 1/256
gives Pₓ + Pᵧ < −.05, |Pₓ|, |Pᵧ| < .115 and P_z < 0. In particular
|P_h| < .17 for the horizontal part and P_z < −.98 by unit length.
The replay checks an upper bound of −.05·257/256 on the sum
of the first two numerator entries since 1+t² ≤ 257/256.

All coordinate-dependent scalar tests in `side` use 100δ slack
at the listed geometry. This covers coordinate errors, dot and
triple products and the displayed linear combinations. For example
m changes by at most 1.5δ per coordinate, U by δ and L,K by
2δ. In n = U × A each entry changes by less than 5δ. Components
in these products have magnitude below two, so direct product
expansion stays within the slack.

Project along d by the linear map

    π(X) = (Xₓ−aX_z, Xᵧ−bX_z).

Then det(π(S),π(T)) = (S × T)·d. Write u,p,w,q,v for the projections
of U,P,W,Q,X₋₂. We have uₓ > uᵧ > 0, and π(A) has positive first
coordinate. By (1), pₓ+pᵧ < −.01. Also det(u,p) ≥ 0. Together
these imply pₓ < −|pᵧ|. Indeed pᵧ ≥ (uᵧ/uₓ)pₓ, first forcing
pₓ < 0 and then pᵧ > pₓ.

Apply the same argument to the other side, reversing the indices
and reflecting y. These two reversals preserve the signs of the
comparisons. The replay checks this side separately, with no
symmetry assumption on the perturbed points. Thus qₓ < −|qᵧ|,
while vₓ > −vᵧ > 0 and π(X₋₁) has positive first coordinate.

## 5. Why the middle spoke must point left

Since P·W = 1/2, the bounds on P give −.70 < W_z < −.30 and
|W_h| > .714. By (1), |(a,b)| < .061, so w is nonzero. All seven
projected spokes are now nonzero.

Read the projected link at 0 in order

    u, p, w, q, v, π(X₋₁), π(X₁), u.

Every successive determinant is nonnegative. Take the angle
increments in [0,π], assigning +π to a pair of opposite projected
rays. Their sum is a positive multiple of 2π since u and v are
distinct directions. We show that the sum is **exactly 2π**,
even in the presence of weak equalities.

Only the four new pairs may have opposite rays. Two consecutive
pairs cannot both do so. In that event the three unit spokes
S,T,R lie in a plane containing d. The neighbors S,R make angles
π/3 with T and are distinct by the open hinge. Thus S+R = T,
impossible after projecting both onto the ray opposite π(T).

If two separated opposite pairs use the same projected line, then
p and q lie on it in the same direction by the left cone bounds.
For the first and fourth pairs this makes u,v collinear. For the
first and third, or second and fourth, it makes both pairs at w
opposite, already excluded. Thus at most two such pairs occur,
and if two occur their spatial cross products are independent.
Indeed the planes through d project to different lines.

Perturb d arbitrarily little to make the products with those one
or two cross products positive, keeping its last coordinate one.
This is possible by independence in the plane perpendicular to d,
followed by rescaling. The spherical link now avoids both poles.
For a simple link the absolute winding number about the axis is
at most one, by the Jordan curve theorem on the twice punctured
sphere. The same bound holds at a limit of simple links for this
fixed perturbed axis, by uniform convergence away from the poles.
Each short spherical arc projects in direction like the chord
between its endpoints, by positive combinations. As the perturbation
vanishes, the signed increments on the formerly opposite pairs
tend to +π, and all others tend continuously to their assigned
increments. This proves the sum assertion.

It follows that w lies on the arc from p to q within the cone
x < −|y|. Indeed the complementary route traverses u and v, which
already occur in the other part of this single nondecreasing turn.
This also treats p and q on the same ray. Consequently

    Wₓ ≤ −(.714−.70·.061)/√2 + .70·.045 < −.44.

## 6. A forced intersection away from the corner

The segment 0W now crosses the interior of the **old face 345**.
To check this, use all eight corners of the box

    [−1,−.44] × [−1,1] × [−.70,−.30].

Write D = det(X₃,X₄,X₅) with columns in this order. Replace each
column in turn by W to get the three Cramer numerators. At each box
corner D and all numerators are positive, and the numerators sum
to more than D. All margins exceed 100δ at the listed positions.
Each determinant changes by at most 18δ by telescoping its six
products of three entries bounded by one. The comparisons therefore
survive the refit, and hold throughout the box by affinity in W.

Thus W is a linear combination of those three vertices with positive
coefficients summing to more than one. Dividing by their sum gives
a point interior to both the segment and the triangle. The crossing
is transverse since D is nonzero and the coefficient sum is positive.
It persists under small perturbation, contradicting even a limit of
embedded patches. This proves the claim.

The obstruction uses only nine consecutive old faces and one new
fan. The outside stars, bridges and the particular choice of new
points in §1 play no role in the exclusion.
