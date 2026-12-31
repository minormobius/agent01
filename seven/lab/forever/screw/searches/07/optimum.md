# Seven 07 · Exact successive ratios at the shut hinge

31 December 2026 · Draft for independent review · [Replay](optimum.py)

For the smooth motions of [ratio §1](ratio.md#1-scope-and-numerical-results)
the optimal ratio is given exactly by one scalar inversion of a
piecewise analytic function. Each of the two switches moves **left**
with free opening at D and **right** with unit opening. In particular
slowing D helps even at the old U switch, where the linear coefficients
agree. The gain there is

    Q₀ − Q₁ = (19.188379…) δ² + O(δ³).

We also determine the order of the loss of separation as the ratio
approaches its supremum. None of these optima require choosing which
triangle to omit at D.

## 1. Statement

Use Base and A and any proper subset of the four triangles at D,
including the empty set. Use the limiting coincidences, signs and
small fixed neighborhoods of the selected links specified in ratio.
Write f for the curve in [band](band.md), −.4 ≤ r ≤ −.365,
w = f(r)−δ with δ sufficiently small and positive. The geometry
at time zero varies with u,t,z at these w,r. A one-sided C¹ motion
has the convention

    X(s) = X − sY + o(s),      D₀ = −a·Y_A = 1,      Y_D = Y_U + d₀ N,
    N = b × c,                 H₁ = c × p,           h = √3/2.

Require d₀ ≥ σ for σ = 0 or 1. For σ = 1 equality suffices. For
σ = 0 nonnegativity already follows from the order of the triangles.

Let Qσ be the supremum of limits τ of s′/s for pairs of disjoint
embedded copies at s > s′ > 0 on one such motion, s tending to zero.
For either σ, define Fσ by the three systems in §2. Then Qσ is the
unique small positive solution of

    Fσ(r,Qσ) = f(r) − δ.                                                (1)

The same supremum holds for successive ratios in infinite disjoint
sequences. More precisely, write g for the limsup of the Euclidean
distance between the two images divided by s. For every 0 ≤ τ < Qσ
the supremum of g is

    Θ(Qσ − τ).                                                         (2)

The constants are uniform, including at the moving switches. Each
positive ratio below Qσ works in a geometric sequence with the
lower bound for every consecutive pair, starting at any sufficiently
small multiple of Qσ−τ. One may reduce the starting time further
to satisfy the mark bounds. At equality any attainable limit must
have g = 0. We leave open attainment of Qσ itself on one motion.
The neighborhood and smooth motion restrictions matter here.
This does not give a ratio bound for arbitrary stacks.

## 2. Two comparisons with the later layer

Use the linear inverse and output rows of [ratio §2](ratio.md#2-the-two-prices).
For clarity the inputs after D₀ and the outputs are

    m = (UOAU UOAO UOAA UZPZ UPOP BGFB BGFF CLVC q b₀ AORA AORR ATJJ),
    ARTT = S + Σ aᵢmᵢ,       UZPU = H + Σ bᵢmᵢ,       AJGA = J + j₃m₃ + j₁₁m₁₁.

A corner product uses the oriented cross product of the face and
the velocity at the last letter, reversing CLV. Here b₀ is zero.
All inputs and outputs are nonnegative and z ≥ 0 by ratio §3.
That proof also gives τ = O(δ), and the disk order forces UZP(s)
below CDI(s′) in H₁ height. Match Z to C and U to D respectively.
Retaining the distance in the two comparisons gives

    m₄ − τ H₁·Y_C ≥ h g,         (1−τ) UZPU − τ d₀ β ≥ h g,
    β = H₁·N > 0.                                                       (3)

Indeed take a subsequence realizing the limsup. Each pair of corners
admits a common interior projection within O(s) of the two tips.
Both slopes are O(s), so the correction to the height difference
is O(s²). The distance is at most that height difference divided
by h. Taking the limit for the fixed motion gives (3), even when
the rates outside the inverse have no a priori uniform bound.

### Elimination at Z

Let G be column 4 of the inverse and V its value with m₄ set
to zero and all other inputs unchanged. Thus Y = V + m₄ G in
the thirteen inverse slots. Put

    γ = H₁·G_C,      ρ = τ/(1−τγ),      m₄ = ρ H₁·V_C + e.

By (3), e ≥ hg/(1−τγ). The denominator is bounded away from
zero for small τ. Substitute in the rows ARTT and
UZPU − τσβ/(1−τ), required to be ≥ 0 and ≥ hg/(1−τ),
respectively. Denote their constants by S′,H′ and their
coefficients for i ≠ 4 by aᵢ′,bᵢ′. With α₀ the value of H₁·V_C
at all m zero and αᵢ its coefficients, these are

    S′ = S + a₄ ρ α₀,             aᵢ′ = aᵢ + a₄ ρ αᵢ,
    H′ = H + b₄ ρ α₀ − τσβ/(1−τ), bᵢ′ = bᵢ + b₄ ρ αᵢ.

The coefficients of e are still a₄,b₄. AJGA is unchanged.
As in band (4) define

    M = −J/j₁₁,       P = S′ + a₁₁′ M,       R = H′ + b₁₁′ M.           (4)

At z = 0, M vanishes identically and Rₜ = 0. Indeed the first
column has Y_A = 2(o−a) and G_A = 0. In peak.inverse their
U,C entries use only u,w,r, so H′ is independent of t,z.

### The three systems

Solve for w = Fσ(r,τ) and u,t,z near the selected band solution,
with ν as indicated. Put L = P + νR, holding ν fixed in partials.
In order of increasing r the systems are

| Branch | Equations |
| --- | --- |
| Interior | P = R = 0, Lᵤ = Lₜ = L_z = 0 |
| Active | z = 0, P = R = Pₜ = 0, ν = −Pᵤ/Rᵤ |
| Free | z = ν = 0, P = Pᵤ = Pₜ = 0 |

Select the interior branch up to z = 0, the active branch from
there to ν = 0, and the free branch thereafter. Write rⱼ(τ)
for the two joins, j = T,U respectively, suppressing σ.
At τ = 0 these are the old rⱼ and Fσ(r,0) = f(r).

Here are details justifying this prescription. The systems at
τ = 0 are exactly those of band, with the same nonsingular
Jacobians. Equivalently L_w < 0 eliminates the w component
in the homogeneous linearization. The remaining Hessian is
negative definite on the tangent space to R = 0 when active,
and on the full u,t space when free, by the tests of band §2.
The active constraint has Rᵤ < 0. Thus the analytic implicit
function theorem applies on the compact arcs, including short
extensions at their joins. At T the interior z and the active
L_z cross zero with strictly negative derivatives in r by
band §2. At U the free R crosses upwards and the active Pᵤ
crosses downwards by [uzp §2](uzp.md#2-which-corner-limits-the-motion).
At each crossing the neighboring systems coincide there by
uniqueness. Transversality and the strict signs elsewhere persist
for small τ. This gives the same rules with moving analytic
joins, z,ν,R nonnegative at the chosen points and L_z ≤ 0
on the active side near T.

The first derivatives of Fσ for i = r,τ are −Lᵢ/L_w on each
branch, by stationarity and either z fixed or L_z = 0. Thus
they agree at both joins. At τ = 0 the two partials L_w,L_τ
are −K and −(B₄ α + ν σ β) in ratio (2). Consequently

    ∂_τ Fσ(r,0) = −1/Λσ(r) < 0.

This proves existence and uniqueness in (1), uniformly in r,
and Qσ = Λσδ + O(δ²). All first derivatives here are locally
Lipschitz, by the bounded second derivatives on the pieces.

## 3. An upper bound with separation

Fix r and small τ. Apply the proof of band §2 to the substituted
rows, treating e as input 4. Here are the details needed for
strictness. Use weights 1,v,χ on ARTT, UZPU − τσβ/(1−τ), AJGA.

* On z = 0 away from T take v = ν from the selected solution
  at r,τ. Take χ > 0 as in band (6), decreased slightly from
  −S_z/J_z at τ = 0, or use the positive weights in the
  overlapping uzp and fourth tests. At τ = 0 all input
  coefficients are strictly negative, the z derivative of the
  constant term is strictly negative, and the u,t Hessian is
  negative definite. These are open conditions. For small τ
  the new constant S′ + νH′ + χJ still vanishes with its u,t
  derivatives at the selected point since M vanishes on z = 0.
* On the interior branch and on both sides near T take

      v = ν − 500000 R,        χ = −(a₁₁′ + v b₁₁′)/j₁₁.

  Both are positive on a neighborhood. The m₁₁ coefficient
  vanishes, all other coefficients are strictly negative and
  the constant is P + νR − 500000 R². The negative definite
  u,t,z Hessian persists by band (7). At the selected point
  this constant vanishes by R = P = 0. Its u,t derivatives
  vanish and its z derivative is zero on the interior branch
  and nonpositive on the boundary branch.

In particular at w = Fσ the constant is at most zero for z ≥ 0
in a neighborhood, with equality only at the selected geometry.
Its w derivative at the root is L_w < 0 in either test and stays
strictly negative. Use compactness for uniform neighborhoods
and margins. Relation (3) of ratio already puts every feasible
pair within O(√δ) of the old graph and τ = O(δ), so these tests
apply for δ small. They also apply directly to any nearby
solution of the nonnegative substituted inequalities.

Since e has a strictly negative coefficient and e ≥ hg/(1−τγ),
we get w ≤ Fσ and g ≤ C(Fσ−w). This proves τ ≤ Qσ and the
upper estimate in (2). At equality w = Fσ all charged inputs
are zero. In the second test AJGA must vanish too, so in both
cases m₁₁ = M. Hence the geometry and the thirteen velocities
are uniquely prescribed at equality.

## 4. Realizing every smaller ratio

Fix r,δ,σ and write Q = Qσ. Use a star for the solution at
τ = Q in (1), **including** m₁₁ = M and e = 0 with other
substituted inputs zero. In the original inverse it has

    α* = H₁*·Y_C*,            m₄* = Q α*,
    U* = UZPU* ≥ Q · σ · β*/(1−Q),  ARTT* = AJGA* = 0.

The geometry and velocities differ by O(δ) from their
τ = 0 values since the solutions agree at each join and have
bounded one-sided derivatives. In particular α* and β* are
uniformly positive.

Put ε = Q−τ > 0. Fix 0 < a < inf α*/2. Take θ small and
positive, independent of ε. Keep w,t fixed and set

    z = z* + L₀ θε,       m₄ = m₄* − a ε,       b₀ = 0,
    m₁₁ = M − J₀ θε,      all remaining mᵢ = θε.                       (5)

Choose J₀ large enough for AJGA ≥ θε, then L₀ large enough
for m₁₁ ≥ θε as in ratio §4, using that M is z times a
uniformly positive smooth factor. Recompute M at the changed
geometry. Solve for u by imposing UZPU = U* + θε. The u partial
at ε = 0 is H̄ᵤ + (b₄)ᵤ m₄*, where H̄ is the original barred
row in ratio. This stays strictly negative. Thus u−u* = O(ε).

Use the original weighted sum ARTT + ν UZPU with ν frozen at
the star. Its u partial with m₁₁ = M and m₄ fixed at m₄* is
O(δ) there. Indeed Lᵤ = 0 in §2, and removing the Q-dependent
terms in (4) or fixing m₄* changes this partial by O(Q).
The change of z and the other slack perturbations cost O(θε).
Thus (5) gives

    ARTT = −(a₄* + ν b₄*) a ε + O((δ+θ)ε).

The leading coefficient is uniformly positive by ratio (2).
Choose θ small enough and then δ small enough. This makes
ARTT ≥ c ε, and m₄ ≥ c ε as well.

Set d₀ = 1 if σ = 1 and d₀ = θε if σ = 0. At the changed
geometry both differences in (3) have strictly positive margins.

    m₄ − τ H₁·Y_C ≥ (α*−a−O(δ)) ε,
    (1−τ) UZPU − τ d₀ β ≥ c ε.

For the second estimate with σ = 1 the terms involving β* alone
give εβ*/(1−Q), and the change of β costs O(δε). With σ = 0
use U* ≥ 0 and τ = O(δ). Both estimates hold for any smaller
ratio as well, by linearity and the margins at zero.

### The other face pairs

Use the unit-bar motions of ratio §§4–5, with (5) in the inverse
and θε replacing δ² in the opening rates and tip offsets. Keep
the rates .07,−4,.58 at S,I,V. The exact split offsets in the
table of ratio §5 are now multiples of θε. This preserves the
signs of all the same-copy tests after removing their vanishing
factors. The strict products in the 325 same-copy and 676
ordered tests of ratio persist by the finite closed cover there,
since the data differ by O(δ) from the same two sets of limits.

For the weak ordered supports the important point is that ε
can be arbitrarily small compared with δ².

* Literal products acquire a factor 1−τ and are ≥ c ε. This
  includes the sum of the two supports at A.
* At Z the later H₁ product at any occurrence of c is at most
  H₁·Y_C + O(θε), since the other occurrences are Z itself
  or have the exact offsets of ratio §5. Thus the additional
  loss is O(τθε). At U against D use the second margin above.
* For CDI and the right path against U or D use H₁. The product
  at D is UZPU + d₀β ≥ θε and dominates the one at U. The
  products at C and I stay strictly positive.
* At the five other split products in the last table of ratio §5
  the later product is either strictly negative, no greater
  than the earlier one, or exceeds it by at most O(θε) by the
  exact offsets. Again the possible extra loss is O(τθε).

Thus all required matched margins are ≥ c ε. Tilt the weak
supports by a small multiple of ε as in ratio §5. This gives
the needed strict position margins, preserving the common
simplex. The corrections to use actual edges or face normals
cost O(s) on positions and O(s²) on matched distances, with
uniform constants by the regular constructions of ratio.
For 0 < s ≤ c′ ε we obtain embeddings and distance ≥ c″ ε s
at all positive ratios up to τ. This proves (1)–(2) by taking
geometric sequences. For a limiting ratio zero one may use
successive ratios tending to zero below Q/2, with the construction
for Q/2.

## 5. The two moving switches

Write [ ] for right minus left across a join and Jⱼ = [f″]
there. Thus J_T is about −17.6 and J_U about 7.89. Keep the
opening index σ fixed unless displayed. For fixed r away
from the joins, inversion in (1) gives

    Q = Λ δ + Γ δ² + O(δ³),         Γ = Λ³ F_ττ(r,0)/2.                 (6)

Use this formula on each analytic continuation separately for
one-sided coefficients. The table gives **lower endpoints of
open intervals of width .000001**. At a switch the two columns
are evaluated at the very same r, before selecting the branch
for positive δ.

| r | σ | Γ from the left | Γ from the right |
| --- | ---: | ---: | ---: |
| r_T | 0 | −118.858025 | −283.880057 |
| r_T | 1 | −72.523829 | −93.692061 |
| −.392 | 0 | −171.292480 | −171.292480 |
| −.392 | 1 | −112.447749 | −112.447749 |
| r_U | 0 | −138.036488 | −106.122496 |
| r_U | 1 | −125.310875 | −106.122496 |
| −.372359 | either | −106.135306 | −106.135306 |

At fixed δ the system changes where r = rⱼ(Q(r,δ)).
Write this location as Rⱼ,σ(δ). The implicit equation has a
unique nearby solution since Q_r = O(δ), by the Lipschitz
first derivatives of F. Along this curve

    Rⱼ,σ(δ) = rⱼ + dⱼ,σ δ + O(δ²),          dⱼ,σ = −[Λ′]/(Λ Jⱼ).       (7)

To see this, the two gradients of F agree along r = rⱼ(τ).
Differentiating this equality gives a rank-one Hessian jump
at τ = 0 with

    [F_rτ] = −rⱼ′(0) Jⱼ = [Λ′]/Λ²,          [F_ττ] = rⱼ′(0)² Jⱼ.

Thus dⱼ,σ = Λ rⱼ′(0), giving (7), and [Γ] = [Λ′]²/(2Λ Jⱼ).
In particular the shifts are nonzero. Here is the drift table
with the same open-interval convention.

| Join | dⱼ,₀ | dⱼ,₁ | Location coefficient of extremum for σ = 1 |
| --- | ---: | ---: | ---: |
| T | −1.407824 | .595877 | .059844 |
| U | −1.038508 | .805263 | .617509 |

### The region between the old and new switches

One cannot just insert the old branch in (6) uniformly. For
x = r−rⱼ with |x| ≤ Cδ the uniform formula is

    Q = Λ δ + Λ′₋ xδ + Γ₋ δ²
        + (Λ Jⱼ/2) ((x−dⱼ,σ δ)₊² − x₊²) + O(δ³),                       (8)

where the coefficients are evaluated at rⱼ and y₊ = max(y,0).
Indeed expand F from the left piece. The correction on the
right is Jⱼ(x−rⱼ′(0)τ)₊²/2 to second order by the gradient
matching above. Replacing the curved interface by this tangent
costs O(δ³) since their distance is O(δ²). Subtract the same
expansion at τ = 0 and solve (1), using Q = Λδ + O(δ²) in
the second-order terms. This gives (8).

In particular at either old join the free-opening answer uses
the **right** Γ and the unit-opening answer the **left** Γ.
At U the difference between these two coefficients is strictly
between 19.188379 and 19.188380. The replay checks the difference
directly.

In fact slowing D gives a strict improvement **exactly when**

    r < R_U,1(δ).                                                       (9)

For a fixed small positive τ, if the σ = 1 solution is free
or at its U join, the free system is independent of σ, and
reducing σ preserves R ≥ 0. Hence F₀ = F₁ there by the free
branch selection. Otherwise ν > 0 and the σ = 1 solution
has R = 0. Changing σ to zero makes R strictly positive.
Hold w,t,z fixed and increase u slightly. Since Pᵤ = −νRᵤ > 0,
we now have P,R both strictly positive. With e = 0, m₁₁ = M
and all other substituted inputs zero this satisfies the
relaxed inequalities strictly in the first two outputs
(and m₄ > 0). Section 3 therefore gives w < F₀. Apply this
at τ = Q₁ and use strict decrease of F₀ in τ to get (9).

### Extrema of the ratio

For small fixed δ, Q₀ is strictly decreasing. Q₁ has its unique
minimum near T and unique maximum near U, now strictly between
each old switch and the corresponding shifted one. The location
of either extremum is

    rⱼ + (Λ′₋/(Λ Jⱼ)) δ + O(δ²).

Indeed wherever F(r,Q) and f(r) use the same continuation,
Q_r = Λ′δ + O(δ²) with the strict signs in ratio §6, uniformly
up to the endpoints of these pieces. Within the interval between
the two switches, differentiate (1) twice. Since Q_r = O(δ),
the leading term of Q_rr is −Λ Jⱼ for positive shift and
+Λ Jⱼ for negative shift, with O(δ) error. Thus Q_r is strictly
monotone within that interval and continuous at both ends.
For σ = 0 both endpoint signs are negative. For σ = 1 they
change from negative to positive at T and positive to negative
at U. Solving for the zero from the left endpoint gives the
displayed coefficient. The two interior extrema are global by
the strict endpoint differences in the Λ table of ratio §1.

## 6. Replay

Run with assertions enabled, using the previous root and sign
certificates of band, uzp, fourth and ratio.

    python3 -BS optimum.py

The script uses integer interval arithmetic from arc07. At T
it restricts the interior solution to the normalized bracket of
band.crossover. At U it restricts the free solution to the
uzp switch bracket. For U and −.392, refine twice using the
mean-value equation about the center of the current box.
The equations are S = H = Sₜ = 0, with Sᵤ = 0 at U or fixed
r at −.392. The old enclosures already give existence. Interval
elimination on the enclosing Jacobian bounds the displacement
from the center to that root. No uniqueness inference from
a small residual is needed.

Evaluate (4) at τ = 0 with all six independent variables
u,t,z,w,r,τ and all second partials. For i = r,τ let Vᵢ
be the tangent with independent component i equal to one,
the other zero, and w component Fᵢ = −Lᵢ/L_w. For the variable
coordinates x = (u,t,z) or (u,t) on the boundary, solve

    L_xx xᵢ + R_x νᵢ = −L_xi − L_xw Fᵢ,
    R_xᵀ xᵢ          = −Rᵢ − R_w Fᵢ.

Omit the multiplier and second equation on the free branch.
At the common roots use the appropriate equations on each
side. Holding the value of ν fixed in the Hessian gives

    Fᵢⱼ = −L″[Vᵢ,Vⱼ]/L_w.

Indeed along the branch L vanishes with this fixed multiplier
and the unknown second derivatives of x drop out by stationarity.
This yields Λ′ = Λ² F_rτ, Γ and Jⱼ. All table intervals are
checked by strict inequalities. The enclosure of the Hessian
jump identity supplies a further consistency check.
