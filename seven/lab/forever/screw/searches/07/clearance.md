# Seven 07 · A fourth power of hinge clearance suffices

30 December 2026 · Quantitative proof draft for [lift §§4–5](lift.md#4-a-finite-exclusion-for-approximate-returns)

For both 244 and 334 the two disjoint copies in §1 cannot exist
when the tolerance for repeated labels and for matching copies is

    ε = 10⁻⁴⁰ ρ⁴,         0 < ρ ≤ 1.

Here ρ bounds the **distance between the opposite tips** at each
tested hinge from below. The constant is conservative. The exponent
is an upper bound on what is needed. The elementary packing
estimate of lift §5 becomes O(ρ⁻²⁴⁰) for actual flags. With the
local order input we get **O(ρ⁻⁴)** and a summable bound across
all clearance scales in §7. This says nothing at ρ = 0.

## 1. Setup and comparison errors

Use four full stars on a lifted path A,B,C,A′ around the indicated
triangle as in [lift §4](lift.md#4-a-finite-exclusion-for-approximate-returns).
Suppose two disjoint embedded unit patches P,Q satisfy the following.

* On P the two tips across each spoke of the four stars have
  separation at least ρ.
* On P all occurrences of each prescribed triangle and star label
  are within ε of one another. This includes matching the A and A′
  stars. Occurrences are allowed to differ in the domain.
* Corresponding vertices of P and Q are within ε.

All tip matches on both sides of the triangle are as in lift §4.
We will use the error budget

    E = 10⁹ ε/ρ ≤ 10⁻³⁰ ρ³.

**Coherent order.** Each face comparison has a constant sign over
the common projected interior in the P face plane by convexity and
disjointness. At a shared edge take the plane perpendicular to the
P edge at its midpoint and the disk of radius 1/8 there. P gives
two rays, with unit directions separated by at least ρ since the
tip altitude h = √3/2 is below one. On either ray take the point
at radius 1/16. The corresponding point of Q at equal barycentrics
is within ε. Sliding along the Q edge direction by at most 2ε
puts it in the disk plane, still interior to its face. Its
projection on the P face is interior as well.

These two points of Q are joined in the disk via the Q edge
intersection, by straight segments within the two faces. The path
misses the P rays. Within 3ε of each chosen ray point the other
ray is absent, since 6ε < ρ/16. The two oriented face signs thus
agree by the two sectors of the disk, as in [the transverse arc
test](../../triples.md#1-three-local-facts). This propagates through
all tested stars. Choose the common sign positive by negating all
displacements if necessary.

Write the signed displacement at i as Mᵢ dᵢ with Mᵢ > 0 and
|dᵢ| = 1. For each P face incident at i its oriented unit normal
has product at least −10ε with dᵢ. Indeed move a fraction 8Mᵢ
toward the centroid. The P clearance is at least 8Mᵢ h/3 and
the displacement at equal barycentrics is at most Mᵢ + 8Mᵢ ε.
The Q point projects inside P, giving the bound after division
by (1−8Mᵢ)Mᵢ. For a tested edge the signed displacement difference
is perpendicular to the sum of the two unit edge vectors.

## 2. Correct the three-sector fans

Use [motion §2](motion.md#2-a-three-sector-corner-forces-radial-motion)
with spokes b,p,q,c and parameters t,s. We will have *exact* fans
at a cost of less than E/100 per spoke. We correct geometry only.
The dᵢ and Mᵢ stay attached to their individual occurrences.

Keep BC fixed. Place A on its exact circle of unit neighbors.
For 244 place the shared tip X on this circle too and adjust it
to make AX unit. The errors from P are at most 500ε including
the other occurrences. Here are details on the allowances.

* If the distances to the ends of a unit edge differ from one by
  at most δ ≤ 1/1000, projection onto its circle of unit neighbors
  costs at most 8δ. The axial shift from the midpoint is at most
  2.01δ by subtraction of squares. The squared radial length
  differs from 3/4 by at most 4.1δ. This proves the bound.
* Take the occurrences of A,X next to B. They each miss the
  required distances by at most ε. After projection the distance
  AX differs from one by at most 18ε. Its central angle can be
  adjusted by at most 100ε by the chord formula 2h sin(θ/2)
  near the minor angle arccos(1/3).

For 334 project the front tip on AB and the other front tips on
AC,BC to their respective circles. Also project the two back tips
at C. For 244 the two tips on BC are already exact. Project the
other fan tips around B,C to the circles over their other rim
edges, using the triangle ABC or XBC as appropriate. At this
stage every corrected vertex differs by at most 10⁴ ε from any
of its occurrences, by the circle bound with δ ≤ 502ε.

In each three-sector fan b,p,q,c the only remaining error is
|p·q−1/2| ≤ 5·10⁴ ε, by the distance pq. Keep p, correcting q.
At the two front threes of 334 always keep the shared AB tip.
At the back three keep the CA tip. In 244 always keep the tip
on BC. These choices require no conflicting corrections.

Let α,β be the signed half angles of p,q from the opposite rim
vertices toward k = (b × c)/h, with cosines C(t),C(s) in
motion §2 referring to the **full** angles. For either order of
the fan one can choose the corresponding handedness for k.
Before correction we have the identity

    p·q−1/2 = (p−c)·(q−b)
            = 4h² sin α sin β (cos α cos β − sin α sin β/2).

Indeed the inward in-plane perpendiculars to b and c have product
−1/2. The absolute prefactor is |p−c| |q−b|. Each length is at
least ρ/2 by hinge clearance. Thus the parenthesis has magnitude
at most 2·10⁵ ε/ρ². At least one half-angle sine has magnitude
≥ 1/2, since otherwise the parenthesis exceeds 5/8 in magnitude.
The prefactor is therefore at least hρ/2 and the parenthesis
has magnitude at most 2·10⁵ ε/ρ.

As a function of β this last expression in parentheses is a
sinusoid of amplitude at least 1/2. Move β to its nearest zero.
The tip moves by at most 2h times the sine of that change in
absolute value, hence by at most 8·10⁵ ε/ρ. Both clearances in
the fan are still ≥ ρ/2. We now have ts = 2 and

    ρ/4 ≤ |t|, |s| ≤ 8/ρ,         |S(t)|, |S(s)| ≥ ρ/10.       (6)

Indeed the two half-angle sines have magnitude ≥ ρ/(4h), and
the zero equation forces both half-angle cosines nonzero. The
upper bounds follow by the product and the full sines by the
formula S(t) = 2t/(1+t²).

These changes put every corrected spoke within E/100 of its P
value. Keep the actual middle spoke W at C in the front four
of 334, relative to C. A cross product divided by h changes
by at most E/20, also for auxiliary arcs between corrected
rim spokes. Consequently each exact fan comparison gⱼ is at
least −E, using the sign convention of motion §2. For a reversed
fan use the negated direction. Write rᵢⱼ for the product of dᵢ
with the corrected spoke toward j. The edge comparison gives

    |Mᵢ rᵢⱼ + Mⱼ rⱼᵢ| ≤ E (Mᵢ+Mⱼ).                          (7)

Indeed the average of the P and Q edge vectors differs from the
corrected edge vector by at most E/100 + ε. Equation (7) uses
the actual edge endpoints even when the corrected labels repeat.
In particular at least one product is ≥ −E.

## 3. Quantitative fan tests

For reference the identities of [motion §2](motion.md#2-a-three-sector-corner-forces-radial-motion)
are, with z = k·d and T = t²,

    −4th r_b = 3z + (T+1)g₁ + (T+4)g₃
              = 3g₂ + (T−2)g₁ + (T+1)g₃,                     (8)
    −(8/3)th (r_b+r_c) = (T+2)g₂ + T g₁ + 2g₃.              (9)

For unit d we have max |gⱼ| ≥ min(|S(t)|,|S(s)|)/20.
Indeed if G is that maximum, |z| ≤ 3G by g₂ = z+g₁+g₃.
For d = x b + y c + z k the first and last comparisons give
h |x|, h |y| ≤ 4G/min(|S(t)|,|S(s)|). This proves the bound.

Here are three useful consequences, all allowing gⱼ ≥ −E.

1. If t > 0 and r_b ≥ −E, then t < 2. Otherwise the coefficients
   on the second line of (8) are all at least two, so every
   |gⱼ| ≤ 10T E ≤ 640 E/ρ², contradicting G ≥ ρ/200.
2. If also 1/2 ≤ t ≤ 2 then z ≤ −1/1000 and T ≤ 2+10⁴ E.
   In this range s lies in [1,4], so G ≥ 1/50. If z > −1/1000,
   the first line of (8) gives g₁+g₃ ≤ 0.004, and the same line
   gives z ≤ 10E. Then g₂ is too small as well. For T ≥ 2 the
   second line has nonnegative coefficients. It forces g₂,g₃
   ≤ 30E and thus g₁ ≥ 1/50, giving the claimed bound on T.
3. For any t of either sign, (9) gives a strict sign opposite
   to t for r_b+r_c. Divide its right side by |t|. The smallest
   coefficient is at least ρ/4 and the sum is at most 40/ρ by
   (6). Hence the result is at least ρ²/800 − 40E/ρ > 10E.
   In particular the radial product has magnitude greater than 2E.

## 4. The 244 winding at positive tolerance

Use the link b,p,q,c,e,q′,p′ at B of [motion §3](motion.md#3-the-244-case-fails-at-the-edge-opposite-the-two).
Here b points to C and c,e point to A,X. After correction the
C star is precisely the reflection of this star in the midpoint
plane of BC, read backwards. Indeed the corrected p,c,e,p′ tips
are fixed and each remaining tip is uniquely determined by the
noncollapsed fan equation. The two sign changes preserve normal
products.

Reflect d_C to B and average it with d_B with weights M_C,M_B
divided by their sum. By (7) the component on b is at most E
in magnitude. Remove this component, calling the result D.
There are two fans to test, b,p,q,c with D and b,p′,q′,e
with −D. In each,

    gⱼ ≥ −2E,        max gⱼ ≥ ρ/1000,         r_b = 0.

Indeed on each unit direction the sum of the three comparisons
before averaging is at least ρ/200 − 2E by §3. Removing the
component costs at most another 3E in this sum. This also proves
|D| ≥ ρ/1000, allowing for possible cancellation in the average.

In both fans |t| < 2 by (8) as in §3, now with zero left side.
The second line gives

    3g₂ + g₃ ≤ 2 max(g₁,0) + 20E.

Thus g₁ ≥ ρ/10000 and the first line gives z ≤ −ρ/40000.
Choose handedness with det(b,c,e) > 0. The azimuths of c,e
about b are 0 and δ = arccos(1/3). The two z signs put the
azimuth of D strictly between π and π+δ. Hence D·c and D·e
are each at most −h |D|/3. Formula (9) gives t positive in
the first fan and negative in the second. To see that errors
cannot reverse this inference, a wrong sign would give a left
side below −10⁻⁵ ρ² by (6) and the bound on |D|, while the
right side is at least −24E.

**Tilt the axis** to H = D − |D| b/8. In the first fan this
leaves g₁ unchanged and increases both g₂ and g₃ by
h S(s) |D|/8, since at b those comparisons are both −h S(s).
For the reversed fan use −H. Its S(s) is negative, so here too
both comparisons increase by at least h ρ²/80000. The added
closing arcs c to b and b to e in the actual link order have
products at least ρ/40000 with H after division by h, by the two
z bounds. These estimates exceed the errors from returning
to the original P spokes, at most E/10 for products with H.

Thus in the **actual** spherical link of P each of the loops
(b,p,q,c,b) and (b,e,q′,p′,b), using the original spokes, winds
at least once positively around H. Each short arc has strictly
positive oriented normal product with H and so strictly increasing
azimuth. The remaining triangle (b,c,e,b) has winding zero.
Its spherical filling has product at least 0.4 with b whereas
the two poles have absolute product 1/√65 with b. The added arcs
cancel, giving winding at least two for a simple link. This is
impossible by the Jordan curve theorem.

## 5. The 334 front and the same-side case

Use the notation of [motion §4](motion.md#4-the-334-case-on-one-trace).
Reflect if necessary, negating the reflected directions. The front
tips have parameters t > 0 on AB and s = 2/t on both
CA and CB, all measured from the opposite rim vertex toward the
same k. The back tips at C have parameters u,v with uv = 2.
Use the actual AB edge for (7). Call the endpoint with product
≥ −E the selected endpoint. We may name it A, reversing both
link order and cross-product convention if necessary. The later
path B,C,A′ can be read in either direction, keeping each occurrence
of a label separate.

By §3 we have t < 2, so s > 1. The corrected tips L,R at C have
distance ℓ = (2s²−1)/(1+s²). Both actual tips are neighbors
of C and W, so ℓ ≤ √3+E. It follows that s < 4 and t > 1/2.
By §3 at the selected endpoint z ≤ −1/1000 and throughout

    t² ≤ 2+10⁴ E,           s ≥ √2 − 10⁴ E.                    (10)

As in [lift §3](lift.md#3-the-boundary-s--t--2), put
K(w) = (1−w²)/(2w). Let Y_e be the component toward the opposite
rim vertex along the in-plane perpendicular to edge e. For e
equal to CA or CB with back parameter w equal to u or v,
respectively, we have

    Y_e ≤ K(s) z + 3E,
    Y_e ≥ K(w) z − 10E/ρ     if w > 0,
    Y_e ≤ K(w) z + 10E/ρ     if w < 0.                        (11)

These are just the two tip comparisons at either endpoint,
using (6) and S(s) ≥ 8/17. In particular |K(w)| ≤ 10/ρ.

Suppose u,v > 0. The corrected front and back tips on CA are
at least ρ/2 apart. The full angles are in (0,π), so their
cotangents differ by at least ρ/2, using the chord bound and
the derivative of cotangent. At the selected endpoint (11) and
z ≤ −1/1000 therefore require K(u) ≥ K(s)+ρ/2. At C this gives
z ≤ 26E/ρ². Also |z| ≥ ρ/100 at C. Otherwise (11) would give
|Y_CA|, |Y_CB| ≤ 0.11, impossible for a unit vector with such
small z. Indeed its horizontal norm is bounded by
(|Y_CA|+|Y_CB|)/h. Thus Z = −z ≥ ρ/100 at C.

Let x = Y_CA + Y_CB be the component toward the midpoint of AB.
Then

    x ≥ (u+v) Z/4 − 20E/ρ.                                    (12)

In the median coordinates of motion §4 write the actual unit
spoke W = (m,j,n). The corrected tips are

    L,R = (h/(1+s²), ∓ℓ/2, 2hs/(1+s²)).

Their products with W differ from 1/2 by at most E. Subtract
and add these tests, using ℓ ≥ 1/2 and s ≤ 4, to obtain

    |j| ≤ 4E,      |m+2sn−(1+s²)/(2h)| ≤ 20E,       n ≥ 0.01.

The last inequality follows from s ≥ 1 and m ≤ 1. The sum of
the middle two front cross products is ℓ(−n,0,m). Their comparisons
therefore give x ≤ −(m/n) Z + 400E. Combining with (12) yields

    (u+v)/4 + m/n ≤ 500E/(ρZ) ≤ 50000E/ρ².                    (13)

We detail the stability of the equality case to control the power
of ρ. Completing the square gives

    |(s−2hn)² − (2−√3 m)(√3 m+1)| ≤ 50E,

using n² = 1−m²−j². Hence m ≥ −1/√3 − 200E. The function
f(m) = m/√(1−m²) has derivative at least one and derivative
below three near −1/√3. Also |m/n−f(m)| ≤ 10⁸ E² by n ≥ 0.01.
Consequently m/n ≥ −1/√2 − 1000E. By (13) we have u+v < 3,
so both parameters lie in [2/3,3]. Return to (11). Now
|K(w)| ≤ 2, so the unit norm at C gives Z ≥ 1/10.

Use this improved bound in the first inequality of (13). Since
uv = 2 and f(−1/√3) = −1/√2, we get

    0 ≤ u+v−2√2 ≤ 30000 E/ρ,
    |m+1/√3| ≤ 10000 E/ρ.

In particular |u−√2| ≤ 300 √(E/ρ) by (u−√2)² = u(u+v−2√2).
The square estimate gives |s−2hn| ≤ 300 √(E/ρ), and the unit
norm gives |n−√(2/3)| ≤ 30000 E/ρ. Thus |s−u| ≤ 1000 √(E/ρ).
This is impossible since the circle parametrization has speed
at most 2 and the two corrected tips on CA are at least ρ/2 apart.

## 6. Opposite sides, including the transition

It remains to consider u,v < 0. Use the lifted two-edge path
with C in the middle, so both incident products use the **same**
d_C. At C use (9) on the back fan with the negated direction,
since the actual link order is reversed. By §3 this gives

    r_CA + r_CB < −2E.

At least one incident product at C is below −E. By (7) at the
other end of that edge the product toward C must be ≥ −E.
At that endpoint (8) applies with the first parameter s, by
reading the fan from the spoke toward C and reversing both
conventions if needed. Thus §3 gives s < 2 and s² ≤ 2+10⁴ E.
Together with (10) and ts = 2, both t² and s² are within
10⁻¹² of 2.

Consider **any** front three at A or B, at any tested occurrence,
read from a spoke with product ≥ −E. In this narrow range
(8) and §3 imply

    z ≤ −1/1000,     |g₂|, |g₃| ≤ 10⁻¹¹,    |g₁+z| ≤ 2·10⁻¹¹.

Indeed |T−2| ≤ 10⁻¹², |g₁| ≤ 1 and g₂,g₃ ≥ −E in the second
line of (8). In this range −0.36 < K(s) < −0.35 and
0.70 < (1+C(s))/S(s) < 0.72.

At the selected endpoint A on AB the last comparison is on AC.
Thus |Y_CA − K(s) z| ≤ 3·10⁻¹¹. The back bound in (11) and
z ≤ −1/1000 give K(u) < −0.34. As K decreases on the negative
half-line, u > −3/4, so v < −8/3 and K(v) > 1.1.

At B on the BC edge every allowed unit direction must have
r_BC < −E. Otherwise use the preceding estimates starting at
BC. The first comparison gives

    |Y_CB − ((1+C(s))/S(s)) z| ≤ 5·10⁻¹¹,

which violates (11) since K(v) > 1.1 and z ≤ −1/1000.

At C we likewise have r_CB < −E. Indeed h r_CB = Y_CA + Y_CB/2.
If z ≥ 0 use both front bounds of (11). If z < 0 use the front
bound on CA and the back bound on CB. In either case

    h r_CB ≤ −0.18 |z| + 10E/ρ.

If r_CB ≥ −E this forces |z| ≤ 100E/ρ. The two front upper
bounds are then at most 40E/ρ, and their weighted sum is at
least −E, so both components have magnitude at most 100E/ρ.
This contradicts the unit norm. The two strict products on BC
now violate (7), completing the exclusion.

## 7. A summable bound for actual returns

For each actual flag F of either marked pattern let ρ_F be the
minimum tested tip separation, capped at one. Keep flags whose
repeated positions agree within ε_F = 10⁻⁴⁰ ρ_F⁴. A flag with
several choices of pattern may be counted once for each, since
the collection of marked paths and label incidences is finite.

For a hypothetical whole embedded sheet, assume the local order
input of [cuts §1](../../cuts.md#1-local-order). Uniformly in any
spatial unit ball of roots,

    Σ_F ρ_F⁴ = O(1).

In particular there are O(ρ⁻⁴) retained flags at clearance ≥ ρ.
The bound on the sum is stronger than counting separately at
each dyadic scale.

**Proof.** Fix the marking. Split into boundedly many boxes of
small diameter on the intrinsic ball of radius R+4 in cuts §1.
This is possible since every coordinate is within R+5 of the
spatial ball center and only finitely many coordinates are used.
All vertices of the four stars are within four steps. Fix a path
and positive marking to each such vertex i. The local order
applies at each step. Its reversal choices are fixed on the
box and compose along each path. Thus for every i one can
choose a single vector Hᵢ of norm ≤ 7, absorbing the sign of
the reversal, such that for any F < G in root order

    Hᵢ · (P_G(i) − P_F(i)) ≥ a |P_G(i) − P_F(i)|,

where a > 0 is uniform. Here P_F is the actual placement rerooted
at F. This uses the uniform-vector clause of cuts §1 on the set
of flags rerooted by the fixed path.

The scalar S(F) = Σᵢ Hᵢ · P_F(i) has bounded range within the
box, independently of its absolute location. Its differences
control the maximum displacement at any tested vertex with
factor a. Assign each retained flag an interval centered at S(F)
of length a ε_F. If two intervals meet, all corresponding
positions differ by at most the **larger** ε_F. Use the flag
with that tolerance as P in §1. Only P needs the clearance
and repeated-label tests. Thus by §§1–6 the two embedded
patches must meet, hence intersect in the domain by injectivity.

At any scalar value all flags covering it have roots within eight
intrinsic steps of the first one, so the multiplicity is bounded.
Summing interval lengths within the bounded range proves the
claim, first for finite subfamilies and then for all flags.

For instance if at least exp(κr) retained flags have roots in a
spatial ball of radius r ≥ 1, then at least half of them have

    ρ_F ≤ O(r^(3/4) exp(−κr/4)).

Cover the ball by O(r³) unit balls and use the sum estimate.
The premise is a condition on actual flags. There is no claim
that this many approximate returns are forced.

## 8. Replay and scope

Run from `seven/lab/forever/screw` with Python 3.10 or newer.

    python3 -BS searches/07/motion.py
    python3 -BS searches/07/clearance.py

The [earlier independent audit](https://github.com/minormobius/agent01/blob/40be277c2a9fa6b9964773b67fa0f04b4000f08f/audits/astra/four-d/c-9068e35af41fa/README.md)
covers motion.md and lift.md. The new bounds here await review.
The first replay checks the exact fan and median identities. The second
checks the half-angle residual identity and rational bounds used
in the error estimates. The geometric comparisons, choice of
corresponding tips and winding argument need mathematical review.

Without the local order input, the last paragraph of [lift §5](lift.md#5-a-power-law-and-a-count-in-the-actual-sheet)
applies with N = 4. No approximation rate in the whole tiling has been
assumed. The question is now whether near returns with shrinking
hinge separation can carry the required mass.
