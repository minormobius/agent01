# Seven 07 · Unit opening when the U comparison is tight

31 December 2026 · Draft for independent review · [Replay](unitstep.py)

The sequence rule in [crest](crest.md) extends to the entire
selected boundary z = 0 for the unit minimum opening at D.
On the active branch both ends of the UC edge can cost
clearance to second order. We can pay for U by bending the
motion at D alone.

## 1. Statement

Use the hypotheses and displacement coordinate of
[clocklimit §1](clocklimit.md#1-scope-and-answer), with σ = 1.
Take w = f(r)−δ and the exact optimal ratio Q = Q₁(r,δ) of
[optimum (1)](optimum.md). Allow any r on the boundary portion

    r_T(Q) ≤ r ≤ −.365

for sufficiently small δ > 0. Both joins here use the unit
opening systems of optimum §2. In particular the interval
includes the two moving joins, and its active part runs
from r_T(Q) to r_U(Q). Constants in the construction may
depend on the selected r,δ.

* Compute G₁ by (1) and §§2–4 of clocklimit at this geometry.
  It is the maximum for C² pairs and for both the C¹ stack
  liminf and upper average specified there. An analytic motion
  attains G₁ on all successive steps up to errors tending to
  zero in the normalized distances.
* Use the same two inverse rows and weights of crest §§1–2,
  with P₁ = (1+λ)G₁. Exactly the bounded nonnegative profiles
  satisfying crest (1) can occur up to o(1) on a C¹ stack.
  All are attainable with Lipschitz derivative. Thus P₁ is
  the sharp limsup and all the frequency results of
  [cadence](cadence.md) hold. We still have G₁ < P₁ < C_*
  with the coefficient C_* of edgegap (3).

For example, at r = −.392 the limiting mean as δ decreases
to zero is between .98256461 and .98256464. This note concerns
the unit class. [Slow](slow.md) gives the different bound when D
opens at zero first rate.

## 2. Upper comparisons

Keep clocklimit notation and write β_D = H·N > 0, distinct
from the weight coefficient β in crest. On the active arc,
including its ends, optimum §§2–3 give the unique thirteen
inverse velocities with

    H·Y_Z = Q H·Y_C,      H·Y_U = Q β_D/(1−Q),      Y_E = Y_C.

Indeed M in optimum (4) vanishes on z = 0 and R vanishes on
the active arc. The U,D inequality of ratio (5) then gives

    0 ≤ H·(Y_U−QY_D) = Q(1−d₀)β_D.

Thus d₀ = 1 is forced even at the U join. In particular
H·Y_D = β_D/(1−Q) is strictly positive with positive limit.
On the open free part H·Y_U > Q β_D/(1−Q), so d₀ ≥ 1 remains
a variable in the upper calculation.

Drop any further U,D inequalities for the upper bound. All
three excesses of clocklimit (2) remain necessary by its §2.
The disk order at UC applies whether or not the U height
product is strict. The projection test at V uses both endpoints
of the e interval again. The literal projected comparisons
and the ZP,CD comparison are unchanged. Their ray signs and
the signs on all the remaining inverse inputs are verified
in §4 below. In particular the solution for p still has
strict AJGA surplus. On the active part only the three excess
slopes need checking since d₀ is fixed. These facts prove
the C² upper bound and give the same boundedness argument
for C¹ stacks as in clocklimit §5. All inverse bounds used
there remain bounded on the closed arcs.

Use (2)–(9) of crest now. The sign of γ may change. The
elimination only uses a = γ−c₄m > 1, −1−c₄m > 0 and the
other strict signs there, all verified in §4. In particular
1−Q²γ and 1−Q²a are positive. K in crest (5) is maximal
at d₀ = 1 and the three excesses zero. This proves necessity
of the profile inequality, including at both joins.

## 3. A plane covering both ends

Use the analytic construction of clocklimit §6 for the constant
solution, or the interpolation of crest §§4–6 for arbitrary
profiles. Write the actual position at the first or second
node as X−sY−s²W+O(s³) at its own displacement s. The W in
the thirteen slots stay in a bounded set. Let the required
product on a consecutive pair be w_j s², with w_j = h times
the target normalized distance after the small adjustment of
crest §5. In the analytic construction use w_j = hG₁.

On the active arc change the rotation of U about the moving BC
that produces D. In the auxiliary time before displacement
inversion, take its angle to be

    −s−κs²,          κ < 0.

This still opens on the required side when s is small. It
adds κN to W_D while leaving the thirteen slots unchanged
through second order. Indeed E is formed from the current C
by a cubic angle about DB and the strain at BZ uses only
the first rate of S. All other dependent rotations and common
tips are recomputed. The actual displacement coordinate is
unchanged through second order. In particular the coefficient
of κ in W_D survives its inversion.

Let subscripts 1,2 denote times s,Qs. Take the normal n to
first ZP and second CD used in clocklimit §6, a signed cross
product starting at H with length h+O(s). Both

    n·(C₂−Z₁),          n·(D₂−U₁)

have zero linear term. The first is w_j s²+O(s³) by the
equality at Z. Its quadratic coefficient is independent of κ.
The coefficient for the second product is

    bounded term − Q² κ β_D.

Indeed both differences are O(s), so a change in n of
order s² costs only O(s³). Choose κ sufficiently negative,
once for the whole motion, to make the second coefficient
larger than every w_j by at least one. This choice is made
at fixed positive Q and can grow in magnitude as Q decreases.
Since n kills second CD,

    n·(U₁−Z₁) = n·(C₂−Z₁) − n·(D₂−U₁) < 0.

Thus the plane through Z₁ parallel to first ZP and second CD
supports the entire first UZP. The second U lies strictly above
the parallel plane through C₂,D₂ by Qs β_D+O(s²). The second
Z lies above it by Qs H·(Y_C−Y_Z)+O(s²). The P,I matches
are strict at order s by the same positive products as in
clocklimit, and the followers of C agree to cubic error.
This pays the prescribed product across the whole edge,
including when only some labels match.

For later times bs with b = Qᵏ, k ≥ 2, use the actual first
UZP plane. The linear margins at U against D and Z against C
are respectively

    s(Q−b) H·Y_D,          s(Q−b) H·Y_C.

Both dominate the bounded quadratic corrections since
Q−b ≥ Q−Q². Later U and Z are on the favorable side of D
and C as before. The open free part needs no change at D.
There the first U lies strictly below the mixed plane at
b = Q because H·Y_U−Q H·Y_D > 0 with d₀ = 1.

For completeness the new quadratic term does not obstruct
the other tests. The within-copy D,U comparison is strict at
order s. Choose the large quadratic terms at S,I,V after κ
so that the four within-copy UZP tests still work at I.
When D replaces a later U on UOA or UPO the improvement has
order bs by the two negative products with N, with correction
O(bs²). At the first D on CDI and the right path the positive
limit of H·Y_D gives a strict linear margin. At other weak
matches use the literal supports and the auxiliary adjustments
of clocklimit §6 and crest §6. The added rotation changes
no first velocity and no leading cubic source differences.
All bounds are uniform in the step index after fixing κ.
The reverse estimate still comes from UOA at A.

This proves the lower bounds by starting sufficiently small.
In the free part approaching the moving join only strict
linear margins at the chosen positive Q are needed. The
remaining signs hold on the compact free continuation at
Q = 0 as checked by clocklimit and crest.

## 4. Replay

    python3 -BS unitstep.py

At Q = δ = 0 the replay takes the active continuation from
band with ratio's refinement and the active U bracket of uzp.
There are 35 cells, including continuation past the old T
join. On each it repeats clocklimit's projection, slope and
face tests for unit opening, with 325 within-copy and 676
ordered comparisons. The same run checks zero opening rate
for [slow](slow.md), giving 70 face cells in total. As there, the symbolic products are
justified by the moving planes in the proof. It calls crest
for the two inverse rows and checks AJGA at the constant
solution. The resulting strict bounds include

    .90 < G₁ < 1.08,     2 < a < 2.05,     1.25 < β < 1.28.

At r = −.392 the two adjacent cells give the same enclosures.

| Quantity | Lower | Upper |
| --- | ---: | ---: |
| γ | −.04694414 | −.04694413 |
| a | 2.02372927 | 2.02372928 |
| β | 1.26181908 | 1.26181909 |
| G₁ | .98256461 | .98256464 |

These are limiting bounds. At positive δ use the equations
at the current geometry. Strict tests persist by continuity
and compactness on the two selected arcs, using their analytic
continuations across the ends. In particular on the active arc
P₁ tends uniformly to the limiting G₁ and C_* has limiting
minimum above 1.18 by edgegap §6. The free comparison follows
from crest §7. No uniform starting displacement in δ is needed.
