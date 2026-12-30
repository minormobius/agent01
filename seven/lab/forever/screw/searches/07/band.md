# Seven 07 · The shut hinge across the full interval in r

30 December 2026 · Draft for independent review ·
[Replay](band.py) · [Derivatives and mark equations](corner.py)

The local cutoff for four complete stars is increasing and strictly
concave on **−.4 ≤ r ≤ −.365**. There is an extra switch near the
left endpoint. The motion from [uzp](uzp.md) continues all the way
to −.4, but holding its AORA comparison at equality loses a small
interval of attainable w. The new maximizing motion has positive
AORA and a positive turn z.

    .849216498994833 < f(−.4) < .849216498994834,
    .000000150629888 < gain over the z = 0 continuation < .000000150629889.

For example, at r = −.4 and w = .8492164 the new construction gives
an infinite disjoint sequence for every sufficiently small positive
mark tolerance. At separation d = η² the count grows as log(1/η).
This example is above the old continuation. It would be missed by
testing only the first column of the bar inverse.

## 1. Scope and results

Use [peak §1](peak.md#1-scope-and-parameters) with the fully shut
template, OB free and the same limiting branches. The marks
U,D,O,A,B,C are within Euclidean distance η of 0,0,o,a,b,c,
respectively, in one common frame. In particular r = a·c, w = o·b.
Each copy embeds with unit equilateral faces. Keep the first two
rows and any proper subset of the third.

    Base   UOA UAB UBC BDC UCS USZ UZP UPO AGB BGF BFE BED CDI CIL CLV CVS
    A      AOR ART ATJ AJG
    D      DEX DXY DYW DWI

Let K consist of the templates and limiting Base and A positions
at the selected parameters (u,t,w,r,z) with w = f(r), specified
below. Work in a sufficiently small fixed open neighborhood of K.
No additional restriction is placed on tips added at D. For w in
a sufficiently small uniform interval about f(r), let M be the
maximum number of copies with pairwise set distance at least d.
There is a sharp cutoff W(r,η), with W(r,0) = f(r). For ξ = W−w,

    ξ > 0      M = Θ(1 + log(1 + η/d) / log(1/ξ)),
    ξ ≤ 0      M = Θ(1).                                                   (1)

Below W there is an infinite disjoint family. At and above it even
finite disjoint families have bounded size. The constants and the
allowed w width may depend on the neighborhood. They are uniform
in r, all sufficiently small η > 0 and all d > 0. Both f and W
are continuously differentiable, increasing and strictly concave.

**At r = −.4, without any neighborhood restriction**, for every
fixed .83 ≤ w < f(−.4) the count is

    Θ(1 + η²/d + log(1 + η/d)).                                            (2)

Here the constants can depend on w. The upper bound in (1) remains
local. Other link shapes could support larger stacks. We also leave
open how far down in w the construction near f can be continued at
general r.

### The three changes

Write S and H for the ARTT and UZPU tests on the first column of
[uzp §2](uzp.md#2-which-corner-limits-the-motion). Let r_U be the
UZPU switch there, about −.385334915. The **new** switch r_T has

    −.399869375202392 < r_T < −.399869375202391,
     .849288324303884 < f(r_T) < .849288324303885.

| Range | Equation selecting the zero-tolerance motion |
| --- | --- |
| r_U ≤ r ≤ −.365 | z = 0, S = Sᵤ = Sₜ = 0 |
| r_T ≤ r ≤ r_U | z = 0, S = Sₜ = H = 0 |
| −.4 ≤ r ≤ r_T | AJGA = ARTT = UZPU = 0 with AORA free, stationary as in (5) |

On the third row, z and AORA are strictly positive except at r_T.
At r_T the slope is between .549540808354 and .549540808356.
The right second derivative minus the left lies between −17.7
and −17.5. At r_U the second derivative jumps up by about 7.89.

There is also the change in which marks are tight, near −.372530646
in [fourth](fourth.md). This affects the positive-tolerance cutoff.
Section 5 gives the drift of the new switch.

## 2. The comparison at A

Use the bar inverse and corner words of [peak §2](peak.md#2-a-linear-test-on-all-secants).
Write D₀ = −a·Y_A. In order the thirteen slack coordinates m are

    UOAU UOAO UOAA UZPZ UPOP BGFB BGFF CLVC q b₀ AORA AORR ATJJ.

Each four-letter word is the oriented normal of the first three
labels dotted with the displacement at the last, with CLV reversed.
Here q measures the CE difference and b₀ is the BZ chord row. Use

    ARTT = S D₀ + Σ aᵢ mᵢ,
    UZPU = H D₀ + Σ bᵢ mᵢ,
    AJGA = J D₀ + j₃ m₃ + j₁₁ m₁₁,     J = 4h|e| z/(1+z²),              (3)

where h = √3/2 and e = (o−a) × (G−a). In particular H depends
only on u,w,r. The required comparisons are nonnegativity of m,
(3), UABA and AGBA. The replay checks the signs giving D₀ ≥ 0
as in peak, also aᵢ < 0 and j₃,j₁₁ < 0. Thus any nonzero
solution has D₀ > 0 and z ≥ 0. Normalize to D₀ = 1.

The bᵢ can have **either** sign in the larger interval. In
particular the AORA coefficient can pay for a loss in H. Put

    M₁₁ = −J/j₁₁,      S̄ = S + a₁₁ M₁₁,      H̄ = H + b₁₁ M₁₁.             (4)

These are the tests after setting AJGA to zero and all m other than
m₁₁ to zero. Equivalently, recover Y_A from its products −1,0,0
against a and the normals of UOA and AJG, then compute its product
M₁₁ against the normal of AOR. This is how the checker evaluates
(4). At z = 0 we have M₁₁ = 0, with (M₁₁)ᵤ = (M₁₁)ₜ = 0.

### The interior stationary motion

For −.4 ≤ r ≤ −.399840 solve in u,t,z,w,ν the five equations

    S̄ = H̄ = 0,         ∂ᵢ(S̄ + ν H̄) = 0       for i = u,t,z.               (5)

Use the solution certified in §6. It is analytic, ν > 0,
−.74 < z′ < −.72, and z crosses zero in the bracket for r_T.
At this zero the u,t equations reduce to Sᵤ + νHᵤ = Sₜ = 0.
Together with S = H = 0 this identifies the z = 0 continuation
in the second row of the table. The checker verifies inclusion
in its uniqueness cube at the common r. In particular ν = −Sᵤ/Hᵤ.

Along the old z = 0 solution in this overlap define

    g = ∂_z(S̄ + ν H̄),           ν = −Sᵤ/Hᵤ.

Its r derivative is strictly negative by the replay. Explicitly,
differentiate the quotient using the tangent (u′,t′,w′,1) of the
old solution. Multiply the z row of the Hessian of S̄ + ν H̄ by
(u′,t′,0,w′,1) in the variable order of (5) with r last instead
of ν, and add ν′ H̄_z. Thus g is positive below r_T and negative
above it. This is the comparison that changes the optimum.

### A local maximum and uniqueness of the limiting directions

For each fixed r consider the weighted sum of (3) with coefficients
1,ν,χ in their displayed order. We construct nonnegative weights
giving an upper test on its constant term. They can depend smoothly
on the link parameters near the selected point.

First take the two z = 0 branches, away from r_T. On the free
branch use ν = 0. On the other use ν = −Sᵤ/Hᵤ > 0. Hold this
value fixed. On the newly covered intervals the checker verifies
at the root

    χ₀ = −S_z/J_z > 0,        aᵢ + ν bᵢ + χ₀ jᵢ < 0,                       (6)

where jᵢ = 0 outside i = 3,11. For i = 11 in the overlap this
last sign follows from g < 0, since g is that coefficient times
−J_z/j₁₁ > 0. Decrease χ₀ slightly to a positive χ. All the
strict slack signs persist and now the z derivative of S + νH + χJ
is negative. At z = 0 the u,t Hessian is negative definite
and the w derivative strictly negative by the replay. At w = f(r)
the unique local maximum for z ≥ 0 is therefore zero. The intervals
already covered by uzp and fourth can use their original tests.

On the new branch and in a neighborhood of r_T on **both** sides,
use instead the weights

    v = ν − 500000 H̄,          χ = −(a₁₁ + v b₁₁)/j₁₁,

with v in place of ν in the sum. At the selected point H̄ = 0.
There v,χ are positive and every slack coefficient except that
of m₁₁ is strictly negative, checked along (5). These properties
extend through the switch by continuity. The coefficient of m₁₁
vanishes identically. The constant term is now

    L = S̄ + ν H̄ − 500000 H̄².                                              (7)

The square comes from varying a positive comparison weight. We
have made no assumption that H̄ itself is nonnegative on arbitrary
secants. At H̄ = 0 the u,t,z Hessian of (7) is

    (S̄ + ν H̄)″ − 10⁶ ∇H̄ ∇H̄ᵀ.

The checker verifies negative definiteness by the three leading
minors and verifies L_w < 0. These strict tests also persist
across the switch. On the interior branch (5) gives stationarity.
On the boundary side the z derivative is g ≤ 0 and the other
two derivatives vanish. Thus the maximum at w = f(r) is again
zero, uniquely at the selected point.

In every case w ≥ f(r) allows a nonzero direction near the graph
only at w = f(r). In (6) all slacks vanish. In (7) all except
m₁₁ vanish, and AJGA must vanish since χ > 0. Hence m₁₁ = M₁₁.
Write V for the resulting normalized displacement, including
the possible nonzero AORA. In both tests the UZPZ coefficient
is strictly negative. This last strict sign will control the
contraction of a stack.

## 3. From the weighted tests to arbitrary stacks

Here we check the hypotheses needed to transfer
[uzp §3](uzp.md#3-recovering-the-order-when-h-vanishes) and
[shift §4](shift.md#4-a-later-group-in-its-own-frame). Order by
(b+c)·B. Write x = |ΔB|, ℓᵢ = |Zᵢ−Cᵢ|. On a small cell near
a point of K, [series §3](series.md#3-contraction-at-the-resulting-limits)
and peak (6) still give

    d ≤ x ≤ C ℓ₁,      ℓ₁ ≤ Cη,      ℓ₂ ≤ ρ ℓ₁,      ρ < 1,      |D₂−U₂| ≤ Cx.

Indeed the limiting Base positions have the same special exits
F = V and I = P and the same choices of signs. The A hinges
stay open by the distinct opposite tips tested in `faces`. The
local estimates at the endpoints r = −.4,−.365 also apply when
a refitted template tends to the endpoint from outside. In the
sequential proof all limiting signs, open hinges, regular solves
and strict contraction in series are evaluated at the limiting
template. Their strict margins at those endpoints persist. No
count for arbitrary templates outside the rectangle is used.

For long groups converging to a limit with w ≥ f, take interior
indices with diverging spacing. The nonzero normalization of
[peak §4](peak.md#4-why-arbitrary-long-stacks-obey-the-test)
uses the first ℓ and CE lengths and the thirteen displacements.
The matched comparisons and the one-sided BZ chord give the
conditions of §2. Hence the limit lies on the graph and the
secants are positive multiples of V. In particular

    ΔB/x → V_B/|V_B|,          ℓ₁ = O(x),

and all thirteen displacements are O(x), with both CE lengths
o(x). The replay checks V_B ≠ 0, N·V_U > 0 and H₁·N > 0 for
N = b × c and H₁ = c × p. These give the two interleavings
of peak (9). In the transverse disk at UC the four arcs exit in
the reverse circular order, giving UZP₁ below CDI₂ along H₁
even with UZPU = 0, exactly as in uzp. The BC and UC sections
fit the required tips to O(η). The replay also checks that V_C
is inside the CLV sector by the two strict spoke tests and that
the reversed CLV normal has positive products with N and b−c.
Here V_C lies in the sector plane because CLVC still vanishes.

Thus peak (10)–(11) give the substitution of ΔE for ΔC with
q = 0 and the UZPZ gain of at least c₁ℓ₂ up to O(η x).
The bar inverse has bounded norm. After normalization by D₀
comparable to x, the slacks and (3) are nonnegative up to O(η)
and UZPZ gains c₂ℓ₂/x. As J_z is positive at z = 0, AJGA
gives z ≥ −O(η) there. Consequently the weighted constant term
in §2 is at least c₃ℓ₂/x − O(η). It is at most

    C max(f(r)−w,0) − c₄ max(w−f(r),0) + O(η)

by the local maximum and the strict w derivative. Here all cᵢ
are positive. As in peak, this proves that every sufficiently
large fixed-size block has some pair with

    w−f(r) ≤ Cη,            ℓ₂ ≤ C(η + max(f(r)−w,0)) ℓ₁.                  (8)

Otherwise take violating blocks shrinking to a point, with lengths
and putative constants tending to infinity and η tending to zero.
The limiting w must be at least f by geometric decay. The preceding
argument gives (8) for widely spaced indices, a contradiction.
Compactness gives a finite cover with uniform constants. All the
strict tests here only have to hold at the selected roots, since
the neighborhoods and the width in §1 can be decreased.

## 4. A matching construction

Fix r and start at its selected configuration. Put δ = f(r)−w > 0.
Keep u,t and increase z by δ. Keep D₀ = 1 and b₀ = 0. Increase
each of the other twelve slacks from its selected value by δ/100.
In particular the starting value of AORA on the new branch is
M₁₁ from (4). Apply the inverse at the new geometry.

The replay checks that all three derivatives of ARTT, AJGA, UZPU
along this path at δ = 0 are strictly positive. For small positive
δ all required rows are therefore strict. Use the exact bar motions
of [peak §5](peak.md#5-a-matching-construction) with the same rates
for the remaining tips. The checks at δ = 0 include

* the opening at ZC and regular common tip at F,
* 325 same-copy tests after division by the positive q at CE,
* 676 comparisons against the limit using the signs just proved
  for the rows which may vanish at δ = 0.

More precisely the strict products certified numerically at zero
persist by continuity. At positions using the symbolic rows in
`peak.check_all`, use their strict signs for δ > 0. This also
applies to the projected sectors at A. The auxiliary paths at D
give each one-face deletion and hence all proper subsets. A single
copy throughout a neighborhood follows from the same-copy
certificates alone. For that purpose take the selected u,t,z and
slacks, change w slightly in either direction and give q a small
positive value. The same-copy tests persist after division by q.

These arguments are uniform by compactness. As in peak, the
positive margins admit a power lower bound in δ. Indeed the
curves are semialgebraic by the equations and the uniqueness
cubes with polynomial centers on finitely many intervals. The
remaining positions, velocities and axis tests are semialgebraic
too. The margin argument at the end of peak §5 now gives distance
at least c δᵏ s between times s,s′ for some k ≥ 1, when

    0 < s ≤ c δᵏ,               0 < s′ ≤ c δᵏ s.                         (9)

### All the way to the earlier range at r = −.4

Here the selected starting values satisfy

    .000095050328 < z < .000095050329,
    .000211746038 < AORA < .000211746039.

With the same prescription as above increase BGFF by an **extra**
29δ. Nine closed intervals cover 0 ≤ δ ≤ .0045. The replay
checks the three positive derivatives throughout these intervals
and repeats all the opening and face comparisons. Thus for any
fixed positive δ here there is a geometric sequence with fixed
positive ratio, starting at a small constant times η. It supplies
Ω(1 + log(1 + η/d)) copies. Since f(−.4)−.0045 < .845, this meets
the [fan](fan.md) construction down to .83. The larger of this
lower bound and the quadratic one from [order](order.md) gives
(2), with the upper bound by restriction to Base from [series](series.md).

## 5. The tolerance moves both geometric switches

For the five ordered positions X = (0,a,b,o,c), let Q be within
η of X per mark, subject to the seven unit bars UA, UB, AB, UO,
AO, UC, BC. Use the objective

    r(Q) = 1 − |Q_A−Q_C|²/2,         w(Q) = 1 − |Q_O−Q_B|²/2,
    Φ(Q) = f(r(Q)) − w(Q),          P(r,w,η) = max Φ(Q).

The sixth mark D can equal Q_U in a limiting template. Extend the
two endpoint curves slightly by the strict tests and nonsingular
equations. The definition of W is P(r,W,η) = 0 near w = f(r).

### Verifying the optimizer

On each analytic part, use [shift §2](shift.md#2-an-exact-five-point-maximization)
with k = f′ at w = f. At η = 0 the scaled system maximizes

    OB(X)·OB(v) − k AC(X)·AC(v),       Ev = 0,       |vᵢ| ≤ 1,

where ij(X) = Xᵢ−Xⱼ and E is the seven-row bar matrix. Up to
r = −.372600 the checker verifies the four active equalities at
A,B,O,C and stationarity with strictly positive ball multipliers.
U is slack. From −.372350 onwards the three-ball solution of
shift has both U and A slack. In between use fourth, including
its transition. On the newly covered pieces the system is
nonsingular and

    v_B·V_B < −2,        1.3 < Λ < 1.8,        1.2 < R < 1.4,

where Λ is the optimal linear value and R = −AC(X)·AC(v).
In particular the direction V with positive AORA still points
strictly inward at B. The coefficient check also encloses Γ in
(−25,−4) on these pieces, in the notation of uzp §5.

Along each stationary curve, add the two equations with multiplier
ν at the point of evaluation. Both the u,t derivatives and, for
(5), the z derivative vanish in this combination. This gives f′
and f″ by uzp (5) with S̄,H̄ for (5). At r_T the w,r derivatives
of M₁₁ vanish at z = 0. Hence the first derivatives agree there.
The two second derivatives are strictly negative. The replay
checks strict negativity along all new parts and across fourth,
with the earlier concavity bounds in uzp covering the U switch.
This proves the asserted increase and strict concavity of f.

The scaled mark candidates continue analytically for each branch.
The matching gradients and bounded second derivatives give the
same global support inequality as in [uzp §4](uzp.md). At the
selected optimizer Q* with v* = (Q*−X)/η,

    P − Φ(Q) ≥ c v*_B·(Q*_B−Q_B),        c > 0.                            (10)

Indeed stationarity gives the sum of active supporting products
up to quadratic error by the exact bars and Lipschitz gradient.
The active marks control the other positions by the regular bar
solves. The ball inequality absorbs the error. At the fourth-mark
change one can use B,O,C alone for absorption as in fourth.

At either geometric switch the two analytic candidates agree when
the realized r(Q*) is at the switch, by (10) and the common
gradient. The realized r increases with the external r with
derivative 1+O(η), including along each analytic cutoff. Therefore
there is one moving boundary locally. The optimized values match
to first order by stationarity. The formula for the new one is

    r_T(η) = r_T − R_T η + O(η²),       1.37566954 < R_T < 1.37566957.

Here 1.72800709 < Λ_T < 1.72800710. At the right continuation
−22.140866 < Γ < −22.140864 at r_T. The second derivative jump
in W is the jump in f plus O(η). At r_U use the switch in uzp,
and for the purely mark change use fourth. These neighborhoods
are disjoint for sufficiently small η. The remaining compact
pieces retain their signs and active sets. The analytic pieces
of W have strictly negative second r derivative and positive
first r derivative by continuity from η = 0, including on either
continuation near each change. Their first derivatives agree at
each join. This gives the shape of W in §1.

### Sharpness including equality

Here P and ξ have the same sign with comparable absolute values
since P_w is near −1. To recall the argument, suppose arbitrarily
long groups violate the conclusion that a fixed-size block requires
ξ > 0 and some pair with ℓ₂ ≤ C ξ ℓ₁. Take a limiting group as in
§3, choose widely spaced interior indices 0,1 followed by a fixed
large group of further widely spaced indices. By the direction at B
and (10) applied to the marks Q¹ of copy 1,

    P ≥ Φ(Q¹) + c′ |B₁−B₀|,         c′ > 0.

In the actual UAB frame of copy 1 the later group has all six
mark errors O(ℓ₁) = o(|B₁−B₀|) by §3. The order persists by
the strict B cone of [rim §2](rim.md). Applying (8) there gives
Φ(Q¹) ≥ −O(ℓ₁), forcing P > 0 and ℓ₁ = o(P). The contraction
in (8) then gives a pair with factor O(P), the desired
contradiction. Counting blocks as in shift §4 gives the upper
bounds, including a uniform bound independent of d at equality.

For the lower bound when w ≤ f + η/4, use (9) at
w′ = min(w,f−η/8), moving only O by at most 3η/4 since
|o_w| < 2. Start at a small multiple of η δᵏ with δ = f−w′
comparable to ξ. Otherwise if ξ > 0 use the optimizer at η−ξ/4.
As 0 < W_η < 2, the remaining gap is between ξ/2 and ξ.
In that frame δ is comparable to ξ and every original mark has
room ξ/4. Start at a small multiple of ξ δᵏ. Decreasing the
times by a fixed small multiple of δᵏ gives infinitely many
disjoint copies in both cases. Counting until the guaranteed
gap falls below d gives (1) as in shift §5.

## 6. Reproduction and interval certificates

Use Python 3.10 or later, assertions on, from this directory.
The new replay takes about two minutes on the test machine.

    python3 -BS band.py

The earlier intervals and estimates also use the linked replays
in peak, shift, fourth and uzp. [corner.py](corner.py) implements
(5) and the scaled mark solve. All bounds use integer inequalities.
The checks use [arc07](arc07.py), with the rounding, residual and
restriction rules in [fourth §6](fourth.md#6-replay).

### Analytic curves

Each parameter cell uses a normalized variable in [−1,1].
Polynomial Newton iteration with errors discarded supplies only
predictors x. For residual F at x and polynomial preconditioner C,
the verifier checks, row by row,

    |(CF)ᵢ| + ρ Σⱼ |(Id−C Fₓ)ᵢⱼ| < ρ/3.

Here the Jacobian ranges over the entire cube of radius ρ about
the predictor. This proves existence, uniqueness in the cube and
nonsingularity for every r in the closed cell. Adjacent roots
agree since their centers at each join differ by less than half
the larger radius and the roots are in the inner thirds. At the
two earlier intervals, use the uniqueness box of uzp and the
much smaller root tube of fourth, respectively.

| Interval endpoints in units of 10⁻⁶ | Cells | ρ | Equations |
| --- | ---: | ---: | --- |
| −400000, −399840 | 2 | 10⁻¹⁹ | (5) with ν/1000 as last unknown |
| −400000, −399840 | 2 | 10⁻¹⁸ | z = 0, H = 0 |
| −399840, −396000 | 4 | 10⁻¹³ | z = 0, H = 0 |
| −396000, −392000 | 4 | 10⁻¹³ | z = 0, H = 0 |
| −392000, −388000 | 4 | 10⁻¹³ | z = 0, H = 0 |
| −388000, −385350 | 4 | 10⁻¹³ | z = 0, H = 0 |
| −385320, −372600 | 16 | 10⁻¹⁴ | z = 0, Sᵤ = 0 |
| −372350, −365000 | 8 | 10⁻¹⁴ | z = 0, Sᵤ = 0 |

All z = 0 rows include S = Sₜ = 0. For (5) the variable order
for differentiation is u,t,z,w,r. We use all mixed derivatives
with at least one of the first three indices. To locate r_T,
bracket the z zero in the second cell and compare the u,t,w
polynomials on that bracket using the **same** normalized
variable. Their differences including the new root errors fit
inside the older cube. The z = 0 equations there identify the
two roots exactly. Sign and face tests on continuations are
used only on their selected subintervals.

As an additional comparison, f(r)−(.845+(r+.4)/3) attains its
unique maximum at

    −.38765501 < r < −.38765493,
    .005456189009 < maximum < .005456189011.

The derivative of f crosses 1/3 there by two restrictions in
the first cell beginning at −.388 and strict concavity. This
compares the two curves only. It does not fill the interval
between their constructions for every r.

### Face and mark tests

For the face tests retain the constant and linear terms of each
polynomial on the 10⁻¹² grid of [shrink](shrink.py). Add three
grid units to the rounded-down sum of the absolute discarded
coefficients and uniform error, covering both retained roundings
and the tail rounding. Bisect as needed. The limiting curves use
124 face cells in total, each checking the 1,001 comparisons.
The extra nine cells at −.4 are separate. The velocity derivatives
in §4 are computed before conversion. In `lower` the u slot of
the derivative is reassigned to the slack increment, holding u
fixed. Add the z derivative and subtract the w derivative.

For four active marks use the 26 equations of uzp §4, with
the seven multipliers in the bar order there and the four weights
in order A,B,O,C. Polynomial prediction starts from the relaxed
three-ball answer. Use the lower endpoints of the rounded inverse
of a midpoint Jacobian as a fixed preconditioner. Verify the
same contraction test as above with right side ρ, radius 10⁻⁵
on each cell, 10⁻⁹ for the restricted calculation at r_T.
For the three active marks, the closed form in shift applies.
In both cases use the selected V in the inward test, including
its nonzero AORA term on the new branch.
