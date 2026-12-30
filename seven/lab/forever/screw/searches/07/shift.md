# Seven 07 · The sharp shift of the local shut-hinge threshold

30 December 2026 · Draft for independent review ·
[Integer replay](shift.py) · [The zero-error boundary](peak.md)

The local threshold for arbitrarily large disjoint stacks with A
complete and D incomplete moves to

    W(r,η) = wₚ(r) + Λ(r) η + Γ(r) η² + O(η³),
    1.3406896 < Λ < 1.3406899,        −5.32668 < Γ < −5.32651.      (1)

**At equality the number of disjoint copies is bounded**, uniformly
even as η goes to zero. Below W there is an infinite disjoint
sequence. In particular the linear prediction wₚ + Λη is already
on the bounded side. The sign of the quadratic term matters here.

At the optimum the marks B,O,C reach their tolerance boundaries.
The key to equality is B. In the order of a long stack, B moves
strictly *inward* from its optimal supporting plane. A later group
of copies can use its own frame with a much smaller mark error.
The gain required by that group is then incompatible with the
loss already incurred at B.

## 1. The local count

Use [peak §1](peak.md#1-scope-and-parameters) including its compact
set K of limiting maps and templates. Recall that U,D,O,A,B,C have
respective marks 0,0,o,a,b,c with tolerance η per vertex in a common
frame. The hinge is shut in the template. OB is free. We consider
embedded disks of unit equilateral triangles with equal labels
identified. Keep the first two rows and any proper subset of the
last row.

    Base   UOA UAB UBC BDC UCS USZ UZP UPO AGB BGF BFE BED CDI CIL CLV CVS
    A      AOR ART ATJ AJG
    D      DEX DXY DYW DWI

The result holds for

    −.37235901 ≤ r ≤ −.37235899,        .858875 ≤ w ≤ .858900,

including the fourchain r. Work in a sufficiently small fixed open
neighborhood of K in the template and Base and A positions. There
is no neighborhood restriction on the extra tips at D. All constants
are uniform for sufficiently small η > 0 and all d > 0. They may
depend on the neighborhood. Put ξ = W(r,η)−w. For the maximum
number M of copies at pairwise set distance at least d,

    ξ > 0      M = Θ(1 + log(1 + η/d) / log(1/ξ)),
    ξ ≤ 0      M = Θ(1).                                            (2)

The bound on the second line applies to disjoint copies without
any prescribed d, since every finite disjoint family has positive
minimum distance. There is no intervening case with arbitrarily
large finite stacks and no infinite one. Equation (2) is local
in the shape of the link. It leaves open the possibility of a
different branch supporting larger stacks.

## 2. An exact five-point maximization

Write X = (0,a,b,o,c) in order U,A,B,O,C. The formulas are

    a = (1,0,0),      b = (1/2,h,0),    h = √3/2,
    o = (1/2,(w−1/4)/h,z₀),          c = (r,(1−r)/(2h),f),

where z₀,f > 0 and |o| = |c| = 1. A list Y of five actual
positions must satisfy the seven unit bars

    UA UB AB UO AO UC BC                                            (3)

and |Yᵢ−Xᵢ| ≤ η. Define, using only these positions,

    r(Y) = 1 − |Y_A−Y_C|²/2,        w(Y) = 1 − |Y_O−Y_B|²/2,
    Φ(Y) = wₚ(r(Y)) − w(Y),         P(r,w,η) = max Φ(Y).             (4)

The maximum is over the bars and five closed balls alone. In the
oriented rigid frame of the actual UAB, O and C have exactly the
forms above with w(Y),r(Y). The signs persist by proximity. Thus
the sixth mark D can be set to the actual U in a limit template.

We use the analytic continuation of wₚ slightly beyond the stated
r interval. This and the local results needed from peak hold on
a slightly enlarged interval by strictness. In detail, the
stationary root lies strictly inside its contraction box. The
regularity tests, comparisons of coefficients, monotonicity and
strict concavity hold on closed boxes with strict margins. For
the construction the tests after removal of the δ/4 factor and
the coefficient bounds for the vanishing products are likewise
strict on their closed boxes. The same finite covers work after
a sufficiently small enlargement. The earlier results used for
the orders and the contraction of ZC hold on the larger rectangle
of [series](series.md). We use the extension in w only near the
stationary values, interior to the w interval.

We will show that W is exactly the root in w near wₚ of

    P(r,W,η) = 0.                                                   (5)

This gives a finite definition independent of any count or
minimum separation. We first analyze (4) for w close to wₚ.

### The linear problem in closed form

For a pair e = ij use e(X) = Xᵢ−Xⱼ, and similarly e(v).
Let E have rows v ↦ e(X)·e(v) for (3), and put k = wₚ′(r).
At η = 0 the first-order problem is to maximize

    G·v = OB(X)·OB(v) − k AC(X)·AC(v),     Ev = 0,   |vᵢ| ≤ 1.      (6)

Here G is the ambient gradient of Φ at X. First discard just the
ball constraints at A,U. Eliminate the force at A by writing it
as a combination of the three edge vectors from U,B,O to A.
Subtract the corresponding rows of E with these coefficients.
Next do the same at U with B,O,C. These two bases are nonsingular.
Thus we have six bar multipliers and three remaining forces
F_B,F_O,F_C. The velocities at B,O,C, subject to the BC row,
recover v_U and then v_A uniquely by the same bases.

Let e = b−c and decompose

    F_B = x e + p,      F_C = y e + q,     p,q perpendicular to e,
    T = |p|+|q|,        L = √((x+y)²+T²),       t = (x+y)/L.

Because v_B,v_C have the same component along e, the sum of
their products with their forces at component s is at most
(x+y)s + T√(1−s²). Its unique maximum is L at s = t. Thus

    v_B = t e + (T/L) p/|p|,     v_C = t e + (T/L) q/|q|,
    v_O = F_O/|F_O|,             λ(r,w) = L + |F_O|.               (7)

All three lengths in the denominators are positive. With ball
multipliers μ_B = L|p|/T, μ_C = L|q|/T, μ_O = |F_O| and the
last bar multiplier z_BC = x−μ_B t, these equations give

    G = Eᵀ z + (μᵢ vᵢ)ᵢ,         μ_A = μ_U = 0.

At w = wₚ the replay gives

    .450 < |v_U|² < .451,      .99912 < |v_A|² < .99914,
    μ_B,μ_O,μ_C > .1,          v_B · Y⁰_B < −3.                     (8)

Here Y⁰ is the first column of the inverse in [peak §2](peak.md),
at its stationary configuration with D₀ = 1. In particular both
discarded ball constraints have slack, even the very close one
at A. The strict margins persist near the curve.

### Continuation and a supporting plane at B

Write Y = X + ηv. Use the scaled objective
(Φ(X+ηv)−Φ(X))/η and constraints

    e(X)·e(v) + η |e(v)|²/2 = 0,         (|vᵢ|²−1)/2 = 0
                                            for i = B,O,C.

The objective extends analytically to η = 0. Impose stationarity
with the seven edge multipliers and the three ball multipliers.
The Jacobian in velocities and multipliers is invertible at
zero. Indeed the constraint rows are independent. After the
two eliminations this reduces to independence of the BC row
and the three ball normals on B,O,C, which follows from
the nonzero transverse components in (7). On their common
kernel the diagonal form Σ μᵢ |δvᵢ|² is positive definite
since vanishing at B,O,C forces vanishing at U,A. This proves
invertibility by pairing the homogeneous stationarity equation
with the velocity variation, then using row independence.
The implicit function theorem gives an analytic candidate Y*
with the same slack and positive multipliers, locally uniformly
in r,w by compactness. Write v* = (Y*−X)/η.

This is the unique global maximizer on the prescribed balls.
For any feasible Y let dᵢ = Y*ᵢ−Yᵢ. Taylor expansion and the
stationarity equation at Y* give

    Φ(Y*)−Φ(Y) = Σ μᵢ v*ᵢ·dᵢ + O(Σ |dᵢ|²).

Here the edge terms are quadratic by the exact bar equations,
and the multipliers are bounded. The two three-vector solves
give Σ |dᵢ|² ≤ C Σ_{B,O,C} |dᵢ|² uniformly. Indeed the U
and A positions are smooth functions of B,O,C near their
template values by the same nonsingular systems. Each active
product v*ᵢ·dᵢ is at least |dᵢ|²/(2η) by the closed ball.
We can therefore absorb the error for small η, keeping half
of every active term. Besides uniqueness this proves

    P − Φ(Y) ≥ c₀ v*_B · (Y*_B−Y_B),           c₀ > 0.             (9)

At η = 0, P = wₚ(r)−w. The analytic value at the maximizer
has w derivative near −1, so (5) defines W uniquely and
analytically. P and W−w have the same sign with comparable
absolute values. Away from the curve this last comparison also
follows from P = wₚ−w + O(η), by smoothness of Φ.

## 3. The coefficients

Use (7) at w = wₚ. Put

    R = −AC(X)·AC(v),             k₂ = wₚ″(r),
    2β = |OB(v)|² − k |AC(v)|² + k₂ R² − Σ z_e |e(v)|²,
    o_w = (0,1/h,−o_y/(h z₀)),
    λ_w = o_w · (OB(v) − z_UO OU(v) − z_AO OA(v)).

The first three quadratic terms in 2β are the ambient Hessian
of Φ applied twice to v. Differentiating the scaled bars in
η contributes the last sum via the stationarity equation.
The active velocity derivatives have zero product with their
own vᵢ. Thus at fixed template

    P = wₚ−w + η λ(r,w) + η² β(r,w) + O(η³),

where β(r,w) is given by the same formula evaluated there.
The expression for λ_w follows by differentiating (6) at its
optimizer, using Ev_w = −E_w v and the active balls. Substitution
in (5) now gives

    Λ(r) = λ(r,wₚ(r)),          Γ(r) = β + Λ λ_w.                  (10)

In particular the shift changes the template at which the first
variation is evaluated. Omitting Λ λ_w would give an incorrect
second coefficient.

The replay also gives

    −3.68654 < k₂ < −3.68635,       1.306377 < R < 1.306380,
    −3.286859 < λ_w < −3.286857,    −4.78169 < Λ′ < −4.78145.

For the last check take c_r = (1,−1/(2h),−(r−c_y/(2h))/f).
Differentiating as for λ_w yields

    Λ′ = k λ_w + k₂ R
         − c_r · (k CA(v) + z_UC CU(v) + z_BC CB(v)).

In particular the optimal contact changes the actual value of r
at first order. Holding r(Y) fixed would miss this variation.

## 4. A later group in its own frame

This proves necessity in (5), including the endpoint. Work on
Base and A. In a small cell about a point of K, order copies
by (b+c)·B as in [peak §4](peak.md#4-why-arbitrary-long-stacks-obey-the-test).
For i before j put xᵢⱼ = |Bⱼ−Bᵢ| and ℓᵢ = |Zᵢ−Cᵢ|.
We use three conclusions there.

1. For some K₀ finite and ρ < 1,

       d ≤ xᵢⱼ ≤ K₀ ℓᵢ,      ℓᵢ ≤ K₀ η,      ℓⱼ ≤ ρ ℓᵢ,
       |Dⱼ−Uⱼ| = O(xᵢⱼ).                                         (11)

   The bound for ℓᵢ applies when there is a later copy.
2. In any group of a sufficiently large fixed size there is
   a pair i,j with

       w−wₚ(r) ≤ Cη,        ℓⱼ ≤ C(η + max(wₚ(r)−w,0)) ℓᵢ.         (12)

   This is peak (7). It can be applied afresh in a new common
   rigid frame whenever the transformed copies are near the
   requisite limiting point with their six new marks.
3. Consider groups of lengths tending to infinity, converging
   to one point of K with η tending to zero and limiting w at
   least wₚ. For two interior indices i,j separated by a
   diverging number of places, the secant argument preceding
   peak (8) forces the stationary point. In particular w tends
   to wₚ. We have ℓᵢ = O(xᵢⱼ), the displacements at U,A,B,O,C
   are O(xᵢⱼ), and

       (Bⱼ−Bᵢ)/xᵢⱼ → Y⁰_B / |Y⁰_B|.                              (13)

   To recall why this uses no minimum ratio of gap to
   displacement, geometric decay makes the last CE negligible
   on the initial ZC scale. Normalizing the secants with the
   initial CE and ZC gives a nonzero solution of peak (2)–(4)
   by the bar equations, the one-sided BZ chord and the signs
   of the matched corners. At or above wₚ the only possibility
   is a positive multiple of the first column. Its B component
   is nonzero. The deduction in peak uses only those hypotheses
   up to this point, independently of the subsequent argument
   by contradiction there.

We strengthen (12). In a sufficiently small cell there are a
fixed integer m and a constant C such that **every group of m
copies** has

    ξ > 0     and some i before j with     ℓⱼ ≤ C ξ ℓᵢ.            (14)

Suppose this fails at some point of K. Take groups converging
to that point, with η → 0 and lengths tending to infinity,
violating (14) even with C tending to infinity. The limiting
w must be at least wₚ or else ξ stays positive and bounded away
from zero and (11) suffices. Thus (13) applies.

Choose interior indices 0 and 1 in that order, followed by
a group of the size required for (12) at the stationary point.
Take all these indices separated by diverging numbers of places
in the original groups. Write Y¹ for the five actual positions
of copy 1. By (8),(13), and convergence of v* to v in the
original frame,

    v*_B · (B₁−B₀) ≤ −c₁ x₀₁,                    c₁ > 0.

Since B₀ lies in its ball, v*_B · (Y*_B−B₀) ≥ 0. Thus (9)
applied to copy 1 gives

    P ≥ Φ(Y¹) + c₂ x₀₁,                          c₂ > 0.             (15)

Now use the frame of the **actual UAB of copy 1** for the
entire later group, with r₁ = r(Y¹), w₁ = w(Y¹). For each
selected later index j, the displacement of U,A,B,O,C
from copy 1 is O(x₁ⱼ) by (13) and its accompanying bounds.
Also |Dⱼ−Uⱼ| = O(x₁ⱼ) by (11). Thus all six marks in this
new frame have tolerance at most

    η₁ = C₄ ℓ₁ = o(x₀₁).

Here ℓ₁/ℓ₀ tends to zero by (11) and ℓ₀ = O(x₀₁). Copy 1
itself need not satisfy the new D tolerance. The frame change
tends to the identity, so the later group is in the cell for
(12) at the same stationary point. Its order is unchanged since
the old order has (b+c)·(Bⱼ−Bᵢ) bounded below by a positive
multiple of xᵢⱼ by [rim §2](rim.md#2-what-a-large-gap-would-require)
and the direction changes by o(1).

The first inequality of (12) now says Φ(Y¹) ≥ −Cη₁.
Consequently (15) forces P ≥ c₂ x₀₁/2 > 0 for all sufficiently
late groups. Also η₁ = o(P) and Φ(Y¹) ≤ P. The second inequality
of (12) in the new frame supplies a pair in the later group with

    ℓⱼ ≤ C(η₁ + max(Φ(Y¹),0)) ℓᵢ ≤ C₅ P ℓᵢ ≤ C₆ ξ ℓᵢ.

This contradicts the choice of groups and proves (14). In
particular the conclusion uses the loss at B over one interval
and the change of scale on a later interval. The bounds at
tolerance η alone would leave an error of order η in (15).

Take a finite cover of K by the open cells just obtained.
On their union, sum the counts in these cells. For ξ ≤ 0
each cell contains fewer than m copies. For ξ positive and small, each block of m
contracts ℓ from first to last by a factor at most Cξ using
(11),(14). The first ℓ is at most K₀ η and every ℓ except
possibly the last is at least d/K₀. Counting disjoint blocks
gives the first upper bound of (2), since log(1/(Cξ)) is then
at least half of log(1/ξ). For ξ bounded away from zero use
(11) directly.

## 5. Sufficiency, including arbitrarily small positive ξ

For w ≤ wₚ + η/4 the lower bound follows from [peak §5](peak.md#5-a-matching-construction).
Indeed ξ is comparable to η + max(wₚ−w,0) by (1).
The geometric construction there also gives infinitely many
disjoint copies by continuing the times to zero.

Suppose now that w > wₚ + η/4 and ξ > 0. Then ξ < 2η for
small η. Use the reduced tolerance η′ = η−ξ/4 in the optimization
(4). Since the η derivative of W is positive and less than 2,

    ξ/2 ≤ W(r,η′)−w ≤ ξ.

Put Y′ equal to the optimizer at this reduced tolerance.
Use its UAB frame and set r′ = r(Y′), w′ = w(Y′).
The gap δ = wₚ(r′)−w′ is comparable to ξ by (4),(5).
The corresponding limit template with D at U has at least
ξ/4 of unused room at **all six** original marks.

Apply the geometric construction of peak §5 in this frame.
Its estimates are uniform for small δ by the margin argument
there, including the slight r extension noted in §2. At
time s all positions differ from the limit by O(s), and for
some fixed integer m ≥ 1 and c > 0 there is distance at least c δᵐ s
between the copies at times s and s′ whenever

    0 < s ≤ c δᵐ,                 0 < s′ ≤ c δᵐ s.

Start at a small constant times ξ δᵐ and decrease geometrically
by a fixed small multiple of δᵐ. This fits the original balls and gives
infinitely many disjoint copies. All positions used approach
K uniformly as η tends to zero. The two auxiliary paths at D
supply all the required deletions by restriction as in peak.

For a positive separation d, the logarithm of the initial
guaranteed gap divided by d is log(1/d) − (2m+1)log(1/ξ) + O(1),
and each additional step costs m log(1/ξ) + O(1).
This gives the lower bound of (2) whenever its quotient is
large, since η < 1. A single copy suffices for a bounded quotient.

### One copy throughout the interval

For completeness, at every w in §1 use the uₚ,tₚ of peak (5),
z = 0 and the actual template w in the geometry of peak §1.
Use D₀ = 1 in peak (2), taking only the coordinate q positive,
equal to 1/10000, with all other entries of m zero. The exact
motion of peak §5 applies. The check `single` verifies the
positive opening at ZC, the regular common tip at F and the
325 same-copy tests on the 26 auxiliary faces. At a C,E match
it divides the velocity difference by the positive q. This
gives individual embedded copies arbitrarily close to K even
when the mark optimization rules out large stacks.

## 6. Replay and differentiation of the stationary point

Use Python 3.10 or later with assertions enabled in this
directory. The count uses the results and replays of peak.

    python3 -BS peak.py
    python3 -BS shift.py

The new checker uses the centered arithmetic of [affine07.py](affine07.py)
and the derivatives of S from [peak.py](peak.py). For clarity,
here are details of the curvature check. Write p = (uₚ,tₚ,wₚ)
and F = (S,Sᵤ,Sₜ) at z = 0. Use the enclosure from peak (5).
At the center r₀ of the r interval, with x₀ the seed of peak,
solve for p(r₀)−x₀ using right side −F(x₀,r₀) and an enclosure
of the Jacobian averaged over the segment. This is the first
solve in `locus`. Differentiating F = 0 gives k = −Sᵣ/S_w
and the two-variable solve

    H (uₚ′,tₚ′)ᵀ = −(Sᵤᵣ + k Sᵤw, Sₜᵣ + k Sₜw)ᵀ

with H the u,t Hessian. Enclose p(r) again by the value at r₀
plus r−r₀ times bounds on the three derivatives. Two passes
retain the shared linear term in r, with independent errors
for the mean slopes.

For v = (uₚ′,tₚ′,k,1,0), in parameter order u,t,w,r,z, we have
k₂ = −vᵀ S″ v / S_w. The first two entries of S″ v vanish
by the two-variable solve. Thus replacing the first two entries
of v by the fixed numbers −1.193200, 1.496220 changes the
quadratic form by exactly the quadratic form of H on those two
errors. The checker subtracts this term to bound k₂. All printed
bounds in the new tests use integer comparisons.

A remaining question is whether a long stack anywhere near
this w interval, with no initial restriction on the unmarked
tips, must approach the same limiting link or can use another
one. The maximization here controls only the neighborhood in §1.
