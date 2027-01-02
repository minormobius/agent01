# Seven 07 · How far below π can all 334 back bars stay unit?

2 January 2027 · Draft for independent review · [Bounds](unit334.py) · [Examples](unitsample.py)

**The sharp first coefficient is 85.80272619599… for arbitrarily
large stacks and 111.76098255080… for one disk.** The larger value
requires a negative opening of order η. Measuring the actual bearing
in the frame of ByC removes the unknown first-order tilt. Comparing
the two diagonals jI and NC then exposes a quadratic term which
helps exactly this sign.

## 1. Results

Use [below334 §1](below334.md#1-local-statement), with the extra
distance |x−j| **unit**. Take θ = π−q, q ≥ 0 small, tolerance η
in Euclidean distance at every labelled vertex in one common
frame. Each disk consists of the 17 closed equilateral faces in
the three cyclic links

    B    C Y X U x N y
    C    A Z W Y B y z
    A    V I Z C z M j.

The upper bounds assume disjoint embedded disks. In the examples
and lower bounds even the extra segments xj are clear except at
their own ends. Write q_n(η) for the supremal q in a sufficiently
small fixed neighbourhood of zero for n copies, and q_∞ for
arbitrarily many finite copies. The same asymptotic formula for
q_∞ holds if a single infinite family is required. Put

    85.8027261959907 < L < 85.8027261959908,
    111.7609825508050 < H < 111.7609825508052.

The constants are specified exactly by the two small optimizations
in §4. As η decreases to zero,

    q_∞ = L η + O(η²),                 q_1 = H η + O(η²).               (1)

For all finite n ≥ 2, uniformly,

    L η − O(η²) ≤ q_n ≤ η min(110.78, L + 75.6/n, L + 1266/n²) + O(η²).

These finite-size bounds leave a gap. A single **positive** opening,
meaning AVI above ByC, already forces q ≤ L η + O(η²). So does an
infinite family of either sign. Two disks of displacement diameter
D = o(η) satisfy q ≤ (L+o(1))η even with unrestricted signs. The
latter leading bound is sharp with both tip splits comparable to D.

In fact use any finite or countably infinite linear order of size
at least two. Use the signed splits Sᵢ = ±|jᵢ−Nᵢ|, positive for
the positive opening, and the sum J from below334 (3), the supremum
of sums of max(|Sᵢ|,|Sⱼ|,|Sᵢ−Sⱼ|) over consecutive pairs in finite
increasing sublists. For some absolute K,c > 0 all the following
data are realizable with diameter exactly D and in the given order.

    0 ≤ q ≤ L η − Kη²,        0 < D ≤ cη²,        Sᵢ ≠ 0,   J ≤ D/6.    (2)

For each fixed fractional margin below L one can take D up to
a small multiple of η depending on the margin. This improves
the previous [sufficient coefficient 24√5](below334.md). All
statements concern this local template.

## 2. The actual frame and the diagonal calculation

By [bearing334 §2](bearing334.md#2-rotated-equations-and-the-two-signs)
even a single disk forces q = O(η). For the upper bound it suffices
to treat q ≥ 80η. In each disk separately put its actual B,y,C at
the [slide334 §1](slide334.md#1-an-exact-template-and-two-openings)
positions. Coordinates (r,u,v) have metric diag(1,3/4,3/4), so
the physical coordinates are (r,hu,hv) with h = √3/2. Now

    C = 0,    B = (−1/2,−1,0),    y = (1/2,−1,0),
    N = (0,−1−cos Q,sin Q),       d = −v(U−y).

The frame moves by O(η). In the original frame project N−B−y+C
on the template vertical. Its difference from the template value
is at most 4η, and replacing that vertical by the actual one costs
O(η²) since the vector is O(η). Thus |Q−q| ≤ 4η/h + O(η²) and Q > 70η.

Put α = v(A−y), ι = v(I−C), ν = v(V−B) and
σ = |A−y|+|I−C|+|V−B|+|j−N|. Set

    R = (−3√5,−2√5,1),    c₀ = cos Q,   s₀ = sin Q,
    j−N = (r,−c₀ w−s₀ e,s₀ w−c₀ e).

Below334 (4) and the unit equation imply

    ι,e,w = O(ησ),                  r = −6√5 α + O(ησ),
    A−y = α(R+O(η)),               I−C = ι(R+O(η)),
    V−B = (−3√5 α,2√5 α,ν) + O(ησ),
    σ = O(|α|+|ν|).                                                    (3)

Indeed ι and −e have the same weak sign to error O(ησ) and
√5 ι−e/√2 = O(ησ). For A and I the two common bars give relative
errors by their nonsingular horizontal minors. Likewise Z,z
solve the same distances to C,A, so Z−z = v(Z−z)(R+O(η)).
We use the choice v(Z−z) = α only in the constructions.
Neither upper bound uses the motion of Z or W.

The front and back pairs are disjoint graphs over perturbed
convex quadrilaterals as in below334. Their relative order is
unchanged under the small rotation, by reading the continuous
strict comparison at a common interior projection. At A and I,
matching a projection inside the corresponding triangles costs
O(η) times the individual distance, by the corner test of
bearing334 §2. Thus α and ι have the graph sign strictly.
For ν the signed lower bound is −O(ησ). Independently ν ≥ −O(ησ)
by the BU cut of [bearing334 §3](bearing334.md), so ν = O(ησ)
on a negative opening.

Here is the second-order equation, with error uniform even for
arbitrarily small σ.

    0 = √5 ι − e/√2 + Q(α+ν)/4 − 3√10 d α
        + 60α² − (α+ν)²/8 + O(η²σ).                                   (4)

To see the cancellation of the z motion, let Q' denote the signed
angle off flat for the two equilateral triangles on AV, positive
when j is above the plane AVI. Their opposite tips satisfy

    |j−I|² = (3/2)(1+cos Q'),       |N−C|² = (3/2)(1+cos Q).
    Q' = Q − α − ν + O(ησ).

Indeed the signed distance of j from AVI is h sin Q'. The plane
has slope O(σ), and at the projected flat N its height in v units
is α+ν−ι+O(σ²) by the limiting affine coordinates (1,1,−1)
on A,V,I. The change to projected j costs O(ησ), and (3) absorbs
ι. The formula for Q' follows by the mean value theorem.

Subtract the two squared diagonals. Expanding first by coordinates
and then by angles gives

    3w + 180α² − 6√5 ι
       = (3/2)Q(α+ν) − (3/4)(α+ν)² + O(η²σ).

In the actual frame Y−Y₀, X−C, U−y have horizontal parts O(η²).
This follows in turn from the bars to BC, BY, BX since these
limiting bars are horizontal and independent. Subtract the xB
and xU equations to get r(x) = −d/√2 + O(η²). Finally

    0 = (N−x)·(j−N) + |j−N|²/2
      = w/2 − e/√2 − 3√10 d α + 90α² + O(η²σ).

Here the horizontal first component of N−x was kept to first
order, and the two other components can be taken at the flat
limit since w,e = O(ησ). Substitution proves (4).

## 3. Which way can j move?

At j use the height v + tan(Q) u relative to BNy. Its difference
from the plane is −e/c₀. The corresponding differences at A,V are
α+O(ησ), ν+O(ησ). For α > 0 intersect the projected segments jA
and NB. For α < 0 use jV and Ny. In either case the two fractions
from j and N are

    6√5 |α| + O(ησ).

The horizontal edge directions in the first case tend to (1/2,1)
and (−1/2,1), interchanged in the second, and the projected j−N
is (−6√5 α,0)+O(ησ). If either fraction is slightly negative, move
the common projection O(ησ) toward a common interior point with
uniform clearance. This costs O(ησ²) in the relative height
because the slope difference is O(σ). Hence the graph order gives

    α > 0     e ≤ 6√5 α² + O(η²σ),
    α < 0     e ≥ −O(η²σ).

The second line uses the small ν from the BU cut. The use of the
V end here matters for the sharp single-disk constant.

For α < 0 we have σ = O(|α|). Substituting the signs into (4)
and dividing by α gives

    Q ≤ 12√10 d + (479/2)|α| + O(η²).                                 (5)

For α > 0 use (α+ν)² ≤ 2α²+2ν² in (4). Since
60−3√10−1/4 > 50, we get

    (Q−12√10 d + 200α)α + (Q−ν)ν ≤ O(η²σ).

Here |ν| ≤ 2η/h and the negative part of ν is O(ησ).
As Q > 70η, this first gives σ = O(α) by (3), and then

    Q ≤ 12√10 d − 200α + O(η²).                                       (6)

In particular in this range Q ≤ 12√10 d + o(η) holds for
|j−N| = o(η) without needing a predecessor, by (3).

## 4. Two optimizations in vertex balls

Use physical orthonormal coordinates for velocities and norms.
Write [r,u,v] for the vector (r,hu,hv) and R₀ = [R] for the
physical version of R, of length l = 9√3/2. Set

    D₀ = d/η,    b = (Q−q)/η,    f = v(z−z₀)/η,    p = −α/η,

where z₀ is the template z and the differences are taken in the
actual frame. Together with a translation T and rotation vector Ω,
D₀,b,f form nine variables u. For each required label k with flat position
Pₖ, write its displacement in the **original** frame from the
template at q, divided by η, as

    Tₖ u − p Oₖ + O(η).

Here Tₖ is a linear map and Oₖ is the response to a unit positive
opening. To obtain the displayed linear part, use the following
velocities before adding T + Ω × Pₖ. The latter comes from undoing
the actual frame motion, which is O(η). Thus T and Ω are the
translation and rotation vector divided by η.

* Set B,y,C to rest. Give U,N vertical velocities −D₀,b in v
  units. Solve for z on Cy with vertical velocity f and for x
  on BUN.
* Relative to y,C,B,N respectively, give A,I,V,j the velocities

      −p R₀,   0,   −p [−3√5,2√5,0],   −p [−6√5,0,0].

  Then solve for M on **A,z,j**, using the unprimed z.
* A solve on a bar ik means (Pᵢ−Pₖ)·(vᵢ−vₖ) = 0. These are
  displacements from the moving template, so the shift b already
  subtracts the prescribed change q. The minors are invertible by
  slide334 §1. Equations (3), (5)–(6) and the bounds on ν justify
  these velocities up to O(η) for every label used below, **except**
  that on the positive side ν need not be O(η²). There use only
  C,y,U,z,x,M, none of which needs the velocity of V.
  In particular M depends on the displacement of j, for which
  ν affects only the discarded error in (3).

The two programs maximize the indicated linear function under
|Tₖ u − p Oₖ| ≤ 1 on the listed labels.

    value   variables     function                      labels
      L       u, p=0      12√10 D₀ − b                  C y U z x M
      H       u,p         12√10 D₀ − b + (479/2)p       y U z x M N A V j

All listed balls are tight at the respective maximizers. In the
second program relaxing the sign of p is harmless since the
optimizer has .1362 < p < .137. In both, D₀ > 2.

**Certification.** Let Bₖ be the matrix of the relevant velocities,
w the variable vector and g the objective gradient. Solve

    g = 2 Σ μₖ Bₖᵀ Bₖ w,                |Bₖ w|² = 1.                      (7)

[unit334.py](unit334.py) encloses a root near each decimal seed
in the file. It uses outward intervals on the grid 10⁻⁵⁰ and the
inverse of a rational midpoint Jacobian rounded outwards. For
the residual F and fixed midpoint inverse C₀ it checks on a cube
of radius r about the seed wₛ including the multipliers, row by row,

    |(C₀ F(wₛ))ᵢ| + r Σⱼ |(Id−C₀ F'(cube))ᵢⱼ| < r.

Thus the Newton map with this fixed inverse contracts into the
cube. The second pass applies the same test independently about
the refined center, with r = 10⁻²². It also proves nonsingularity.
All multipliers are positive. At the root w₀ put vₖ = Bₖ w₀. For
any candidate velocities uₖ of norm at most 1+O(η) we have

    2 Σ μₖ vₖ·uₖ ≤ g·w₀ − Σ μₖ |uₖ−vₖ|² + O(η).                        (8)

This follows by expanding the squares since g·w₀ = 2 Σ μₖ. It
certifies global optimality and quantifies the loss without a
locality assumption on a competing motion.

For the H program substitute the actual normalized displacements
on a negative disk. By (5) the left side of (8) is at least
q/η − O(η), giving the single-disk upper bound. For the L program
the opening in M also contributes. The two coefficients needed
here, computed at the L solution, satisfy

    m = 2 μ_M v_M·O_M ∈ (67.54,67.55),
    a = 2 μ_y v_y·O_A ∈ (−12.54,−12.52).

With the y ball use (8) on the actual labels, or replace y by A
since T_A = T_y. Put G = q/η − L and denote actual normalized
displacements by uₖ. For p < 0 the y choice and (6) give
G ≤ (200+m)p + O(η). For p > 0 equation (5) gives

    G + μ_y |uₖ−v_y|² ≤ bₖ p + O(η),               k = y,A,             (9)
    b_y = 479/2 + m < 307.05,          μ_y > 12.1,
    294.51224432248 < b_A = b_y + a < 294.51224432249.

The coefficient of p has a direct interpretation. For small
fixed p > 0, replace the y constraint in the L program by A
and include the opening in A and M. Maximize the H objective
at this fixed p. The stationary equations continue analytically
from p = 0 by the certified nonsingularity, and (8) still proves
optimality. Differentiating the tight constraints shows that
the optimum has derivative b_A at zero. Indeed each differentiated
constraint gives vₖ·Tₖ u′ = vₖ·Oₖ, so (7) gives the extra m+a. Section 7 shows that
this first gain is real even with the other vertices present.

## 5. The cost of fitting several disks

It suffices to treat all-negative openings. Project on the normal
R₀/l to the flat Cyz, choosing height increasing along R₀. In
each disk the interval from the height of CAz to that of Cyz at
a common interior projection is disjoint from the corresponding
intervals of all other disks. This is just the **adjacent** pair
F₂,F₃ in [pair334 §2](pair334.md#2-the-only-two-possible-interleavings).
The order is uniform for small η by the pair argument there.
The same order holds throughout the common overlap by convexity
and disjointness.

Read these intervals a large fixed multiple of η from the
projected template y toward the centroid, so this projection lies
in every triangle. Subtract the flat height and divide by η.
Call the intervals [sᵢ,tᵢ]. Their endpoints differ from the normal
components of u_A,u_y respectively by O(η), because each plane
has slope O(η). Their lengths satisfy the stronger estimate

    tᵢ−sᵢ = (l+O(η))pᵢ.

Indeed the triangles have a common base Cz. At projected A the
height difference is the normal component of y−A up to a slope
correction O(η|A−y|). The affine difference changes by a factor
1+O(η) going to the readout point since it vanishes on the base
line a distance bounded below away from A. With two disks the
intervals have lengths O(D/η) by comparison of corresponding
planes, proving the small diameter claim by (9).

All intervals are inside [−1−O(η),1+O(η)]. Summing the A choice
of (9) gives G ≤ 75.6/n + O(η). For the stronger estimate let
s* be the normal component of v_y in the L solution. Both
endpoints of every interval satisfy, by (9) and then convexity
for every s in between,

    G − K₀η + 12.1(s−s*)² ≤ 307.05 pᵢ

for a uniform K₀. When G' = G−K₀η > 0 integrate the reciprocal
of the left side. Disjointness gives

    n (l−O(η))/307.05 ≤ π/√(12.1 G').

This gives the 1266/n² bound and hence the upper half of (1)
for arbitrarily large stacks.

Finally use (8) from the H solution on two disks. The y endpoint
of the lower interval is no higher than the A endpoint of the
upper one. At the optimizer the y component exceeds the A
component along the normal by l times its opening parameter p₀. Thus these two endpoints
alone lose in total at least

    μ_y μ_A (l p₀)² / (μ_y+μ_A) − O(η)

by weighted least squares, here with the H multipliers. Since
μ_y > 1.878, μ_A > 24.4, p* > .1362, subtracting half this loss
from H gives q/η ≤ 110.78 + O(η).

## 6. Attaining L throughout a stack

Use the exact L solution scaled by ρ = η−K₁η², with K₁ large
and fixed. Make the motion of [below334 §§3–6](below334.md)
with the following changes. Work before the common rigid motion.
Set

    t = D₀ρ/4,            sin Q₀ = sin q + bρ.

Start at the Q₀ template, then use below334's λ motion with
0 ≤ λ ≤ κη² and signed opening 0 < |a₀| ≤ κη². Here a₀ is the
parameter called a there. Change the initial drops of X,U to
3t,4t, and add fρ to the prescribed height increment of z.
Give A,Z the height changes of y,z respectively plus a₀.
Give I the change of C plus η²a₀, and V that of B plus ta₀.
For j prescribe

    (v+tan(Q₀) u)(j−N) = β a₀

in the A,V solve (u denotes the second coordinate again), and
choose β to make |j−x| = 1. Finally
apply translation ρT and rotation with normalized quaternion
(1,ρΩ/2) to all disks.

**Solving the last condition.** At a₀ = 0 the exact retraction
A,Z,I,V,j → y,z,C,B,N still holds. Thus E = (|j−x|²−1)/2
factors analytically by a₀. At the flat origin the β derivative
of E/a₀ is 1/√2 by the j height column before the last
constraint in [split334 (4)](split334.md).
For λ = 0, β = 0, the actual frame is already fixed. The
calculation of (4) gives

    E/a₀ = (q + bρ − 12√10 D₀ρ)/4 + O(η²) = (q − Lρ)/4 + O(η²).

Here and below when computing a trial cost we retain E on the
left of (4). The estimates used in its derivation follow directly
from the prescribed ι,ν,e and the bars before imposing the last
distance, for these trials. In particular w = O(η|a₀|) by the
j equations. Changing λ costs O(λ) on the quotient. For K in
(2) sufficiently large after K₁, the implicit solution has
η² ≤ β = O(η). The signed split a₀ |(j−N)/a₀| still has positive
derivative tending to 6√5 and can be prescribed independently.

**Tolerance.** At zero λ and opening the normalized first-order
displacements per ρ are the L velocities with X,Y vertical speeds
−3D₀/4,0 before rigid motion. The replay checks the squared
speeds at B,N,X,Y,W below .9. The retracted labels share their
base speeds. All errors in position are O(η²), including λ and
opening changes, uniformly for q ≤ Lη. Thus K₁ can be chosen
before K. For q ≤ (L−ε)η with ε fixed positive, take ρ a fixed
fraction of η sufficiently close to η. Replace η² in the ranges
of λ,a₀ and the I multiplier by c'η with c' small depending on
ε. The low trial cost gains only O(c'η), so the same argument
works with β bounded below by c'η.

**Embedding.** The strict internal tests of below334 §4 use
only the directions of the vertical drops and the normalized
openings. All persist, including the 17 xj tests for either sign.
In its plane table the BCY, ByC and BNy comparisons are unchanged
in sign. The rise of N over the two front planes at λ = 0 is
at least bρ with b > .4. Relative to BNy the j height divided
by a₀ is β + O(λ), and relative to the front planes the gains
at I over C have multiplier η² + O(λ). Choose κ small. The V
multiplier at BNy is t + tan(Q₀)(2√5+O(η)) + O(λ). For the
BXU test relative to B the plane is now

    v + t((4+o(1))r + (1+o(1))u) = 0.

This follows at X,U from horizontal rows (1/2,1),(1,0).
It puts I,A above and x below. At V on a negative opening
the gain divided by t|a₀| tends to 10√5−1 > 0. With the
fixed fractional margin any errors O(κ) from the larger range
can be made small by restricting λ and |a₀| to κ c'η.

**Separation.** Use below334 (7)–(8). The λ and opening columns
are the same at the origin, so the 278 strict tests and the
speed bounds persist. In the 46 tilted tests of below334 §5
make just these additional changes to the triples there.

    BXU BXU    (16,4,1)       BUx BXU    (16,8,1)

The replay checks all 46 with the new drops, including the
extreme horizontal gains over B,Y. The matched N pairs still
take the extra tan(Q₀) u term, which helps by the same strict
u sign. With N only on the left its rise helps. The change at
z affects none of the flat tests. In particular the first-order
speed calculations for nonhorizontal corners are unchanged,
since the added fρ is common. Leveling on left matches costs
O(λ_max/t + |a₀|_max/t + η) in the tilt coefficients, as before.
Hence the separation is bounded below by a positive multiple
of η times the λ step. The diameter and order argument of
below334 §6 now gives (2), choosing c small after κ. For two
disks one can take either sign on each with |Sᵢ| = D/12.

## 7. Attaining H on one disk

Use the H solution at scale ρ as in §6. Hold B,y,C fixed before
rigid motion and set sin Q₀ = sin q + bρ. This time b is negative.
Take q = Hη − Kη² with K large after K₁, so Q₀ is positive.
Solve Y on BC and X on BY with heights

    v(Y) = .43 D₀ρ,               v(X) = −.6 D₀ρ.

Use λ = 0, the same U drop D₀ρ, and the same fρ prescription at z.
Take a₀ = −pρ. Use the other specifications of §6, including
the I,V multipliers η²,t. Now α = a₀ exactly. With β = 0 the
diagonal calculation gives

    E/a₀ = (q + bρ − 12√10 D₀ρ − (479/2)pρ)/4 + O(η²)
         = (q − Hρ)/4 + O(η²).

Thus β ≥ η² exists as before. The first variation of Z−z is
a₀ R by the two common bars. The replay bounds the squared
velocities of the remaining labels C,B,X,Y,Z,W below .995.
I has the velocity of C. This verifies the tolerance after the
same rigid motion using the new parameters.

The negative plane tests use only ByC, BNy and BXU. The first
two work as in §6. At BXU divide the horizontal coefficients by
D₀ρ instead of t. They tend to (1,.1). Thus A is above this
plane since D₀ > p, I is above by the X drop, and the gain at V
divided by D₀ρ |a₀| tends to 2.8√5−1/4 > 0. The U to A split
now has limiting direction

    (0,0,D₀/p) − R,                      15 < D₀/p < 16.

The replay checks the twelve affected strict pairs using one
covector per pair for both endpoints. All other strict tests,
including the extra segment, retain their previous limiting
directions. Thus the upper coefficient for one disk is attained
to the stated order.

The same single-disk argument works for the fixed small p
continuation in §4, using the X,Y choice of §6. In the continued
program the omitted y and Z balls have strict slack for p > 0
small since v_y·O_A < 0 < v_z·O_Z at zero and A,z are tight.
The other unused constraints remain slack by continuity or
duplicate the C velocity. The U to A split tends in direction
to the vertical as p decreases to zero. Thus the negative strict
and plane tests persist. At each such p the attained leading
q/η is the continued objective, with derivative b_A at zero.

## 8. Replays

Run `python3 -BS unit334.py` and `python3 -BS unitsample.py`.
The first checks the optimization certificates, margins and
support tests. The second constructs exact instances at η = 10⁻⁸
using the printed seeds in the first file as rationals, scaled
by .99999η. It uses the third sphere at j centered at x, then
checks the sign of the oblique height. The multiplier at I is
η/100000. These are independent finite tests.

* One disk has sin(q)/η = 111.75.
* Eight disks have sin(q)/η = 85.80, λ step Δ = 10⁻¹⁵ and
  alternating openings ±Δ/60. Their minimum set distance
  exceeds 10⁻²⁶, including xj.

All labelled vertex errors are below .999995η. The sphere
intersections and rigid motions use outward intervals on the
10⁻⁸⁵ grid. As in [below334 §7](below334.md#7-two-certified-stacks)
the tests cover 153 internal pairs per disk and 324 comparisons
per disk pair on the 10⁻³⁵ grid with rounding allowance.

Changing the alternating openings to ±Δ/40 makes each magnitude
smaller than .039Δ but the difference larger. An interval solve
shows that the second VA then pierces the interior of the third
VjA. Thus in this example dropping the difference test from
below334 (7) would lose disjointness.
