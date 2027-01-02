# Seven 07 · The polynomial factor with only a unit distance

Draft for independent review · [Interval proof](length334.py) · [Eight disks](lengthsample.py) · [Forced crossings](pierce334.md)

The correction to the exponential rate is **n^(−0.556314548498…)**.
With the constraint |x−j| = 1, the two steps that attain this
order use different faces to limit the motion of C. There is
also a price in crossings. In a stack attaining a fixed fraction
of the best gain, the segment xj must pierce the next disk on
all but a bounded number of steps.

## 1. Statement

Use the problem of [rate334 §1](rate334.md#1-statement-and-scope).
Each disk has 17 closed faces, with links

    B    C Y X U x N y
    C    A Z W Y B y z
    A    V I Z C z M j.

All bars are unit. The disks are embedded and mutually disjoint.
Require also |x−j| = 1. The extra segment xj is allowed to pass
through faces. Every label has tolerance η from the template at
bearing π−q, in a common frame. Write L_n for the limiting
supremal q/η as η decreases to zero for fixed n. With
L = 85.80272619599… from [unit334](unit334.md) and
R = 1.906864406133… from [rate334](rate334.md), for n ≥ 2,

    L_n − L = Θ(R^(−n) n^(−β)),        β = 1 − log R / log ρ,
    4.28349753540 < ρ < 4.28349753541,
    .55631454849 < β < .55631454851.                                    (1)

All implicit constants are independent of n. This settles the
factor of n between the previous bounds up to constant multiples.
The [companion proof](pierce334.md) gives the precise statement
about crossings, with the same order of limits.

We use the two estimates on initial parts of a stack developed
in [power334](power334.md). That paper gives β ≈ .53061235 and
R ≈ 2.02883155 when all extra segments must stay clear. The new
late step and its upper bound use only comparisons of actual
faces. For the construction there is a new issue at B since the
two steps no longer have the same horizontal motion.

## 2. Two comparisons at C

Pass to the first-order limit with G = lim q/η − L > 0 for
fixed n, ordering the disks from highest to lowest on ByC.
Use [rate334 §2](rate334.md#2-the-first-order-data), with
p_i = lim −α_i/η > 0 and Δ_k the increment of the limiting
normalized displacement at k to the next disk. For one step
write p,p' for the two levels and use the coordinates

    (r,s,t,C,X,U,y,N,z,p,p',d)

of power334 §3. In particular, writing [r,u,v] for physical
components (r,hu,hv) with h = √3/2, we have Δ_B = [r,s,0] and
Δ_Y = [r+3(t−s)/2,t,0]. The other named coordinates through z
are the v rates at those labels. X is free in the upper bounds.

Put O = [−3√5,−2√5,1], g = n(AzM), κ = −g·O, with the numerical
unit normals of finite334 §3. The normalized displacement of Z
relative to z is −b_i O and d = b_{i+1}−b_i. We still have

    b_i ≥ 0,             g·Δ_z ≥ κ b_i.                                  (2)

Indeed [power334 §2](power334.md#2-how-much-can-z-open) uses only
the order of the four F faces and the comparison of CAZ against
AzM across the edge Az.

The early estimate in rate334 uses −n(CWY)·Δ_C ≥ 0. For the
late estimate we use instead

    −n(CZW)·Δ_C ≥ 0.                                                      (3)

The order continues across CW. The two ordered triangles CWY
and CZW induce opposite directions on CW, and their numerical
normals have dot product > .77. They project along −n(CWY) to
a single graph on a neighborhood of the projected midpoint of
CW. This holds on both actual disks for all sufficiently small
η. The graph order there is strict and constant by disjointness.
Hence the sign on CWY carries over to CZW, with the same normal
convention. It extends to interior projections across CZW by
convexity. Projecting along the negative normal of the limiting
CZW face gives the same order, since the two directions are in
the same transverse hemisphere. Equivalently, interpolate the
directions and compare at a fixed interior point in the limit,
where no equality is possible on the actual graphs. This yields
(3) by taking interior points to C in the first-order limit.

## 3. The late step

Use the losses T_k on C,A,U,z,x,M of rate334 §2 and the other
two nonnegative quantities of [power334 §3](power334.md#3-the-second-growth-rate),

    J_i = B₀ p_i − G − Σ T_k,          W_i = 1 − v*·u_W.

Here B₀ = 294.51224432248…, u_W is the normalized displacement
of W, and v* = v_W+H* d_W is its unit reference velocity at
the critical Y height H* = .854433998773… . Let Δ denote next
minus current on these quantities as well. In particular

    ΔJ = 𝒥 = 12√10 (y−U) − (N−y+C) + (479/2)(p'−p).

Use the linear solves of finite334 §3, with Δ_Z = Δ_z−d O and
W solved on C,Z,Y. Write D = 2.27274648675… and Q₀ = 12√10 D.
For a trial x > 1 take these ten rows in order,

    n(AMj)·Δ_M,       −hN,        g·Δ_z − κ d/(x−1),
    −n(CZW)·Δ_C,      −n(CWY)·Δ_Y,
    F = D(r+s/2) − H* s − Q₀(s+2√5 p),
    −n(CWY)·Δ_W,      ΔT_U,       ΔJ,       ΔW.                          (4)

To define ρ, omit row 3 and set the other nine rows to zero.
Given p,d this determines the eight variables r,s,t,C,U,y,N,z
and p'. The [interval replay](length334.py) certifies the
nonsingular solve, giving

    p' = P p + T d,        g·Δ_z = u p + v d,
    P ≈ 7.177988,     T ≈ −.177222,     u ≈ 124.535812,    v ≈ −5.582675. (5)

Use p = 1. We need

    u + v d = κ d/(P+T d−1).

The left side decreases to zero on [0,−u/v], while the right
side increases from zero since P−T u/v > 1. Thus there is a
unique solution d* there. Put ρ = P+T d* and B = d*/(ρ−1).
By outward bisection we obtain (1) and

    16.33254933 < d* < 16.33254934,      4.9741317469 < B < 4.9741317470.

The late ideal step with X = 1 is approximately

    (20.78450, −3.93729, 0, −65.25759, 1, 3.00666, −18.93738,
     0, −46.74430, 1, 4.28350, 16.33255).

Call the rows in (4) at x = ρ the F_j. Equating coefficients
of the eight variables, p' and d gives the identity

    p' = ρ p + Σ m_j F_j.                                                 (6)

The coefficient of p follows by testing the late ideal step.
All ten weights are positive. In order the replay gives

    .032173, .036283, .023242, .535661, .623433,
    .008513, .675337, .002756, .002403, 1.195716

to the shown precision. The arithmetic uses the second optimizer
cube of unit334 §4, outward rounding on the 10⁻⁵⁰ grid and the
log enclosures of power334 §3.

## 4. Upper bound

Here are both estimates, including which terms can be retained
for [stability](pierce334.md). Let H be the common height at Y
in the frame of rate334 §2. Set

    h₀ = max(H*−H,0),          τ_i = 1.54^((i−n)/2),
    ξ = m₃ κ/(ρ−1),            A_i = p_i+ξ b_i,
    S_i = Σ_{j≤i} A_j,         E_i = m₈ T_U + m₉ J_i + m₁₀ W_i.

Here S_i denotes the cumulative sum, distinct from the four-ball
loss in rate334. In (6) put the b terms on the left and retain
the true nonnegative row g·Δ_z−κ b_i. Then

    A_{i+1} − ρ A_i = E_{i+1} − E_i + L_i,                              (7)

where L_i is the sum of rows 1 to 7 with weights m_j, using the
true row at 3. All these rows are nonnegative except possibly F,
which is ≥ −K τ_i (p_i+p_{i+1}) by rate334 (6). This last estimate
uses only the disk faces. In particular K is absolute.

Summing (7) through step i gives

    S_{i+1} − ρ S_i = A₁ − E₁ + E_{i+1} + Σ_{j≤i} L_j.                  (8)

As in power334 §3, E₁ = O(h₀+√p₁+√p₂) by (2) and the W ball
calculation. S_n is bounded since the p_i have bounded sum by
rate334 (3), and (2) bounds b_i by O(p_i+p_{i+1}) with b_n
bounded separately by the vertex balls. The negative part in
(8) from the sum of the rows costs at most O(τ_i) S_{i+1}.
Iterating backwards and using Σ τ_i = O(1) gives

    S_i ≤ K₁ (ρ^(i−n) + h₀ + √p₁ + √p₂).                               (9)

For the other direction use the **early** system of rate334 §4
with its own fourth row −n(CWY)·Δ_C. Uniformly from i = 2 to
n minus a fixed constant we have

    S_i ≥ p_i ≥ c G R^i exp(c' i h₀).                                   (10)

For detail take a = min(h₀,a₀) with a₀ small and positive.
The comparison F−a(−s) has the same summable error bound as
F by power334 §4. The nonsingular solve of rate334 (8) persists
on replacing its sixth row by this comparison. With λ₆(a) the
new sixth weight and b'(a) the coefficient of p', test the
modified identity on the old critical step. Its second entry
s* < −3.87 and its A,U losses have zero increment, giving

    R(a) − R = λ₆(a) a (−s*)/(B₀−b'(a)) ≥ c'' a.

The strict starting bounds of rate334 (9) persist by continuity.
In particular its signed quantity is at least 200p₁ at layer 2,
and subsequent factors are at least R(a)−O(τ_i) after discarding
a fixed number of final layers. This proves (10), since h₀ is
absolutely bounded and p₁ ≥ G/B₀.

Take k = floor(log n / log ρ) and m = n−k. For large n,
ρ^(−k) ≤ ρ/n, and √p₁+√p₂ is exponentially small by rate334 (3).
Thus (9) and (10) at m give

    G ≤ K₂ R^(−m) (1/n+h₀) exp(−c' m h₀) ≤ K₃ R^(−n) n^(−β).

This establishes the upper bound in (1).

## 5. A stack attaining the order

Follow [power334 §5](power334.md#5-switching-steps-without-jumping-at-z)
with the following data. For i < m take the early ideal step of
[rate334 §5](rate334.md#5-finding-an-attaining-step) extended by
d = 0. For m ≤ i < n take the late ideal step of §3. The two
strict steps in the same order of coordinates are exactly

    early  (21.36059, −3.96915, .01, −40.36785, 1, 3.11682,
            −3.69055, −.01, −20.74374, 1, 1.93973, .00008)
    late   (21.87396, −3.955015, .01, −69.45617, 1, 3.21681,
            −20.26699, −.01, −49.84060, 1, 4.52964, 17.34455).

Take an absolute small e₀ > 0. For 1 ≤ i ≤ n put

    e_i = e₀ max(1/n, (3/2)^(i−n)),       e_min = e₀/n.

Use the step w_i = (1−e_i) ideal + e_i strict with p' entry
σ_i and last entry d_i. Take δ > 0 sufficiently small and put

    λ_n = δ e₀ η,             λ_i = λ_{i+1}/σ_i,       q = Lη + λ₁.

Since 1.9 < σ_i < 5, each strict ratio exceeds the respective
ideal ratio and Σ e_i ≤ 4 e₀, we have

    λ₁/η ≍ R^(−(m−1)) ρ^(−k) ≍ R^(−n) n^(−β),
    λ_m/η ≤ ρ δ e_min,        λ_i/η ≤ δ e_i.                            (11)

The factor 3/2 in e_i allows for the early ratio below 2.
Use the first nine entries of

    q_i = λ₁/(1.93973−1) early_strict + Σ_{l<i} λ_l w_l,

and put B₁ = e₁ λ₁/10000, B_{i+1} = B_i + λ_i d_i. For i ≤ m,
B_i ≤ e_i λ_i/10000 since .00008 < (σ_i−1)/10000 on early
steps. At all levels 0 < B_i ≤ B λ_i since the late ideal
has d* = B(ρ−1) and both strict steps satisfy d < B(p'−1).

Use H = H* + e_min(.83−H*). For step l let s_l* be the second
entry of its ideal step and define the B drop

    D_l = (1−e_l) Q₀(s_l*+2√5) + e_l D_end,

with D_end equal to 45 early and 46 late. At B use the r,s
entries of q_i and the v displacement −η Σ_{l<i} λ_l D_l.
At Y use the t entry and v displacement Hη−38η Σ_{l<i} λ_l.
Use the rest of the [rate334 §6 table](rate334.md#6-fitting-the-layers)
and its common rigid motion, prescribing

    A−y        −λ_i                   Z−z      −B_i
    I−C        −e_i λ_i²/10000        V−B      −c_V η e_i λ_i

in the v coordinate before that motion, with a small absolute
c_V > 0. In particular the solve at j on A,V,x enforces the
unit distance exactly.

### Tolerance and internal signs

The replay checks the hypotheses for the estimates of power334
§5. On C,z,x,M,y both ideal velocities have negative products
with their zero-step velocities. The early ideal A,U products
and the late U product vanish. The late A product is negative.
Both strict steps have strictly negative products throughout
that list including A,U. Also I moves with C to first order
and the Z split adds an inward contribution since v_z·O > 2.
The inward gains in squared distance are at least of order
η e_i λ_i by the preceding step or the initialization. They
absorb O(λ_i²) by (11).

At W the original normalized squared slack is at least of
order e_min by the simple root at H*. Early changes together
cost O(δ e_min). Row 10 of (4) vanishes for the late ideal
and exceeds .09 for the late strict step. Thus after a late
step the gain at W relative to v* is at least of order
e_i λ_i/η. Replacing v* by the actual reference velocity at H
costs O(e_min λ_i/η), absorbed by the original slack. The
quadratic costs fit by (11). B,V,N,j,X,Y have fixed slack as
in rate334. Remaining position errors O(η²) are negligible
for fixed n and sufficiently small η.

As in power334 the negative splits keep their directions and
the V height in the individual ByC frame is negative for small
δ compared with c_V. Both strict steps have 𝒥 > 3, while both
ideals have 𝒥 = 0. Hence in the back test

    λ₁ − 𝒥(q_i) + 4√5 e_i λ_i/10000 + O(η²) < 0

by 𝒥(q_i) > 3 λ₁/.93973 + 3 Σ_{l<i} e_l λ_l and the bounded
successive ratios. In particular j is below BNy. The X,U drops
have limiting sizes D−H,D up to O(δ e_i+η) in units of η,
and the V reading on BXU divided by ηλ_i is
√5(2D+2H)−c_V e_i+O(δ e_i+η) > 0. This gives the same 131
strict and five plane tests of rate334 §6.

## 6. All 289 ordered face pairs

Fix i < j. Use Δ = Σ_{i≤l<j} λ_l and e = Σ λ_l e_l / Δ over
the same indices. Then Δ ≍ λ_j and e ≍ e_j. Use the summand
rule of [power334 §6](power334.md#6-across-the-change-of-step).
In particular, at a retraction match the displacement divided
by Δ is a weighted average with weights λ_l/Δ up to O(η).
Each summand uses the velocity of the retracted label from
w_l, with M and W solved on their moving centers. For the
left split add its column times u for A,V,j and times z₀
for Z. For the right split subtract its column times u+σ_l−1
or z₀+d_l, respectively. I has no first-order split. The
first summand has u = 1 with z₀ = B_i/λ_i. All following
summands have u = z₀ = 0. This gives the two endpoint splits
exactly by telescoping.

**213 strict pairs.** The replay verifies a common support
for each pair on all six ideal cases. On each type take
(u,z₀) = (0,0), (1,0) and (1,maximum), where the maximum is
e_l/10000 early and B late. These are affine tests in e_l
evaluated at zero, with the same limiting vertical directions
for X,C and U,y as in power334. Signs persist under small
perturbations and leveling on the actual left matches.

**29 weak pairs.** Use the 20 axes of rate334 §7 and nine
more. Against CZW use −n(CZW) for each of

    ACz AIZ AVI AZC BCY ByC CWY CZW Cyz.

The early C or I against C zero occurs on the CWY axis. Late
it occurs instead on the CZW axis by row 4. W against W on
the CWY axis vanishes late by row 7. On the AzM axis the
Z to z reading is g·Δ_z−κ z₀ on a summand, so its late zero
is at z₀ = B. The early z to z and Z to z ties and the other
ties at Y,M,j,N are unchanged from rate334. The replay checks
the exact list of ties from these identities and a positive
strict-end product at every tie. For unmatched vertices use
the secondary support from rate334 §7 times a sufficiently
small multiple of e. All matched step gains retain margins at
least of order e after averaging.

**47 tilted pairs.** Use the pairs, signs and table of
[rate334 §7](rate334.md#7-all-cross-comparisons) with parameter
e and with

    Y_end = H* + (e_min/e)(.83−H*).

Thus the table height is exactly H and .83 ≤ Y_end ≤ .855.
For each step type and each endpoint .83,.855, the replay
verifies the same 49 zero constant terms with positive derivatives
when the step and table parameters are set equal. The zeros
follow by the identities in rate334 §7, with the relevant
ideal drop Q₀(s_l*+2√5) in each case. For the unmatched tests
only the common table parameter matters. At matches away from
B,Y only the step parameter matters to leading order. Both
sets of signs therefore transfer directly. In particular the
changed Z split never enters these tilted readings.

The two horizontal motions differ. The following checks allow
the table parameter e and step parameter e_l to vary separately
at B,Y. First set c_V = 0. Divide by ηΔ as in rate334.

* A strictly positive constant term stays positive. This covers
  every Y match in the tilted table.
* A V to B zero needs u = 1. For adjacent layers e = e_i,
  so the one-parameter check applies. Otherwise all summands
  after the first have u = 0, with strict constant terms and
  combined weight bounded below by 1.9/2.9. They absorb the
  O(e₀) errors of the first summand.
* At B to B let (l₀,m₀) and (l₁,m₁) be the tilt coefficients
  in the table at 0 and 1. A tied summand of type a has form

      α_a e_l + γ_a e + O(e_l e),
      γ_a = sign [(l₁−l₀) r_a* + (m₁−m₀) s_a*].

  The derivative with parameters equal gives α_a+γ_a. For
  each such reading the replay checks α_a+γ_b > 1.83 for
  **all four** choices of types a,b. Hence the averaged gain
  is ≥ 1.83 e − O(e²), since the weighted mean of e_l is e.

All derivative checks are affine in Y_end. Restoring c_V costs
O(c_V e) since λ_j e_j/Δ = O(e). Leveling and reference height
errors are O(δ e_j+η), with the same rank checks as rate334.
Taking e₀ small, then c_V small, then δ small and finally η
sufficiently small for each n proves separation and the lower
bound in (1) by (11). Finitely many short stacks are covered by
the strict gain in rate334.

## 7. Replays

    python3 -BS rate334.py
    python3 -BS power334.py
    python3 -BS length334.py
    python3 -BS lengthsample.py

The last script uses four early steps and three late ones
to exercise the transition repeatedly in cross comparisons.
For η = 10⁻²⁰, sin(q)/η ≈ 85.80272619608988, e₀ = .04,
c_V = .01 and λ₈/η = 10⁻⁷ it checks all 1,088 internal
and 8,092 cross comparisons. The disks are more than 10⁻⁵⁷
apart. It uses the sphere and rounding enclosures of powersample
and verifies by interval solution on the rounded boxes that
each of the seven segments pierces the next BxN. The fractions
along jx lie between .10 and .13. The finite example uses
decimal approximations to the two ideals.
