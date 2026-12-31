# Seven 07 · The clearance lost by slowing D

31 December 2026 · Draft for independent review · [Replay](unitstep.py) · [Unit minimum opening](unitstep.md)

Slowing the opening at D can raise the optimal ratio. At that
higher ratio the available clearance drops. There is even a
jump in the best normalized clearance as the U comparison
first becomes tight. Inside the active arc a different change,
at A, gives a corner in the graph of the best clearance.

## 1. Statement

Use [clocklimit §1](clocklimit.md#1-scope-and-answer) with
σ = 0. Take Base and A with any proper subset of D, the same
selected neighborhoods, w = f(r)−δ, and the optimal ratio
Q = Q₀(r,δ) from [optimum (1)](optimum.md). Measure s by
displacement at A and impose exactly s′ = Qs. Consider the
active arc, including both ends,

    r_T(Q) ≤ r ≤ r_U(Q),

for sufficiently small δ > 0, using the joins for σ = 0.
Let g be the distance of the two copies divided by s².

The sharp value G₀ for each of the three problems of clocklimit
is given by (4) below. They are the limsup of g on C² pairs,
the liminf on a C¹ geometric stack, and the upper arithmetic
mean on such a stack. A single analytic motion attains the
value up to O(s) in g on all successive steps.

On this arc **.10 < G₀ < 1/3**. On the adjoining open free
arc r_U(Q) < r ≤ −.365, **G₀ > 1.07** for small δ. Thus at the
moving U join the value jumps, with the smaller value at the
join itself. On the free side the result follows directly
from clocklimit. Its strict tests hold up to the old join on
the free continuation, except for H·Y_U > 0. That product is
strict at every selected free point before reaching the moving
join, which suffices at fixed r,δ. The two values refer to
exact optimal ratios on their own geometries. The starting
displacement need not be uniform.

At r = −.392, as δ decreases to zero, the optimal ratios
satisfy Q₀/δ ≈ 8.1153 and Q₁/δ ≈ 7.2145 by [ratio](ratio.md).
The corresponding limiting G₀ is in (.15191067,.15191068), compared
with (.98256461,.98256464) for G₁ by [unitstep](unitstep.md).
The two clearances refer to different ratios. At any common
ratio, the unrestricted class includes the unit class.

## 2. A new literal comparison

Use h = √3/2, q = Q² and the notation of clocklimit §§2–3.
On the active arc optimum §§2–3 force the thirteen velocities
with H·Y_Z = Q H·Y_C and H·Y_U = 0. Hence the U,D comparison
forces d₀ = 0 since Q H·N > 0. In particular Y_D = Y_U.

All the old upper comparisons survive. Add the literal test
on UZP against itself at U. The ray coefficients of Y_U on
UZ,UP are both positive by §6. Write H′ for the derivative
of the first UZP normal. With p = hg/(1−q) the new test is

    H·W_U + T_U ≥ p,              T_U = H′·Y_U/(1+Q).                  (1)

Indeed the later U projects inside the first triangle, and
the normal product of the separation is
(1−q)s²(H·W_U + T_U)+o(s²). The face order is that of
ratio §3. For C¹ stacks use W_U(j)−qW_U(j+1) and (1−q)T_U
in the product row as in clocklimit (6). Boundedness of all
thirteen remainders already follows by clocklimit §5 from
the old negative ARTT coefficients alone. Thus the upper
mean satisfies (1) and all the old inequalities for the
mean W. This also bounds the liminf.

## 3. Computing the value

Set the three excesses in clocklimit (2) to zero and take
q₂ = 0. For a trial p impose equality on the ten literal
inputs in clocklimit (4) and the Z comparison (5) there.
With W from the resulting system let

    U(p) = H·W_U + T_U − p,
    J(p) = n_AJG·W_A + T_AJGA − p,
    A(p) = n_ART·W_T + T_ARTT − p.

Each is affine in p. To compute the one extra coefficient
use the homogeneous columns Vᵢ of peak.inverse as in crest §2.

    bᵢ = H·(Vᵢ)_U,          αᵢ = H·(Vᵢ)_C,          γ = α₄,
    Bᵢ = bᵢ + b₄ q αᵢ/(1−qγ)          for i ≠ 4.                       (2)

Here bᵢ denotes the U row, distinct from crest (3). Write
j₃,j₁₁ < 0 for the two coefficients in peak (3). Define

    k = max(0, −B₁₁/j₁₁),         L(p) = U(p) + k J(p).                (3)

Then

    p* = L(0)/(L(0)−L(1)),          G₀ = (1−q)p*/h.                    (4)

When B₁₁ ≤ 0 retain all eleven input equalities. When B₁₁ > 0
raise the AORA input by −J(p*)/j₁₁, keeping Z at equality by
solving for its input again. Both choices give equality in
(1). The second also uses up the entire AJGA surplus.

## 4. Why no other choices help

Before the elimination at Z, varying its input by one changes
the C product by γ. Thus its slack in clocklimit (5) has
coefficient b₄/(1−qγ) in the U row. Each other literal input
slack has coefficient Bᵢ, proving (2). AJGA is independent
of slot 4 and has only the two coefficients at slots 3 and 11.
All statements here use the actual geometry at Q.

The following strict signs at Q = 0 extend by continuity.

* bᵢ < 0 for i = 1,2,4,5,6. The coefficient at slot 3 obeys
  b₃ + max(0,−b₁₁/j₁₁) j₃ < 0. Hence in the combined row
  (3) all these slack coefficients stay negative. The slot 11
  coefficient is nonpositive by the choice of k.
* For slot 8, b₈ = 0 identically and α₈ > 0. Thus B₈ < 0
  at positive Q. For slots 7,9,12,13 both bᵢ and αᵢ vanish
  identically by the order of the inverse. This includes q₂.
  The strain in slot 10 is fixed by the chord equation.
* The coefficient of the S excess in U(p) is strictly negative
  at Q = 0. The I and V excesses affect the input solves only
  through the CLVC term. Before the Z elimination they leave
  H·W_U unchanged and **increase** H·W_C with strictly positive
  slopes. Thus after elimination their coefficients have the
  sign of b₄ q/(1−qγ), strictly negative for Q > 0. None of
  the three excesses affects AJGA.

These are affine dependences as in clocklimit §4, so they
also cover arbitrarily large finite excesses. Consequently
every feasible p has L(p) ≥ 0. The slope of L is negative
and its root is positive. At the root J(p*) > 0 before the
possible AORA change. The ARTT surplus remains strictly
positive after that change. Section 6 checks these last
claims for both choices where the sign can change. This proves
the upper bound and feasibility of the prescribed rows.

## 5. Realizing the rows

Use the analytic construction of clocklimit §6 with the
specified W. In particular D opens cubically about BC, giving
W_D = W_U. All existing within-copy and ordered tests there
apply with the following details at U and D.

Use the **first UZP plane itself** for both ends. At U against
a later U or D the product at ratio b ≤ Q is

    (1−b²)s² (H·W_U + H′·Y_U/(1+b)) + O(s³).

It pays (1−q)p* s² up to cubic error since H′·Y_U ≥ 0 by
the two positive ray coefficients and neighboring products.
At Z against the later C, the mixed normal of clocklimit (5)
has the same derivative as the first UZP normal up to a
multiple of H when b = Q. Indeed both use first ZP, and

    H·(Y_U−Y_Z) = Q H·(Y_D−Y_C).

This is equality of the signed changes on the other rays ZU
and CD. The multiple of H costs nothing against Y_Z−QY_C.
Thus the first plane pays the exact Z comparison too.
For nonconsecutive times b ≤ Q² there is a strict linear
margin at Z against C of at least s(Q−Q²) H·Y_C. For b
between Q² and Q the same estimate with Q−b absorbs the
O((Q−b)s²) variation of the quadratic coefficient. The
remaining P,I comparison is strict between copies. Within
one copy D is below U by the cubic opening, C below Z to
first order, and I below P by the large free quadratic
product at I as in clocklimit.

At first D on CDI or its right path, use normals starting at
H. Their derivatives agree with the negative of the derivative
of the unsigned CDI cross product, since the corresponding
tips agree through first order. At Q = δ = 0 the quadratic
product at D against later U or D exceeds the one at U by

    (−n′_CDI − H′)·Y_U > 0,

with n_CDI here unsigned. The surplus persists for b ≤ Q by
continuity. The other matched corners on these faces are
strict to first order. Elsewhere replacements of U by D
cost at most cubic error. The large auxiliary quadratic
adjustments at S,I,V and the literal supports of clocklimit
pay all the remaining inequalities. These comparisons work
on both auxiliary paths at once and restrict to every proper
subset of D. The reverse estimate at b = Q follows already
from (1) at equality. This proves all three attainments.

## 6. The change at A and replay

    python3 -BS unitstep.py

At δ = 0 the coefficient B₁₁ = b₁₁ changes sign once, from
positive to negative, in (−.395085685647,−.395085685646). The
replay uses the 35 active cells of unitstep, the homogeneous
columns in (2), and hingeclock.quadratic for U,J,A and the
C product at p = 0,1. It takes separate unit increments in
the three excesses and repeats clocklimit's sign, ray and
1,001 face tests for d₀ = 0. The projection at V for the
endpoint e = 0 is independent of d₀. The structural zeros
in §4 follow from peak.inverse. On each cell the replay
checks the strict signs and the gap bounds for every choice
in (3) allowed by the enclosure of b₁₁. At −.392 it restricts
the two adjacent polynomials to that point.

Only one cell contains a possible zero. There the derivative
of b₁₁ along the active continuation is strictly negative,
checked using ratio.tangent and differentiation of column 11.
Polynomial restriction gives opposite signs at the stated
bracket. The simple crossing continues analytically for small
δ by optimum §2 and (2). At that crossing G₀ is continuous
with a strictly **upward jump in its r derivative**. Indeed
the derivative of p* with respect to k at fixed geometry
is J(p*)/(L(0)−L(1)) > 0. The derivative of k from the left
is negative and from the right is zero. All other terms have
the same derivatives from both sides.
