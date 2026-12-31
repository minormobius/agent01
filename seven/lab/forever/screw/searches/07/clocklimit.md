# Seven 07 · The price of exact steps in displacement

31 December 2026 · Draft for independent review · [Replay](clocklimit.py)

At the optimal ratio Q, fixing the time to be the displacement
of A costs clearance. The cost depends on what has to repeat.
An isolated pair on a motion with Lipschitz derivative can keep
the entire [edgegap](edgegap.md) coefficient. A geometric stack
cannot keep it, even on average. One analytic motion realizes
the sharp average at **every** step to leading order.

## 1. Scope and answer

Use [ratio §1](ratio.md#1-scope-and-numerical-results), Base and A
with any proper subset of D. Fix r on the open side of the old
U join,

    r_U(0) < r ≤ −.365,       r_U(0) ≈ −.385334915.

Take w = f(r)−δ with δ > 0 sufficiently small depending on r.
Stay in the same small neighborhoods of the selected links.
Then [optimum](optimum.md) selects the free branch for both
σ = 0,1, so the two optimal ratios Q coincide. Always impose

    s = a·(X_A(s)−a),      b = s′/s = Q   exactly.

Write d(s,b) for the distance of the two copies, and use the
usual signs X(s) = X−sY+o(s). Put h = √3/2. The following three
maxima have the same value Gσ.

* On one C² motion take disjoint pairs of embedded copies with
  s tending to zero. Maximize the limsup of d(s,Q)/s².
* On one C¹ motion take an embedded pairwise disjoint stack at
  s_j = s₀ Qʲ. Maximize the liminf of d(s_j,Q)/s_j².
* Under the same stack conditions maximize the limsup of the
  arithmetic means of the first n of these normalized distances.

There is a unique scalar p from the linear equations of §§2–4 and

    Gσ = (1−Q²)p/h.                                                     (1)

An analytic motion gives d(s,Q) = Gσ s² + O(s³). Throughout this
range **G₁ < G₀ < C_***, where C_* is the sharp coefficient with
the original time normalization in edgegap (3). At r = −.372359
the limits as δ goes to zero satisfy

| Coefficient | Lower | Upper |
| --- | ---: | ---: |
| G₁, unit minimum opening at D | 1.00217824095 | 1.00217824096 |
| G₀, unrestricted opening | 1.16561986435 | 1.16561986436 |
| C_* | 1.69669704 | 1.69669705 |

For isolated pairs, weakening C² to C¹ with Lipschitz derivative
raises the maximum back to C_* even in the displacement coordinate
(§7). This last statement makes no comparisons between different
pairs. We leave the limsup of individual gaps in a C¹ geometric
stack open.

## 2. The remaining first derivatives

Use the geometry and thirteen inverse velocities forced at Q by
optimum §3. Write n_f for the face cross product, reversing the
sign on CDI, CIL, CLV and CVS. In particular set

    H = n_UZP = c × X_P,     N = X_B × c,     M = n_CVS,     L = n_CLV.

Here c = X_C and h is the length of each normal. At the free
solution UZPU > Qσ(H·N)/(1−Q), Z has H·Y_Z = Q H·Y_C, and
Y_E = Y_C. All the literal corner products in (4) vanish at first
order. The bars give Y_D = Y_U+d₀N and Y_S = Y_B−eN, with
d₀ ≥ σ and e ≥ 0 by the within-copy order. Three further
nonnegative excesses are

    s_S = M·(Y_S−QY_B),      s_I = H·(Y_I−Y_P),
    s_V = L·(Y_V−QY_F).                                                (2)

Together with d₀ they specify the remaining velocities of Base.
Solve for e using M·N > 0. At I use the two bars to C,D and
the H product, at V the bars to C,S and the L product. Solve
for the common tip L by its three bars. All solves are affine
with nonzero denominators by §8.

Here is why the excesses are necessary. The order and open
hinge arguments of ratio §3 apply to each disjoint pair. Number
the times s,Qs by 1,2.

* CVS₁ and BFE₂ have the same limiting triangle. The M comparison
  at C,E is strictly positive to first order since M·Y_C > 0.
  Thus the same order applies near S,B, giving s_S ≥ 0.
* At UC the outgoing order in the transverse disk of ratio §3
  puts CDI below UZP within each copy in H height. The order
  extends over the common projection. Read it at I,P to obtain
  s_I ≥ 0. In both tests one may move O(s) into the two faces,
  costing only O(s²) in height.
* The literal CLV comparison gives L·Y_V ≥ 0. Suppose s_V < 0.
  Then 0 ≤ L·Y_V < Q L·Y_F with L·Y_F strictly positive.
  Also 0 ≤ e ≤ M·Y_B/(M·N). In projection along L, the displacement
  from V₁ to F₂ divided by s has a uniformly positive coefficient
  on the ray VL in the basis VC,VL. Indeed at δ = 0, L·Y_V = 0
  the coefficient is affine in e and positive at both endpoints
  by §8. The V solve is independent of d₀ and the I rate.
  The same strict bound holds for small δ under the supposition.

  Take a point a sufficiently small fixed fraction along F₂E₂.
  It is below the first CLV plane by the negative first-order
  product at F₂ and the zero product at E₂,C₁. Its projection
  is inside CLV₁, with inward margin at least a fixed multiple
  of s from the VC edge. This follows by linearly interpolating
  the projected edge coefficients at F₂ and E₂, the latter
  bounded after subtracting C₁ and dividing by s. The other
  two edge margins are positive at the limit for the chosen
  fraction. Its depth is at most O(Qs)+o(s). Moving toward B₂
  reaches the plane with that same order of displacement since
  L·(X_B−X_V) > 0. For small Q the crossing stays inside CLV₁,
  contradicting disjointness. This proves the third inequality.

## 3. Comparing at the edges

First suppose X(s) = X−sY−s²W+o(s²). Use the inhomogeneous bars
from [edgegap §4](edgegap.md#4-exact-steps-measured-at-a), namely

    a·W_A = 0,       (X_i−X_j)·(W_i−W_j) = |Y_i−Y_j|²/2,
    W_E−W_C = q₂ N,        q₂ ≥ 0,
    (c−X_B)·(W_Z−W_B) = |Y_Z−Y_B|²/2 + e (Y_Z−Y_C)·N.                   (3)

The sign of q₂ follows from the side of E at DB since its
first difference from C vanishes. These equations apply in
the thirteen inverse slots. The function hingeclock.quadratic
solves them for given q₂ and eleven corner products.

For a literal corner fi, expand Y_i in the two unit edge rays
from i in f, with coefficients k_j. Its normal component is
zero. For instance for rays x,y the coefficient on x is
(4x−2y)·Y_i/3. Put

    T_i(b) = Σ k_j t_j n_f·Y_j,          T_i = T_i(Q)/(1+Q).

The notation suppresses f. Use t_j = 1 on both rays unless the
following table gives one first ray (t_j = 1) and one second ray
(t_j = b). The last letter of the corner word is the tested tip.

| Corner | First ray toward | Second ray toward |
| --- | --- | --- |
| UPOP | O | U |
| ATJJ | T | A |
| ARTT | R | A |
| AJGA | G | J |

For a normalized gap g write p = hg/(1−Q²). The literal conditions
are

    n_f·W_i + T_i ≥ p                                                  (4)

on UOAU, UOAO, UOAA, UPOP, BGFB, BGFF, CLVC, AORA, AORR,
ATJJ, ARTT and AJGA. The first ten are inputs. The last two
are outputs of the inverse.

To see (4), project the two corners along n_f. The second
corner relative to the first has leading displacement
s(1−Q)Y_i. On a positive ray move the first point by that
fraction times k_j, on a negative ray move the second by
the opposite fraction. One can arrange exact common projection
with changes o(s), including by moving both points slightly
inward if a coefficient vanishes. Each correction costs o(s²)
in height. The product of the projected height with h is then

    (1−Q²)s² n_f·W_i + (1−Q)s² T_i(Q) + o(s²).

Indeed a first edge has normal change −s n_f·Y_j to first
order and a second edge has −Qs n_f·Y_j. The signs of the
two ray coefficients in the table are respectively positive
and negative. Elsewhere every negative coefficient multiplies
a zero product, verified by the signs in §8 and the exact
first-order equalities. The comparison order in ratio §3
gives (4) along the sequence realizing the upper gap.

### Z against C

The eleventh input uses the comparison UZP₁ below CDI₂.
Expand Y_Z−QY_C in the rays ZP and ZU. Write their coefficients
as k_P > 0 and k_U < 0. The normal product vanishes. Set

    T_Z = k_P H·(Y_P−Y_Z) + k_U Q H·(Y_D−Y_C).

The remaining condition is

    H·(W_Z−Q²W_C) + T_Z ≥ (1−Q²)p.                                     (5)

Here the projected match uses first ZP and second CD. These
independent directions give positive fractions sk_P+o(s) and
−sk_U+o(s). The same height calculation gives (5), with the
normal change now measured relative to Z and C respectively.
The factor Q² on W_C matters even with the clock fixed.

## 4. One scalar equation

Compute the answer by taking d₀ = σ, all three excesses (2)
zero and q₂ = 0. For a trial p solve (3) with equality on the
ten inputs of (4) and on (5). In particular H·W_Z is the
unknown fourth slot. Its coefficient in (5) is 1−Q²γ where
γ = H·G_C and G is column 4 of peak.inverse. This is positive
for small Q. Determine p by setting the ARTT output in (4)
to equality. Explicitly, if A(p) is n_ART·W_T + T_T − p after
these substitutions, the solution is

    p = A(0)/(A(0)−A(1)).

The AJGA output has strict surplus.

For the upper bound allow nonnegative slacks in the eleven
inputs and arbitrary q₂ ≥ 0, d₀ ≥ σ and nonnegative (2).
The ARTT output minus p is affine in p and all these freedoms.
The squared bar terms in (3) use only the fixed thirteen Y
vectors. The chord term is affine in e. In CLVC the two
coefficients use the fixed Y_C, so the contribution from the
last two velocities is linear. In (5) the ray coefficients
use only fixed vectors as well.

Every coefficient of a slack, of q₂, of d₀−σ, of the three
excesses and of p is **strictly negative**. At δ = 0 the
eleven input coefficients and the q₂ coefficient are the
corresponding ARTT entries a_j of peak (3). The coefficient
of p is Σ a_j−1 summed over the eleven corners. The other
four signs are verified by separate unit increments in §8.
The signs persist at the selected solutions by continuity.
This use of affinity allows arbitrary finite rates on the
extra tips. The root is positive and AJGA slack by the same
strict tests. This proves the C² upper bound and uniqueness
of the indicated inverse data at equality.

## 5. Why the average obeys the same bound

No second derivative is required for a geometric stack. At each
time s_j write the actual remainder in the thirteen slots as

    W(j) = (X−s_jY−X(s_j))/s_j²,          W(j) = o(1/s_j).

Equations (3) hold up to o(1), including the sign of q₂. For
example the bars follow by expanding the squared length using
only X(s)−X = −sY+o(s) in the quadratic part. The E,C difference
is o(s) in the moving common normal direction, which differs
from the limiting one by O(s). The error after division by s²
is therefore o(1).

In the height calculations of §3 keep the two actual remainders
separate. Put g_j = d(s_j,Q)/s_j². The literal inequalities become

    n_f·(W_i(j)−Q² W_i(j+1)) + (1−Q) T_i(Q) ≥ h g_j − o(1).             (6)

In (5) use W_Z(j), W_C(j+1) and replace the right side by
h g_j−o(1). The errors in the edge corrections are still o(1)
after scaling, since the fractions and edge slopes were needed
only to first order.

First W(j) is bounded. To prove this let x_j be the largest
norm of its thirteen vectors. Each of the eleven input products
at j is bounded below by −C−K Q² x_{j+1}, by (6) or the Z
inequality and g_j ≥ 0. So is ARTT. The ARTT row at j is a
bounded constant plus the sum of the eleven products and q₂
with strictly negative coefficients, by (3). The strain is
already given. Hence each input and q₂ is also bounded above
by C′+K′ Q² x_{j+1}. Applying the bounded inverse gives

    x_j ≤ C″ + K″ Q² x_{j+1}.

Here the additive constants can depend on the fixed motion.
The multipliers K,K′,K″ depend only on the geometric inverse,
normals and strict coefficient bounds, and stay bounded as
δ tends to zero. Take K″ Q < 1. Iteration kills the tail
because x_{j+n} = o(Q^(−n)) at fixed j. This proves the bound,
and (6) now bounds g_j too.

Take a subsequence realizing the upper average of g_j along
which the averages of W(j) converge. Shifting by one index
does not affect their limits. Thus (3)–(5) hold for the mean
vectors with g equal to the upper average. This proves both
stack bounds. In particular an attempt to improve every step
by varying the second derivatives cannot evade the same system.

## 6. Attaining the bound

Take the equality solution of §4. We first describe an analytic
motion with the specified data, then check all its comparisons.
Constants may depend on the fixed r and δ.

### Opening the auxiliary tips

Use the construction in [frontier §4](frontier.md#4-attainment-on-one-motion)
with the new first rates. Use **cubic** angles instead of quadratic
for all the source offsets in its table, including E and including
D when σ = 0. For σ = 1 retain the linear rotation at D.
Thus q₂ = 0 and the listed position differences are now
−s³ times the same vectors plus O(s⁴).

The freedom of endpoint §2 realizes the W in (3). Starting
from these rotations, vary the inverse velocities by s times
a homogeneous field with zero gap and strain. The difference
between the prescribed and initial W solves exactly that
homogeneous system. The perturbation of the coefficient q₂
is zero since (3) has W_E = W_C in this construction. This leaves all first derivatives and the
source offsets unchanged. We have three more independent
adjustments. Make

    M·W_S,      H·W_I,      L·W_V

large and positive in this order, by changing the quadratic
terms of the rotations at S,I,V. The diagonal factors are
nonzero by the same solves as in §2. Changing the S rate
at second order leaves (3) unchanged since the BZ strain
uses only its first rate. The subsequent adjustments affect
no earlier prescription. Invert the analytic coordinate
a·(X_A(s)−a) = s+O(s³) as in edgegap §4. This leaves all
coefficients through order two unchanged and preserves the
leading cubic source differences.

For the 325 within-copy comparisons use ratio.within, with
the directions of the cubic offsets at matches from one source.
Those entire differences are O(s³), so the moving edge or
normal correction costs O(s⁴). Other split matches are strict
to first order, with four exceptions. Compare UZP to CDI and
the three right-path triangles of fan. Their tips correspond
to U,Z,P. In the first UZP plane D is strictly below U by
the D rotation and H·N > 0. The copies of C are below Z by
H·(Y_C−Y_Z) > 0. At I against P the first product vanishes.
The large H·W_I puts I strictly below P to second order,
dominating the bounded change of plane, and y follows I to
that order. These whole triangles thus lie strictly below
UZP. This proves the within-copy claim even at zero s_I.

### Between copies

We verify distance at least Gσ s²−O(s³) for **all** 0 ≤ b ≤ Q.
Use the 676 ordered tests in §8. Direct strict tests have order s
for small b and δ. For weak supports strict unmatched positions
persist. We specify the planes where quadratic margins matter.

On literal supports use the actual first face or, in the table
of §3, the plane through the first tested tip parallel to the
two indicated moving rays at s,bs. Its normal starts at n_f
and has length h+O(s). The product at the matched tip is

    (1−b²)s² (n_f·W_i + T_i(b)/(1+b)) + O(s³).                         (7)

This follows by differentiating orthogonality to the two rays.
Each quotient T_i(b)/(1+b) is nonincreasing. Indeed the first
ray contributions sum to a nonnegative number and the second
ones have nonpositive coefficients and nonnegative products.
So (7) is at least (1−Q²)p s²−O(s³). In a mixed support the
unused first tip is strictly below the first plane and the
unused second tip strictly above the second parallel plane by
order s. This uses the two positive neighboring products.
For ordinary first planes every first label in the face lies
in the plane and each later occurrence of such a label obeys
the indicated margin or has a strict linear product. The sum
through AO again gives both bounds on that edge with length
at most 2h. These facts also apply when the supporting face
is different from the first triangle being tested.

At Z use a plane through the first Z parallel to first ZP and
second CD with normal starting at H. Use the parallel plane
through the second C. The product between the two has linear
term s(Q−b)H·Y_C and quadratic coefficient (1−Q²)p at b = Q
by (5). The coefficient is smooth in b, so the linear term
absorbs any loss O((Q−b)s²). The first U is strictly below
by order s since H·Y_U is positive at the limiting free solution
for fixed r. The second D lies in its plane and U is no lower
up to cubic error by H·N > 0. All copies of C agree through
order two. The second Z is no lower than C by its signed
first difference at time bs. Second P,I,y are strictly above
the first plane by order s since H·Y_P > 0. This handles
the Z comparisons, including UZP against itself.

The other split matches use the following facts.

* At S on CVS versus B and its followers use the reversed
  first CVS plane. The linear margin is s(Q−b) M·Y_B. At V
  on reversed CLV versus F it is s(Q−b) L·Y_F. At b = Q the
  two quadratic coefficients exceed (1−Q²)p by the choices
  of W_S and W_V. The plane derivatives depend only on Y.
  The same absorption as at Z applies. The literal S and V
  products here are strictly positive for fixed Q.
* At U on UOA against D the opening is favorable. At P on UPO
  against I,y the mixed support works as in edgegap §5 because
  n_UPO·Y_I < 0 and n_UPO·N < 0. The linear improvement at
  I is a positive multiple of bs and absorbs O(bs²).
* At B on BGF against S, F on BGF against V, or C on reversed
  CLV against Z, the second substitution improves the product
  by order bs using e > 0, n_BGF·N > 0, n_BGF·Y_V < 0 and
  L·Y_Z < 0. The other followers of B,C change the bounds
  only by O(s³).
* At D on CDI and the right path the product against U or D
  is strictly positive at first order for small Q, since
  H·Y_D ≥ H·Y_U has positive limit at fixed r. The C and I
  products there are strict too.

Taking convex combinations proves the claimed lower bound.
At b = Q the interior projection on UOA gives the matching
upper estimate since all three UOA products on W are p and
the plane derivative vanishes. Starting sufficiently small
therefore gives an infinite disjoint geometric stack and the
three attainments in §1. As in fan one restricts the two
auxiliary paths to prefixes for the required D deletions.

## 7. Isolated pairs with Lipschitz derivative

Use the auxiliary motion of edgegap §3 **before** its quadratic
time change. Its W_A satisfies the equality conditions there
and a·W_A = 0. At b = Q the sharp lower margin h C_* s² up to
cubic error holds on every weak support except possibly at Z
against C and its followers. To see this directly, retain the
large positive inputs and the negative fourth input of endpoint
§2 as in edgegap. The restriction b ≤ Q−Lt was needed only
at Z against C. Against a second Z the linear product
(1−Q)Q H·Y_C is strictly positive at fixed Q.

Let V be **minus** column 8 of peak.inverse, completed as in
endpoint §2 with auxiliary rates fixed. This column has

    V_A = V_Z = 0,           H·V_C < 0,

by the order of the inverse and §8. Use a bounded smooth
periodic function on the log scale, for example

    χ(s) = (1+Q⁻²)/2 + (1−Q⁻²) cos(π log(s)/log(Q))/2.

Perturb the analytic family of initial velocities by
s K χ(s) V with a fixed large K > 0. In position this adds

    −s² K χ(s) V + O(s³).

The resulting motion is C¹ with Lipschitz derivative up to zero.
Indeed the analytic position map before substitution has the
form X+s A(s,v), with v = sKχ(s). Here v = O(s), v′ = O(1),
v″ = O(1/s), so the second derivative away from zero is bounded
and the first derivative extends to zero. The displacement
coordinate is s+O(s³) with derivative tending to one. Inverting
it preserves this regularity and the expansion, since the added
term has derivative O(s). The original within-copy tests persist.
All source offsets are still formed from current points by the
same rotations.

Take exact displacement pairs s = Q^(2j), Qs for large j.
Since χ(s) = 1 and Q²χ(Qs) = 1, the shift at each literal tip
is identical through second order in the two copies. Changes
in support normals of order s² affect matched products only
at order s³. At split matches with equal source increments
the same cancellation holds. More explicitly the increments
at D,U agree, those at S,X,W agree with B, and those at
E,Y,w,x agree with C. The I,y matches at UPO, V at BGF and Z
at reversed CLV have strictly favorable linear terms at fixed
Q. At Z against C the shift instead adds

    s² K H·(V_Z−V_C) > 0

to the product in the first UZP plane. Choose K large enough
to cover that one deficit. This gives gap C_* s²+O(s³) by
the UOA upper test. The matching general upper bound is
edgegap (1). Since C_* exceeds Gσ, §5 explains why the trick
cannot improve the average of a full geometric stack.

## 8. Replay and bounds

    python3 -BS clocklimit.py

The replay uses the 24 free cells in band, the free continuation
at the old U join from uzp and the intervening cell from fourth.
The exact integer polynomial enclosures check the strict signs
at δ = 0. For (2) the velocity solves use a rotation about CD
or CS with the unique rate giving the specified normal product.
The test on the ray toward L at V includes both endpoints of
the e interval. The edge coefficients are checked for all
mixed rows, both CLVC rays, and the rays with nonzero neighboring
product on BGF and AOR. In (5) the second ray contribution
vanishes at Q = 0, leaving the first ray toward P.

For each of the two opening choices the replay solves (3) at
p = 0 and divides the ARTT surplus by the magnitude of the
p coefficient from §4. It verifies the slack at AJGA and the
strict signs in the construction. The resulting limit G₀ lies
in (1.07,1.22), G₁ in (.90,1.07), while C_* exceeds 1.36
by edgegap §6. The reference intervals use polynomial restriction
in the fourth cell. The sharp equations for positive δ use
the **current** Q and geometry. Only strict tests are extended
by continuity. No uniform lower bound on H·Y_U at the old U
join is used.

There are 52 combinations of cell and opening rate. On each,
the 325 within-copy and 676 ordered tests reuse ratio and bridge
with the new velocities. The four within-copy comparisons
against UZP specified in §6 are handled there by the explicit
moving plane, with their label sets checked in the replay.
The source directions now refer to cubic differences. For CVS
toward a copy of B the extra support uses the reversed plane,
testing unmatched corners on the positive side. The symbolic
list records the new zero CLVV at the limit. In the ordered
tests a symbolic product is justified by the moving supports
of §6, never by its rounded value.
