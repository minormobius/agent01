# Seven 07 · Where B leaves its tolerance boundary

30 December 2026 · Draft for independent review ·
[Interval replay](release.py) · [Fixed angle](radius.md) ·
[Small tolerances](fringe.md)

Start at the critical exterior angle H* and decrease H to the
original fourchain angle. Below H* take the **least position
tolerance R that allows arbitrarily large finite disjoint families**.
B leaves the boundary of its ball exactly once. The change occurs
between **.564574° and .564577° below H***. The optimal five marks
change velocity there. R keeps its first derivative and its second
derivative drops.

At the original angle B has between 739 and 740 billionths of an
edge of slack. Insisting that B still touch in the contact problem
raises R by only **52 to 63 trillionths** of an edge. Section 4
bounds this difference directly.

## 1. Templates and conclusions

Use the six closed balls and unit disks of [radius §1](radius.md#1-setup-and-counts),
from the eight faces through the complete five stars. All distances
are in units of an edge. Use [dial §1](dial.md#1-what-is-prescribed)
for the angle H, the critical H*(r) and the template in the frame
U = 0, A = a, B = b, C = c, O = o. Write h = √3/2 and k = (a × b)/h.
Consider the whole box

    −.37235901 ≤ r = a·c ≤ −.37235899,
     .86332768 ≤ w = b·o ≤  .86332771,
    0 ≤ s = sin(H*−H) ≤ .01045,       H = H*−arcsin s.

Only D moves as s changes. Write D₀ for its position at H*,
M₀ = (D₀−b) × (c−b), p = D₀−(b+c)/2. Then

    D(s) = (b+c)/2 + √(1−s²) p + s M₀.

At every s > 0 the conclusions of radius hold with R = R(s,r).
Below R disjoint cardinalities are bounded. At R arbitrarily
large finite families exist, yet **no infinite family exists**.
Above R there is a continuous disjoint family. At s = 0 the infimum
is zero, with just one copy possible at zero tolerance and continuous
families at every positive tolerance.

For the maximum count with pairwise distance at least d > 0, put
ξ = η−R where η is the tolerance. For |ξ| sufficiently small,

    n(η,d) = Θ(1 + max(ξ,0)²/d + log(1 + R/(|ξ|+√d))).            (1)

The implicit constants are qualitative. These are local disks.
There is no requirement of extension to an annulus.

The **contact problem** asks for the least tolerance allowing
the four marked triangles with their unit bars and Φ ≥ 0, where
Φ is the product of the oriented unit normals of UAB and BDC.
At the least tolerance Φ = 0 and the five marks U,A,B,C,D are
unique. O can be restored with strict slack for s > 0. Throughout
the positive range U,A,C,D touch. There is a switch s_B(r) with

    .009853520 < s_B < .009853560,
    .002872094 < R(s_B,r) < .002872107,                           (2)
    −1.344 < ds_B/dr < −1.343,
    −.392 < d[R(s_B(r),r)]/dr < −.391.

B touches through s_B and has slack afterwards. The switch and
R are independent of w on the stated box. For every exact unit
solution in the [fourchain box](fourchain.md#2-exact-equations-and-the-projection)
the original s lies in (.01043175,.01043179). Its angle is
between .033129° and .033134° below the switch.

## 2. Following two stationary solutions

Use [radius (4)](radius.md#3-finding-the-contact-point) in the
template frame. Put Y = (0,a,b,c,D(s)), X = Y+Rv. E is the
differential of the seven half squared bar lengths, Z the stress
matrix with weights z, and μ a scalar on each vertex block. The
polynomial Ψ is the product of the two cross products divided
by h², equal to Φ on the bars. In both systems impose

    E(X)ᵀ z + μ v = ∇Ψ(X),
    (E(Y)v)_e + R |v_i−v_j|²/2 = 0                 on bar e = ij,
    |v_i|² = 1                                     on I = {U,A,C,D},
    Ψ(X) = 0.

Complete these equations with one further row. Name the resulting
branches T and F, and use primes for derivatives in s.

| Branch | Last condition | Certified interval in s | Derivative |
| --- | --- | --- | --- |
| T | g = (v_B·v_B−1)/2 = 0 | [0,.01045] | −.9 < μ_B′ < −.7 |
| F | μ_B = 0 | [.00980,.01045] | −.5 < g′ < −.3 |

Section 6 verifies analytic solutions on the indicated intervals,
positive multipliers on I, positive total weight m = ∑ μ_i and

    R < .0031,      .285 < R′ < .300,      .070 < R″ < .120.      (3)

At s = 0 on T both Ψ(Y) and Ψ(Y+Rv) vanish. The replay checks
∇Ψ(Y+tRv)·v > 0 for 0 ≤ t ≤ 1, so R = 0. The T multiplier μ_B
has opposite signs at the endpoints in (2). It vanishes exactly
once. There the T solution solves F and lies in the certified
uniqueness box for F. **All variables agree** at the switch.
The derivative signs now allow T up to s_B and F thereafter.
Implicit differentiation gives s_B′(r) = −∂ᵣμ_B/∂ₛμ_B on T,
and the last line of (2) follows by the chain rule.

For O use the nearest point on the circle of common tips of
X_U and X_A. Here is a check that stays regular at R = 0. Put

    A = X_A−X_U,       α = o·(v_A−v_U) − v_U·A,
    p₀ = o−a/2,        p₁ = −(v_A+v_U)/2 − α A.

The axial error is Rα since (o−X_U)·A = 1/2 + Rα.
The perpendicular vector is p₀+Rp₁. The squared distance from
o to the circle is therefore

    R² [α² + ((2p₀·p₁ + R|p₁|²)/(|p₀+Rp₁|+h))²].

The bracket is below .9 on both branches. This proves the claimed
slack and explains why w drops out.

## 3. Global minimality

Write X for the selected stationary list. On the whole coordinate
box of radius .0031 about Y, for independent W,V the replay checks

    Q(W) + E(V)ᵀE(V)/10  positive definite,
    Q(W) = μ + R [Z − ∇²Ψ(W)].                                   (4)

For s > 0 compare any feasible list X+Δ at η ≤ .0031 to X.
Set ζ = (η²−R²)/(2R), q_i = ζ−v_i·Δ_i. For every touching ball
q_i ≥ |Δ_i|²/(2R). Taylor expansion, using the exact bars as in
[radius §4](radius.md#4-a-global-bound-over-the-six-balls), gives

    Φ(X+Δ) = m ζ − ∑ μ_i (q_i−|Δ_i|²/(2R)) − ΔᵀQ(W)Δ/(2R)        (5)

at an intermediate W. The midpoint V satisfies E(V)Δ = 0.
Every summand subtracted in the sum is nonnegative. Hence Φ ≥ 0
requires η ≥ R, with Δ = 0 at equality. Moreover for some b > 0,

    Φ(X+Δ) ≤ m ζ − b ∑_{i in I} q_i.                              (6)

Indeed Q on Δ controls a positive multiple of |Δ|² and all
weights on I are positive. No estimate degenerates here as μ_B
tends to zero at the switch.

On the continuation of T beyond the switch μ_B is negative.
If one **requires** B to touch at the trial radius η, the B term
in (5) vanishes exactly, and m is still positive. The same global
argument proves that R_T is the optimum under this extra condition.
This comparison concerns the contact problem alone.

## 4. The derivative jump and the cost of requiring contact at B

Differentiate Ψ(X) = 0. The bar part of the gradient kills X′ and
μ_i v_i·v_i′ = 0 on both branches. Thus

    m R′ = −μ_D v_D·D′.                                           (7)

The slopes agree at the switch. Differentiating (7) once gives
the test of R″ in (3), using D″ = −p/(1−s²)^(3/2). At s_B it gives

    .09477 < R_T″ < .09484,       .09445 < R_F″ < .09450.

Here is an exact expression for the jump. Evaluate at the switch,
put u = v_T′−v_F′, α = μ_B,T′, β = g_F′. Then X_T′−X_F′ = R u,
E(X)u = 0, and v_i·u_i vanishes on I and equals −β at B. In
particular the five marks have different one-sided velocities.
Subtract the differentiated stationarity equations and dot with
u. The difference of z derivatives drops out. This gives

    uᵀQ(X)u = α β.

To relate this identity to the radii, compare the two solutions
at the **same** s. Apply (5) at F to Δ = X_T−X_F with η = R_T.
Both have zero Φ, all four balls on I have equality and μ_B,F = 0.
Thus, writing Q_F with the multipliers and radius of F,

    m_F (R_T²−R_F²) = ΔᵀQ_F(W)Δ.                                  (8)

Divide by (s−s_B)² and take the limit. By the common slope and
Δ′ = R u at the switch,

    R_T″−R_F″ = R α β / m ∈ (.0003231,.0003234).                  (9)

Consequently R is C¹ and strictly convex with a downward jump in
the second derivative. In radians t = H*−H this remains true since
R_tt = (1−s²) R″−s R′ is positive on both sides by (3), and the
jump is multiplied by 1−s_B².

For the small difference at the original angle use (8) without
subtracting rounded radii. Put δ = R_T−R_F, l = v_T−v_F and
j = l/(s−s_B). Substitute Δ = R_F l + δ v_T into (8). With Q = Q_F(W),

    δ/(s−s_B)² = R_F² jᵀQj /
        [m_F (R_T+R_F) − 2R_F lᵀQv_T − δ v_TᵀQv_T].              (10)

The denominator is strictly positive. The replay uses a coarse
interval subtraction only for δ in that denominator. It bounds
j by componentwise ranges of v_T′−v_F′ between the switch and s.
For all s_B < s ≤ .01045 the quotient lies in (.000150,.000184).
Using the last cell for the original s gives the stated
52·10⁻¹² < δ < 63·10⁻¹². The slack uses R_F(1−|v_B,F|).

## 5. Why this contact still gives the packing threshold

We detail the checks needed to carry the fixed-angle proof across
the switch. For every allowed template and every trial tolerance
up to .0031, the chord and triple product tests of [radius §2](radius.md#2-the-range-of-shapes)
give its (3). In particular any common labelled limit of disjoint
pairs has Φ ≥ 0 by dial. Equations (4)–(6) and compactness now
give the bound on cardinalities below R and the unique first
five limiting marks at R. This argument takes limits of vertex
lists, allowing degeneracies on the other faces.

**Upper count.** Use the frame of the stationary marks, writing
b,c,D,k for the corresponding vectors there, f = c·k and
M = (D−b) × (c−b). The shape parameter r at contact is in
(−.37258,−.37230). Every allowed O gives w in (.860,.867).
The replay verifies, with all vectors in this same frame,

    v_C·[−f(b−c/2)/h²] > .19,    v_C·(b × c) > .49,    v_D·M < −.59.

These strict signs suffice for [radius (8)](radius.md#5-ordering-at-c-and-the-upper-count).
In positive UAB order the limiting C displacement normalized by
the sum of its length and the largest U,A,B displacement is a
nonnegative combination of the first two tested vectors. The
UC,BC bars determine the first coefficient and the UBC comparison
gives the other sign. The normalization precludes both coefficients
vanishing. If only D survives after normalizing by the largest
of all five displacements, BD and CD put it parallel to M.
Thus the C and D projections control the full difference.

In particular the four q coordinates in (6) suffice in the layer
argument of radius §5. With T the sum of those four coordinates,
layers T comparable to a scale larger than a large multiple of
|ζ|+√d have bounded cardinality by spacing in (q_C,q_D). At
smaller scales use spacing in B height, or the same two projections
if ζ < −√d. This gives the upper half of (1). At η = R the C
projection still orders close pairs. The replay checks all the
strict inequalities on v_U in [radius §7](radius.md#7-why-there-is-no-infinite-family-at-equality).
Its radial tests cover the r,w ranges just given. Thus a converging
infinite disjoint sequence would again force an excluded direction
at U. Neither step needs μ_B > 0.

**Lower count.** At contact take the nearest O of §2. The positive
times of [tangent](tangent.md) give the continuous family and the
term involving max(ξ,0)². For negative times the replay verifies
the [fringe](fringe.md) strict comparisons at these actual contact
marks and outward directions, including a positive product at B.
One adjustment to [radius §6](radius.md#6-the-two-lower-constructions)
keeps B inside its ball even at the switch.

For fixed R > 0 let a₀ = |ξ|+√d be small compared with R.
The seven bar rows at X together with **all five** radial rows
v_i have full row rank. On exact bars prescribe distances
(R−2a₀)|v_i| to the five template points by the implicit function
theorem applied to squared distances. The new marks differ from
X by O(a₀). They start inside η with margin at least a₀, including
at B. O still has slack by continuity. The change in Φ is O(a₀).
As in radius §6 use negative times −t for

    K a₀ ≤ t ≤ c √a₀

with K large and c small. At B,C,D the backward velocities point
strictly inwards, and the other three marked displacements are
O(t²). With a sufficiently small fixed geometric ratio between
successive times, the comparison gives separation at least a
positive constant times the larger squared time. This yields
the logarithm in (1) and arbitrarily large finite families at R.

On compact subintervals away from zero all the preceding arguments
are uniform by strictness and compactness, including the rank test
and the choice of times. Near s = 0 use [fringe (3)](fringe.md#1-the-count).
The zero of the maximum Φ there agrees with the inverse of R
by (5) and attainment at X. Thus H−H_c has the sign of ξ and
magnitude comparable to |ξ| by (3). Also max(ξ,0) ≤ η, and changing
the numerator inside the logarithm from η to R changes that term
by at most log 2. This gives uniformity down to zero. If η = 0
the marks coincide for every copy and a single embedding exists
near H* by the time-zero construction of fringe.

**A consequence of the switch.** Set the tolerance by solving the
all-touching equations T and then allow every copy the usual six
closed balls. Up to and including the switch every disjoint
family is finite at each positive s, with no bound on its size. Immediately
past it the same prescription allows a continuous family. In fact,
for ρ = s−s_B > 0 sufficiently small, at η = R_T we have

    n(R_T,d) = Θ(1 + ρ⁴/d + log(1 + R/(ρ²+√d))).

This follows from (1) and (10) since ξ is comparable to ρ². The
fourth power makes the effect of freeing B small at fixed separation.

## 6. Reproduction

Use Python 3.10 or later with assertions enabled. In addition to
the [radius replays](radius.md#8-replay-and-scope) run

    python3 -BS curvature.py
    python3 -BS release.py

The verifier uses outward integer intervals on the 10⁻¹² grid of
[neighbor.py](neighbor.py). Floating point elimination suggests a
center x and matrix C only. The proof uses the rounded entries
as fixed grid values and tests everything again with intervals.

* Divide s into 209 closed cells of width .00005 for T and take
  the last 13 for F. Use the full r interval in every cell. For
  the 28 residuals F₀, J = ∂ₓF₀, take a box of radius .0001 about
  x. The map x ↦ x−C F₀ has derivative T₀ = Id−CJ of maximum
  absolute row sum below one throughout. Its image is enclosed
  using the value at the center and parameter midpoints, the two
  parameter derivative terms at fixed center over the parameter
  box, and T₀ times the centered variable box. Strict inclusion
  proves existence and uniqueness there. The preceding cell's
  root enclosure lies in the next box at every seam.
* For a template derivative V with x fixed, the negative parameter
  derivative of F₀ in row order is

      (−[Z−∇²Ψ(X)]V, −E(V)v, 0₅, −∇Ψ(X)·V).

  Call this list y. For each parameter the solution derivative
  solves u = Cy+T₀u. Starting with [−6,6] in every coordinate,
  check strict inclusion and apply four steps in total.
* The refined tests at zero, the switch interval and its endpoints,
  and the original angle use smaller boxes with radii at least
  5·10⁻⁷. Their root enclosures are checked inside the corresponding
  sweep boxes. The original s is −Ψ(Y)/√(1−f²) by dial, with
  0 < H < π and H* < 3π/4 in the box. The degree bounds use two
  alternating partial sums for arctan(s/√(1−s²)).
* Positive interval pivots certify (4) and the Gram matrix for
  all twelve rows in §5. In (10) the hull of both stationary
  positions encloses W coordinatewise. The last estimate uses
  the original [fourchain.py](fourchain.py) coordinate uncertainties
  carried through the s and shape bounds.

This result covers the approach from H* through the original
fourchain angle. The fully shut hinge at H = 0 has a separate
[packing problem](pole.md).
