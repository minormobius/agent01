# Seven 07 · Sharp separation at the optimal ratio

31 December 2026 · Draft for independent review · [Coefficient](edgegap.py) · [Displacement clock](hingeclock.py)

Two questions remain after [endpoint](endpoint.md). How large can the
quadratic gap be? Can we take exact geometric steps in a measurable
coordinate of the patch? Three contacts at A give the sharp coefficient
on the boundary. The last contact uses an edge of each copy. A different
pair of edges at P lets us fix the clock on **all three branches**.

## 1. Results

Use [ratio §1](ratio.md#1-scope-and-numerical-results) throughout.
Take Base and A with any proper subset of D, either opening choice σ,
−.4 ≤ r ≤ −.365 and w = f(r)−δ for sufficiently small δ > 0.
Work locally near the selected limiting links, with
Q = Qσ(r,δ) from [optimum](optimum.md). Write d(s,b) for the distance
between copies at times s and bs on one motion. The scalar b here
denotes the ratio. We write X_B for the position of B.

* At **z = 0**, including the two moving joins, every normalized C¹
  motion and every sequence of disjoint pairs with s decreasing to
  zero and b tending to Q satisfy

      limsup d(s,b)/s² ≤ C_* .                                         (1)

  Formula (3) below gives C_* explicitly. One analytic motion gives

      d(s,b) = C_* (1−b²)/(1−Q²) s² + O(s³/Q),   0 ≤ b ≤ Q, s ≤ cQ.    (2)

  Thus exact geometric times attain (1). At r = −.372359 the
  coefficient tends to 1.69669704… as δ goes to zero.
* On **every branch** impose the extra equality
  s = a·(X_A(s)−a) at every time, where a = X_A. The sharp ratio is
  still Q. A second analytic motion, in this coordinate, gives

      d(s,b) = (1−b²)s²/(100h) + O(s³),       0 ≤ b ≤ Q, s ≤ c,

  where h = √3/2. The time bound and error constant here can be
  independent of δ. We do not optimize the coefficient with this
  clock and exact geometric steps simultaneously.

Both constructions have d₀ = σ and embedded copies at all indicated
positive times. Take the limit image for time zero. All smaller
ratios are included so that the sequences are pairwise disjoint.
The parameter z in the first result is evaluated at the actual
optimum for Q, using the moving T join of optimum §5.

## 2. The three contacts at A

Write X(s) = X−sY+o(s). By optimum §3 the limiting inverse data of a
motion attaining Q are fixed. Use endpoint §2 for those data. On
z = 0 we have Y_A = 2ℓ, ℓ = o−a. With the oriented cross products

    n₀ = n_UOA,     n₁ = n_AOR,     n₂ = n_AJG,

all of length h, we have

    λ₀ n₀ + λ₁ n₁ + n₂ = 0,        λ₀ = −j₃ > 0,  λ₁ = −j₁₁ > 0

by endpoint §5. All three products at A vanish. Let g = X_G−a,
j = X_J−a. Since ℓ is in the last plane and g·j = 1/2,

    ℓ = k g − i j,   i = 2(ℓ·g−2ℓ·j)/3,   k = ℓ·g+i/2.

The following quantities are evaluated at the selected solution
for the given r,δ,σ. Set

    B = 2 n₁·Y_O,     C = 2k n₂·Y_G,     D = 2i n₂·Y_J,
    B₀(b) = 0,        B₁(b) = B,         B₂(b) = C−bD.

We have k,i,B > 0 and C > D > 0 by §6 and continuity. The answer is

    M = h C_* = (1−Q)(λ₁ B + C−QD)/(1+λ₀+λ₁).                          (3)

To prove the bound take Δ = X_A(bs)−X_A(s) = 2(1−b)sℓ+o(s).
The order on each common projection is positive from time s to bs,
by ratio §3. Indeed the two graphs cannot exchange order over the
convex intersection of the projections. For each index m we claim

    h d(s,b) ≤ nₘ·Δ + (1−b)s² Bₘ(b) + o(s²).                            (4)

For UOA and AOR take the normal at time s. Its derivative dotted
with Y_A is 2nₘ·Y_O by differentiating orthogonality to AO. This
vanishes for UOA. To compare the heights, project along the limiting
normal. The second A projects to fraction 2(1−b)s along the first
AO up to o(s). If needed move into the second triangle from A by
o(s) toward its opposite edge midpoint, dominating that error.
Both projected barycentric coefficients in the first face can then
be taken positive. The change costs o(s²) in the product with the
first normal because the normals differ by O(s). The distance
along the projection direction is at most the resulting product
divided by h+O(s²). This proves (4) in these two cases.

For AJG write g(s), j(s) for the two moving edge vectors from A.
Use the cross product

    n₂(s,b) = j(bs) × g(s).

Along the limiting normal the first AG and second AJ have a common
projection at fractions 2k(1−b)s+o(s) and 2i(1−b)s+o(s). Indeed the
two projected edge vectors stay independent and solving in the
limiting basis gives exactly those leading terms. Both fractions
are interior for small s. The mixed normal kills both edge moves.
Differentiating its two orthogonalities at fixed b gives

    ∂ₛ n₂(0,b)·Y_A = 2k n₂·Y_G − 2ib n₂·Y_J.

The expansion is uniform for b near Q by continuous differentiability.
The projected height times h+O(s) is n₂(s,b)·Δ, which is o(s)
since n₂·Y_A = 0. This proves the third inequality with error
o(s²). Using the first AJG face throughout would lose the contribution
of the second edge.

Add (4) with weights λ₀, λ₁, 1. The actual displacement cancels,
proving (1) without taking second derivatives. Moreover every
sequence attaining equality must satisfy all three limits

    nₘ·Δ/s² → M − (1−Q) Bₘ(Q).                                         (5)

This follows because every weight is strictly positive.

## 3. Attainment with the original time normalization

First use auxiliary time t, writing X(t) = X−tY−t²W+O(t³). Prescribe

    a·W_A = 0,     (1−Q²)nₘ·W_A = M − (1−Q) Bₘ(Q)   for m = 0,1,2.

The three products are compatible by (3), and a,n₀,n₁ form a basis.
Use the freedom in W from endpoint §2. Let ρ denote the ratio in t.
The three moving normals of §2 give products at A with coefficients
of t² equal to

    Pₘ(ρ) = (1−ρ²)nₘ·W_A + (1−ρ) Bₘ(ρ).

For 0 ≤ ρ ≤ Q all three are at least P₀(ρ) = M(1−ρ²)/(1−Q²),
since Bₘ(ρ)/(1+ρ) is nonincreasing. The AJG plane through the
first A with the mixed normal contains the first G, and the parallel
plane through the second A contains the second J. The first J is
strictly below its plane and the second G strictly above its plane
by order t. Their signed changes use respectively −(1−ρ)n₂·Y_J
and (1−ρ)n₂·Y_G. Thus this comparison works whenever AJG is used
as a support, including against a different triangle. Strict side
tests persist and the change in normal length is O(t).

For clarity, in endpoint §§2–3 take the large common input there
greater than any required fixed bound on P₀ plus the bounded
normal derivative terms. This pays in particular for O on UOA
and R on AOR. O on AOR already has a strict linear margin.
The sum of normals through AO gives twice the required product
on shared tips and has length at most 2h. Choose the negative
input at Z next, then L, as there. The negative fourth-column
signs pay for ARTT and UZPU, and (Q−ρ)α ≥ Ltα pays for Z when
ρ ≤ Q−Lt. All other weak products away from A can thus be
made larger than P₀ at quadratic order, including the split
matches in endpoint §3. The new AJG plane has no split labels.
The within-copy tests are unchanged.

It follows by convexity that the distance is at least
P₀(ρ)t²/h−O(t³). The UOA comparison near A gives the opposite
estimate. Here the projection adjustment in §2 is O(t²), so costs
O(t³). Use t(s) = s(1+8Ls/Q) as in endpoint §4. Then ρ = t(bs)/t(s)
is at most Q−Lt(s) for s ≤ cQ. Substituting t(s)²−t(bs)² proves (2).
All constants can be chosen uniformly by the compact cover.

There is an immediate consequence for a displacement clock with
**limiting** ratio Q. Measure the same geometric sequence by
u(s) = a·(X_A(s)−a). This is analytic and invertible near zero,
with u(s)/s tending to one. Thus u(Qs)/u(s) tends to Q and
d(s,Q)/u(s)² tends to C_*. The sharper requirement in §4 is
u at the next step equal to Q times u at the current step,
with no error at all.

## 4. Exact steps measured at A

We now take the ratio in the displacement itself. At Q the Z
comparison can have zero linear margin. We need a positive
quadratic term there without the time change of §3. A second
mixed plane lets us reduce the cost of the comparison at P.

Use the velocity and opening prescription in [frontier §4](frontier.md#4-attainment-on-one-motion)
at ratio Q and gap parameter zero, with **one change**. Set

    Y_S = Y_B − e N,       e = .14,       N = X_B × c,

instead of e = .07. Retain rates −4 and .58 at I and V, recomputing
V and then L. This changes no inverse input or output. Use the
same quadratic openings as in the table there, including at D
when σ = 0. In particular W_E = W_C+N. For i on an oriented face f
put

    T(fi) = n′_f·Yᵢ,

using the first moving face as in endpoint (2), reversing CLV.
For UPOP alone replace the derivative by

    (Y_P−Y_O) × (X_U−X_P).

This is the derivative at b = 0 of the mixed normal

    m(s,b) = (X_O(s)−X_P(s)) × (X_U(bs)−X_P(bs)) .                     (6)

Use ε = 1/100. Prescribe −a·W_A = 0 and the products n_f·Wᵢ
in the corner input slots of peak (2) as follows.

| Inputs | Product |
| --- | --- |
| UOAU, UOAO, UOAA, AORA | ε |
| UZPZ, UPOP, BGFB, BGFF, CLVC, AORR, ATJJ | 2ε − T(fi) |

To compute the outputs, every bar ij has equation

    (Xᵢ−Xⱼ)·(Wᵢ−Wⱼ) = |Yᵢ−Yⱼ|²/2.

The BZ chord identity in ratio §3 gives

    (c−X_B)·(W_Z−W_B) = |Y_Z−Y_B|²/2 + e (Y_Z−Y_C)·N.

Indeed Z−C starts with −s(Y_Z−Y_C) and S−B with seN.
Together with W_E−W_C = N these supply the two remaining
inhomogeneous inputs. The linear part is exactly peak.inverse.
The prescribed W exists on an analytic motion by endpoint §2.
Start with the stated openings and adjust the other inputs by a
homogeneous velocity perturbation times s. This preserves both
inhomogeneous equations. Finally the actual displacement coordinate
is s+O(s³). Invert it analytically to use displacement as time,
which preserves Y,W and uniform cubic errors. All estimates below
use this final coordinate.

## 5. Why the displacement clock works

Use the 325 within-copy and 676 ordered tests of ratio §5 at the
changed rate, verified again in §6. Within-copy openings from each
repeated source have the same quadratic offsets as before.
At S the support from BGF uses only e > 0 and the sign on N.
Direct strict comparisons and fixed small tilts when the matched
products are strict still give linear margins.

For weak products use endpoint (2) and (6), the latter equation
there for split matches. All linear coefficients are nonnegative
for b ≤ Q. In particular at U and Z on UZP this uses

    UZPU ≥ Qσβ/(1−Q),       UZPZ = Qα,       β = H₁·N,   α = H₁·Y_C.

The other split signs in frontier §4 persist with e = .14. For
quadratic coefficients it suffices to check a **strict** margin
over ε at δ = b = 0, except on UOA. Indeed Q = O(δ), and the
coefficients are continuous on each closed piece. At b = 0
the second labels disappear from the quadratic coefficient.
For a first moving face through i we need only n_f·Wᵢ + T(fi).

* For UOA the normal derivative vanishes. All three first
  velocities are in its plane and the area is constant. All
  three literal products therefore give ε(1−b²)s²+O(s³).
  At U against D the change on the second copy has favorable
  sign since n₀·N < 0. Its leading term is −bsN for σ = 1,
  or −b²s²N for σ = 0, with a smaller remainder in bs.
* On the remaining faces of endpoint §3 the table gives 2ε
  at the other input corners except AORA. For AORA and the
  three outputs ARTT, AJGA, UZPU the replay gives strictly
  more than 2ε. The check at AORA includes the moving normal.
  On the sum through AO add the two bounds as in §3.
* At D on CDI and the right path the linear product is strict
  at the limit for σ = 1. For σ = 0 use W_D = W_U+N. The first
  normals are signed to start at H₁ = c × p. They have the same
  derivative as the negative of the CDI normal because all
  corresponding tips on this path agree to first order. The
  replay verifies

      H₁·W_U − n′_CDI·Y_U > 2ε,

  even before adding β > 0. Other first corners on these faces
  are strict.

For UPO use (6) when the P product is needed. Its length is
h+O(s). It gives the stated quadratic coefficient at P in the
limit δ = b = 0. The first O is level with the first P and the
second U with the second P. The first U lies strictly below
the first P and the second O strictly above the second P,
with order s margins by the positive U and O products.
At a second I or y in place of P, the change in height product
is −bs n_UPO·Y_I + O(bs²), favorable by the strict negative
sign. For D in place of the second U use n_UPO·N < 0 for
the same conclusion, allowing a loss O(b²s²) when σ = 0.
This loss is absorbed by the strict surplus at P. Unmatched
strict sides persist. Thus the mixed support works also when
UPO is the second face in a literal test.

These lower bounds give distance at least ε(1−b²)s²/h−O(s³)
by convexity. The common projection in the interior of UOA
gives the reverse bound, since the three later tips all have
the same product up to O(s³). This proves the second statement
of §1. The construction uses both auxiliary paths simultaneously
as in frontier. Restrict to the appropriate prefixes for any
proper subset of D. The upper tests need only Base and A.

## 6. Variation and replay

    python3 -BS edgegap.py
    python3 -BS hingeclock.py

Let C₀ denote (3) divided by h at Q = δ = 0 on the selected
z = 0 branches, i.e. the limit of C_* from those branches.
It increases strictly with r. Here are open enclosures for C₀.

| r | Lower | Upper |
| --- | ---: | ---: |
| T join | 1.18936780 | 1.18936781 |
| −.392 | 1.28508339 | 1.28508340 |
| U join | 1.36078034 | 1.36078035 |
| −.372359 | 1.69669704 | 1.69669705 |
| −.365 | 1.88708481 | 1.88708483 |

The first replay uses the 60 boundary cells of ratio.cells.
It computes the weights by solving against a,n₀,n₁, verifies
the strict signs of §2 and differentiates the formula along
the stationary branches using ratio.tangent. Each derivative
is positive. At U the left slope lies in (11.096,11.097)
and the right slope in (25.924,25.925). The point bounds use
polynomial restriction including the join brackets from band.
The positive slopes persist for C_* at fixed sufficiently small
δ along the moving boundary pieces by analytic continuation,
compactness and Qᵣ = O(δ). Their values agree at the moving U
join, so the increase persists across it.

The second replay uses all 47 bridge cells at δ = 0. It solves
the inhomogeneous rows of §4 in the order of peak.inverse,
determining the remaining U component by two evaluations of
the affine UPOP row. It checks the margins of §5 and every
nonsymbolic corner on the nine weak faces. For both opening
rates it calls ratio.pairs with the new S,V,L velocities and
the old source offsets. This repeats the split signs and all
1,001 face tests on each of 94 combinations of cell and opening
rate. The smallest lower bound returned by the separate check of
output products (including AORA and the CDI test) exceeds .151
against the required .02. The limiting
checks are used only with strict margins or the exact identities
above.
