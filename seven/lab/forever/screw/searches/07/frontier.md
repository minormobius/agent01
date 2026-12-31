# Seven 07 · Sharp separation between successive layers

31 December 2026 · Draft for independent review · [Switch replay](frontier.py) · [Width replay](span07.py)

At the shut hinge, how much distance can we keep if the next layer
retains a prescribed fraction of the current displacement? For the
smooth motions in [optimum](optimum.md) we obtain the **maximum**
distance divided by the larger time, in the limit of small times.
One analytic motion attains it for each prescribed ratio strictly
below the cutoff. The same motion gives a distance formula at other
ratios too, with a change of slope at the prescribed one.

At the old U switch, slowing D improves this distance only once
the prescribed ratio exceeds a threshold of about **1.139973 δ**.
Below it even the exact optima agree. Here δ measures how far w
lies below the shut-crease curve f. The leading coefficient of
the maximum distance at ratio zero also has a minimum strictly
between the two old switches.

## 1. Scope and answer

Take the geometry, signs, and fixed small neighborhoods of
[ratio §1](ratio.md#1-scope-and-numerical-results). Require the
twenty faces of Base and A with any proper subset of the D row.
No restriction is imposed on the extra tips in the upper bound.
Use −.4 ≤ r ≤ −.365, w = f(r)−δ for f from [band](band.md)
and sufficiently small δ > 0. The selected link can vary in
u,t,z. The one-sided C¹ motion and its time unit satisfy

    X(s) = X − sY + o(s),       −a·Y_A = 1,      Y_D − Y_U = d₀ N,
    N = b × c,       H₁ = c × X_P,       h = √3/2,       β = H₁·N.

Use d₀ ≥ σ with σ = 0 or 1. A copy K(s) is the union of its
closed triangles. Fix 0 ≤ τ < Qσ(r,δ) from optimum (1). On one
motion take pairs of embedded, disjoint copies at s > s′ > 0
with s tending to zero and s′/s tending to τ. Maximize

    limsup dist(K(s),K(s′))/s

over these sequences and motions. Denote the answer by Gσ.
Define Fσ(r,τ,g) by §2. Then **Gσ is the unique small positive g**
solving

    Fσ(r,τ,g) = f(r) − δ.                                              (1)

The value at g = 0 of this new function F is exactly the function
called F in optimum. One can also restrict to successive pairs
in an infinite disjoint stack and take a limit instead of the
limsup. For τ > 0 a geometric sequence suffices. For τ = 0 take
positive successive ratios tending to zero.

Here is a uniform leading estimate, including arbitrarily near Qσ.
Write Λσ for the time coefficient of ratio (2), and put
D(r) = −1/∂_g Fσ(r,0,0). D is independent of σ. Then

    Gσ = (D/Λσ + O(δ)) (Qσ − τ)
       = D (δ − τ/Λσ) + O(δ²).                                        (2)

The first line retains relative precision near the endpoint.
For attainment of Qσ itself see [endpoint](endpoint.md).
The argument here is local
to the specified limiting links and normalized motions. It does
not optimize unrestricted stacks.

## 2. The new equations

Use the input and output rows of the inverse in
[optimum §2](optimum.md#2-two-comparisons-with-the-later-layer).

    m = (UOAU UOAO UOAA UZPZ UPOP BGFB BGFF CLVC q b₀ AORA AORR ATJJ),
    ARTT = S + Σ aᵢmᵢ,      UZPU = H + Σ bᵢmᵢ,      AJGA = J + j₃m₃ + j₁₁m₁₁.

A four-letter word uses the cross product of the first three
vertices dotted with Y at the fourth, reversing CLV. The
coordinates q and b₀ are the CE opening and BZ strain in ratio.
Use p for a scalar in this note,

    p = h g/(1−τ).

Take a subsequence realizing g in the limsup. For every corner
word above the product must be at least p. Indeed the signs
are those proved in ratio §3. Project the two copies of a face
along its limiting normal. There is common interior projection
within O(s) of the two copies of any chosen corner, by moving
into the limiting sector. The slopes are O(s), so the height
difference there is s times 1−τ times the corner product, up to
o(s). Divide by h for the distance upper bound. Also, q ≥ 0,
b₀ = 0. The two cross-face comparisons of optimum (3) give

    m₄ ≥ τ H₁·Y_C + hg,         UZPU ≥ p + τσβ/(1−τ).                   (3)

Both follow from the order of UZP(s) and CDI(s′). All quantities
to optimize are local since τ,g = O(δ) and the geometry is
within O(√δ) of the old solution by ratio and optimum.

### Eliminate the comparison at Z

Let V be the inverse with m₄ set to zero and B its column 4.
Use Y = V + m₄ B in the thirteen inverse slots. Put

    k(V) = (τ H₁·V_C + hg)/(1−τ H₁·B_C),        m₄ = k(V) + e.

The denominator is positive. Then e ≥ 0. At the selected solution
we use e = 0. There m₄ ≥ p follows from H₁·Y_C > p since
m₄−p = τ(H₁·Y_C−p). This strict comparison with p for the C
product follows by continuity from ratio (2).

Subtract p from every other input corner word, leaving q and
b₀ unchanged. The new variables are nonnegative. Substitute these
inputs and the formula for m₄ into the three rows

    ARTT − p,        UZPU − p − τσβ/(1−τ),        AJGA − p.              (4)

Write S₀,H₀,E for the values when the new inputs are all zero,
including e = 0. Write aᵢ′, bᵢ′ for the coefficients in the first
two rows. The third row has the old coefficients j₃,j₁₁. Thus

    E = J + (j₃ + j₁₁ − 1)p,        J = 4h |(o−a) × (X_G−a)| z/(1+z²).

Since j₃,j₁₁ < 0 we must have E ≥ 0. Near the boundary this
means z ≥ Z(u,t,w,r,p), where Z solves E = 0 and vanishes for
p = 0. This is analytic since E_z > 0 at z = p = 0. Use
x = z−Z as the new nonnegative coordinate. On the interior away
from the boundary one can just work in z, where E stays positive.

Set the third row to zero while allowing the new input m₁₁−p
to vary and keeping all other new inputs zero. This gives

    M = p − E/j₁₁,         P = S₀ + a₁₁′(M−p),     R = H₀ + b₁₁′(M−p).  (5)

In particular m₁₁ = M ≥ p. On x = 0 the rows P,R coincide
identically with S₀,H₀. All partials in the next display use
the shifted coordinate near the boundary.

### The three systems

Let L = P + νR, keeping ν fixed in partials. Solve for w = Fσ
and the link, starting on the corresponding band solution. Use
these systems in order of increasing r.

| Branch | Equations |
| --- | --- |
| Interior | P = R = 0, Lᵤ = Lₜ = L_z = 0 |
| Active | x = 0, P = R = 0, Lᵤ = Lₜ = 0 |
| Free | x = ν = 0, P = Pᵤ = Pₜ = 0 |

In the middle system it is important to use **Lₜ**, even
though Rₜ vanishes on the boundary when g = 0.

Select the interior solution up to x = 0, the active one up
to ν = 0 and the free one thereafter. Call the two joins
rⱼ,σ(τ,g) for j = T,U. At τ = g = 0 these are r_T and r_U.
Existence, local uniqueness on each piece, and the signs
follow exactly from the base tests in optimum §2. More explicitly,
the homogeneous linearization first gives Δw = 0 by L_w < 0.
Then the Hessian on the stationary variables is negative definite
on the tangent space to the imposed constraint R = 0, or on the
full space in the free case. Where imposed, Rᵤ < 0. Thus each
system is nonsingular. At T the interior x and active L_x
cross zero downwards, and at U the active ν crosses downwards
and the free R upwards. These transverse signs persist, with
analytic interfaces by the implicit function theorem. The
solutions agree there by uniqueness. All strict conditions away
from joins persist by compactness. In particular ν,R ≥ 0 and
the boundary L_x ≤ 0 near T on the active side.

The envelope derivatives Fᵢ = −Lᵢ/L_w for i = r,τ,g agree at
the joins since the relevant gradients agree there. At the
interior join one may equally well differentiate holding z
or x fixed by stationarity. Thus F is C¹ with locally Lipschitz
gradient and analytic pieces.

## 3. Why the equations give an upper bound

For each r and small τ,g ≥ 0 use the weighted test in
[optimum §3](optimum.md#3-an-upper-bound-with-separation) with
weights 1,v,χ on (4). We give details of the coordinate change
since retaining the old condition z ≥ 0 alone would lose
sharpness.

* On the boundary away from T take v = ν frozen at the
  selected solution. Use the strictly positive χ from the
  zero-parameter test there. The coefficients of all new inputs
  are strictly negative, including the one of e. The constant is
  S₀ + νH₀ + χE. At x = 0 this is identically P + νR. Thus
  at w = F it vanishes with its u,t derivatives at the root.
  The negative x derivative and negative definite u,t Hessian
  persist by strictness at τ = g = 0.
* On the interior and near T on both sides use

      v = ν − 500000 R,         χ = −(a₁₁′ + v b₁₁′)/j₁₁.

  Both are positive. The coefficient of m₁₁−p vanishes
  identically and all others are strictly negative. The
  constant is P + νR − 500000 R². At the root R = 0 and the
  negative definite Hessian in u,t and the third coordinate
  persists from band (7). The change from z to x is the
  identity at g = 0. The constant is stationary there in all
  three variables on the interior branch. On the boundary near
  T its x derivative is nonpositive and the others vanish.

In each case the constant at w = F is at most zero, with a
unique local maximum. Its w derivative is strictly negative
locally. All neighborhoods can be uniform by compactness.
Hence every feasible pair limit has w ≤ F. At equality the
geometry is unique. All charged inputs vanish and AJGA = p
since χ > 0. Thus m₁₁ = M even where its coefficient cancels.
This also fixes the thirteen velocities of the inverse.

Conversely the selected equations themselves supply feasible
data for the corner inequalities at w = F. Take m₁₁ = M,
m₄ = k(V), q = b₀ = 0, every other input p, and d₀ = σ.
By (3) of optimum the old excess at Z, before imposing g,
is hg/(1−τ H₁·B_C). Apply the purely algebraic estimate of
optimum §3 with this excess. It gives

    Fσ(r,τ,g) ≤ Fσ(r,τ,0) − c g

with uniform c > 0, without needing an embedded motion yet.
Consequently F_g is strictly negative at g = 0 and stays so
locally. Since F_τ at τ = g = 0 equals −1/Λσ, this proves
existence, uniqueness and the upper bound in (1). At τ = 0
the equations are independent of σ. Integrate the derivative
−F_τ/F_g of the solution in τ back from g = 0 at Qσ.
The Lipschitz bounds in §2 give (2).

## 4. Attainment on one motion

Take the equality data just described at g = Gσ. In particular

    α = H₁·Y_C,      k = m₄ = τ α + (1−τ)p,
    UZPU ≥ p + τσβ/(1−τ),        ARTT = AJGA = p.                      (6)

The data are O(δ) from the selected solutions at τ = g = 0,
since the analytic pieces agree and have bounded derivatives.
In particular α > .79 and 0 < β < .34 by the tests at δ = 0
in [bridge](bridge.py). There CLVC is zero at the selected
root by ARTT = 0, so the inverse data agree.

### Open the repeated tips at second order

Use the unit-bar construction of [peak §5](peak.md#5-a-matching-construction)
and [ratio §§4–5](ratio.md#4-a-motion-reaching-the-bound).
The motions can be taken analytic. They use rigid motions,
rotations about moving bars, regular common tips and spoke
transports with analytic coefficients. Use the inverse velocities
above, the same rates .07,−4,.58 at S,I,V and d₀ = σ at D.

The zero q is essential at equality. Replace the small positive
rate used for q and for all six auxiliary rotations in ratio §5
by **s** at time s > 0. Do the same for the D rotation only
when σ = 0. Explicitly, the signed linear angles ±s times that
rate become ±s² with the same sign. For example E is obtained
from the current C about DB through −s² in the convention
X(s) = X−sY+O(s²). D comes from the current U about BC through
−s² for σ = 0 and −s for σ = 1. Use the current moving axes
throughout, including in the subsequent transports and common
tips. This preserves every bar and leaves the desired first
derivatives unchanged.

For each tip i with source j in the following table one has

    Xᵢ(s) − Xⱼ(s) = −s² v + O(s³).

| i | j | v |
| --- | --- | --- |
| X, W | B | N, 2N |
| E, Y | C | N, 2N |
| w, x | C | H₁, 2H₁ |
| y | I | H₁ |
| D for σ = 0 | U | N |

Lowercase vertex labels here are the separate tips of the
right path in [fan §2](fan.md#2-two-paths-that-stop-short-of-closing).
The expansion follows by rotating a current point through the
quadratic angle. Changes of the axis and point enter only in
the cubic error. For the second and third steps add the previous
offset of the source.

This is exactly the table of vectors checked by ratio.within.
At matches from one source subtract the two table entries, using
zero for the source itself. Projecting off a moving edge or using
a moving normal changes the product on this difference by O(s³),
since the **whole position difference** is O(s²). At other split
matches the usual first-order test persists, with O(s²) error.
The strict unmatched side tests, including the BGF tilt, are
unchanged. Thus all 325 within-copy tests give embeddings for
small positive s with a uniform time bound. This step would
not follow just from setting the small rates equal to zero.

### Distance at every smaller ratio and beyond

For this fixed motion set a = s′/s, using the letter here for
a scalar. There is a uniform a₀ > 0 such that for 0 ≤ a ≤ a₀

    dist(K(s),K(as)) =
        (s/h) max(0, min((1−a)p, k−aα)) + O(s²).                      (7)

Use the limit image for a = 0. In particular the two lines
cross at τ. The slope afterwards is −α/h in units of distance
divided by s, and the positive term ends at k/α.

For the upper bound use UOA against itself and UZP against
CDI. For the first, the common projection near A gives absolute
height difference s(1−a)p + O(s²). For the second, the height
order at P,I is strict since H₁·Y_P is uniformly positive by
bridge and the I rates are bounded. Decrease a₀ as needed.
When disjoint, this order extends by convexity of the common
projection to a point within O(s) of Z,C. The signed difference
there is s(k−aα) + O(s²). Both face normals have length h at
zero. If the images intersect the upper bound is automatic.

For the lower bound use the 676 ordered comparisons of ratio §5.
Direct strict tests persist for small a₀ and δ. On each weak
support of length h we check the products against Yᵢ−aYⱼ
at the matched corners. Put b = min((1−a)p, k−aα), and suppose
b > 0.

* At literal matches each symbolic product is at least (1−a)p.
  For the sum at A both products qualify and the norm is at
  most 2h.
* At Z on UZP the greatest later product at a copy of c is α
  since E,Y,w,x now have C velocity and k < α. At U against D
  the product is at least

      (1−a)p + (τ−a) σβ/(1−τ).

  This is ≥ b on either side of τ since α−p > σβ/(1−τ).
* For CDI and the right path use H₁ against U or D as in ratio.
  Its D product is UZPU + σβ ≥ p and dominates the U product.
  The C and I products have a strict margin.
* In the other five split tests of ratio §5 the later product
  is nonpositive or no larger than the earlier product. Indeed
  the positive N shift at D can only help UOAU. At I,y against
  UPOP and at V against BGFF use the strict negative signs.
  At S against BGFB use the −.07N change. At Z against reversed
  CLVC use its negative sign. The other offsets at copies of
  B and C now vanish in the velocity comparison.

Thus all matched products on unit axes are at least b/h.
Use the tilt of [spacing §3](spacing.md#3-matching-lower-bound)
by a large fixed multiple of s on weak unmatched rays. Strict
position separators exist by the same tests as before. Preserve
the common limiting simplex and then correct to the actual
first edge or face. This gives unmatched room at least s and
costs O(s²) on matched distances. All first matched points are
at equal height on the final axis. Convexity proves (7).

For τ > 0 take successive ratio τ and start at s ≤ c g with
c small. Every later ratio relative to that time is at most τ,
so (7) gives disjoint copies and limiting normalized gap g on
successive pairs. For τ = 0 take ratios decreasing to zero below
p/(2α), and use the same estimate. This proves attainment in
(1). The two auxiliary paths give all D deletions by taking
prefixes of complementary lengths. UOA, UZP and CDI belong to Base, so the upper bound of (7)
survives all these restrictions.

## 5. When does slowing D buy separation?

For fixed r,δ,τ with 0 < τ < Q₁, the exact criterion is

    G₀ > G₁   iff   r < r_U,1(τ,G₁).                                   (8)

For τ = 0 there is equality everywhere. To prove (8), evaluate
the σ = 1 solution at the indicated τ,g. If it is free or at
the U join, reducing σ preserves R ≥ 0 and leaves the free
equations unchanged. The selection rule thus gives F₀ = F₁.
Otherwise ν > 0, R = 0. Changing to σ = 0 makes R strictly
positive. Now increase u slightly, holding w,t and the third
coordinate fixed (x at the boundary). Since Pᵤ = −νRᵤ > 0,
P and R are both positive. This gives feasible inputs with
ARTT > p. By the uniqueness test of §3, w < F₀. Strict
decrease in g finishes the proof.

### Motion of the two joins

Write [ ] for right minus left at rⱼ and Jⱼ = [f″]. At the
origin in τ,g define

    d_g = D ∂_g rⱼ,σ = −[D′]/(D Jⱼ),
    d_τ = Λσ ∂_τ rⱼ,σ = −[Λσ′]/(Λσ Jⱼ).

Indeed the two gradients of F agree on the interface. Differentiate
that equality along its two tangent directions. The Hessian
jump in coordinates r,τ,g is Jⱼ times the outer product of
(1,−∂_τ rⱼ,σ,−∂_g rⱼ,σ) with itself. Now use F_g = −1/D
and F_τ = −1/Λσ at zero. The second drift is the one in
[optimum §5](optimum.md#5-the-two-moving-switches).

For a prescribed ratio τ = bδ, evaluate the switch on the
optimal gap surface. Its r location is

    rⱼ + cⱼ,σ(b) δ + O(δ²),
    cⱼ,σ(b) = d_g + (d_τ − d_g)b/Λσ,                                   (9)

with coefficients at rⱼ. This follows by substituting (2).
The location near each old switch is unique since ∂_r Gσ =
O(δ) at fixed τ,δ, by gradient matching and the implicit
equation. One can use the signed continuation of the equation
near g = 0 for locating the join and keep only the part with
positive gap.

All numerical entries below are lower endpoints of open
intervals one unit wide in the last place shown, including
negative entries. The last column gives the zero of cⱼ,₁.

| Join | d_g | d_τ for σ = 0 | d_τ for σ = 1 | b at reversal for σ = 1 |
| --- | ---: | ---: | ---: | ---: |
| T | −.491954 | −1.407824 | .595877 | 3.059981 |
| U | −.144307 | −1.038508 | .805263 | 1.139973 |

Thus both free-opening joins move left for every admissible
ratio. At each old rⱼ with unit opening there is exactly one
crossing as τ ranges from 0 to Q₁. In fact rⱼ,₁(τ,G₁) at that
fixed r has τ derivative (d_τ−d_g)/Λ₁ + O(δ), strictly positive.
Its shift starts negative and ends positive. The crossing time
is the last coefficient times δ up to O(δ²).

At the old r_U in particular, the gain in (8) starts precisely
above this crossing. More quantitatively, for 0 ≤ τ < Q₁ there,

    G₀ − G₁ = (D J_U/2) max(0,c_U,1(τ/δ))² δ² + O(δ³),
    5.950902 < D J_U/2 < 5.950903.                                     (10)

To see this, σ = 0 uses the free branch at r_U. At g = G₁
the σ = 0 join is also to the left by (9) and the common
leading terms of G₀,G₁ there. At fixed τ,g the free continuation
exceeds the active one on the left side of the unit-opening
join by (J_U/2 + O(δ)) times squared horizontal distance to
the join, since the values and first derivatives agree there.
The free equation is independent of σ. Taking the positive
part of the leftward distance, using (9) and dividing by
−F_g = 1/D + O(δ) proves (10).

## 6. Which shapes give the least room?

The maximum over ratios is attained at τ = 0 by F_τ,F_g < 0.
Write this value as G(r,δ). Away from the joins

    G(r,δ) = D(r) δ + B(r) δ² + O(δ³),       B = D³ F_gg(r,0,0)/2.       (11)

The two columns for B use the analytic continuations from
either side. At an old join itself the right column applies
for positive δ, since d_g < 0.

| r | D | B from left | B from right |
| --- | ---: | ---: | ---: |
| r_T | 1.540991983 | 1.475030 | −1.810944 |
| −.392 | 1.498130258 | 1.462155 | 1.462155 |
| r_U | 1.508541967 | 1.760357 | 1.884280 |
| −.372359 | 1.573538014 | 2.219063 | 2.219063 |

On the full interval D increases to r_T, decreases to its
unique global minimizer rₘ, then increases to −.365, with

    −.391094528 < rₘ < −.391094524,
    1.497797111 < D(rₘ) < 1.497797112.

There is no additional extremum at r_U. The endpoint values
lie in (1.540,1.541) at −.4 and (1.609,1.610) at −.365.
The replay in §7 supplies the derivative signs and strict
positive curvature near rₘ.

For small positive δ the unique global minimum of G is at
rₘ + O(δ) and its global maximum is at −.365. Its other interior
extremum is a strict local maximum between the displaced and
old T joins. Indeed on pieces using the same branch for f and
F, G_r = D′δ + O(δ²) and G_rr = D″δ + O(δ²) by analyticity
up to the ends of each continuation. Between a shifted join
and its old location, differentiate (1) twice to get
G_rr = D Jⱼ + O(δ). Thus G_r changes sign exactly once
between the T joins and stays positive between the U joins.
Near rₘ use D″ > 0 and the derivative signs on either side.
The endpoint and interior values of D distinguish the global
extrema for small δ.

## 7. Replay

Run with assertions enabled, using the previous band, bridge,
ratio and optimum certificates.

    python3 -BS frontier.py
    python3 -BS span07.py

Both scripts use arc07 integer enclosures. To differentiate
on the boundary work in the original variables u,t,z, enforcing
E = 0 with a multiplier χ. Use S₀,H₀ from (4) and
L = S₀ + νH₀ + χE. At τ = g = 0, E vanishes identically along
z = 0, so ν = −(S₀)ᵤ/(H₀)ᵤ when active, zero when free.
Take χ = −((S₀)_z + ν(H₀)_z)/E_z. This is the stationarity
multiplier for the equality problem. It need not equal the
strict-test weight of §3. In the interior use L = P + νR
and ν = −Pᵤ/Rᵤ. The derivatives below hold the multipliers fixed
when evaluating partials of L.

The first script uses the four root enclosures of optimum.py.
Evaluate the full second derivatives in u,t,z,w,r,τ,g.
For each i = r,τ,g use wᵢ = −Lᵢ/L_w and solve for the other
tangent components as in optimum §6. Explicitly take y = (u,t,z)
and let C list the constraints, R in the interior, H₀ and E
on the active boundary, and E alone when free. Solve

    L_yy yᵢ + C_yᵀ μᵢ = −L_yi − L_yw wᵢ,
    C_y yᵢ             = −Cᵢ − C_w wᵢ.

For the resulting full tangents Vᵢ one has Fᵢⱼ = −L″[Vᵢ,Vⱼ]/L_w
by stationarity. This gives the coefficients and the two drifts.
The mixed τ,g and pure g,g jumps are checked against the same
interface as a consistency check.

The second script covers the 62 cells of ratio.cells. It computes
D = L_w/L_g and D′ using the implicit tangent of the old solution.
At zero parameters the g derivative of each literal input is h
with q and strain held at zero. In the interior solve the three
products of the A velocity derivative against a and the UOA, AJG
normals with right sides 0,h,h to obtain the adjusted m₁₁
derivative. On the boundary use the E multiplier above. The
mixed partials against the tangent differentiate the required
partials in u,w,z. The computation includes the changes of both
multipliers.

Only the cell [−.3915,−.391] requires further tests. Restrict
the enclosure of D′ to its two outer parts. On the remaining
[−.391165,−.39103] repeat the band contraction with radius
10⁻²⁰, checking inclusion in the old uniqueness box. For the
curve of (S,Sₜ,H) = 0 use its Jacobian in u,t,w twice. The
first solve gives the tangent with r rate one. The second
uses the negatives of the three second derivatives along that
straight tangent to obtain the acceleration. Nested differentiation
of the same partials with this acceleration gives

    780 < D″ < 793.

The opposite signs of D′ at normalized coordinates .04403 and
.04408 locate the unique zero. Restriction of the value enclosure
to that bracket gives the displayed minimum. No derivative of a
polynomial remainder is used.
