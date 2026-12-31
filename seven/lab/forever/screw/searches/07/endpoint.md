# Seven 07 · The optimal ratio is attained

31 December 2026 · Draft for independent review · [Replay](endpoint.py)

At the endpoint left open in [optimum](optimum.md) one can use
a single **analytic** motion and the exact geometric ratio Q.
The gap has order s². On two of the three branches even allowing
merely C¹ motions cannot improve that order. On the interior
branch lower regularity really can help.

## 1. Statement

Take the setup of [frontier §1](frontier.md#1-scope-and-answer),
including either opening choice σ and any proper subset of D.
Let Q = Qσ(r,δ) from optimum (1), δ > 0 sufficiently small.
There is a normalized analytic motion, with d₀ = σ, such that
all positive times s ≤ cQ give embedded copies, and

    c s² ≤ dist(K(s),K(as)) ≤ C s²       for 0 < a ≤ Q.                 (1)

Here c,C > 0 can be uniform. In particular the times s₀ Qⁱ
give a disjoint stack realizing the supremum in both definitions
of Q. The freedom to choose time beyond its first derivative
is part of the problem in ratio §1.

For any one fixed motion attaining Q, along the pairs with
s′/s tending to Q the following bounds hold. Constants in these
upper bounds can depend on the motion.

* For C² motions the gap is O(s²) everywhere.
* If the selected optimum at (r,Q) has z = 0, the gap is
  O(s²) even for C¹ motions. This includes both joins.
* If it has z > 0, for 0 < γ < 1 the sharp order among
  C¹ motions with γ-Hölder derivative is s^(1+γ). With just
  C¹ regularity a single motion gives gaps larger than any
  fixed power s^(1+γ) as s decreases to zero. The gap must
  still be o(s).

These statements concern the local limiting geometries and
motions in ratio, and the last two cases use the **moving**
T join of optimum §5.

## 2. What vanishes and how to lift it

Use the unique selected geometry and thirteen inverse velocities
at τ = Q from optimum §§2–3. In the notation of frontier, with
g = p = 0, the only possibly nonzero inputs after D₀ = 1 are

    m₄ = Qα,      α = H₁·Y_C > .79,          m₁₁ = M ≥ 0.
    ARTT = AJGA = 0,        UZPU ≥ Q · σ · β/(1−Q).

Use the same completion of the other velocities and the same
quadratic tip openings as in frontier §4. Write the analytic
motion first in an auxiliary time t as

    X(t) = X − tY − t² W + O(t³).

We shall prescribe products on W using the **initial** face
normals. If n(t) is a face cross product evaluated on the
moving first copy, the product comparing a vertex i to itself
at a smaller time bt is

    n(t)·(Xᵢ(bt)−Xᵢ(t)) =
      t (1−b) n·Yᵢ
      + t² (1−b) ((1+b)n·Wᵢ + n′·Yᵢ) + O(t³),                        (2)

where n = n(0) and n′ uses the position derivatives −Y.
The derivative term is essential at A.

### Freedom in W

Start with the construction in frontier §4 with the chosen
first derivatives. Let its quadratic coefficient be W⁰. To
change W, use a velocity field Y + vV in that construction,
where V is obtained from the linear inverse with arbitrary
D₀ and corner inputs but q = b₀ = 0. Complete it by keeping
the auxiliary rotation rates of frontier fixed. The construction
depends analytically on the rates near v = 0. In particular
the UAB rigid field, the free rotations at O,C,G and the two
transports at R,J realize all prescribed changes, exactly as
in peak §5. The BZ strain condition keeps Y_C−Y_Z along N.
One can vary D₀ here because the final motion only needs
D₀ = 1 at time zero.

Evaluate at v = t. The new coefficient in the inverse slots is
W⁰ + V, with Y unchanged. Thus all corner **inputs** on W
and −a·W_A can be set independently. We need no prescription
for its two remaining coordinates q and b₀. Differences between
two allowed W satisfy the original homogeneous bar equations.
In particular the changes in the outputs on W are given by
the same inverse coefficients as for velocities. All coefficients
of the unadjusted motion are uniformly bounded on the compact
cover. The source differences in frontier §4 still have exactly
their displayed quadratic terms because each opening rotates
the current point and the rates of those openings were held fixed.

### The three products at A

Choose W_A by the three equations

    a·W_A = 0,    n_UOA·W_A = n_AOR·W_A = 1/100,

where a here is the initial position X_A. This uses D₀ and
input slots 3 and 11 on W. At the selected band roots
(δ = 0), endpoint.py verifies simultaneously for UOA,AOR,AJG

    n·W_A + n′·Y_A > 1/1000.                                          (3)

This is checked on both the boundary and interior continuations.
For example, on z = 0, Y_A = 2(o−a). The three static normals
admit a strictly positive dependence, so asking for all three
products on W_A alone to be positive would fail. The variation
of the AJG plane gives room for its negative static product.
By continuity (3) gives a uniform positive margin in the
parenthesis of (2) for small δ and 0 ≤ b ≤ Q. The linear
products at A are nonnegative.

### Other slots

On W prescribe a common large positive number B in slots
1,2,5,6,7,8,12,13, and −K in slot 4. The latter is UZPZ.
At all limiting band roots the fourth column has

    a₄ < 0,        b₄ < 0                                              (4)

for ARTT and UZPU respectively, checked by the replay. Thus
with B fixed we can make the W products at ARTT and UZPU
as large as desired by increasing K. Both facts are uniform
by compactness and persist for small δ.

The order of choices below is B, then K, then L, all large
fixed constants. We work first with

    0 ≤ b ≤ Q − L t.                                                   (5)

Take t small enough for the right side to be positive. We
will show distance at least a constant times t² over this
range. We can decrease the uniform time bound after fixing
all three constants.

## 3. The supporting planes at second order

The 325 within-copy tests work as in frontier §4. The same
source differences are quadratic with the same strict signs.
Every other split match is already strict at first order.
For the 676 ordered comparisons retain the certificates of
ratio §5. Direct strict comparisons at the limiting velocities
have order t with a uniform margin. A weak support with all
matched products strictly positive at the limiting velocities
also works by the fixed small tilts there. We detail the rest
because an O(t²) uncertainty in the gap would no longer suffice.

### Literal supports

The nine possible supporting faces with a symbolic product are

    UOA UZP UPO BGF CLV AOR ATJ ART AJG.

As usual reverse CLV. On each, every corner outside the symbolic
list is strictly positive at the limiting velocities by endpoint.py.
Here the symbolic list is all the corner words of the inverse
including the three outputs. For all symbolic corners except Z
on UZP the linear products are nonnegative, and (2) gives at
least a fixed multiple of t². Indeed (3) handles A, the slots
with value B dominate the bounded normal derivatives, and
(4) does the same for the two outputs ARTT and UZPU. At Z
the linear product is m₄ = Qα. For the literal match the
linear margin dominates the −K contribution for t ≤ c₀Q
with c₀ small. This also follows from the stronger Z comparison
below.

Use the plane of the actual supporting face **at t**. For
a literal comparison in peak.supports, a first tip on this
face now lies exactly in the plane. A second tip with label
on this face at time bt is strictly above by (2), even when
it is not among the shared labels. The other tips are strictly
on their required sides by the position tests. This proves
the separation directly whether the named support came from
the first or second face or from UOA. The same reasoning works
for the extra supports at A in bridge.check. For the sum,
take the sum of the two moving normals through AO at t, and
add the two bounds for each later tip on AO. No perturbation
of order t of these planes is needed.

### Split matches

In peak.supports_old the support is the first moving face.
The unmatched second tips are strictly above. For CDI and
the right path when matching D to U or D, use their own
moving face with sign chosen to start at H₁ as in ratio.
All these planes contain the first triangle exactly.

For a split match i,j use (2) with linear coefficient
n·(Yᵢ−bYⱼ) and quadratic coefficient

    n·(Wᵢ−b² Wⱼ) + n′·(Yᵢ−bYⱼ).                                       (6)

Here are the checks.

* For UOAU against D, UPOP against I,y, BGFB against S,X,W,
  BGFF against V and CLVC against Z,E,Y,w,x, the linear
  coefficient is nonnegative by exactly the signs in frontier
  §4. At the first tip n·Wᵢ = B. Normal derivatives and first
  velocities are bounded independently of the choices. After
  choosing B and K, b² Wⱼ is uniformly small by decreasing δ
  since Q = O(δ). Thus (6) is strictly positive.
* At U on UZP against D the linear coefficient is
  (1−b) UZPU − bσβ ≥ 0. At D on CDI or a right-path face
  against U or D it is nonnegative too, since
  H₁·Y_D = UZPU + σβ. For the first W product use (4).
  Indeed W_D−W_U is bounded independently of B,K, by the
  prescribed D rotation of the current U, whose quadratic
  difference uses only initial positions and first velocities.
  Thus (6) has a positive margin with K large. At the other
  corners on CDI and the right path the first products at
  the limit are strictly positive.
* At Z on UZP all later occurrences of c have product at
  most α, with equality at C. The linear coefficient is
  at least (Q−b)α ≥ L t α. Choose L large enough to absorb
  the entire bounded quadratic coefficient in this case.

These are all symbolic split matches from ratio §5. Thus each
weak plane gives a gap of order at least t² by convexity.
The direct strict axes still use the actual edge or triangle
correction from bridge §3, with only O(t²) losses against
their linear margins. This proves the claimed separation
under (5).

## 4. An exact geometric sequence

Set t(s) = s(1 + A s) with A = 8L/Q. Use times 0 < s ≤ cQ,
decreasing c so that As ≤ 1 and the previous time bounds hold.
For 0 < a ≤ Q,

    Q − t(as)/t(s) ≥ Q(1−Q)As/(1+As) ≥ L t(s),

using Q ≤ 1/2. This proves the lower bound of (1) with the
correct time unit, since t′(0) = 1. For the upper bound compare
UOA to itself near U. Its U product vanishes. In auxiliary
time the common projection costs O(t²) and the corner height
difference is O(t²), uniformly by the analytic construction.
Now t ≤ 2s. This proves (1).

The reparametrization is useful for exact geometric times.
Even in the original auxiliary time one can iterate
t′ = t(Q−Lt) with limiting successive ratio Q.

## 5. Upper bounds from the vanishing products

For arbitrary pairs attaining Q, optimum §3 fixes the geometry
and the inverse velocities. In particular the UOA product at U
is zero. At a common projection near U the slope error in
height is O(s²) because the vertex positions are O(s) from
their limits. The height difference at the two vertices is
O(s²) for a C² motion, O(s^(1+γ)) for a γ-Hölder derivative
and o(s) in general, by the corresponding remainders in the
first-order expansion. This proves the stated upper bounds
except for the improvement at z = 0.

At z = 0 use the three limiting normals at A. There is a
vector identity

    n_AJG − j₃ n_UOA − j₁₁ n_AOR = 0,          j₃,j₁₁ < 0.

Indeed J = 0 in the AJGA row and Y_A ranges over all vectors
as D₀, UOAA and AORA vary. For disjoint copies the actual
comparison signs for all three faces are positive in the order
from s to s′. This is ratio §3, with propagation along the
open hinges at A as in peak §4. At each face take a common
projection near the two A corners. With ΔA = X_A(s′)−X_A(s)
and d the distance of the copies, we get

    n·ΔA ≥ h d − O(s²)

for each of these three limiting normals. The same O(s) slope
and O(s) projection displacement bounds suffice, without any
second derivative. Summing with the positive coefficients in
the identity cancels the **actual** displacement. This gives
d = O(s²) even for C¹ motions.

## 6. Larger gaps on the interior branch

Fix the parameters with z > 0, so m₁₁ = M is strictly positive.
We construct the lower bounds for weaker regularity using the
same family of analytic motions with velocity Y + vV from §2.
Now choose V with D₀ = q = b₀ = 0 and all its corner inputs
one except

    AORA = −B,         UZPZ = −K.

Choose B large enough that AJGA on V exceeds 1 by j₁₁ < 0.
Then choose K large enough that ARTT and UZPU on V exceed
1 by (4). Take either function

    v(t) = t^γ,          0 < γ < 1,
    v(t) = 1/log²(1/t)

on a small positive interval, extended by zero at zero.
The resulting motion has the expansion

    X(t;v(t)) = X − tY − t v(t) V + O(t²)

with V completed at the auxiliary tips by differentiating
the family of velocities. It is C¹ with the prescribed initial
derivative, and C¹ with γ-Hölder derivative in the first case.
Indeed the analytic family has the form X + t A(t,v) with
A analytic. Its derivative on substitution uses v(t) and
t v′(t), both continuous at zero and both γ-Hölder in the
power case. The second-order source offsets still separate
each copy internally. They are formed by exact quadratic
rotations of current points as in frontier, independently of v.

For 0 ≤ b ≤ Q − L v(t), the gap is at least c t v(t).
Here are the changes to §3. The movement of any normal costs
O(t²) on a matched difference, now o(t v(t)). After the
linear term the needed product is

    n·(Vᵢ − b v(bt)/v(t) Vⱼ).

For a literal match this gives at least 1−b on every symbolic
product except AORA and UZPZ. The strictly positive linear
AORA product absorbs the negative perturbation for small t
at these fixed parameters. At the split matches with the
same perturbed velocity at both tips the same estimate applies.
In detail V_D = V_U, the increments at S,X,W relative to B
vanish, and those at E,Y,w,x relative to C vanish. For a
later tip with strictly negative limiting product (I,y against
UPOP, V against BGFF or Z against reversed CLVC), its full
product remains negative for t small. At Z on UZP take L
large enough to dominate all bounded corrections by the
margin (Q−b)α. All strictly positive, nonsymbolic comparisons
persist as before. This proves the lower estimate with the
same supporting planes.

Finally use t(s) = s(1 + A s^γ) in the power case and
t(s) = s(1 + A/log(1/s)) in the logarithmic case. For fixed Q,
the difference Q − t(Qs)/t(s), divided by v(t(s)), tends to
A Q(1−Q^γ) or A Q log(1/Q), respectively. Choose A large
enough for the limit to exceed L. Both changes preserve the
stated regularity and initial time unit. All smaller ratios
then satisfy the same comparison, proving the claims for
geometric sequences, including a lower bound of order
s/log²(1/s) in the C¹ case.

## 7. Replay

    python3 -BS endpoint.py

Use the 47 bridge.cells enclosures, including the overlaps
at the joins, with the earlier comparison certificates in
ratio.py. At each zero-parameter solution evaluate the inverse
with its selected AORA input, and separately column 4. Test
(4), then solve the three products determining W_A and check
(3) by differentiating the two factors in each cross product.
Complete the velocities at both opening rates, including L
from the common-tip derivative. On the nine faces of §3 the
replay checks all corner products outside the symbolic list
strictly positive with the required orientation. These strict
tests on the finite cover persist at the moving optima for
small positive δ. The argument uses no extrapolation from
floating point distances.

A further question is to fix the time coordinate at all orders,
for example by the actual displacement of A along a. This
would remove the freedom in §4 for exact geometric times.
