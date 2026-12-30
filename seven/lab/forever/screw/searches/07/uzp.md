# Seven 07 · A corner at U changes the shut-hinge cutoff

30 December 2026 · Draft for independent review ·
[Integer replay](uzp.py) · [Link coordinates](peak.md) · [Mark problem](shift.md)

At a fully shut hinge, the maximizing motion of the four-step
link eventually violates the comparison at **U on UZP**. A
constrained motion takes over at

    −.385334915065070 < r₀ < −.385334915065069,
     .855308753739077 < f(r₀) < .855308753739079.

Here f is the limiting local cutoff in w. Its slope is continuous
but its second derivative jumps up by 7.88960876 to 7.88960879
as r increases. The new motion has zero normal speed at U on
UZP. To control a long stack we recover the missing order from
the other ends of four arcs in a disk.

At tolerance η the switch moves to r₀ − (1.293197015…)η + O(η²).
This matters even to the existence of an infinite disjoint family.
Section 5 gives examples where using the branch selected at zero
tolerance gives the opposite prediction.

## 1. Statement

Use the template, limiting positions X and branches in
[peak §1](peak.md#1-scope-and-parameters) with these new intervals.

    −.385350 ≤ r ≤ −.385320,        .855220 ≤ w ≤ .855330,
     .357710 ≤ u ≤ .357790,         .446900 ≤ t ≤ .447450,   |z| ≤ .001.    (1)

The marks at U,D,O,A,B,C have Euclidean tolerance η about
0,0,o,a,b,c in one common frame. OB is free. Work with embedded
unit equilateral triangles, keeping the first two rows and any
proper subset of the last.

    Base   UOA UAB UBC BDC UCS USZ UZP UPO AGB BGF BFE BED CDI CIL CLV CVS
    A      AOR ART ATJ AJG
    D      DEX DXY DYW DWI

Let K be the compact set of templates and Base and A positions
from (1) using the formulas of peak. In particular U = D = 0,
S = B = b, E = Z = C = c, I = P = p and V = F at K. Count
copies near K, with no further restriction on tips added at D.
Write M for the largest count at pairwise set distance at least d.

For **f(r) − .000080 ≤ w ≤ .855330** there is a cutoff W(r,η)
given by the five-position optimization in §4. Put ξ = W(r,η)−w.
For sufficiently small η > 0 and all d > 0,

    ξ > 0      M = Θ(1 + log(1 + η/d) / log(1/ξ)),
    ξ ≤ 0      M = Θ(1).                                                   (2)

Below W there is an infinite disjoint family. At and above W
even finite disjoint families have uniformly bounded size.
These results hold uniformly on any sufficiently small fixed open
neighborhood of K, with constants allowed to depend on it. This
is local in the link positions. Other links could admit larger
stacks. The interval in r is separate from the one in [fourth](fourth.md).

**Without any neighborhood restriction**, for each fixed r in
(1) and every fixed .83 ≤ w < f(r), the count on the same disks is

    Θ(1 + η²/d + log(1 + η/d)).

Here constants can depend on r,w. Section 4 connects the new
construction to the previous range of [fan](fan.md). The local
upper bound in (2) leaves the unrestricted problem at f and
above open.

## 2. Which corner limits the motion?

Use the thirteen displacements Y, bars, D₀ = −a·Y_A and slack
coordinates m from [peak §2](peak.md#2-a-linear-test-on-all-secants).
In their order the coordinates are

    UOAU UOAO UOAA UZPZ UPOP BGFB BGFF CLVC q b₀ AORA AORR ATJJ.

A four-letter word is the oriented cross product on its first
three letters dotted with the velocity at its last, with CLV
reversed. Write Y⁰ for the column D₀ = 1, m = 0 of the linear
inverse. Let N = b × c, H₁ = c × p, and set

    S = ((R−A) × (T−A)) · Y⁰_T,      H = H₁ · Y⁰_U.

Here H is a corner product. The template hinge angle is zero
throughout. In peak's inverse Y⁰_A = 2(o−a), and the solve
through U,O,B,Z,P then uses only u,w,r. Thus H is independent
of t,z. The additional comparison UZPU ≥ 0 is available by
[series §3](series.md#3-contraction-at-the-resulting-limits).

The replay verifies the hypotheses of peak §2 over (1) and the
following rows, with h = √3/2 and e = (o−a) × (G−a).

    ARTT = S D₀ + Σ aᵢ mᵢ,                      aᵢ < 0,
    AJGA = 4h|e| z D₀/(1+z²) + j₃ m₃ + j₁₁ m₁₁,    j₃,j₁₁ < 0,
    UZPU = H D₀ + Σ bᵢ mᵢ,                      bᵢ ≤ 0.                   (3)

The coefficients bᵢ for BGFF, CLVC, q, AORR and ATJJ vanish
because those inputs first enter after the solve for U. The
others are strictly negative. As in peak, UABA, UOAA and AGBA
nonnegative imply D₀ ≥ 0. For nonzero vectors, with m and (3)
nonnegative, the first row forces D₀ > 0. Thus

    z ≥ 0,                 S ≥ 0,                 H ≥ 0.                 (4)

On (1) we have |Sᵤ| < 38, S_w < −800, S_z < 0 and

    −4 < Hᵤ < −2.8,         −9 < H_w < −8,        Hᵤᵤ < −540.

The u,t Hessian of S is negative definite at z = 0. At z = 0
solve two systems in u,t,w as functions of r, continuing each
analytically through the whole interval.

| Branch | Equations | w |
| --- | --- | --- |
| Free | S = Sₜ = Sᵤ = 0 | f₊ |
| Constrained | S = Sₜ = H = 0 | f₋ |

Both solutions have .357729 < u < .357768, .447120 < t < .447240,
.85530418 < w < .85531328 and .3027 < w′ < .3032. Section 6
describes the contraction certificates. For the free solution
strict concavity and S_w < 0 imply uniqueness. On the constrained
solution H fixes u uniquely at each w. Between any two such
solutions, monotonicity in both arguments gives a graph u(w)
between their u values, with |u′(w)| < 9/2.8. Thus S along this
graph decreases strictly in w for each fixed t. Since Sₜ = 0
means the unique maximum in t, two different solutions are
impossible.

On the free branch dH/dr is in (1.0428,1.0431) and H changes
sign in the displayed bracket for r₀. At its zero both solutions
coincide by uniqueness. On the constrained branch dSᵤ/dr is
in (−18871,−18866). Select

    f = f₋ for r < r₀,          f = f₊ for r ≥ r₀.

For each r fix ν = −Sᵤ/Hᵤ at the selected root, so ν ≥ 0,
with ν = 0 on the free side. Then S + νH is strictly decreasing
in w,z and strictly concave in u,t at z = 0. There it has a
stationary maximum zero at w = f. Thus (4) for w ≥ f requires
the selected configuration at w = f and z = 0. Every mᵢ vanishes
by ARTT + ν UZPU, so only a positive multiple of Y⁰ survives.

For either analytic continuation use its own ν, possibly signed.
Along it, with v = (u′,t′,w′,1,0), differentiation gives

    w′  = −(Sᵣ + νHᵣ)/(S_w + νH_w),
    w″  = −vᵀ(S″ + νH″)v/(S_w + νH_w).                                (5)

Differentiate the vanishing equations separately, then combine
with the multiplier at the evaluation point. No derivative of ν
is needed. At the switch ν = 0 and f′ lies in
(.302928967835,.302928967836). The one-sided second derivatives
give

    7.88960876 < J = f₊″(r₀) − f₋″(r₀) < 7.88960879.

In particular f has Lipschitz continuous first derivative and the
loss relative to the free branch on the left is
(J/2)(r₀−r)² + O(|r₀−r|³).

## 3. Recovering the order when H vanishes

We establish the three inputs to [shift §4](shift.md#4-a-later-group-in-its-own-frame)
with f replacing wₚ. The proof follows [peak §4](peak.md#4-why-arbitrary-long-stacks-obey-the-test)
through the normalization. Here are the details of the changes.

Order by (b+c)·B and write x = |ΔB|, ℓᵢ = |Zᵢ−Cᵢ|. The limits
in (1) are inside the rectangle of series, with the same open
hinges in Base and the same distinct opposite tips along A.
Thus peak (6) holds in sufficiently small cells, including

    d ≤ x ≤ K₀ ℓ₁,       ℓ₁ ≤ K₀ η,      ℓ₂ ≤ ρ ℓ₁,       ρ < 1.

The same corner comparisons give |D₂−U₂| = O(x). Consider groups
tending to one point of K, η → 0, with lengths tending to infinity
and limiting w ≥ f. For interior indices 1,2 with diverging
spacing, the normalization before peak (8) gives a nonzero
solution of the bar and sign conditions in §2. Indeed ℓ₂ and
the preceding ℓ are o(ℓ₁), so |C₂−E₂| = o(ℓ₁). The BZ chord
gives b₀ ≥ 0, the CE differences give q ≥ 0, and the matched
corners give the required signs including UZPU. By (3)–(4)
the limiting configuration is the selected root and the secant
is a positive multiple of Y⁰. The replay checks

    Y⁰_B ≠ 0,          N·Y⁰_U > 0,          H₁·N > 0.                    (6)

Thus all thirteen displacements and ℓ₁ are O(x), both CE
lengths are o(x), and ΔB/x tends to Y⁰_B/|Y⁰_B|. The bound
for D₂ using its immediate predecessor gives D₂−U₁ = ΔU + o(x).
By N·Y⁰_U > 0 we have both interleavings of peak (9) in height
along N, in particular

    BDC₁ < USZ₁ < BDC₂ < USZ₂.                                        (7)

**The order across UC.** The direct argument comparing U₁ to
D₂ along H₁ loses its strict sign when H = 0. Instead take
the transverse disk of peak §4 at the midpoint of UC, oriented
by c. On the incoming interval toward b, (7) lists the ends
in *decreasing* angle, since c × (b−c/2) = −N. The four arcs
turn at DC or UZ and exit toward I₁,P₁,I₂,P₂, respectively,
on a separate short interval toward p. They are simple and
disjoint by embedding and separation of the copies. Two arcs
with alternating ends on a circle would cross. Thus the listed
exits occur in *increasing* angle. As c × (p−c/2) = H₁, this gives

    UZP₁ < CDI₂                    in height along H₁.                   (8)

To see the sign for arbitrarily close ends, on either interval
cut the almost radial segments first at a short chord normal
to the limiting ray, just inside the circle. Their heights
on this common chord have the indicated order. Indeed they
remain disjoint between chord and circle, where each joins
the chord to the corresponding short boundary arc. Height
orders there are the orders on the triangles since the chord
is parallel to N or H₁. They persist over the common projected
interior by convexity and disjointness. This step only uses
the order of the endpoints.

Use three widely spaced interior indices 0,1,2. The two disks
of peak §4 at BC and UC still give the O(η) fit there, using
(7) and its BC counterpart on both successive pairs. In
particular I₂ is trapped between the P exits and V₁ between
the F exits, giving the same control of the unmatched tips.
At the fitted point, (8) and the matched-corner estimate at
Z₁,C₂ give, with g₀ the pair distance,

    H₁·ΔZ ≥ h g₀ + c₁ ℓ₂ − O(η x),         c₁ > 0,

by adding H₁·(Z₂−C₂) and using (6). This is peak (11). Peak
(10) is unchanged. The checker verifies that Y⁰_C is strictly
inside the CLV sector by testing both spoke products against
half the other, as well as the two signs of the reversed CLV
normal used there. Thus we can use ΔE also in the C slot
and set q = 0 with bar errors O(η x).

Now all the rows of (3) have errors O(η x), including UZPU
by matched comparison on UZP. Each mᵢ is at least −O(η x)
and the UZPZ entry gains c₁ ℓ₂. Since D₀ is comparable to x,
AJGA gives z ≥ −O(η). Using ARTT + ν UZPU gives

    S + νH ≥ c₂ ℓ₂/x − O(η),              c₂ > 0.

The maximum and derivative bounds of §2 apply to this sum
with ν fixed for the current r. They give the two conclusions

    w−f(r) ≤ Cη,       ℓ₂ ≤ C(η + max(f(r)−w,0)) ℓ₁.                    (9)

As in peak, if groups of some fixed size did not always have
such a pair locally, take successively larger violating groups
and constants tending to infinity, converging to a point of K.
The limiting w must be at least f by geometric decay. The
preceding argument gives (9) for widely spaced indices there,
a contradiction. This proves all three inputs, including the
secant direction, uniformly by a finite cover.

## 4. Moving the marks and counting the copies

Use the marks X = (0,a,b,o,c) in order U,A,B,O,C and maximize
over positions Q within η per mark, preserving the seven unit
bars UA, UB, AB, UO, AO, UC, BC. Define

    r(Q) = 1 − |AC(Q)|²/2,       w(Q) = 1 − |OB(Q)|²/2,
    Φ(Q) = f(r(Q)) − w(Q),       P(r,w,η) = max Φ(Q).

Here ij(Q) = Qᵢ−Qⱼ. The rigid frame of Q at UAB gives exactly
the new template with these parameters and D at U. All strict
estimates extend slightly beyond the r endpoints by compactness,
as in [shift §2](shift.md#2-an-exact-five-point-maximization).
Only the selected branch is needed at either endpoint. Define W
by P(r,W,η) = 0 near w = f.

### Two analytic optimizers

First replace f by each analytic continuation fⱼ, j = ±. Write
Q = X + ηv. At η = 0, w = fⱼ(r), solve the linear optimization
of shift (6) with k = fⱼ′(r). Let E have rows e(X)·e(v) on the
seven bars. The stationarity equations are

    G = Eᵀ y + (μᵢ vᵢ)ᵢ,       G·v = OB(X)·OB(v) − k AC(X)·AC(v),
    Ev = 0,                   |vᵢ|² = 1 for i = A,B,O,C,    μ_U = 0.

The replay certifies nonsingularity and, for each continuation,

    .002 < μ_A < .004,       μ_B,μ_O,μ_C > .1,
    |v_U|² < .5,             v_B·Y⁰_B < −2.                              (10)

The analytic scaled equations at positive η are those of shift
with A also tight. These use the gradient at Q, the bar rows at
Q in the force balance, and e(X)·e(v) + η|e(v)|²/2 = 0 in
the constraints. The implicit function theorem gives analytic
candidates Qⱼ, with vⱼ = (Qⱼ−X)/η, for w near each curve.

For either continuation its candidate is the unique global
maximizer. Moreover if r(Qⱼ) is on its selected side of r₀,
it is the unique maximizer for Φ too. Indeed at such a point
the gradient agrees, and even across the switch the Taylor
error is quadratic by the Lipschitz derivative. For feasible Q
put dᵢ = (Qⱼ)ᵢ−Qᵢ. Edge forces contribute O(Σ|dᵢ|²) by the
exact bars. The U displacement is controlled by the others
using the three distances to A,B,O, whose directions are
independent since o has positive last component. Each active
product (vⱼ)ᵢ·dᵢ is at least |dᵢ|²/(2η), so (10) absorbs the
quadratic remainder for small η. In particular at the selected
optimizer Q* we have the support estimate

    P − Φ(Q) ≥ c v*_B·(Q*_B−Q_B),            c > 0.                        (11)

Near the switch both candidates exist. At fixed w,η the maps
r ↦ r(Qⱼ) have derivative 1 + O(η). Where r(Q₊) = r₀ the
two gradients coincide, so Q₊ also maximizes the other analytic
objective by the same support argument. Hence Q₋ = Q₊ there.
This gives a single switch with the correct candidate available
on either side. Away from the switch, proximity to X suffices
to select the branch. All statements about candidates here are
for w near f, uniformly by compactness.

The two analytic optimized values have matching first derivatives
at the switch. To see this, differentiate at their common solution.
The objectives agree to first order there and any difference of
the two solution derivatives is tangent to the common bar and
active ball equations, so its product with the gradient vanishes.
At η = 0 the values are fⱼ−w. Thus P has w derivative near −1
and W is uniquely defined and continuously differentiable.
P and ξ have the same sign and comparable absolute values, also
away from the curve by P = f−w + O(η).

### Necessity and sufficiency

The proof of [shift §4](shift.md#4-a-later-group-in-its-own-frame)
now applies with (9)–(11). In detail, in a hypothetical sequence
of arbitrarily long violating groups near one limit, pick widely
spaced interior copies 0,1 and then a fixed large later group,
all indices widely spaced. The limiting w is at least f as in
§3. The inward direction (10) and support (11) imply

    P ≥ Φ(Q¹) + c′ |B₁−B₀|,                  c′ > 0,

using the actual five positions Q¹ of copy 1 and the feasibility
of B₀. In the frame of Q¹ the later group has all six errors
O(ℓ₁) = o(|B₁−B₀|), by §3 including the D bound. Its order is
unchanged by the strict B cone in [rim §2](rim.md). Apply (9)
there. The first inequality gives Φ(Q¹) ≥ −O(ℓ₁), forcing P > 0
and ℓ₁ = o(P). The second gives a later pair contracting ℓ by
a factor at most Cξ. This contradicts violation of this conclusion
for fixed-size blocks and a uniform C. A finite cover and counting
blocks from ℓ = O(η) down to ℓ ≥ d/K₀ except at the last copy
give the upper bounds in (2), using ρ when ξ is bounded below.

For the construction put δ = f(r)−w in (0,.000080]. Keep the
selected u,t, put z = 4δ and use D₀ = 1 with every mᵢ = δ/4
except b₀ = 0. The replay gives S_w < −800, S_z > −20 along
the change, Σ aᵢ > −900, j₃ + j₁₁ > −3 and 4h|e|/(1+z²) > 2.
Thus ARTT and AJGA are strictly positive. Crucially H ≥ 8δ
by H_w < −8 and independence from z. Since Σ bᵢ > −7, UZPU
is strictly positive as well.

Use the exact rotations and common tips of [peak §5](peak.md#5-a-matching-construction)
with unchanged auxiliary rates. On each branch the checker
verifies the openings, the 325 same-copy and 676 ordered
comparisons, using the additional proved product UZPU. The
auxiliary paths permit every single deletion at D and hence
each proper subset. The semialgebraic margin argument of peak
applies on each closed half-interval in r, including r₀. Indeed
the root selections are unique in (1) by §2, the change of branch
is given by the sign of H on the free root and all the strict
tests persist for δ > 0. Thus for some c > 0 and integer m ≥ 1
the copies at times s,s′ have distance at least c δᵐ s when

    0 < s ≤ c δᵐ,             0 < s′ ≤ c δᵐ s.

For w ≤ f + η/4 use w′ = min(w,f−η/8), changing the O mark
by at most 3η/4 since |o_w| < 2. Then δ = f−w′ is comparable
to ξ by §5. Start at a small multiple of η δᵐ. For w > f + η/4
and ξ > 0 use the optimizer at η−ξ/4 as in [shift §5](shift.md).
Indeed 0 < W_η < 2 by §5, so ξ < 2η, and the new gap from W
lies between ξ/2 and ξ. In that frame δ = Φ(Q*) is comparable
to ξ and each original mark has at least ξ/4 room. Start at
a small multiple of ξ δᵐ. Both recipes fit the balls, allow
infinitely many disjoint copies and give (2) by a geometric
sequence of ratio a small multiple of δᵐ. The initial guaranteed
gap is at least a constant times η ξ^(2m+1), and each step
costs O(log(1/ξ)) in its logarithm. For a single copy throughout
(1), the separate 325 checks of `fourth.single` use the selected
u,t, z = 0, D₀ = 1 and only q = 1/10000 nonzero among the mᵢ,
as at the end of shift §5.

### Reaching the earlier construction

For fixed w < f in the range of (2), its denominator stays
bounded above as η tends to zero. We can continue the logarithmic
lower bound down to the range of [fan §1](fan.md#1-counts) using
a second choice of the displacements. Set

    u = .357748532592,      t = .447177413211,       z = .00004,
    x = .855308753739 − w,      .000060 ≤ x ≤ .005460.

In the coordinates of §2 use D₀ = 1, b₀ = 0 and every other
entry of m equal to .0000025 except

    BGFF = 20x                   for x ≤ .000600,
    BGFF = x(38 + 1500x)         for x ≥ .000600.

Either value works at the join. Increasing this one product
leaves UZPU unchanged and keeps the J comparison on AJG
strict as w decreases. Use the same exact motions as above.
In 360 closed x intervals of width .000015 the replay tests
ARTT, AJGA and UZPU directly, verifies the openings and runs
all 1,001 face comparisons. Thus for each fixed template here,
taking a sufficiently small fixed geometric ratio and starting
at a small multiple of η gives Ω(1 + log(1 + η/d)) copies.

The upper end in w is .855248753739, above f−.000080 throughout.
The lower end .849848753739 is below .845 + (r + .4)/3 for all
r in (1). This connects to fan down to .83. The unrestricted
upper bound follows by restriction to Base and [series](series.md).
Combine this construction with the quadratic lower bound from
[order](order.md) by taking the larger count. This proves the
unrestricted assertion in §1 for every proper subset of D.

## 5. The moving switch and a nonuniform expansion

Let Wⱼ be the zero of the optimized value on each analytic
continuation. In the notation of §4, evaluating at w = fⱼ(r),
[shift §3](shift.md#3-the-coefficients) gives

    Wⱼ = fⱼ + Λⱼ η + Γⱼ η² + O(η³),
    Rⱼ = −AC(X)·AC(v),        Λⱼ = G·v,
    2Γⱼ = |OB(v)|² − k|AC(v)|² + fⱼ″ Rⱼ² − Σ yₑ |e(v)|²
          + 2Λⱼ o_w·(OB(v) − y_UO OU(v) − y_AO OA(v)).

The fourth active velocity also has zero product with its
derivative, so the formula is unchanged. On both continuations
1.405 < Λⱼ < 1.412. At r₀ we find

    1.408701511 < Λ₀ < 1.408701513,    1.293197014 < R₀ < 1.293197016,
    −5.9072690 < Γ₊ < −5.9072688,     −12.5043962 < Γ₋ < −12.5043961.

Follow the optimizer along w = W₊. Its realized r is
r + R₊(r)η + O(η²), analytic with r derivative near one.
Setting it equal to r₀ defines a unique analytic switch

    rₛ(η) = r₀ − R₀ η + O(η²).

There both W branches agree by §4 and have equal first
derivatives. The same realized-r test on W₋ therefore gives
the same switch. W equals W₋ below rₛ and W₊ above. Near
the switch the analytic difference W₊−W₋ is divisible by
(r−rₛ)² by Taylor expansion in r at rₛ. Consequently

    W = W₊ − max(rₛ−r,0)² B(r,η),       B analytic,    B(r₀,0) = J/2.

The second derivative jump is J + O(η). This also shows why
the two fixed-r expansions cannot simply be joined at r₀.
For any bounded α, at r = r₀−αη,

    W − W₋ = (J/2) max(R₀−α,0)² η² + O(η³).                             (12)

For example take r = r₀−η and w = f₋(r) + Λ₋(r)η − 12.35η².
Then w exceeds W₋ by more than .15η² for small η. But (12)
adds more than .339η² to W₋, leaving **W−w > .18η²** by
the displayed bounds. This gives an infinite disjoint sequence
and count Θ(1 + log(1 + η/d)/log(1/η)). The left continuation
alone would have placed w on the bounded side.

## 6. Replay

Run with Python 3.10 or later and assertions enabled.

    python3 -BS uzp.py

The checker uses the existing [affine arithmetic](affine07.py)
on five equal w intervals covering (1) and [degree-eight enclosures](arc07.py) for
the two curves, as in [fourth §6](fourth.md). For each system
of §2, `root` uses three polynomial Newton steps only to predict
the center x(r). For its residual F and a polynomial approximate
inverse C, the row checks bound

    |(CF)ᵢ| + 10⁻²¹ Σⱼ |(Id−C∂ₓF)ᵢⱼ| < 10⁻²¹

with the Jacobian evaluated over the full tube of that radius.
This proves contraction and nonsingularity for every r. Solve
the differentiated equations on the tube and use a second
directional derivative in (5). The signs at the two endpoints
bracketing r₀ use polynomial restriction retaining the original
error. The two curvature intervals on the full continuation
are (−4.65,−4.63) and (−12.54,−12.52) respectively.

For the 26 equations in §4, `mark` uses the same contraction
test with the rounded rational inverse of a midpoint matrix.
It uses a fixed center in units of 10⁻¹², radius .0024 on
each full continuation and radius 10⁻⁷ over the bracket for
r₀. The Newton image bounds the velocities and multipliers
used in §5. The near-threshold lower checks use eight equal
δ intervals on each branch. All numerical tests use integer
inequalities.
