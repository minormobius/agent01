# Seven 07 · The sharp exponential rate for the 334 disk

Draft for independent review · [Interval replay](rate334.py) · [Example](ratesample.py) · [Finite stacks](finite334.md)

**The decay factor is 1.906864406133…** The limiting step saturates
two comparisons near B. At one of them the relevant front height
is the rise at Y. In the optimum it is the ball at W that limits
this rise.

## 1. Statement and scope

Take exactly the disks and tolerance of [finite334 §1](finite334.md#1-statement).
Thus the 17 closed faces in each disk have links

    B    C Y X U x N y
    C    A Z W Y B y z
    A    V I Z C z M j.

All edges are unit, and we require **the distance** |x−j| = 1.
The disks are embedded and mutually disjoint. Write L_n for the
limit, as η decreases to zero, of the supremal q/η at bearing
π−q for n disks. All labelled vertices have tolerance η about
their specified positions, in one common frame. With L the
large-stack coefficient 85.80272619599… of [unit334 §4](unit334.md#4-two-optimizations-in-vertex-balls),

    c R^(−n) / n ≤ L_n − L ≤ C R^(−n),           n ≥ 2,
    1.906864406133 < R < 1.906864406134.                                (1)

Here c,C are positive absolute constants. In particular the limit
of (L_n−L)^(−1/n) exists and equals R. The possible factor n
between the bounds remains open.

The difference between a length and a clear segment matters.
In the construction here the extra segment xj actually pierces
a face of the next disk (§8). If clear segments are required, the
upper bound in (1) still holds and [finite334](finite334.md)
still gives a lower bound of order 2.1^(−n). We do not identify
that variant's rate here.

## 2. The first-order data

Use the notation of [finite334 §§2–4](finite334.md#2-the-loss-on-one-disk),
with [r,u,v] = (r,hu,hv), h = √3/2. Take η to zero for **fixed** n
along near maximizers, passing to limits of the normalized
displacements and other bounded data. By finite334 we have
G = L_n−L > 0 and all openings are negative. Write p_i for the
limit of −α_i/η and u_k for the limiting normalized displacement
of label k from the moving template on any one disk. Use v_k
for the L optimizer velocities with the zero Y lift of unit334 §6.
All estimates below have constants independent of n.

Define the six individual losses and B₀ by

    T_k = 2 μ_k (1−v_k·u_k) ≥ μ_k |v_k−u_k|²,     k in C,A,U,z,x,M,
    B₀ = 294.51224432248… ,                         μ_A = μ_y.

Use v_A = v_y. By the calculation of finite334 (2) before dropping
the two losses,

    G + Σ T_k ≤ B₀ p_i.                                                  (2)

For successive disks write p,p' for their opening parameters,
Δ_k for the difference of their u_k, and S for the sum on C,z,x,M.
By finite334 (4) and its iteration,

    S'−S ≥ 137p + 14.9p',             p_i = O(1.54^(i−n)).                (3)

For the second assertion use S'+G ≥ 1.54(S+G), S_n+G ≤ 76 and
137p_i ≤ S_{i+1} for i < n. The last p is bounded separately.

Use the eight step variables r,s,t,C,U,y,N,z of finite334 §3.
Thus Δ_B = [r,s,0], Δ_Y = [r+3(t−s)/2,t,0] and the last five
variables are v components at the named labels. The linear
solves in that section apply without error in the limit. By
(2)–(3) each variable is O(p+p'). Indeed all eight rows of
finite334 (3) are nonnegative. Their positive combination in
finite334 (4) is O(p+p'), and their matrix on the eight variables
is invertible. In particular

    s ≤ 0,     r+s/2 ≥ 0,     |Δ_z| = O(p+p').                           (4)

### How high can Y be?

For reading heights undo the **same** rigid motion of the L
optimizer on all disks. In this frame the reference normalized
heights of B,y,C are zero and those of U and N are −D and Q₀,
where we include the prescribed template change L in N and set

    D = 2.27274648675… ,         Q₀ = L + b = 12√10 D.

On disk i the corresponding actual heights divided by η tend
to these values up to O(√p_i), since G ≤ B₀p_i. Indeed the six
active velocities are within O(√p_i) of the optimum by (2).
The nine variables of unit334 §4 are determined with this same
error by the six velocity maps, since the opening correction
is O(p_i) and the stacked maps have full column rank. A kernel
vector would give a kernel vector of the nonsingular stationary
Jacobian of unit334 (7) with zero multiplier components. This
also controls the horizontal components of Y by its bars to B,C.

The limiting normalized height of Y in this frame is common
to all layers since Δ_Y is horizontal. Call it H. To bound H
we need Z in just one early disk. On the first two layers
the normalized differences Z−z are parallel to the flat normal
of CAz by the common C,A bars. At least one of their lengths is
O(p₁+p₂) after division by η. To see this, use the separated
blocks of the four F heights in [pair334 §5](pair334.md#5-from-order-to-contact).
In each disk F₁ = CAZ and F₂ = CzA lie in the same list order
relative to one another on the common normal, since F₂ and
F₃ = Cyz have the same order on both negative disks and the
list is monotone. Read near the projected z corner as in
finite334 §3. Of the two F₁ heights, the one pointing inward
from its F₂ toward the other block lies between the two F₂
heights. This remains weakly true in the normalized limit.
Their difference is bounded by |Δ_z|, proving the claim by (4).

Write d_W for the velocity of W per unit increase in H with C,Z
fixed. It solves the three linearized bars on C,Z,Y with only
the velocity [0,0,1] at Y. Thus on the chosen layer the normalized
velocity at W in the original frame is

    v_W + H d_W + O(√p₁ + √p₂).

The positive root H* of |v_W + H* d_W|² = 1 is simple and satisfies

    .854433998773 < H* < .854433998774,
    H ≤ H* + O(√p₁ + √p₂).                                              (5)

The second line follows from the ball at W and |v_W| < 1. The
replay also checks that at this lift the Y ball is slack.

## 3. A sharper comparison at B

For the step i to i+1 let τ_i = 1.54^((i−n)/2).
Replace the eighth row of finite334 (3) by

    F = D(r+s/2) − H* s − Q₀(s+2√5 p) ≥ −O(τ_i)(p+p').                  (6)

The bound is needed only to within the indicated summable error.
Use the common frame of §2. In the following comparisons lower
case v denotes the actual scaled height coordinate, before
division by η. The comparisons control **second-order** heights
at B without assuming differentiability of the family. Write
1,2 for the two disks in order.

First we have

    liminf (v(B₂)−v(B₁))/η² ≥ −D(r+s/2) + H s − O(τ_i)(p+p').            (7)

Here the edge test uses U₁ on the left and Y₂ on the right. In
the plane of horizontal projections, in units η based at B₁,
the limiting corner sectors have sides in the directions

    B to U    (1,0),       B to X    (1/2,1),       B to Y   (−1/2,1).

The origins of the two sectors differ by (r,s). For s < 0 the
projected B₂X₂ ray enters the interior of the first BXU sector
just after parameter −s, at limiting first coordinate r−s/2 > 0.
On this ray the second BYX graph is above the first BXU graph,
by the corresponding BXU order. Hence this order holds on the
entire overlap of the first BXU and second BYX by convexity.
In particular compare the point on B₁U₁ at parameter r+s/2
to that on B₂Y₂ at parameter −s. These are coincident in the
scaled projection. Boundary matches are obtained by moving an
arbitrarily small distance toward an interior overlap point,
then taking η to zero and finally letting that distance vanish.
The height slopes are O(η). The limiting increments along the
two rays in units η² are −D(r+s/2) and −H s up to
O(τ_i)(p+p') by (3)–(4). This proves (7). When s = 0 compare
B₁U₁ at parameter r to B₂ directly on the two BXU graphs, using
the same interior approximation.

Put W₀ = s+2√5 p. If W₀ ≥ 0 use the other two near-B matches of
[finite334 §3](finite334.md#the-near-b-test).

* AVI₁ is below ByC₁. From V₁ toward I₁ use fraction η times
  2√5 p and from B₁ toward y₁ use η times 4√5 p. All the
  height increments in units η² are O(τ_i p), since the
  limiting normalized heights at these labels are O(τ_i)
  by (2) and unit334 (3). Thus
  limsup (v(V₁)−v(B₁))/η² ≤ O(τ_i p).
* AjV₁ is above BNy₂. Match V₁ toward A₁ with B₂ toward N₂,y₂
  using respective coefficients max(J,0), W₀, max(−J,0) in
  units η, where J = r−3√5 p+W₀/2. The N₂ ray contributes
  Q₀ W₀ in units η². The other increments and errors are
  O(τ_i)(p+p') by (3)–(4). Thus
  liminf (v(V₁)−v(B₂))/η² ≥ Q₀ W₀ − O(τ_i)(p+p').

In these two comparisons the limiting sectors agree in direction,
so the boundary approximation used in (7) applies again. Combining
with (7) and (5) proves (6). If W₀ < 0 it follows directly from
(4) and H* > 0.

## 4. A signed loss and the exact rate

Use the six rows

    n(AMj)·Δ_M,    −hN,    n(AzM)·Δ_z,    −n(CWY)·Δ_C,    −n(CWY)·Δ_Y,    F

in this order. The normals are the numerical cross products
divided by h as in finite334 §3. Call the rows f_j. The first
five are nonnegative. Solve for six multipliers λ_j and two
weights d_A,d_U by equating coefficients of the eight step
variables in

    S̃'−S̃ = Σ λ_j f_j + a p + b' p',        S̃ = S + d_A T_A + d_U T_U.   (8)

The remaining two coefficients give a,b'. The replay certifies
the solve by outward interval elimination. In row order we get

    λ ≈ (5.64104,5.69351,5.31633,47.55476,31.77437,.70413),
    −.155 < d_A,d_U < 0,
    276.54058 < a < 276.54059,          −4.95993 < b' < −4.95992.

Define R exactly by

    R = (B₀+a)/(B₀−b').

The negative weights in (8) require control at the start, and
the negative b' requires keeping p' in the state. Take a fixed
K large enough for the error in (8) to be at most
e_i(p+p') with e_i = Kτ_i. Define

    P_i = S̃_i + G + (e_i−b')p_i.

Then

    P_{i+1} ≥ P_i + (a+b'−2e_i)p_i,
    −.155 B₀ p_i ≤ P_i ≤ (B₀−b'+e_i)p_i.                                (9)

The first inequality uses e_{i+1} ≥ e_i. The others use (2).
Discard a fixed number of layers at the end so that all remaining
e_i are ≤ 1. On the first step the positive increment more than
covers the possible deficit, giving P₂ ≥ 200p₁ ≥ 200G/B₀.
Subsequent growth is by at least

    1 + (a+b'−2e_i)/(B₀−b'+e_i) = R − O(e_i).

The sum of the e_i is bounded independently of n and all these
factors exceed 1. Their product is at least a fixed positive
multiple of the corresponding power of R, by taking logs.
The last retained P is bounded by (9), proving the upper bound
in (1), with a larger constant for short stacks.

## 5. Finding an attaining step

Use the step coordinates in the order

    (r,s,t,C,X,U,y,N,z,p,p').

X sets the v rate at X and has no effect on (8). Normalize p = 1,
X = 1. Write w_k for the velocity difference on label k obtained
by the linearized bars of finite334 §3. Before taking account of
a Z split, the opening terms at A,V,j use p−p'. Define the gain

    J = 12√10 (y−U) − (N−y+C) + (479/2)(p'−p).

Define the critical step w* by setting all six f_j, v_A·w_A,
v_U·w_U and J to zero. These are nine linear equations in the
nine remaining variables. The replay checks nonsingularity.
The solution is approximately

    (21.07557, −3.92959, 0, −39.80280, 1, 3.06326,
     −3.61397, 0, −20.42693, 1, 1.90686441).

Its last component is **exactly R**. Indeed the sum of the six
loss increments equals B₀(p'−p)−J by the stationary identity of
finite334 §2. This identity on step data also follows by taking
the infinitesimal rigid motion fixing B,y,C and applying unit334
(7) in that frame. The step velocities solve the linearized bars, so this
change of frame is valid. The drop and bearing increments are
y−U and N−y+C since y−U and N−B−y+C vanish at the flat template.
Thus on w* the sum equals S̃'−S̃, giving B₀(p'−1) = a+b'p'
by (8).

Use the following second step w⁺ with exact decimal entries.

    (21.36059, −3.96915, .01, −40.36785, 1, 3.11682,
     −3.69055, −.01, −20.74374, 1, 1.93973).

Its gain is greater than 3. The products v_k·w_k are strictly
negative on C,z,x,M,y at both steps, and strictly negative at A,U
on w⁺. The replay uses outward intervals on the 10⁻⁵⁰ grid starting
with the second certified cube of unit334 §4. It computes the
root in (5), both linear systems and these signs.

For small ε > 0 use the interpolated step w = (1−ε)w* + ε w⁺,
with last coordinate σ = R + (1.93973−R)ε. Interpolate the Y
lift and the amount of descent at B as follows, with s* the
second entry of w*.

    H = (1−ε)H* + .83 ε,      d_B = (1−ε)Q₀(s*+2√5) + 45 ε.

The X height will be H−D. This makes the BXU and BYX planes
agree to first order at the reference configuration. In the
same units the height decrease over the horizontal displacement
(r,s) at B in that plane is Dr+(D/2−H)s. At ε = 0 this is
precisely d_B, by (6) with equality.

## 6. Fitting the layers

Choose ε = ε₀/n and λ_i = δηε σ^(i−n) for i = 1,…,n. Take ε₀
small, then δ small, both absolute. Throughout the construction
we may take η as small as needed for each n. Use the bearing

    q = Lη + λ₁.                                                         (10)

Use the common rigid motion of [finite334 §5](finite334.md#5-an-increasing-sequence-of-openings)
at scale η, after the following solves. At level i put

    S_i = Σ_{k<i} λ_k,          q_i = λ₁/(1.93973−1) w⁺ + S_i w.

Here q_i is a vector of inputs, unrelated to the scalar bearing
q. Its last entry minus its penultimate entry is exactly λ_i.
Denote its first nine entries by r_i,s_i,t_i,C_i,X_i,U_i,y_i,N_i,z_i.
All are O(λ_i). Starting with w⁺ gives a fixed gain per λ₁ even
though J(w) is only of order ε.

Take changes relative to the template at q. Prescribe the B
displacement [r_i,s_i,−η d_B S_i]. At Y prescribe the u change
t_i and v change Hη−38η S_i and solve for r on B near −1.
Use the following v changes in the remaining solves, with b,f
from the L optimizer.

    label   change                           unit centers
      C     C_i                                   BY
      X     (H−D)η + X_i                          BY
      U     −Dη + U_i                             BX
      y     y_i                                   BC
      N     bη + N_i                              By
      x     free                                  BUN
      z     fη + z_i                              Cy
      A     as y minus λ_i                        Cz
      Z     as z minus ελ_i/10000                 CA
      I     as C minus ελ_i²/10000                AZ
      V     as B minus εηλ_i/100                  AI
      j     free                                  AVx
      M     free                                  Azj
      W     free                                  CZY

These are the nonsingular local solves of finite334 §5. In
particular the distance constraint at j is exact. With all step
inputs and openings zero we have the retraction A,Z,I,V,j to
y,z,C,B,N even with the changed X and Y heights.

**Tolerance.** At zero step the first-order velocities per η
are v_k with the following changes. Add [0,0,H] at Y and
[0,0,H−D/4] at X, and add H d_W at W. Thus W has slack of
order ε in squared norm by the simple root in (5). The other
unused balls B,V,N,j,X,Y have fixed slack by unit334 §6 and
the replay. This leaves room for O(δ ε) changes in these
velocities. For the remaining labels the linear step contribution
is given by q_i, using the common Z correction −ελ_i/10000
times the physical opening column at Z. The correction has no
effect on the other active labels, in particular M uses z.
I has the C velocity to first order. For C,I,y,A,U,z,Z,x,M
the inward product contributed by the steps has magnitude
at least a constant times ελ_i, by §5 and λ_i = λ₁+(σ−1)S_i.
Here z has a fixed strict product per step and absorbs the
small Z correction. Hence the quadratic cost O(λ_i²) in the
squared position norm is absorbed by the inward gain of order
ηελ_i for δ small. The remaining position errors are O(η²)
by analyticity and are negligible for fixed n as η tends to zero.
This verifies all balls.

**Internal signs.** In the individual B,y,C frame of unit334,

    α = −λ_i(1+O(λ_i)),          ι = −ελ_i²(1+O(λ_i))/10000,
    ν = −εηλ_i/100 + O(λ_i²).

Indeed the change to that frame before the common rigid motion is
O(λ_i), and the A,I estimates are relative by their two common
bars. In particular ν < 0 for δ small. The retraction and common
bars give all split estimates needed for unit334 (4) exactly as
in finite334 §5. There is no dependence on the X,Y heights in
that calculation to this order. The drop and bearing changes
due to q_i are y_i−U_i and N_i−y_i+C_i up to O(η²). Thus the
transverse error e at j satisfies

    4e/(√2 α) = λ₁ − J(q_i) + 4√5 ελ_i/10000 + O(η²).

Since J(q_i) > 3λ₁/(1.93973−1) + 3ε S_i, the right side is
negative for sufficiently small η. This puts j strictly below
BNy. The gains at A and V relative to that plane are also
negative by α,ν and the limiting directions of the splits
(the u component at V relative to B is 2√5 α + O(ηλ_i)).
N is above ByC, and AVI lies below ByC by α,ι,ν.

The 131 strict internal tests of [below334 §4](below334.md#4-embedding-for-both-signs)
use the same signed split directions as before. The X and U
drops are now (D−H)η and Dη up to O(δεη), still strictly down.
Relative to B, BXU has equation

    v + η [(D+O(δε+η))r + (D/2−H+O(δε+η))u] = 0.

This puts x below and I,A above by the drops. At V the value
divided by ηλ_i is √5(2D+2H)−ε/100 + O(δε+η), positive.
This proves embedding by the same five plane tests as in
finite334 §6.

## 7. All cross comparisons

Use a left layer i and a right layer j > i. Put

    Δ = S_j−S_i,       u = λ_i/Δ ∈ (0,1],       λ_j/Δ = u+σ−1.

Both λ values are O(Δ). Hence, for any two labels with the same
retraction, the relative displacement divided by Δ is given by
the linear step with error O(η), by exact retraction at zero
steps. The opening weights on left and right are u and u+σ−1
respectively, with a minus sign for the negative opening. Use
the opening columns of [unit334 §4](unit334.md#4-two-optimizations-in-vertex-balls),
multiplying the Z column by ε/10000. M and W are solved after
the openings. Their step velocities include the opening already.
The replay now adds the separate endpoint corrections only at
the five retracting labels. This corrects a double count at M,W
in the first replay. All support signs still pass. Affinity in u
permits checking the two endpoints
0,1 on one functional. All functionals below put the right
member higher.

Here are details of the [replay](rate334.py) for the 289 ordered
face pairs. The extra Bxj triangle of finite334 is omitted.

**222 strict pairs.** Use limiting matches including X = C,
U = y. Use signed vertical directions for the latter drops.
At ε = 0 the strict supports of finite334 §6 pass on the new
velocities at both endpoints. The same supports work for small
ε. Level on the actual left matches by an O(η) correction.

**20 pairs with weak limiting signs.** Use the following initial
axes in orthonormal components.

    left                         right           axis
    ACz AIZ AZC AzM Cyz           AzM             n(AzM)
    ACz AIZ AVI AZC BCY ByC
        CWY CZW Cyz               CWY             −n(CWY)
    AzM AMj                       AMj             n(AMj)
    AMj                           AjV BNy BxN     (0,0,−1)
    BYX                           CWY             (0,1,1)

They are level on the limiting matches. Unmatched signs are
weak with equality allowed on the indicated plane. On matched
steps the only allowed zeros at ε = 0, in the same row order,
are

    z to z or Z to z,     C or I to C and Y to Y,     M to M,
    j to j or N,          Y to Y.

These vanish by the active rows of §4, since at ε = 0 we have
zero Z correction, I moves with C, j and N have equal v rates
and t = 0 by the Y corner of CWY. The replay checks strict positive
derivatives at both endpoints. Each reading has degree at most
two in ε, so half the difference at 1 and −1 gives the derivative
exactly. All other matches have strict signs already. For each
pair with unmatched corners the replay also finds a functional
level on the limiting matches and strict on the unmatched corners
alone. Add a small constant times ε times this functional, then
level on the actual left matches. The strict gains of order ε
are preserved since the drop direction errors are O(δε+η).

**47 tilted pairs.** Use retraction matches only. In addition
to the disk pairs covered by [finite334 §6](finite334.md#6-embedding-and-separation),
use tilts on AVI against BNy, BUx and BxN. The full list of
coefficients is in `table` in the replay, indexed by the two
retracted face names except for those three pairs. The functional
is

    sign [v + η(l r + m u_coord)],

where u_coord denotes the scaled second coordinate. Take the sign
from [spread334.py](spread334.py) and −1 for the three additions.
The coefficients are affine in ε. At order η use the reference
heights

    B,C,y     0       X     H−D       U     −D       Y     H       N     Q₀.

Errors in these heights after division by η are O(δε+η),
including the bearing offset in (10). The replay checks exact
leveling on the matches. The horizontal rows have full rank
by the same check in [unit334.py](unit334.py) and directly on
the three additions (at most B,y matched). Adjust l,m by
O(δε+η) to level on the actual left matches.

At unmatched x,W the signs hold at order zero. At all other
unmatched corners use the reference heights. At matches away
from B,Y use the v rate of the difference, including A's opening.
At B,Y divide the reading by ηΔ. With [r₀,u₀,v₀] the relative
velocity from the start of this section and χ indicating V, the
result up to O(δε+η) is

    sign [−d − (ε/100)((u+σ−1)χ(right)−uχ(left)) + l r₀ + m u₀],

where d is d_B or 38 respectively. This uses the exact prescribed
heights at B,V,Y. All readings are at most quadratic in ε.
There are 49 zero constant terms counting both endpoints on
matched tests. The replay identifies these by the following
identities and checks strictly positive derivatives.

* Flat unmatched ties and all level equalities are checked by
  rational substitution on an affine basis in D,H*,Q₀.
* The j,N vertical ties follow from the second active row.
* Ties at B against B have l = D, m = D/2−H* at ε = 0. The
  adjacent V against B ties have l = 0, m = Q₀. Both cancel
  d_B by the sixth active row.

Every other constant term is strictly positive by intervals.
Thus the minimal leading margins are at least of order ε and
dominate the leveling and step errors. This completes the
separation proof. It uses one fixed small δ for every n, taking
η sufficiently small for the specified finite stack.

## 8. Consequences and the extra segment

Equation (10) gives a gain of δε σ^(1−n). Since ε = ε₀/n and
σ = R+O(1/n), this proves the lower bound of (1).

For adjacent layers the limiting construction also diagnoses a
specific obstruction to carrying the clear segment along. Put
n₀ = −n(BxN) and use the critical step at u = 1. Let A₀,B₁ be
the relative displacements per step from j on the first disk
to N on the second and from x to x, respectively. The replay
checks

    n₀·A₀ < 0 < n₀·B₁,
    .1051 < t₀ = −n₀·A₀ / (n₀·(B₁−A₀)) < .1052,
    r((1−t₀)A₀ + t₀ B₁) > 3.81.

Thus jx of the first disk crosses the plane of BxN of the
second. In the limit the intersection occurs at fraction t₀
along Nx. To see on which side of that edge, compare jx with
the equal-fraction point of Nx. After division by step size
their difference, second minus first, has strictly positive
r component. The limiting Nx edge has zero r component and
B has r = −1/2. Hence the intersection has strictly positive
barycentric weight on B for small perturbations, while both
other weights tend to positive limits. All these signs persist
for small ε and then small η. This verifies the limitation
stated in §1.

Run `python3 -BS unit334.py`, `python3 -BS finite334.py` and
`python3 -BS rate334.py`. The first two supply the stationary
cube, previous loss bounds, internal supports and rank checks.
The last uses the same outward rational arithmetic and the
strict support selector of finite334, with every selected axis
checked by intervals.


For a separate geometric test run `python3 -BS ratesample.py`.
The [example](ratesample.py) uses printed rational approximations
at ε = .01, η = 10⁻¹⁷ and four levels with ratio 1.90719306207…
and largest λ = 10⁻⁷η. It sets sin(q)/η = 85.80272621. All
label errors are below η. The replay checks all 544 internal
and 1,734 cross pairs of faces with set gap above 10⁻⁴⁶ between
disks. It also verifies the three piercings directly by solving
for the segment and triangle parameters. The intersections are
at fractions about .10503 along jx. It uses the sphere solves
of [unit334 §8](unit334.md#8-replays) on a 10⁻¹³⁰ grid, with
the face comparisons allowing one unit per coordinate on a
10⁻⁷⁵ grid.
