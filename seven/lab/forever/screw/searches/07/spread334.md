# Seven 07 · Every layer can carry its share of the back error

2 January 2027 · Draft for independent review · [Exact checks](spread334.py)

**Yes. All L copies can have back separation error exactly D/(600L).**
Here D is the largest displacement between corresponding vertices
across the stack. Thus the best minimum error has order D/L by
[pair334 (2)](pair334.md#1-statements). The example keeps set
distances at least a fixed multiple of D²/L.

An [eight-copy certificate](#6-eight-explicit-disks) gives equal
excess 1/160000000 and minimum set distance above 9·10⁻⁹.

The motion lets B drift across the direction of the slide. That
gives room at x for N to descend. On each copy we can then raise
the other tip x′ a prescribed amount relative to N.

## 1. A distribution theorem

Use the same 17 closed unit equilateral faces, with cyclic links

    B    C  Y  X  A  x  N  y
    C    A′ Z  W  Y  B  y  z
    A′   B′ X′ Z  C  z  M  x′.

Take any finite or countably infinite linearly ordered list with
at least two entries and positive weights wᵢ of sum one. Arbitrarily
close to the [slide334 template](slide334.md#1-an-exact-template-and-two-openings)
there are disjoint embedded copies in that order with

    |x′ᵢ−xᵢ| − 1 = wᵢ D/600.                                          (1)

Use a supremum for D. The order is increasing first coordinate
of B in the frame below. In particular the three matching errors
at A,B,X tend uniformly to zero, while |Y−A| and |Z−B| stay
bounded away from zero. For i < j put

    pᵢⱼ = wᵢ/2 + Σ_{i<k<j} wₖ + wⱼ/2.

The maximum corresponding vertex displacement of the pair has
order D pᵢⱼ. The distance between the two entire disks has order
D² pᵢⱼ. Constants are independent of the list and weights. Taking
wᵢ = 1/L gives the stated finite result. This realizes positive
errors on separate patches. We make no claim of an optimal
constant or a completion of the tiling.

## 2. The motion before choosing the weights

For the calculation use U for unprimed A and A,V,I,j for
A′,B′,X′,x′. In particular j in the construction is a vertex.
Use [slide334 §1](slide334.md#1-an-exact-template-and-two-openings)
for coordinates (r,u,v) on the scaled axes i,h f,h k with
metric diag(1,3/4,3/4). All increments here are in those
coordinates **without** the table multiplier 72.

Take t > 0 small, 0 ≤ λ ≤ κt with κ > 0 a small fixed constant,
and parameters d and e near zero. Here d raises j, while e
opens the repeated faces. All solves use the analytic branch
through the template. Start by moving B, Y and C.

* Give B increments (λ, −λ/200, −tλ).
* Give Y increments λ/200 in u and −tλ in v. Solve BY for r.
* Give C increment −λ/10 in v. Solve CB and CY for r,u.

The required r difference and horizontal minor are nonzero.
Now solve the remaining unit bars in order as in slide334.

    X BY     U BX     y BC     N By     x BUN    z Cy    A Cz
    Z CA     I AZ     V AI     j AV     M Azj    W CZY

With two centers prescribe the following changes in v.

    X   −3t + λ/20         U   −2t + λ/200
    y   −2λ/25             N   −3λ/400           z   −11λ/100

    A,Z,I,V    same as y,z,C,B respectively, plus e/9
    j          same as N, plus e/9 + d

The three-center solves need no extra prescription. At e = 0
we have exactly A = y, Z = z, I = C and V = B by uniqueness.
At d = e = 0 we also have j = N. All derivatives used below
are bounded uniformly in a neighborhood of zero.

At the origin, with e fixed at zero and d changing at rate q
per unit λ, the following are 2000 times the velocities.

    B    (2000,−10,   0)     Y    (2030, 10,   0)
    C    (2030,−30,−200)     X    (2030,−30, 100)
    U    (2000,−50,  10)     y    (2000,−50,−160)
    N    (1970,−30, −15)     j    (1970,−30, −15+2000q)

The replay solves the remaining derivatives using z with
last entry −220, then x,M,W. It checks every differentiated bar
and that **all physical speeds are strictly below 6/5** for
q = ±7/1000. This suffices on the whole interval by affinity
and convexity. The bound persists in a small neighborhood.

## 3. A uniform separation test

First set e = 0 on both copies. For λ₁ < λ₂ suppose

    Δ = λ₂−λ₁,         0 ≤ d₁,d₂ ≤ (7/1000) Δ.                        (2)

We prove a distance lower bound c t Δ. This must work with
arbitrarily small Δ even for fixed t. Use the twelve faces

    Cyz CBy BCY BYX BXU BUx BxN BNy CWY CzW yMz yNM.

In yNM use j in place of N, and in BNy take **both** readings,
N and j. With the identifications in §2 this list gives the
whole folded image. We check the 144 ordered pairs of face
types, earlier copy on the left. The tests cover either reading
independently wherever N occurs.

There are two different scales for comparisons.

* At the same label in both copies, divide its displacement
  by Δ. The result is the velocity of §2 plus O(t), uniformly
  by integration along the segment in (λ,d), since
  q = (d₂−d₁)/Δ is bounded as above. For an N or j match
  use 0 instead of the corresponding d whenever the label is
  N, since the position of j at d = 0 equals N. The new secant
  still has the allowed rate. At M always use the original d.
* Across X,C or U,y divide the difference by t. At λ = d = 0
  the t derivatives of X−C and U−y are vertical with last
  coordinates −3 and −2 respectively. The scaled differences keep
  these leading directions up to O(κ+t).

### 119 strict tests

Match corners by limiting position. With no match the replay
finds a linear functional strictly positive on every directed
corner difference from left to right. With matches it finds one
constant on the matched limiting points, lower at each remaining
left corner and higher at each remaining right corner. Require
strict positivity also on the leading directed differences
above, testing both ends of the q interval where needed.

The replay takes cross products of constraint rows and coordinate
axes, sums admissible candidates and checks the result directly.
For two or three matches move the functional continuously to
stay constant on the actual matched corners of the left face.
The strict products persist for small κ and t. All right
corners therefore exceed the left maximum by at least a fixed
multiple of Δ, using Δ ≤ κt for the larger splits.

### 25 tilted tests

The remaining pairs meet near B or Y. At both vertices the
v rate vanishes at the limit. Here match only **literal**
common labels in the twelve-face list, still using either
reading of N. The replay table `TILT` supplies integers l,m
and a sign σ for each pair. Start with the functional

    σ [v + t(l r + m u)/4].                                            (3)

At λ = d = 0 take the constant and first-order coefficients
in t at each corner. At the matches they agree on both
coefficients. The remaining left corners are lexicographically
strictly lower and the remaining right corners strictly higher.
Only X,U need nonzero v derivatives for these tests. The
vertices x,W with nonzero limiting heights are decided by
the constant term.

Adjust l,m by O(κ+t) to give precisely equal values at the
matched corners of the actual left face. Indeed their discrepancies
before adjustment are O(κt+t²). After dividing by t, solve one
or two linear equations on the horizontal edge differences,
which have full row rank at the limit. A single match requires
no adjustment. Hence all unmatched tests keep margins at
least a fixed multiple of t.

At a matched corner other than B,Y the sign σ times the
limiting v rate is strictly positive even at both allowed
extreme rates of j. At B and Y the v differences are exactly
−tΔ. Divide the functional difference by tΔ. Its value is

    σ [−1 + (l ṙ + m u̇)/4] + O(κ+t),

where the dots denote the limiting λ rates in §2. The bracket
with its sign is strictly positive in every such test.

For example, with left BXU and right BYX the table gives
(l,m,σ) = (6,9,+1). B and X match. Relative to B, U has
linear coefficient −2+6/4 < 0 and Y has (−3+9)/4 > 0.
At X the v rate is 1/20, while B gives −1+(6−9/200)/4 > 0.
This comparison would lose the B margin without the tilt.

This proves the lower bound c t Δ by boundedness of the finitely
many functionals. In particular no O(t²) remainder has been
subtracted from a possibly much smaller gap.

### The matching upper bound

It already holds on BCY. Move from B of the first triangle a
fraction KΔ toward its centroid with K a large fixed constant.
That point projects inside the second triangle on the r,u plane.
Indeed horizontal clearance in the first is at least c₀ KΔ by
nondegeneracy, and equal barycentric positions differ by O(Δ).
The v difference at equal weights is O(tΔ) from the exact B
rate and the O(Δ) differences at the other vertices, since
Δ ≤ κt. Correcting in projection on the second triangle adds
only O(tΔ) by its O(t) slope. BCY is independent of e.

## 4. Assigning the errors and opening the disks

Fix κ sufficiently small as in §3. Write τ = κt. Place each
copy at the midpoint of its allotted interval.

    λᵢ = τ (Σ_{k<i} wₖ + wᵢ/2),       eᵢ = t² τ wᵢ.

This formula works for any countable order by absolute
convergence. We have Δ = τ pᵢⱼ ≥ τ(wᵢ+wⱼ)/2 for i < j.

Consider first a common parameter

    1/1500 ≤ β ≤ 1/450.

In each copy solve for dᵢ so that its error |j−x|−1 equals
β τ wᵢ, with e already set to eᵢ. The error vanishes identically
at d = e = 0 by the bar xN. At the origin its d derivative in
physical units is

    (N−x)·(0,0,1) = √2/2,

since j then has unit v rate by its bars to A,V. This derivative
stays between 2/3 and 1 in a sufficiently small neighborhood.
At d = 0 the error is O(eᵢ) uniformly. Thus for sufficiently
small t there is a unique local solution depending continuously
on β, with

    τ wᵢ / 2000 ≤ dᵢ ≤ (7/2000) τ wᵢ.

For the upper endpoint use (2/3)(7/2000) > 1/450. These choices
satisfy (2) for every distinct pair. Replacing e = 0 by eᵢ,eⱼ
at those same d values costs O(eᵢ+eⱼ) = O(t²Δ) in set distance
by analyticity and affine interpolation. This preserves the
lower bound of §3 up to a fixed factor.

Each opened disk is embedded. Use the 136 internal tests of
[offset334](offset334.md). Within the repeated limiting groups
X and U split downward from C and y with directions as close to
vertical as required for small κ,t. This also holds relative to
I and A. The differences from y,z,C,B to A,Z,I,V respectively
vanish at e = 0 for every small t,λ,d. Divided by e they tend
uniformly to the common derivative of [slide334 §1](slide334.md#1-an-exact-template-and-two-openings).
The split j−N points asymptotically upward by eᵢ/dᵢ = O(t²)
and the d derivative just used. Thus all strict internal supports
persist, even when wᵢ tends to zero. As in slide334, equality
on a separating plane then allows only the prescribed shared
simplex.

## 5. Normalizing by the actual diameter

The displacement at B has r component Δ. At every label the
displacement is at most (6/5)Δ by §2 and the strict speed
margin, since changing e adds only O(t²Δ). In particular

    τ/2 ≤ D ≤ (6/5)τ.

For the lower bound the span of the interval midpoints is at
least τ/2. For a finite list it is τ times one minus half the
sum of the two end weights. For a countably infinite list take
finite sublists of total weight approaching one. Removing the
other intervals can only decrease the span.

D varies continuously with β even for infinitely many entries.
Indeed the inverse derivative bound gives a common Lipschitz
bound on dᵢ as functions of β, hence on all the positions and
pair distances, and therefore on their supremum. At the two
ends of the β interval, βτ − D/600 is respectively negative
and positive by the displayed bounds. Choose a zero. This gives
(1) simultaneously in every copy. Since t, τ and D are comparable,
§3 and the opening estimates give the claimed pair distances.

All positions approach the template uniformly with t. The
estimates use no positive lower bound on a weight or on a
parameter step. In particular the finite equal-weight example
attains the order D²/L in minimum separation while distributing
the entire prescribed error equally.

Run `python3 -BS spread334.py`. The replay uses integer
coefficients of radicals, positive denominators for solved rates
and integer square-root enclosures for signs. It checks the
incidences, minors, velocity bounds, internal supports and all
ordered face tests. The continuity and uniformity arguments
above require geometric review.

## 6. Eight explicit disks

[Sample334](sample334.py) independently certifies a finite example
without choosing any unspecified small constants. Use equal
weights, t = 3/1000 and κ = 1/100. Keep the eight λ and e values
of §4. For j use three sphere constraints with unit distances
to A,V and distance 1 + 1/160000000 to x. This imposes the same
rational excess on all eight, slightly **above** D/(600·8).
The replay gives

    0.0000299 < D < 0.0000300,     minimum set distance > 9·10⁻⁹.

The three matching errors are below 1/100 in each copy. Both side
distances are above one.

For reproducibility the script works in physical orthonormal
coordinates and solves BY first on the negative r side of B.
Each remaining vertex lies on a unit sphere. With its center
as origin, subtracting squared sphere equations or prescribing
a height gives two planes u·x = p and v·x = q. With n = u × v
the solutions are

    z = [p(v × n) + q(n × u)] / |n|²,
    x = z ± n √((1−|z|²)/|n|²).

Use the branch certified within 1/50 of the template point.
Outward intervals on the grid 10⁻⁶⁰ certify nonzero denominators
and positive radicands. Thus the constraints hold by construction.

The replay checks all 1088 within-copy and 8092 between-copy face
pairs. Shared edges have noncoplanar incident faces by an interval
determinant. For the remaining tests each coordinate is enclosed
within one unit of a grid of step 10⁻³⁵. For an integer axis n
on these grid coordinates subtract 2Σ|nᵢ| from the smallest
directed difference product. At a shared vertex the corrected
margin is positive on both sets of rays with opposite signs.
For disjoint faces it exceeds the required grid gap times |n|
on all nine corner differences. These bounds apply to the exact
triangles by convexity. Run `python3 -BS sample334.py`.
