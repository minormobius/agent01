# Seven 07 · A logarithmic count at the shifted critical angle

30 December 2026 · Draft for independent review ·
[Reference checks](fringe.py) · [Full rectangle](rectangle.py) ·
[Moving the exterior hinge](window.md) ·
[The critical five-star motion](tangent.md)

Allowing a position error η shifts the packing transition down
by **3.42971 η to 3.45880 η radians to first order**, depending
on r. The shift is about 3.43617 η at the fourchain shape. Exactly
at the new transition the number of separated copies grows only
logarithmically in the inverse separation. This holds even with
all five stars complete. The construction approaches the maximizing
marks from negative times. It needs separated time scales, since
the closest comparison at B works against the earlier plane.

## 1. The count

Use [window §1](window.md#1-statement), including its six closed
balls, its orientation, its eight and twenty-four faces, and

    −.4 ≤ r ≤ −.365,             .83 ≤ w ≤ .87.                   (1)

Here the fourchain gives w and r only. H is varied near H*.
All angles are in radians. Let H_c be the unique nearby value of H
at which the **maximum** of Φ over the allowed marked positions
is zero. For this maximum impose just the unit bars of the four
marked faces. Sections 2–3 prove existence and give

    H_c = H* − λ(r) η + O(η²),        3.42971 < λ(r) < 3.45880,
    3.43616 < λ(r) < 3.43618    at the fourchain reference.        (2)

For small positive η the exact shift H*−H_c decreases strictly
with r and is independent of w.
Write e = H−H_c, e₊ = max(e,0). For sufficiently small η > 0
and |H−H*|, and any distance d > 0, the maximum count for
eight faces through five complete stars is

    Θ(1 + e₊ min(e₊,η)/d + log(1 + η/(|e| + √d))).                (3)

All constants are uniform over (1) and qualitative. In (3) use
the exact H_c. A first-order approximation can lose the entire
transition for small d.

* For H ≥ H* this agrees with [window](window.md).
* At H_c the count is Θ(1 + log(1 + η/√d)). In particular the
  packing number is unbounded as d decreases at fixed small η.
* Below H_c the count is bounded independently of d. For example
  a deficit H*−H ≥ (λ(r)+ε)η for fixed ε > 0 gives a uniform
  bound for all sufficiently small η.

These are local packing numbers. Families for different d need
not be nested.

## 2. The maximizing marks

Use five points in order U,A,B,C,D and write Y for their template.
Form the matrix E whose seven rows differentiate half squared
length on the bars

    UA UB AB UC BC BD CD.

Thus a row ij applied to v gives (Y_i−Y_j)·(v_i−v_j). At positive
tolerance put the five marks at Y+ηv. Their exact constraints are

    F_ij(v) = (Ev)_ij + η |v_i−v_j|²/2 = 0,          |v_i| ≤ 1.

Maximize the smooth function

    P(v) = [Φ(Y+ηv)−Φ(Y)]/η,

extended to η = 0 by differentiation. Use unit normals defined
by normalizing the cross products also off the bar constraints.
We restore O below. First work at η = 0 and H = H*.

Let j = c−b, l = D−b, M = l × j, m₀ = M/h, N = b × c.
Here m₀ = F_B/|F_B| for F_B = a+(2r−1)b. Write

    k = −p j + t l,     p = (l_z/2−f)/h²,    t = (l_z−f/2)/h².

Indeed k is in the BDC plane and j·l = 1/2. The gradient G of P
in five vector blocks is the sum of

    (2r, −1, 1−2r, 0, 0) times k/|F_B|,
    (0, 0, t−p, p, −t) times m₀.

To see this, differentiate orthogonality of the UAB unit normal to
the two bars a,b, expressing m₀ in that basis for the first term.
For the second, differentiate orthogonality of the BDC unit normal
to j,l and use the displayed formula for k.

Solve the following square system for v, seven multipliers z and
five multipliers μ. The last product is blockwise.

    Eᵀz + μ v = G,           Ev = 0,          (|v_i|²−1)/2 = 0.   (4)

The [replay](rectangle.py) proves a regular solution with every μ_i
strictly positive, uniformly over (1). It also verifies

    v_B·k > 0,          v_C·N > 0,          v_D·M < 0.             (5)

For nearby H and η continue this solution, using DF in place of E
in the first equation, ∇P in place of G and F in place of Ev.
The implicit function theorem applies uniformly by compactness.
The solution is the unique global maximizer in v. In fact, for
any feasible u define b_i = v_i·(v_i−u_i) ≥ |v_i−u_i|²/2.
Taylor expansion gives

    P(v)−P(u) = ∑ μ_i b_i + O(η |v−u|²) ≍ ∑ b_i.                  (6)

Here and below ≍ means two positive uniform constant bounds. The
error follows since the Hessians of P and F are O(η) throughout
the product of balls. At η = 0 this also proves uniqueness in v
for (4), and regularity gives independence of the constraint
gradients, hence uniqueness of the multipliers there.

To add O at zero tolerance in the scaled equations, solve

    o·v_O = o·v_U = α,      (o−a)·v_O = (o−a)·v_A = β.

The minimum squared norm is (α²−αβ+β²)/h² since o·(o−a) = 1/2.
The replay bounds this strictly below one. The two independent
rows give a smooth choice with norm less than one for the exact
two scaled bar equations at nearby parameters, for instance by
solving in their original span. Thus the maximum is attained with
all six marks allowed. Any actual copy obeys (6) on the five marks.

## 3. The angular shift and the upper estimate

Write σ(H,η) for the maximum Φ with w,r understood. Then

    σ = L sin(H−H*) + η P(v),              L = √(1−f²).

At H*,η = 0 its H derivative is L > 0 and its η derivative is
G·v = ∑ μ_i by (4). This proves (2) with λ = ∑ μ_i/L and the
checked bounds below. In particular σ has the sign of e and
|σ| ≍ |e|. For H ≥ H*, e ≍ η + H−H*, so (3) follows from window.
We now take H ≤ H*, so σ₊ = max(σ,0) = O(η).

Give a copy X the nonnegative deficit T_X = σ−Φ(X). Relative to
the maximizing marks X* = Y+ηv, use the five scalar coordinates

    q_i(X) = v_i·(X*_i−X_i) ≥ 0,        ∑ q_i(X) ≍ T_X ≤ Cη.      (7)

This is (6) multiplied by η. In each cell of [window §2](window.md#2-a-bound-at-the-first-copy)
take a pair X,Y' in positive UAB order with displacement u = Y'−X.
Use m,R,g₀ of that section. In addition to its estimates,

    R ≤ C max |v_i·u_i|    over i = B,C,D.                        (8)

Otherwise take a sequence with η, |H−H*| and cell diameters
tending to zero, and all three products o(R). Normalize by R.
Window (3) makes U,A stationary and the B limit a multiple of k,
hence zero by (5). The UC, BC bars now make the C limit parallel
to N, hence zero too. Finally BD, CD give the same conclusion
at D using M. This contradicts normalization. As in window, the
sequential argument yields fixed positive thresholds and a finite
partition. No bound on the relative speed of O is used.

Equations (7),(8) and window (2) imply

    R ≤ C max(T_X,T_Y'),
    0 < c g₀/m ≤ σ − T_X + C R.                                  (9)

Here c,C in inequalities denote positive constants which can
change from line to line. In particular g₀ ≥ d for the restricted
pair. Put A₀ = |σ| + √d. In T_X ≤ 2A₀, every pair has
R ≤ C A₀ and g₀ ≤ C A₀ m. Thus the B heights have range O(A₀)
and spacing at least c d/A₀ within the cell. If σ < 0 and |σ|
is larger than √d, the second inequality of (9) also requires
R ≥ c |σ|. The three q coordinates in (8) then have mutual
maximum-norm spacing at least c |σ| inside a cube of side O(|σ|).
Consequently in all cases this first group contributes at most
O(1 + σ₊²/d) per cell.

In each further layer T < T_X ≤ 2T for T = 2A₀, 4A₀, ...,
we have R ≥ c T by (9), since σ ≤ T/2. The same three coordinates
give at most a constant number per cell and layer. By (7) there
are O(1 + log(1+η/A₀)) layers. This proves the upper bound,
including the equality case σ = 0.

## 4. The lower bound away from equality

For a single copy the time-zero disk of [tangent §3](tangent.md#3-a-motion-with-the-fifth-star)
embeds at and near criticality. The strict projection, separation
and distinct-tip tests continue to hold on both sides. In
particular for the exceptional pair BED,UBC the E and U products
against the BDC plane are strictly opposite. All constructions
here use a neighborhood of the compact critical templates of (1).
For perturbed marks put their U,A,B
back in the usual frame by a rigid motion. Unit bars and the
positive heights of O,C give the same parametrization with new
w,r,H. Undo the rigid motion after filling the disk.

When σ > 0, use the maximizing marks with the **same template**
at tolerance η−cσ. For c > 0 sufficiently small this is positive
since σ = O(η), and their Φ is still positive by boundedness
of the η derivative. They are therefore on the upper side of
their own critical angle. With the unused tolerance cσ, the
construction of [window §3](window.md#3-an-exact-distance-for-all-time-pairs)
gives at least a constant times 1 + σ²/d copies. In fact we need
only the original quadratic translation of tangent. The new w,r
can be slightly outside (1). To see uniformity there, take the
strict tests of tangent §§4–5 at critical starts and zero time.
They persist on an open neighborhood for sufficiently small times
by compactness, including the two derivative bounds at B. The
initial B product M·k = h L sin δ stays nonnegative by the new
angle condition, and the UOA identity is exact throughout. Thus
the same quadratic gap and bounded speeds apply on a uniform
short interval. Upper bounds need the direction exclusion only
at limiting templates inside (1).

This supplies the power term of (3) below H*. We still need the logarithm,
which can dominate even for positive σ.

## 5. A motion for widely separated negative times

We give the construction in the frame of starting marks near
the critical templates of (1). Use signed time x ≤ 0. Use the
initial positions and evolution of [tangent §3](tangent.md#3-a-motion-with-the-fifth-star)
with the following changes.

* In the D row replace the second turn parameter −15 by **20**,
  keeping the negative common-tip branch and the two spin rates.
* Rotate F−B about a at speed 3/2. For D−B set the spin about
  C−B to give M·D'(0) = 5/8, using 5/8 for the target in
  tangent's formula for ω.
* Translate by **−x² Q/64**, with Q = o − a/5 + (o × a)/16.

The regular common tips and spins give a smooth analytic motion
for small times of either sign before the restriction x ≤ 0.
At zero the translation has no velocity. The checker verifies
at the critical templates, with v from (4),

    v_i·X_i'(0) > 0       for i = B,C,D.                          (10)

It also checks the comparisons below at the critical limits.
All strict tests persist at nearby starts and times, uniformly
by continuity and compactness.

**Separation claim.** Let Φ₀ be the value at the start. There
exist fixed c₀,c₁ > 0 and 0 < θ < 1 such that for sufficiently
small t > 0,

    0 ≤ s ≤ θ t,      |Φ₀| ≤ c₀ t
    imply   dist(disk(−t),disk(−s)) ≥ c₁ t².                    (11)

Here −t is earlier. Write M(x) for the oriented cross product
on BDC and B(x) for the translated position. The critical
calculation in the replay gives

    −M'(0)·k − M(0)·B''(0)/2 > 1/20,
    B''(0) = (0,−1/h,0) − Q/32.

For clarity, if l = D−B and j = C−B at zero, then
M' = l' × j + l × j', with l' = ((j × j') + ω j) × l.
The finite comparison against the **earlier** plane is

    M(−t)·[B(−s)−B(−t)]/(t−s)
     = h Φ₀ − t M'(0)·k − (t+s) M(0)·B''(0)/2 + O(t²).

Thus it is at least a positive constant times t for small enough
θ,c₀. This step would not follow just from positivity of the
other velocity products.

Here are the remaining checks for (11), using the pair tests in
[tangent §§4–5](tangent.md#4-the-two-stars-with-stationary-centers).

1. The U and A stars still project once along Q. The centers and
   the other stationary vertices before translation have positive
   incident products against Q. All moving corners of these stars
   have strict positive normal velocity before translation. The
   two graph comparisons therefore give distance at least a
   constant times t²−s², by the same height and slope proof.
   The derivative of translation in Q units is −x/32 ≥ 0.
2. All remaining moving corner products except B on BDC are
   strictly positive, including C,D on BDC. Their corresponding
   corner gaps are at least a constant times t−s against either
   incident plane at its comparison time. The stationary corners
   give order t²−s². For BDC against itself use the earlier plane
   and the calculation above. Other same-face tests now follow
   by affine interpolation.
3. The strict disjoint-vertex and one-vertex separators persist,
   with the apex velocity for a moving corner or Q for a fixed
   one. This gives respectively constant, linear or quadratic
   lower bounds. For earlier BED against later UBC, use the
   earlier BDC plane. It contains BD, with E strictly below,
   the later U strictly above, and later B,C above by step 2.
4. The common-edge tests use strict tip separation and the
   corresponding corner gaps. Only a test asking for the **later**
   BDC plane at B could lack such a gap. For earlier UBC against
   later BDC use the earlier UBC plane since N·D > 0. For earlier
   BED against later BDC use the earlier BDC plane, which contains
   BD and has E strictly below. The entire later BDC is above it
   by step 2. These exhaust edges of BDC containing B. In the
   reverse orders the ordinary tests can use the earlier BDC
   plane or the later non-BDC plane.

These comparisons also give embedding at a single time by the
strict rays, cycles, disjointness and distinct tips. At the
exceptional vertex the two edges BD, BC meet just at B. The
checker uses all the jobs of tangent, replacing the BDC face test
as described, so these cases cover all 576 ordered face pairs.

## 6. Staying inside the six balls

It remains to realize a geometric sequence inside the original
tolerance, which may be tight at **all five** maximizing points.
Set

    a₀ = |σ| + √d,     t_min = K a₀,     t_max = c min(η,√a₀).

It suffices to treat η/a₀ arbitrarily large since otherwise
the logarithm is bounded. Start at the maximizing marks with
the same template at tolerance η−a₀. Now |Φ₀| ≤ C a₀ by
smoothness. Choose K large enough for (11) and c₁ K² ≥ 1.
Use times −t for t_min ≤ t ≤ t_max.

At U,A,O the only motion is the translation, of length O(t²),
at most a₀ by choosing c small. At B,C,D the outward radial
direction at the reduced tolerance is the corresponding maximizing
v_i. By (10) the backward motion is strictly inward. More
precisely the change in squared distance to the template is at most

    −c₂ (η−a₀)t + C t²,

with c₂ > 0 uniform, by Taylor expansion in the original frame.
Here the starting frame rotation tends to the identity, and
the optimizing directions and the velocities tend to those
in (10). This proves containment for small enough c.
The allowance at the three slowly moving marks is the reason
for the square root in t_max.

Take a geometric sequence decreasing from t_max with fixed
ratio θ, keeping all terms at least t_min. By (11) every pair
has whole-disk distance at least c₁ t_min² ≥ d. For η ≤ 1,

    t_max/t_min = (c/K) min(η/a₀, 1/√a₀) ≥ (c/K) √(η/a₀)

when η/a₀ ≥ 1. Thus we get the required logarithmic order. Taking
the larger of the two lower constructions proves (3).

## 7. Dependence on r

At zero tolerance every input to (4) depends only on r. The
inactive O ball is why w does not appear in λ. Differentiate
along H = H*(r), with primes here denoting r derivatives.
From Ev = 0 we have Ev' = −E'v. Also each v_i·v_i' is zero.
Taking the product of the first equation of (4) with v' and
differentiating L λ = G·v gives

    L λ' = G'·v − z·E'v − λ L'.

The interval replay verifies that the right side is strictly
negative on (1). For G' and E' it differentiates the formulas
of §2 with

    c_y' = −1/(2h),    f' = −(r + c_y c_y')/f,     L' = −f f'/L,
    D = (b+c)/2 + [f(b+c)/4 + (N·k)N]/(h L).

The two endpoint checks then give the global bounds of (2).
At −.4 the coefficient lies in (3.45878,3.45880), and at −.365
it lies in (3.42971,3.42973).

In fact σ itself is independent of w, since the five-point
optimization omits O and §2 restores it with slack uniformly in
w. Thus H_c is independent of w. Smoothness in r and η gives
∂ᵣ(H*−H_c) = η λ′(r) + O(η²) uniformly. Strict negativity for
small positive η follows by compactness.

## 8. Replay and scope

Run from this directory with assertions enabled.

    python3 -BS fourchain.py
    python3 -BS dial.py
    python3 -BS tangent.py
    python3 -BS fringe.py
    python3 -BS rectangle.py

The first three certify the prior inputs. In the last two,
interval endpoints round outwards on the 10⁻¹² grid of
[neighbor.py](neighbor.py). Let f denote the 27 residuals of (4)
and J their Jacobian. For a center x, radius ρ in maximum norm
and a fixed matrix C, both scripts check in every row i

    |(C f(x))_i| + ρ ∑_j |(Id−C J(box))_ij| < ρ.

Thus u ↦ u−C f(u) contracts the closed box into itself, and
the Jacobian at the root is invertible. The row tests use an
outward enclosure of C obtained by exact rational inversion.

**Reference.** In [fringe.py](fringe.py) the center x is SEED
divided by 10¹⁰. The radius is .003 for the smaller box

    −.37239 ≤ r ≤ −.37233,       .86330 ≤ w ≤ .86336

and .000001 for the tighter fourchain computation using the
enclosure of [eight_open.old](eight_open.py). C is the inverse
of the midpoint of the interval Jacobian. The tighter box lies
within the first. The checks include the reference bound in (2).

**Full rectangle.** [rectangle.py](rectangle.py) starts with
sixteen equal r groups, each divided again into sixteen cells.
Four floating point Newton steps suggest centers only. The
verifier takes their rounded grid values as exact inputs. It
reuses one C per group, the inverse of the midpoint of J evaluated
with the group interval and its proposed center. Each cell has
its own center, with radius 30 times its r width. A failed
enclosure bisects the cell and checks both children. For each
row the code encloses x−C f(x), expanding it by ρ times the
corresponding row sum to bound the image of the box. Strict
containment proves the test, and the image itself encloses the
root. Positive multipliers and (6) at zero tolerance identify
the solutions on overlapping cells. Endpoint checks use radius
.000001.

The replay covers (5), the O extension, (10), §7 and all the
strict motion tests. It uses [fourstars.speeds](fourstars.py)
for the three final fans and [tangent.JOBS](tangent.py) for the
face and pair tests. A motion check can split either parameter,
carrying the enclosing root box and dropping only tests certified
on the whole parent. The replay passes on 299 cells for (4)
and 3518 cells for the motion. No trajectory samples are used.

These results leave open how the counts change if the same
allowance is shared by several occurrences with identified
vertices. In particular the optimizing directions in (5) could
conflict across neighboring stars.
