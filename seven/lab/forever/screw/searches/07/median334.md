# Seven 07 · The upper bound on the front angle survives on three stars

1 January 2027 · Draft for independent review · [Replay](median334.py) ·
[Returning back tips](return334.md)

**On the 17 faces of [three334 §1](three334.md#1-the-smaller-patch-and-the-claim),
a regular front requires t ≤ √2.** This recovers the angle bound of
[regular334 §1](regular334.md#1-the-rim-signs) after deleting the
first A star. The two complete ends now belong to different AB
edges. The argument below uses a four-face balance, the two actual
bars at C and the common position of the back tip x. It allows
arbitrary relative displacement speeds and shut hinges.

## 1. Setting

Use two disjoint embedded unit copies, approaching the same labelled
limit after translation. The actual cyclic links are

    B    C  Y  X  A  x  N  y
    C    A′ Z  W  Y  B  y  z
    A′   B′ X′ Z  C  z  M  x′.

In the limit A′ = A, B′ = B, X′ = X, x′ = x. Primes always denote
distinct vertices in the domain. Assume X ≠ C, Y ≠ A, Z ≠ B.
The [previous exclusions](gate334.md) already force this regularity
under the full matching hypotheses.

Use the [local rules](tetra244.md#1-which-tips) throughout. Stabilize
face comparisons on a subsequence. A change requires a shut hinge
and an adjacent change at each complete end. No face has three shut
sides. On choosing the subtraction to make a comparison positive, the
oriented normal has nonnegative product with each corner's limiting
unit displacement d. On any one set we can also divide displacements
by the largest there, obtaining vectors V with the same weak tests
and linearized bars on actual edges in that set. Thus a strictly
negative product of d toward an edge neighbor requires at least a
nonnegative reverse product at that neighbor. Zero relative speeds
are allowed. We never transfer a displacement to a matching label.

Use [motion §§2,4](motion.md#2-a-three-sector-corner-forces-radial-motion).
Choose handedness so the half-angle tangent t of X about AB from C
toward k is positive, with k the oriented normal to ABC. Both front
threes give the same parameter s = 2/t on CA and CB. Write

    h = √3/2,   T = 2 atan t,   S = 2 atan s,   K(v) = (1−v²)/(2v).

Exchange of ends reverses link order and handedness together. Suppose
t > √2, so 0 < s < √2. Put C at zero with k vertical. Then

    A,B = (h, ∓1/2, 0),    L = Z,   R = Y,
    L,R = (h/(1+s²), ∓ℓ/2, 2hs/(1+s²)),    ℓ = (2s²−1)/(1+s²).

If ℓ < 0 the short arcs AL and BR cross transversely in the link
at C. Reflection gives the same interior point at second coordinate
zero, and the two great circles are distinct since A,B,L are
independent. This persists on nearby simple links. Hence s ≥ 1/√2.

## 2. A four-face exclusion

Let N₃ = A × L, N₄ = L × W. The following two strict inequalities
suffice for a contradiction.

    N₃·N₄ < 0,            N₄·(−A) > 0.                                (1)

Indeed W ≠ A. The four faces A′B′X′, A′X′Z, CA′Z, CZW are joined
through open hinges, so make their comparisons positive. Set
D = L−2A, the sum of the two spokes from A′ toward C and Z.
For the three unit normal products g₁,g₂,g₃ on the A′ front
in link order, [tips334 (1)](tips334.md#2-a-balance-that-fixes-the-turn-at-c)
gives

    D·d_A′ = −√3/(4t) [(t²+4)g₁ + (t²−2)g₂ + 2g₃] < 0.

The three products determine the direction. In the plane perpendicular
to L, D is perpendicular to N₃. By (1) it is a strictly positive
combination of N₃ and N₄. Thus C and Z both test nonnegative on D.
Normalize together on A′,C,Z. The three bars of CA′Z give

    2D·V_A′ = D·(V_C + V_Z)

by [tips334 (2)](tips334.md#2-a-balance-that-fixes-the-turn-at-c).
Hence V_A′ = 0 and at C,Z both normal products vanish. The two vectors
there must be parallel to L, then zero by their bars to A′ since
L·A = L·(L−A) = 1/2. This contradicts the common normalization.

For ℓ > 0, W = (m,0,n), so W differs from A and B. We have

    m²+n² = 1,   m+2sn = (1+s²)/√3,
    N₃·N₄ = 1/4−hm,     N₄·(−A) = s/2−hn.

The point on the line with n = s/√3 lies strictly inside the unit
circle since 1−s²+s⁴ < 3. On the lower branch n < s/√3 we have
n > −.1 by m ≤ 1 and s ≥ 1/√2. Thus |m| > 1/√3, and m is positive
since m > (1−s²)/√3. This is excluded by (1).

On the upper branch n > s/√3 we have m < −.4. Indeed m is negative
at s = 1/√2 with value (√3/2−3√2/2)/3 on that branch, and decreases
by implicit differentiation,

    dm/ds = (2s/√3−2n)n/(n−2sm).

## 3. What the center can do

At ℓ = 0 put H = L = R. The bearing of W around H in the link
at C, from A towards B, is θ modulo 2π. The bearing of B is
δ = acos(1/3), using the positive rotation about H. Then (1) holds
for 0 < θ < π/2, since the tests are −h² cos θ and h² sin θ.
The exchanged test uses δ−θ. Together these exclude the **closed**
short interval from 0 to δ, including W = A or B. We did not need
a common comparison across CW for this step.

In every remaining case all eight front comparisons agree. Indeed
the joins are open, except possibly CW which cannot change alone.
Take them positive. For d_C write ξ for the component along the
median toward AB, η for the vertical component and U,V for the
inward perpendicular components in the horizontal plane at CA,CB,
respectively. Use r_A,r_B for the products toward A,B at C. Then

    U,V ≤ K(s)η,     ξ = U+V,    2h r_A = U+2V,    2h r_B = 2U+V.      (2)

At η = 0 both radial products are strictly negative since U,V
cannot both vanish. For η > 0 and ℓ > 0 the two middle normals
sum to ℓ(−n,0,m). Thus ξ ≤ (m/n)η, and both products are again
strictly negative since −m/n > .4 > K(s).

Suppose η > 0 and ℓ = 0. The middle normals are opposite, so
d_C = λH + μW. The two end tests give

    μ sin θ ≤ 0,           μ sin(δ−θ) ≤ 0.

We also have λ ≤ 0. To see this, take a small disk about H on
the sphere of link directions in each copy. The two strands through
Z and Y have exits toward A,W and W,B. Since θ is outside [0,δ],
the cyclic exit order must be A, B, W from Y, W from Z. The other
order alternates. Increasing bearing near W increases height along
H × W, so CZW is higher than CWY along this normal. As in
[shut §3](shut.md#3-a-directional-test-at-a-shut-hinge), take a short
transverse chord at this exit. Its order gives the order at common
projection by the vanishing slopes and then over the common interior.
The directional test gives (H−W/2)·d_C ≤ 0, proving the assertion.

Consequently μ > 0, since negative μ would require θ in the excluded
short interval. Thus π ≤ θ ≤ π+δ. Both A·W and B·W are nonpositive
by the bearing cosines, and at most one vanishes. Both r_A,r_B are
nonpositive. Equality at A requires λ = 0 and W = H−B, giving
d_C = H−B. In this case r_B < 0 and V = K(s)η. The exchanged
conclusion holds at B.

## 4. A regular back

Assume y ≠ A and z ≠ B. At C the back joins on y,z are open.
Thus CB and CA′ cannot change either, and all back comparisons at
C are positive. The two back half-angle tangents at CA,CB have
product 2 by motion §2.

If both are positive, one exceeds s. The corresponding inward
component at C is bounded below by K of that parameter times η
by the back test. Comparing with (2) gives η ≥ 0. Hence some
r is strictly negative by §3. At the corresponding end the
product toward C must be nonnegative. By motion (3) at that
end the vertical component is strictly negative, so the front
and back bounds there force its back parameter ≤ s. Equality
would give g₃ = 0 in the end fan read from the AB spoke, forcing
strict negativity toward C by motion (3) read in reverse. Thus
the parameter is strictly less than s. By (2) at C this would
require η ≤ 0. For η = 0 the two back lower bounds and (2)
force d_C = 0. This excludes positive parameters.

Now write the parameters as −u,−v with u,v > 0 and uv = 2.
For η < 0 apply motion (3), first line, to A,z,y,B at C with
−d_C. Its vertical component is positive and both parameters
negative. This gives r_A,r_B strictly negative. For η ≥ 0 use §3.

Hence **both ends** must have nonnegative products toward C, except
possibly when s = 1/√2 and one radial product at C vanishes.
In that case name the zero product r_A. Then r_B < 0 and the back
test V ≤ −K(v)η together with V = K(s)η, η > 0 forces v ≥ √2.
We will need only this one end B in that case.

## 5. How the two ends constrain x

Use local spokes b,c toward the other AB label and C, respectively,
at an end with nonnegative product toward C. Read in the A′
convention, so b × c = h k. Write u for this end's positive
magnitude of the negative parameter. Scale its direction to

    d = (−P b + V c)/h − k

by motion (3). Here V is local. The product toward C and the
first and middle front tests give

    P ≤ 2V,    V ≤ J = −cot T = (4−s²)/(4s) < 1.25,
    P sin S ≥ 1 + cos T + cos S + V sin T.

Thus V ≥ (s⁴−s²+4)/(12s) > .30, by minimization at s² = 4/3.
Also P > .60 by evaluating its increasing lower bound at this
minimum allowed V for each s, where P = 2V. Since sin T ≤ sin S,
substitution of J gives P−V ≥ s/4 > .17. For s = 1/√2 the same
bounds give V > .44 and 3P−2V ≥ 5√2/4 > 1.76.

Start with u ≥ √2, exchanging ends if necessary. Use p for the
local z spoke and j for the x′ spoke, with α its angle around b
measured from c toward k. Then

    p = [(1−u²)b+u²c−2uhk]/(1+u²),
    j = b/2 + (c−b/2) cos α + h k sin α.

Here p·b < 1/2. Hence p ≠ j and the intervening spoke M cannot
equal b. The hinges on M and j are open. The other possible
changes on p and b would be isolated since the comparison on c
is fixed. All signs agree. The back tests at c and b give

    1−u²+2Pu ≥ 0,     cos α + V sin α ≥ 0.

In particular u < 5.2, and α ≠ π. Put a = tan(α/2). For 0 < a < 1.2
the projection of j along d into the b,c plane has coefficients

    (a²−2Pa, 1−a²+2Va)/(1+a²),

strictly negative and strictly positive respectively. Thus the
projected step bj strictly passes the ray c. By the
[azimuth test](regular334.md#3-what-the-first-ab-permits) its actual
limiting short arc must contain c in its interior, impossible
since b·c = 1/2. This test projects along the actual displacement
axis and uses just the step and the c spoke at this end.

For a ≥ 1.2, existence of the common unit neighbor M would require

    (1+2p·j)(1+u²)(1+a²) = 2+2u²+2a²−u²a²−6ua ≥ 0.

The expression decreases in a for u ≥ √2 and is negative at
a = 1.2 by convexity in u and testing √2 and 5.2. It follows
that a = −w with 0 ≤ w ≤ .75, using 1−w²−2Vw ≥ 0.

The same w applies to the other end by x′ = x. There the hinge on
b is open because x ≠ X, and the hinge on M is open unless p = j.
Thus the same four back tests are necessary whenever p ≠ j and the
product toward C is nonnegative. We impose no test at a p = j end.

## 6. Two small interval covers

Here is the remaining incompatibility, with the [integer replay](median334.py).
For the local parameters u,w put

    E = 1+u²,    G = 1+w²,    D = p·j,    F = h d,
    T₀ = EG det(p,j,F)/h²,   Z₀ = 2E p·F,   X₀ = 2G j·F.

For −1/2 < D < 1 the two readings of M are given by

    (1+D) M = (p+j)/2 ± sqrt((1/2+D)/(1−D)) (p × j).

Hence the two middle tests on p,M,j after positive scaling are

    T₀ ± (4/3) sqrt((1/2+D)/(1−D)) (D G Z₀ − E X₀) ≥ 0,
    T₀ ± (4/3) sqrt((1/2+D)/(1−D)) (D E X₀ − G Z₀) ≥ 0

with the same sign. All four back tests are affine in P,V.

Cover [1.41,5.2] × [0,.75] in u,w, with the larger parameter first.
On each closed box try to exclude this end or, independently, the
end with parameter 2/u. Skip any end where the radical or denominator
is unresolved, including possible p = j. For each sign take upper
endpoints of all coefficients including the constant, valid since
P,V are positive. Add the relaxed bounds of §5. Eliminate P by all
lower and upper pairs, then V by the same rule. Only a strict
contradiction for **each** sign excludes an end. Bisect otherwise.
The two-end test terminates with 6,368 boxes. For the exceptional
case use just the larger end and the additional s = 1/√2 bounds.
This terminates with 4,666 boxes. Intervals use the outward integer
operations of [neighbor.py](neighbor.py), with unit 10⁻¹².

Thus a regular back is impossible. [Return334](return334.md) excludes
the remaining cases y = A or z = B and completes the bound.
