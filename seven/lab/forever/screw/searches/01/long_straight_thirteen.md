# The sharp sum across a marked edge is thirteen

31 December 2026 · Proof draft for audit · [Enumeration and equality example](long_straight_thirteen.py) · [Classification at one vertex](long_straight_types.md)

**Theorem.** In an injective unit placement of the two closed stars of adjacent vertices U,V in the simply connected {3,7} tiling, let A,B be the two vertices opposite UV. Let c(U) count the pairs of neighbors of U farther apart than one, and likewise for V. Then

    |A−B| > 1    implies    c(U) + c(V) ≥ 13.

Equality is attainable. Only the two stars are required. In particular all 37 cases left in the [orientation calculation](long_straight_words.md) are impossible. The proof uses the classification at one vertex and does not need the two-star orientation solver.

## 1. Which triangles to compare

The stars have only U,V,A,B in common. This follows for example in the regular hyperbolic model, where the two circles of one edge length about U,V have only the two intersections A,B. Put U at the origin and V on the positive unit axis. Each ray in U's link ends at a point (x,p) with axial coordinate x and transverse vector p in a Euclidean plane. At V use the reverse axis pointing to U, with the **same** transverse plane. At either end a point is within one of the other center exactly when x ≥ 1/2.

Label the link at either end in the order 0,1,2,3,4,5,6 with the other center labeled 0, A labeled 1, B labeled 6. Call a pair short if its distance is at most one and long otherwise. Write ij for a link pair. The opposite points A,B have axial coordinate 1/2 and transverse radius √3/2. Take their azimuths to be 0 and φ along the smaller sector. The marked hypothesis says

    ω < φ ≤ π,    where ω = arccos(1/3).

Indeed the squared distance AB is (3/2)(1−cos φ).

Here are three sufficient conditions for selecting a triangle, given by the two link vertices to join to its center.

| Selected edge | Short | Long | Extra condition |
|---|---|---|---|
| 12 | 02,26 | | |
| 56 | 05,15 | | |
| 34 | 26,15,03,04,13,46 | 02,05,14,36 | At least one of 24 and 35 is short |

**Claim.** These conditions cannot hold at both ends of a marked edge, even if the selections differ.

For the theorem, the [single-star bound](long_straight_six.md) gives at least six long chords at each vertex. If both counts are six, rotate and reverse each of the three lists in the [sharp classification](long_straight_types.md), keeping 16 long. Of fourteen distinct labeled lists, five allow 12 alone, five allow 56 alone, two allow both and the remaining two allow 34. Thus the claim suffices. The [replay](long_straight_thirteen.py) checks this enumeration and verifies the existing exact seven-plus-six example, whose opposite distance is 511/500. The following argument proves the claim.

## 2. The projection of a selected triangle covers the bisector

At U, denote by α the unsigned azimuth difference of 2 from A. Since 2 is unit distance from A, if its axial coordinate is z then

    cos α = √((1−z)/(3(1+z))).

This follows by taking the dot product with A. The point cannot be on the axis, since V is already a distinct neighbor and −V is too far from A. When 26 is short, 2 is at least as close to B as to A. Therefore its azimuth is +α with φ/2 ≤ α < π/2. In particular φ < π. The same reasoning from B applies to 5 when 15 is short.

For selection 12, z ≥ 1/2. The spherical link arc 12 stays in the closed cap about 0, by geodesic convexity. If α ≥ φ, it meets the arc from 0 to B, since that arc covers the entire radial direction at azimuth φ in the cap. This violates simplicity of the link. Hence the projected interval is [0,α] with φ/2 ≤ α < φ. Selection 56 gives the reflected conclusion.

For selection 34 let α and β be the azimuth differences of 2 from A and 5 from B. The long chords 02,05 give

    φ/2 ≤ α,β < ω,     φ < 2ω.

Let γ be the azimuth of 3 and δ that of 4. We prove

    0 < γ < φ/2 < δ < φ.

Since 3 is within one of both V and A, its transverse dot product with A's transverse vector is positive. Indeed the full dot product is at least 1/2, and the axial contribution is strictly smaller. Choose −π/2 < γ < π/2. Similarly choose −π/2 < δ−φ < π/2.

Use [Fact 2](long_straight_six.md) on the disjoint unit arcs 10 and 34, then 34 and 06. The required short chords are respectively 13,03,04 and 03,04,46. Thus the determinants of the link triples 013,034,046 have the same strict sign, so

    sin γ,   sin(δ−γ),   sin(φ−δ)

have the same strict sign. If negative, γ < 0 and δ > φ, hence δ−γ > π. But one of 2 and 5 is within one of **both** 3 and 4, by the extra condition and the rim edges. That point has axial coordinate less than 1/2 and azimuth t in (0,φ) with t and φ−t both below π/2. Its transverse dot products with 3 and 4 are positive. In the chosen ranges both |γ−t| and |δ−t| are less than π, so they are each less than π/2. This contradicts δ−γ > π.

