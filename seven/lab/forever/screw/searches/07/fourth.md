# Seven 07 · A fourth mark reaches its tolerance limit

30 December 2026 · Draft for independent review ·
[Replay](fourth.py) · [Polynomial arithmetic](arc07.py) ·
[Previous threshold](shift.md)

At the local shut-hinge threshold the three tight marks B,O,C
are joined by A when r decreases past a curve r_A(η). In the
limit of small mark error the crossing is at

    −.372530645671 < r₀ < −.372530645670,
     .858835124182 < wₚ(r₀) < .858835124184.

It moves with the tolerance η according to

    r_A(η) = r₀ + σ η + O(η²),          −1.5160653 < σ < −1.5160652.    (1)

At r₀ itself, A has slack for every sufficiently small positive η.
The threshold is continuously differentiable across the change.
Its second r derivative jumps **up** as A leaves the boundary.

The count from [shift](shift.md) continues across the curve.
At the threshold even arbitrarily large finite stacks are excluded,
including where the multiplier at A vanishes.

## 1. Range, disks and conclusion

Use the frame, unit bars and special limits in
[peak §1](peak.md#1-scope-and-parameters). In one common frame the
six vertices U,D,O,A,B,C must lie in closed balls of radius η
about 0,0,o,a,b,c, respectively. As there,

    h = √3/2,    a = (1,0,0),     b = (1/2,h,0),
    o = (1/2,(w−1/4)/h,z₀),      c = (r,(1−r)/(2h),f),

where |o| = |c| = 1 and z₀,f > 0. The chord OB is free.
Take the first two rows and any proper subset of the third
row below, with exactly the labelled identifications. Each copy
must embed with unit equilateral faces.

    Base   UOA UAB UBC BDC UCS USZ UZP UPO AGB BGF BFE BED CDI CIL CLV CVS
    A      AOR ART ATJ AJG
    D      DEX DXY DYW DWI

The new range is

    −.372600 ≤ r ≤ −.372350,          wₚ(r)−.000003 ≤ w ≤ wₚ(r)+.000025.    (2)

Here (uₚ,tₚ,wₚ) continues the solution of peak (5) at z = 0.
In defining the compact set K of peak, use its same positions
and branches with (2) and the moving intervals

    |u−uₚ(r)| ≤ .000050,     |t−tₚ(r)| ≤ .001,     |z| ≤ .002.             (3)

Work in a sufficiently small fixed open neighborhood of K in
templates and Base and A positions. There is no neighborhood
condition on the extra tips at D. Constants are uniform in this
range, all sufficiently small η > 0 and all d > 0, for each such
neighborhood. These are local conclusions. Other links could
change the unrestricted count.

Define W as in shift (5), explicitly recalled below, and put
ξ = W(r,η)−w. For the maximum number of copies at pairwise
set distance at least d,

    ξ > 0       M = Θ(1 + log(1 + η/d) / log(1/ξ)),
    ξ ≤ 0       M = Θ(1).                                                (4)

For ξ > 0 there is an infinite disjoint sequence without a fixed
minimum separation. For ξ ≤ 0 every disjoint family is uniformly
bounded since each finite subfamily has positive minimum separation.

At the optimizing positions for W, the marks B,O,C are tight
throughout and U has slack. D coincides with U in the limit
template. A is tight for r ≤ r_A(η) and has slack for r > r_A(η).
There is exactly one crossing in (2). We also get

    W = wₚ + Λ η + Γ η² + O(η³),       1.33 < Λ < 1.35,   −5.5 < Γ < −5.2.

Write [·] for the limit from larger r minus that from smaller r
at a crossing. With a single constant J we have

    [Λ″] at r₀ = J,          [W_rr] at r_A(η) = J η + O(η²),
    .53374758 < J < .53374760.                                          (5)

## 2. Continuing the zero-error calculation

Let S be the ARTT product on the first column in peak (3).
Write p = (uₚ,tₚ,wₚ). The three equations for p are

    F(p,r) = (S, Sᵤ, Sₜ) = 0,                    z = 0.

The checker encloses the solution over the entire r interval
by three degree-eight polynomials, each with error at most 10⁻²¹.
Section 6 gives the verification. In the old overlap these solutions
are inside the original box in peak. They agree there by the
negative definite u,t Hessian and strict decrease in w. Indeed a
stationary zero must maximize S at its w, and two such maxima at
distinct w would contradict strict decrease.

Here are the inputs used from peak for the larger r interval.
The replay splits (2) into 16 equal intervals in r, encloses p
on each, and verifies the following.

* On (2),(3) the inverse, coefficient signs and open hinges of
  peak §§2–3 hold. Both S_w and S_z are negative. At z = 0 the
  u,t Hessian is negative definite. This uses `peak.high` and
  `peak.hessian` on outward rectangular enclosures.
* At p the first column Y⁰ has the nonzero B component and
  strict products of peak (8). The C velocity has strictly
  positive coefficients in the two spokes of the CLV sector.
  The signs for the comparisons with E and B are in `peak.high`.
* For 0 < δ = wₚ−w ≤ .000003 the construction at uₚ,tₚ,z = 4δ
  in peak §5 keeps S ≥ 820δ by the same two derivative bounds.
  The coefficient sums, ZC opening, regular tip at F, 325
  within-copy tests and 676 ordered comparisons are verified
  anew. The separate single-copy construction of shift §5
  with q = .0001 passes the 325 tests over all of (2).

In particular the neighborhood estimates of peak apply with
these moving intervals. At fixed r the maximum argument compares
the same u,t rectangle for every w. When a proof needs slight
changes of the actual r at an endpoint, the contraction, strict
signs, regularity and comparison certificates persist on a
slightly extended range by compactness. The vanishing factors
in the δ construction have already been removed as in peak §5.
The actual frames used in the upper proof converge to a stationary
point, interior in u,t,w,z. The underlying order and contraction
of [series §3](series.md#3-contraction-at-the-resulting-limits)
hold throughout a larger template rectangle.

## 3. Optimization with and without A

Use five positions X = (0,a,b,o,c) in order U,A,B,O,C. For an edge
e = ij put e(X) = Xᵢ−Xⱼ. Define

    r(Y) = 1−|AC(Y)|²/2,     w(Y) = 1−|OB(Y)|²/2,
    Φ(Y) = wₚ(r(Y)) − w(Y),            P = max Φ(Y).                    (6)

Use the seven unit bars UA, UB, AB, UO, AO, UC, BC and all five
balls about X. The actual UAB frame recovers the template at
r(Y),w(Y). Hence the sixth mark can be taken at D = U in this
optimization. W is the root of P = 0 in w near wₚ.

Write Y = X+ηv and use the scaled objective and bar constraints

    L(v) = (Φ(X+ηv)−Φ(X))/η,
    C_e(v) = e(X)·e(v) + η |e(v)|²/2 = 0.

They extend analytically to η = 0. Put fᵢ(v) = (|vᵢ|²−1)/2.
Write E(Y) for the matrix with rows x ↦ e(Y)·e(x). For selected
ball equalities the stationary equations are

    ∇Φ(Y) = E(Y)ᵀ z + (μᵢ vᵢ)ᵢ,     C_e = 0,    fᵢ = 0 on selected balls.  (7)

Other ball multipliers are zero. A selected equality is allowed
a signed multiplier when defining an analytic continuation.
Feasibility and nonnegative multipliers are checked separately.

### First leave out the A inequality

At η = 0 and w = wₚ use the three equalities B,O,C. The solution
v,z,μ is given explicitly by [shift (6)–(7)](shift.md#2-an-exact-five-point-maximization).
The solve for U from B,O,C and then A from U,B,O is regular.
After eliminating A,U from the force equations, the remaining
BC row is independent of the three selected ball rows because
both transverse forces in shift (7) are nonzero. The quadratic
form Σ μᵢ |xᵢ|² is positive definite on the common constraint
kernel since the three multipliers are positive and B,O,C
determine the remaining velocities. Hence the bordered Jacobian
of (7) is invertible. This continues the solution analytically,
uniformly for small η and w close to wₚ.

Denote this continuation by v⁰. Let P⁰ be Φ evaluated there
and W⁰ the root of P⁰ = 0. The root is analytic because at η = 0
we have P⁰ = wₚ−w. Define the excess of A along that root by

    g(r,η) = f_A(v⁰(r,W⁰(r,η),η)).

The replay gives −2.55 < g_r(r,0) < −2.54 over (2), with g
positive at −.372530645671 and negative at −.372530645670.
Thus g has one zero r₀ at η = 0. By continuity and the implicit
function theorem there is a unique crossing r_A(η) for small η.
The sign of g is positive to its left.

### Impose A as a fourth equality

For the whole subinterval −.372600 ≤ r ≤ −.372530640000 the
checker certifies a second analytic solution at η = 0, w = wₚ,
now imposing A,B,O,C. Its velocities and multipliers are within
.0003 per coordinate of the three-ball solution with a zero
appended for μ_A. Section 6 gives the Jacobian and contraction
check. Consequently this candidate also continues to small η
and nearby w. Write W⁴ for the root using its critical value.

For both candidates the B,O,C multipliers exceed .1, |v_U|² < .5
and v_B·Y⁰_B < −2 at η = 0, w = wₚ. Here Y⁰ is the first column
from §2, distinct from the mark velocities v⁰. The signs persist
locally uniformly. The fourth multiplier needs a separate test.

At fixed r,w,η near the change, solve the three-ball equations
for the objective L−θ f_A. Denote the solution by v(θ), and put

    D = −∂θ f_A(v(θ)) at θ = 0.

At the change at η = 0 the replay gives D > 12. Thus the unique
small θ imposing f_A = 0 has the sign of f_A(v⁰), and equals
f_A(v⁰)/D + O(f_A(v⁰)²) with D evaluated at the same parameters.
This is exactly the four-ball solution since θ is μ_A and at the
change both branches coincide. Away from the change on the left
the multiplier stays positive. Indeed at zero tolerance another
zero would solve the three-ball equations with positive B,O,C
multipliers, hence equal the unique solution of shift (7), forcing
another zero of g. Compactness gives the same strict sign away
from the change for small η and w near wₚ.

Thus for each w near wₚ select three balls when f_A(v⁰) ≤ 0
and four when it is positive. Each selected solution is feasible
and gives the unique global maximum in (6). To recall the
argument, let Y* be the selected maximizer candidate and
dᵢ = Y*ᵢ−Yᵢ for any feasible Y. Taylor expansion, (7) and
subtraction of the squared bars give

    Φ(Y*)−Φ(Y) = Σ μᵢ v*ᵢ·dᵢ + O(Σ |dᵢ|²).

For each selected ball v*ᵢ·dᵢ ≥ |dᵢ|²/(2η). The three terms
at B,O,C control the whole squared error by the regular solves
for U,A. The A term is nonnegative even at the change. This
proves uniqueness and keeps the uniform estimate

    P−Φ(Y) ≥ c v*_B·(Y*_B−Y_B),                  c > 0.                (8)

In particular this argument needs no positive lower bound on μ_A.
The two critical values join with matching first derivatives,
as detailed below. Both have w derivative near −1 so P has a
unique root. At W⁰, if g ≤ 0 the root is W⁰ itself. If g > 0
then W is on the four-ball branch, since any root on the
three-ball branch would have to equal the infeasible W⁰.
This proves the claimed active marks.

## 4. Speed, loss and curvature

### Differential checks

All quantities in this calculation are on the three-ball branch
at η = 0, w = wₚ. Set k = wₚ′, k₂ = wₚ″, E = E(X). For a right
side F,h let x solve the linear equations

    (μᵢ xᵢ)ᵢ + Eᵀ y + (νᵢ vᵢ)ᵢ = F,
    Ex = h,       vᵢ·xᵢ = 0 for i = B,O,C,       ν_U = ν_A = 0.       (9)

Read out v_A·x_A. With h = 0 and F equal to v_A at A and zero
elsewhere this is D, by differentiation in −θ.

For a change in r or η along W⁰, write T for the derivative of
the actual positions X+ηv at zero tolerance and ε for the derivative
of η. The two inputs (T,ε) are

    r      (X_r + k X_w, 0),
    η      (v + λ X_w, 1),         λ = μ_B+μ_O+μ_C.

Here X_r,X_w are partial derivatives in the prescribed frame,
and λ is the optimum of the linear problem by (7). The two
readouts of (9) give g_r and g_η respectively when

    F = Φ″(X) T − E(T)ᵀ z,
    h_e = −e(T)·e(v) + ε |e(v)|²/2.

These follow by differentiating (7) and the scaled bar constraints.
For example the Hessian has quadratic form

    |OB(T)|² − k |AC(T)|² + k₂ (AC(X)·AC(T))².

The checker solves (9) by eliminating forces at A and U as
in shift, then projecting at each of B,O,C onto the tangent
plane of its unit ball and dividing by μᵢ. The single remaining
edge coefficient enforces the BC row of Ex. Back substitution
recovers x_U and x_A. At r₀ this gives

    −2.5467050 < g_r < −2.5467048,
    −3.8609709 < g_η < −3.8609707,
    12.1512604 < D   < 12.1512605.

Equation (1) follows from σ = −g_η/g_r using the joint enclosure.

### The effect of the fourth constraint

Along the perturbed stationary solutions at fixed r,w,η,

    dL(v(θ))/dθ = θ d f_A(v(θ))/dθ

since all other constraint derivatives vanish. Integrate from
zero to the multiplier imposing A. The loss from imposing the
fourth equality, on either analytic branch near their meeting,
is therefore

    L(v⁰)−L(v⁴) = f_A(v⁰)²/(2D) + O(f_A(v⁰)³).                      (10)

In particular the analytic difference has an exact factor f_A²,
since the required θ is an analytic multiple of f_A. Returning
to unscaled values multiplies the loss by η. This proves the
matching first derivatives in §3. Evaluating at W⁰, then dividing
by the negative of the averaged w derivative of the four-ball
value between W⁰ and W⁴, gives

    W⁰−W⁴ = η g(r,η)² B(r,η),       B(r₀,0) = 1/(2D(r₀,0)),

with B analytic and positive near the meeting. The actual loss
W⁰−W is zero for g ≤ 0 and the displayed expression for g > 0.
Twice differentiating in r gives (5) with J = g_r(r₀,0)²/D(r₀,0).
Thus W is C¹ and fails to be C² at the crossing for each
sufficiently small positive η.

For example, if r = r₀−2η, the effect of A appears at cubic
order. We get

    W⁰−W = c₃ η³ + O(η⁴),        .06249991 < c₃ < .06249995,

since c₃ = J(2+σ)²/2. At r = r₀−η the loss is zero for
sufficiently small η.

### Coefficients of W

Take v,z on the branch selected at zero tolerance. Use
λ = ∇Φ(X)·v, R = −AC(X)·AC(v) and set

    2β = |OB(v)|² − k |AC(v)|² + k₂ R² − Σ z_e |e(v)|²,
    λ_w = o_w·(OB(v) − z_UO OU(v) − z_AO OA(v)),
    Λ = λ,            Γ = β + λ λ_w.

The differentiation in [shift §3](shift.md#3-the-coefficients)
is unchanged with A active. Its extra term is zero since the
velocity derivative is tangent to that ball. The checker uses
the full .0003 coordinate bound for both branches in these
formulas. For the uniform expansion in §1 a change of branch
between zero and η causes no problem. Then r−r₀ = O(η), and
the two analytic roots differ by only O(η³) by (10). Taking
the coefficient of η in the analytic difference also proves
the asserted jump of Λ″ at r₀.

## 5. Why the same count holds at the crossing

For clarity we give the reduction to the earlier grouping
estimates. It is important that the inward motion used there
is at B. Order a group in a small cell of K by (b+c)·B. Write xᵢⱼ = |Bⱼ−Bᵢ| for i before j
and ℓᵢ = |Zᵢ−Cᵢ|. By the tests in §2, peak (6),(7) give

    d ≤ xᵢⱼ ≤ C ℓᵢ,       ℓᵢ ≤ C η,       ℓⱼ ≤ ρ ℓᵢ,       ρ < 1,

and in every sufficiently large fixed group there is a pair with

    w−wₚ ≤ C η,      ℓⱼ ≤ C (η+max(wₚ−w,0)) ℓᵢ.                    (11)

As in [shift §4](shift.md#4-a-later-group-in-its-own-frame), we
claim that a group of a sufficiently large fixed size requires
ξ > 0 and contains a pair with ℓⱼ ≤ C ξ ℓᵢ. Otherwise take
groups of diverging lengths tending to one limiting point as
η goes to zero, violating the claim for diverging constants.
The limiting w must be at least wₚ by the first estimates.
The secant test of peak forces equality and the stationary
configuration. For interior indices i,j separated by a diverging
number of places, ℓᵢ = O(xᵢⱼ) and the direction Bⱼ−Bᵢ tends
to the direction of Y⁰_B.

Take such indices 0,1 followed by a fixed group for (11), all
indices widely separated. For the five actual positions Y¹ of
copy 1, (8) and the strict inward product at B give

    P ≥ Φ(Y¹) + c x₀₁.

Indeed B₀ lies in its ball, and the displacement B₁−B₀ has
product at most −c′ x₀₁ with v*_B. This sign holds on both
branches, including at zero fourth multiplier. In the UAB
frame of copy 1 the later group has mark error O(ℓ₁) = o(x₀₁)
at all six marks. This is precisely the displacement estimate
of shift (11),(13), including |Dⱼ−Uⱼ| = O(x₁ⱼ). The order is
preserved by the strict margin of rim §2. Applying (11) again
in that frame gives Φ(Y¹) ≥ −O(ℓ₁). Hence P is positive and
at least a fixed multiple of x₀₁. The second part of (11)
then gives the claimed contraction since P and ξ are comparable
by the w derivative of the maximum. This is the contradiction.

A finite cover and counting the contractions in disjoint blocks
give the upper bounds of (4). For ξ bounded away from zero the
original ρ contraction alone suffices. For w ≤ wₚ+η/4 use the
geometric sequence of peak §5. Otherwise if ξ > 0 solve (6)
at η′ = η−ξ/4. This is positive since ξ < 2η. The η derivative
of W is positive and below 2 throughout, by continuity of the
branch derivatives and the bounds on Λ. Thus the reduced root
exceeds w by between ξ/2 and ξ. In the optimizer's UAB frame
the gap wₚ(r(Y))−w(Y) is comparable to ξ. The marks, including
D at U, have at least ξ/4 room. The same power margins and
geometric sequence as in shift §5 now give the matching lower
bound, and continuing the sequence gives an infinite family.
For bounded quotients one copy suffices by §2.

## 6. Replay

Use Python 3.10 or later with assertions enabled. The first
two checks are for the earlier proofs used here.

    python3 -BS peak.py
    python3 -BS shift.py
    python3 -BS fourth.py

[arc07.py](arc07.py) uses one normalized variable in [−1,1]
for the full r interval. It keeps nine integer coefficients
in units of 10⁻³⁰ and an absolute error on the whole interval.
Products include the discarded tail in absolute sum, propagated
errors and integer rounding. For a reciprocal predictor q of
a positive input a the error is bounded using |1−aq|/min a.
For a square root the analogous expression is
|a−q²|/(√(min a)+min q). A negative denominator is negated
first. Restriction to a smaller interval uses Horner evaluation
with the original error added. The tables and assertions use
integer bounds only.

The root calculation takes three polynomial Newton steps as
predictors, discarding errors only when choosing new predictors.
Let x(r) be the last one. Choose a polynomial matrix C from
the inverse of the predicted Jacobian. For each row and radius
R = 10⁻²¹ the verifier checks

    |(CF(x,r))ᵢ| + R Σⱼ |(I−C F_p)ᵢⱼ| < R,

with the Jacobian on the whole cube of radius R about x.
This proves contraction into the cube at each r, with an
interior root and nonsingular Jacobian. Local analytic roots
agree by uniqueness and the continuous centers. The derivatives
of wₚ use the two solves of shift §6. The polynomial parts of
uₚ′ and tₚ′ are used as anchors, retaining the exact quadratic
error correction given there. The link tests round outwards
to the earlier 10⁻¹² grid on each of the 16 cells.

For the fourth constraint at zero tolerance, order the unknowns
as 15 velocity coordinates, seven bar multipliers, then the
four ball multipliers at B,O,C,A. The predictor is the exact
three-ball solution with μ_A = 0, so the only residual is
the last entry g(r,0). The Jacobian of (7) has diagonal velocity
blocks μᵢ I, constraint rows E and vᵢ on their respective
vertices, the transposed columns and zero multiplier block.
On the subinterval of §3 take the cube of radius .0003 about
the predictor. Using the outward-rounded inverse of the midpoint
Jacobian as preconditioner, `tight` bounds the maximum row sum
of the iteration derivative below .02 and its image radius
below .00015. This certifies a unique analytic solution inside
the cube without assuming the sign of μ_A.

This calculation follows one family of regular links. A next
question is whether the same forced inward product at B holds
for other limiting links when the A star is complete.