The signs are therefore positive. Now γ > 0 and δ < φ. Since 3 is closer to A than to B and 4 closer to B than to A, comparison of their transverse dot products gives γ < φ/2 < δ. Here φ > ω > π/3 and the chosen azimuth ranges ensure the comparisons are on the intended side of the bisector. More explicitly, cos γ − cos(φ−γ) has the sign of sin(φ/2−γ), and the analogous identity applies to δ.

In all three selections the endpoints of the projected edge have axial coordinate at least 1/2 and the azimuth interval contains φ/2. Its width Ω is less than π. The segment between the projected endpoints has positive radius and meets each radial direction of its interval exactly once.

## 3. Avoiding collision requires strict nesting

If both selections are 12, the two triangles share A. Their other tips lie strictly on the same side of the plane AUV as B. This is impossible by Fact 2 at A on the two disjoint link arcs from those tips to U and V respectively. Both tips are within one of the opposite center. The same applies to two selections 56. In every other case the selected triangles are vertex-disjoint.

In a radial half-plane at any common azimuth, the two triangles cut out segments from (0,0) to (x,r) and from (1,0) to (1−y,s), using axial coordinate and transverse radius. Here x,y ≥ 1/2 and 0 < r,s ≤ √3/2. The segments meet exactly if

    min(r,s) (x/r + y/s) ≥ 1.

Equal radii therefore give a collision. At an endpoint of the first interval, x²+r² = 1. If r ≤ s there, then

    (1−x)/r = r/(1+x) ≤ 1/√3 ≤ y/s,

also giving a collision. Thus when an endpoint of the first interval is in the second, the first radius must be strictly larger. The converse holds on exchanging triangles. Both intervals contain the bisector. A shared endpoint is impossible, and in a partial overlap the radius difference must change sign. Continuity forces a collision. Only strict containment of one interval in the other remains.

## 4. The outer interval cannot accommodate the inner one

Call the containing triangle the outer one and use its center as U. Write its two rim endpoints as (x,p),(y,q). The transverse vectors are independent. Define w by

    w·p = 1−x,     w·q = 1−y.

At an inner endpoint (z,b) measured from V toward U, the inner radius is strictly larger by Section 3. The no-collision condition gives

    z < w·b.

Indeed along this common direction the outer rim point (X,r e) satisfies 1−X = r w·e by interpolation, and b = |b|e. Absence of intersection requires X + r z/|b| < 1.

The unit lengths of both outer rays and their joining edge give p·q = 1/2−xy. Solving the two-by-two Gram system yields

    |w|² = 1 / ((1+x)(1+y) sin² Ω).

The numerator before cancellation is (1−x)(1−y), and the Gram determinant is (1−x²)(1−y²) sin² Ω. Also Ω ≥ ω since

    cos Ω = (1/2−xy) / √((1−x²)(1−y²))

decreases in either argument on [1/2,1), attaining 1/3 at x=y=1/2.

If Ω ≤ π/2, the denominator of |w|² is at least (9/4)(8/9) = 2. For π/2 < Ω ≤ 2π/3 we have xy > 1/2 and hence (1+x)(1+y) > 3/2+√2, while sin² Ω ≥ 3/4. Again |w|² ≤ 1/2. Thus each inner endpoint would have z ≥ 1/2 and transverse component along the unit direction of w strictly greater than 1/√2. The midpoint of the two unit rays would have squared norm greater than 1/4+1/2 = 3/4. This is impossible for a unit joining edge.

It remains to consider Ω > 2π/3. Only 34 can give such a wide outer interval. It is strictly inside (0,φ), so the inner interval also has to be 34. Since Ω < φ < 2ω and cos(2ω) = −7/9, we have sin² Ω > 32/81. Together with (1+x)(1+y) > 3/2+√2 this gives |w| < 1. Consequently each inner endpoint satisfies z < |b| and therefore z < 1/√2. The inner width is then **less than π/2**, by the dot product formula for its two rays.

Apply Section 2 to the inner star. Its point 2 has axial coordinate t with 0 < t < 1/2, since π/3 < φ/2 ≤ α < ω. Its point 3 has axial coordinate z in [1/2,1/√2). The azimuth difference is Δ = α−γ > 0. The edge 23 is unit, so

    cos Δ / cos α = √3 (1/2−tz) / ((1−t) √(1−z²)) ≤ √(3/2).

But cos(α−π/12)/cos α is greater than or equal to √2 for α ≥ π/3, by the addition formula. Thus Δ > α−π/12, giving γ < π/12. The reflected argument at 5 and 4 gives φ−δ < π/12. The inner width δ−γ is greater than φ−π/6 > π/2, the final contradiction.

## Replay and scope

```sh
python3 -BS long_straight_thirteen.py
```

The enumeration reports 105 excluded unordered labeled pairs, or 56 after simultaneous reversal. The geometry above treats all of them together, including equality in the short-chord conditions. The argument is local. It leaves the unmarked edges of the [infinite six-chord paths](long_straight_cover.md) untouched and does not decide existence of the full surface.
