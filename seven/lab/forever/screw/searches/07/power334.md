# Seven 07 · The polynomial factor for clear 334 stacks

Draft for independent review · [Interval proof](power334.py) · [Eight disks](powersample.py)

**The factor is n^(−0.530612352819…).** Two different steps
are needed for the construction. The first spends the available
room at W. The second keeps W on its limiting sphere to first
order by opening Z away from z. The edge Az limits how much
this can help.

## 1. Result

Use precisely the clear problem of [clear334 §1](clear334.md#1-statement).
The 17 faces in each disk have links

    B    C Y X U x N y
    C    A Z W Y B y z
    A    V I Z C z M j.

Each extra segment xj is unit and clears all disks and other
segments except at its own ends. All labels have tolerance η
about their template at bearing π−q, in one common frame.
Write L_n^c for the limiting supremal q/η as η decreases to
zero at fixed stack size n. With L = 85.80272619599… from
[unit334](unit334.md) and R = 2.028831547118… from clear334,

    L_n^c − L = Θ(R^(−n) n^(−β)),             n ≥ 2,
    β = 1 − log R / log ρ,                                               (1)
    4.51406379928931 < ρ < 4.51406379928933,
    .53061235281 < β < .53061235283.

Section 3 defines ρ by a linear system with one varying
coefficient. All constants implicit in (1) are independent of n.
This closes the factor of n between the previous bounds up to
constant multiples. The statement is local and concerns the
variant with clear segments.

For the upper bound, every initial part of the stack satisfies
two estimates. One forces growth at least R, with an extra
charge if the common height at Y falls below its critical value.
The other forces growth at least ρ once the openings have used
up the room at W. The two estimates meet about log base ρ of n
steps from the end. The lower bound changes steps there.

## 2. How much can Z open?

Take the first-order limit for fixed n as in
[rate334 §2](rate334.md#2-the-first-order-data), using a sequence
with G = lim q/η − L > 0. Use the order from highest to lowest
on ByC. Write p_i = lim −α_i/η > 0, u_k for the displacement
of label k from the moving template divided by η in the limit,
and Δ_k for its increment to the next disk. Use p,p' for
consecutive p_i. Coordinates [r,u,v] mean (r,hu,hv) in physical
components, with h = √3/2. All normals n are the numerical unit
normals of [finite334 §3](finite334.md#3-eight-tests-on-successive-disks).

Let

    O = [−3√5,−2√5,1],     f = n(CzA) = −O/(9h),     g = n(AzM),
    κ = −g·O = 6.705995… .

By the C,A bars, u_Z−u_z = −b_i O for some scalar b_i. We have

    b_i ≥ 0,                g·Δ_z ≥ κ b_i    (i < n).                     (2)

In fact [pair334 §§2,5](pair334.md#5-from-order-to-contact)
gives the order of the four F heights on each disk and between
disks. Its m is −f and its k points down in the coordinates here.
Along m the heights within a disk increase from F₁ = CAZ to
F₂ = CzA to F₃ = Cyz. The last comparison follows from the
negative opening at A, and the list is monotone. Reading at Z,z
in the limit gives b_i ≥ 0. Also, along f all four heights of
disk 1 precede all four of disk 2, numbering two neighbors
locally. These comparisons can be read at any fixed interior
point of the limiting triangle, then extended weakly to the
boundary on the first-order data. This uses slopes O(η) in
projection along f, exactly as in finite334.

### The comparison across Az

Write D_z = Δ_z + b_i O for the limiting displacement from Z₁
to z₂ per η. We know f·D_z ≥ 0 from the preceding order. Suppose
g·D_z < 0. Take the points of the moving edges Z₁A₁ and z₂A₂
at the same fixed small positive fraction from the z ends.
Their limiting displacement per η is

    D' = (1−t)D_z + t Δ_A,       f·D' ≥ 0,       g·D' < 0.

Here f·D' uses the same F₁,F₂ order. At the flat limit put
e = A−z, c = C−z, m₁ = M−z. We have

    g·c < −.44,     f·m₁ < −.44,     f·g > .86.

Thus D' = a c − l m₁ + d e with a > 0 and l ≥ 0. In orthogonal
projection onto the f plane the coefficient of c in m₁ modulo
e is −f·g, by the two unit equilateral triangles (or by the
cross products defining f,g).

Move from the point on z₂A₂ by η times u(M₂−z₂) into AzM₂,
for 0 ≤ u ≤ l+ε with ε positive and small. Throughout, the
projection along f is strictly inside the actual C₁A₁Z₁ face.
Indeed its barycentric coefficient at C₁ divided by η tends
uniformly to a+(l−u) f·g > 0, and the two other coefficients
tend to 1−t,t. At u = 0 the point is strictly higher along f
than this first face by the actual F₁,F₂ order. This order
extends to the projected edge by convexity of the overlap and
disjointness of the closed disks. At u = l+ε the relative
height per η tends to ε f·m₁ < 0, since the first face has
slope O(η). This forces a crossing, even in the case l = 0.
Thus g·D_z ≥ 0, proving (2).

## 3. The second growth rate

Keep the eight variables r,s,t,C,U,y,N,z of finite334 §3.
In this section t is the Y rate again. Take also p,p' and
d = b_{i+1}−b_i. Use the step velocities of clear334 §4,
with Δ_Z = Δ_z−d O and Δ_W solved on C,Z,Y using that actual
Δ_Z. The X vertical rate is immaterial to all ten rows below.
Let T_k be the six losses on C,A,U,z,x,M from rate334 §2.
Use B₀ = 294.51224432248… as there. Define two further
nonnegative quantities on each disk,

    J_i = B₀ p_i − G − Σ T_k,             W_i = 1 − v*·u_W,
    v* = v_W + H* d_W,                   |v*| = 1.

Here v_W is the zero-lift velocity, d_W its response to the
Y lift and H* = .854433998773… the positive root in rate334 (5).
Nonnegativity follows from rate334 (2) and the W ball. Write Δ
for next minus current also on scalar quantities. By the
stationary identity in rate334 §5,

    ΔJ = 12√10 (y−U) − (N−y+C) + (479/2)(p'−p) = 𝒥.                      (3)

For a trial x > 1 form ten rows F_j(x). Use the six rows of
[clear334 §3](clear334.md#3-growth-with-the-new-row), replacing
the third, and append four more. In order the result is

    n(AMj)·Δ_M,      −hN,      g·Δ_z − κ d/(x−1),
    −n(BxN)·(Δ_N + [−6√5 p,0,0]),          −n(CWY)·Δ_Y,
    D(r+s/2) − H* s − Q₀(s+2√5 p),
    −n(CWY)·Δ_W,     ΔT_U,     ΔJ,     ΔW.                             (4)

D = 2.27274648675… and Q₀ = 12√10 D. The seventh row is
nonnegative by the CWY comparison at W, with the same sign
as at C,Y in finite334 (3).

Set p = 1, solve all ten rows equal to zero for the other ten
variables, and require the resulting p' to equal x. The
[replay](power334.py) certifies nonsingularity throughout the
interval in (1) by interval elimination. At its endpoints
p'−x has signs +,− respectively. Take any root ρ there.
The resulting step, inserting X = 1 in the fifth slot, is

    (r,s,t,C,X,U,y,N,z,p,p',d) ≈
    (23.10617, −3.87591, 0, −70.86304, 1, 3.45810, −20.05929,
     0, −50.25031, 1, 4.51406380, 18.14321).

Define B = d/(ρ−1) on this step, so 5.1630285 < B < 5.1630286.
The first three entries r,s,t are identical to those of
clear334's critical step. Rows 2 and 5 give N = t = 0. Row 4
then gives r+5s/2 = 6√5 by clear334 (4), and row 6 fixes s.

Solve the transposed system for the coefficients in the identity

    p' = ρ p + Σ m_j F_j(ρ).                                             (5)

The coefficient of p follows by testing the step above. All
ten coefficients are positive. In order they are approximately

    .032247, .082947, .023658, .139710, .567365,
    .005143, .309142, .002752, .002399, .553839.

The replay uses the optimizer enclosure and arithmetic of
clear334, with outward rounding on the 10⁻⁵⁰ grid. It bounds
logs by twice the first 60 terms of the series for atanh z
at z = (x−1)/(x+1), with remaining error ≤ 4 z^121 since
0 < z < 2/3. The proof below works for any root in the interval,
so (1) also forces its uniqueness there.

### Summing the rows

Let H be the common height of Y in rate334 §2 and let
h₀ = max(H*−H,0). At the first disk,

    W₁ = O(h₀ + √p₁ + √p₂).

Indeed (2) and rate334 (4) give b₁ = O(p₁+p₂). The argument of
rate334 (5) therefore applies on this disk itself. The other
two quantities T_U,J₁ are O(p₁). Set

    ξ = m₃ κ/(ρ−1),     A_i = p_i + ξ b_i,      S_i = Σ_{j≤i} A_j,
    E_i = m₈ T_U + m₉ J_i + m₁₀ W_i ≥ 0,        τ_i = 1.54^((i−n)/2).

By (2) row 3 times m₃ is at least ξ(ρ b_i−b_{i+1}).
Row 6 is ≥ −O(τ_i)(p_i+p_{i+1}) by rate334 (6). Thus (5) gives

    A_{i+1} ≥ ρ A_i + E_{i+1} − E_i − O(τ_i)(p_i+p_{i+1}).

Sum from the first step through i. Since τ_i increases and
A_i ≥ p_i, we obtain

    (1+K τ_i) S_{i+1} ≥ ρ S_i − E₁

for some constant K. Also S_n is bounded absolutely. Indeed
the p_i have bounded sum by rate334 (3), so (2) and the step
bounds of rate334 §2 control all b_i except the last, which
is bounded by the two vertex balls. Iterating backwards, the
products of 1+K τ_i are bounded independently of n. Hence

    S_i ≤ C₀ (ρ^(i−n) + h₀ + √p₁ + √p₂).                                (6)

## 4. Combining the two estimates

There is also a uniform bound, for all sufficiently large n and
3 ≤ i ≤ n minus a fixed constant,

    S_i ≥ c₀ G R^i exp(c₁ i h₀),                                        (7)

where c₀,c₁ are positive. Here S_i is still the sum in §3. To see this, keep a small part of the
height deficit in the first growth calculation. Let a₀ be a small
fixed positive number below H* and a = min(a₀,h₀). In clear334
§3 replace the sixth row F by F−a(−s). Its lower bound is still
−O(τ_i)(p+p'). In fact for s+2√5 p ≥ 0, [rate334 §3](rate334.md#3-a-sharper-comparison-at-b)
first gives the comparison with H itself. If H exceeds H* its
excess is O(√p₁+√p₂) = O(τ_i). Otherwise H*−a ≥ H, and s ≤ 0.
For s+2√5 p < 0 the bound follows directly from r+s/2 ≥ 0
and H*−a > 0.

The eight by eight solve in clear334 (6) remains nonsingular
for small a. Write λ_j(a), A(a), B'(a) for its six row weights
and the coefficients of p,p'. Its growth factor is

    R(a) = (B₀+A(a))/(B₀−B'(a)).

Apply the modified identity to the **original** early critical
step with p = 1, p' = R. The A,U loss increments there are zero,
so the left side is B₀(R−1) for every a. Only the new sixth row
contributes among the six. Thus

    R(a) − R = λ₆(a) a (−s*)/(B₀−B'(a)) ≥ c₂ a,

since s* < −3.87. All strict coefficient and starting bounds
in clear334 (7) persist uniformly for small enough a₀. In
particular one may still use the bounds −.807 on the signed
weights, 229 on the increment coefficient and 30 on the
two-step start by continuity of the strict inequalities there.
The iteration gives p_i ≥ c₃ G R(a)^i, since the accumulated
relative errors are summable. This proves (7) using S_i ≥ p_i
and the absolute boundedness of h₀ from the vertex balls.

Take

    k = floor(log n / log ρ),                i = n−k.

For large n this i is in the range of (7), ρ^(−k) ≤ ρ/n,
and √p₁+√p₂ is exponentially small by rate334 (3). Equations
(6) and (7) give

    G ≤ C R^(−n) R^k (1/n+h₀) exp(−c₁ i h₀)
      ≤ C' R^(−n) n^(−β).

This proves the upper bound. Finitely many small n can be
absorbed in the constants by clear334.

## 5. Switching steps without jumping at Z

Here and below take n sufficiently large. Use the first
n−1−k steps of the early type and the last k of the late
type, with k as in §4. The two ideal steps in the order
(r,s,t,C,X,U,y,N,z,p,p',d) are

* early, the critical step of clear334 §4 extended by d = 0,
* late, the root step of §3.

The corresponding strict steps have the following exact entries.

    early  (23.36842, −3.91605, .01, −44.35724, 1, 3.50724,
            −4.15420, −.01, −22.89885, 1, 2.06033, .0001)
    late   (23.36842, −3.91605, .01, −73.06623592, 1, 3.50724,
            −20.88356928, −.01, −51.96788896, 1, 4.66097844, 18.60869737).

Let e₀ be a sufficiently small absolute positive constant.
For i = 1,…,n put

    e_i = e₀ max(1/n, 2^(i−n)),          e_min = e₀/n.

On step i < n take w_i = (1−e_i) ideal + e_i strict of the
appropriate type. Write σ_i for its p' entry and d_i for its
last entry. Choose δ > 0 small and take the positive openings
in absolute value to be

    λ_n = δ e₀ η,                  λ_i = λ_{i+1}/σ_i.

Use the scalar bearing q = Lη+λ₁. Both strict ratios exceed
their ideal values, and Σ e_i ≤ 3 e₀. Consequently

    λ₁/η ≍ R^(−(n−1−k)) ρ^(−k) ≍ R^(−n) n^(−β),
    λ_{n−k}/η ≤ ρ δ e_min,        λ_i/η ≤ δ e_i.                          (8)

The last inequality uses σ_i > 2. In particular consecutive
openings have a bounded ratio, and sums of openings up through
any index are bounded by twice the last one.

Use the first nine entries of the input vector

    q_i = λ₁/(2.06033−1) early_strict + Σ_{l<i} λ_l w_l.

As in clear334 the difference of its p' and p entries is λ_i.
Use a separate cumulative split at Z,

    B₁ = e₁ λ₁/10000,             B_{i+1} = B_i + λ_i d_i.

On every early step B_i ≤ e_i λ_i/10000 since σ_i > 2.
Throughout the stack

    0 < B_i ≤ B λ_i,

since the late ideal has d = B(ρ−1) and both strict steps have
0 < d < B(p'−1). Thus at the change of step we do not have to
spend a full late split in one jump.

### Solving and fitting

Use the vertex table and final common rigid motion of
[rate334 §6](rate334.md#6-fitting-the-layers). For clarity the
new inputs before that rigid motion are as follows. Define

    H = H* + e_min (.83−H*),      d_B(e) = (1−e)Q₀(s*+2√5) + 50 e.

At B use the r,s entries of q_i and the v displacement
−η Σ_{l<i} λ_l d_B(e_l). At Y use its t entry and v change
Hη−42η Σ_{l<i} λ_l. Use C,X,U,y,N,z from q_i exactly as in the
table, including the X change (H−D)η+X_i. The prescribed v
differences at the four split labels are

    A−y        −λ_i                   Z−z      −B_i
    I−C        −e_i λ_i²/10000        V−B      −c_V η e_i λ_i.

Here c_V > 0 is a sufficiently small absolute constant. Solve
on the same centers as before, including j on A,V,x, M on A,z,j
and W on C,Z,Y. All solves are analytic and |x−j| = 1.

To check the tolerance balls, use the following signs verified
by the replay. On C,z,x,M,y both ideal steps have strictly
inward products with the corresponding zero-step velocities.
On A,U the early ideal products vanish. The late ideal product
vanishes on U and is negative on A. Both strict steps are
strictly inward on all these labels. The same holds for the
initial contribution on these labels. I moves with C to first
order and Z gains an additional inward contribution since
v_z·O > 2. Thus each of these balls has inward product of
magnitude at least a constant times e_i λ_i in displacement
units. For i > 1 use λ_{i−1} ≍ λ_i and e_{i−1} ≥ e_i/2.
The O(λ_i²) costs in squared distance are absorbed by the
resulting η e_i λ_i gains by (8). The balls at B,V,N,j,X,Y
have fixed slack on the normalized scale by rate334 §6.

For W start at v_W+H d_W, whose squared norm is at most
1−c e_min by the simple root. All early changes together,
including the initialization, are O(δ e_min) in normalized
velocity by (8). At each late step the outward product with
v* is zero on the ideal and below −.09 on the strict step
by row 10. The change from v* to the starting velocity costs
O(e_min λ_i/η) cumulatively through disk i and is absorbed in
the original slack. After the first late step the additional
inward gain is at least a constant times e_i λ_i/η, again
absorbing the quadratic cost. In all these tests the remaining
position errors O(η²) are negligible as η tends to zero for
the given n.

### Internal comparisons

The directions of all negative splits remain unchanged, since
the two common bars at Z,z determine their relative direction
even for very small B_i. The height at V relative to B in the
individual ByC frame is −c_V η e_i λ_i + O(λ_i²) < 0 for small
enough δ. The argument of [clear334 §4](clear334.md#4-steps-approaching-equality)
applies with these splits. In detail, the diagonal calculation
uses the I split and is independent of the Z split at this
order. Its right side is

    λ₁ − 𝒥(q_i) + 4√5 e_i λ_i/10000 + O(η²).

Both strict steps have 𝒥 > 3 and both ideals have 𝒥 = 0.
Thus 𝒥(q_i) > 3 λ₁/1.06033 + 3 Σ_{l<i} λ_l e_l. The last
term of the sum for i > 1 alone dominates the I correction
since σ_l < 5 and consecutive e's differ by at most a factor
of two. This puts j strictly below BNy. At V the BXU test
divided by ηλ_i is √5(2D+2H)−c_V e_i + O(δ e_i+η) > 0.
The X,U drops are positive and the remaining signs follow
as in clear334. This includes all 17 internal segment tests.

## 6. Across the change of step

As in [clear334 §5](clear334.md#5-comparing-two-layers-including-their-segments)
include the entire triangle Bxj on each disk for cross comparisons
only. There are 324 ordered pairs. We give the details of the
common tests since separation of consecutive layers alone would
not suffice.

Fix disks i < j. Set

    Δ = Σ_{i≤l<j} λ_l,            e = Σ_{i≤l<j} λ_l e_l / Δ.

We have Δ ≍ λ_j and e ≍ e_j by the last summand and (8).
For a matched pair under the retraction of rate334 §7, the
relative displacement divided by Δ up to O(η) is an average
with weights λ_l/Δ. The following rule specifies each summand.

* Start with the step velocity of the **retracted** label,
  including the actual d_l in the solve for W. Use the solves
  at M,W once each.
* Put u = 1 on step i and u = 0 on every following step.
  Set z₀ = B_i/λ_i on step i and zero on every following step.
  For the left label add its split column times u for A,V,j,
  or times z₀ for Z. For the right label subtract its column
  times u+σ_l−1 for A,V,j, or times z₀+d_l for Z. I has zero
  first-order split.

Indeed the weighted sums telescope to the two actual endpoint
splits. Exact retraction at zero inputs and analyticity give the
error estimate, since both endpoints have inputs O(Δ). On an
early step with u = 1 take the endpoints 0,e_l/10000 for z₀.
On a late step take 0,B. All readings are affine between these
choices. For each endpoint the summand is affine in e_l.

**257 strict pairs.** The [replay](power334.py) finds a single
strict functional per pair for all ideal summands just listed.
It includes the extra matches X,C and U,y by signed vertical
directions, with errors O(δ e_j+η) after normalization. With
no matches all nine corner differences are tested. Selection
may use floating point, with the resulting signs checked on
outward intervals and leveling exact by construction. The strict
signs persist for small e₀ and on leveling at the actual left
matches.

**17 weak pairs.** Use the axes of clear334 §5, adding CZW
against CWY with axis −n(CWY). The extra possible zero is W
against W, on this new pair and on CWY against itself at the
late ideal. It vanishes by row 7 of (4). On the AzM axis the
late Z to z tie now occurs at z₀ = B by row 3. In fact the
reading is g·Δ_z−κ z₀ on the summand, so it is nonnegative at
every allowed ideal endpoint. The early zero is unchanged.
The other zeros use the same identities as clear334, namely
rows 1,2,4,5 and zero early Z split. Every tied reading is
strictly positive at the corresponding strict endpoint. Hence
the averaged margins on matched steps are at least a positive
constant times e. As before add a sufficiently small multiple
of e times the secondary functional for unmatched vertices,
then level on the actual left matches.

**50 tilted pairs.** Use the same pairs, signs and table as
clear334 §5 with the parameter e of this section. In the
table use

    Y₀ = H* + e (Y_end−H*),      Y_end = H* + (e_min/e)(.83−H*).

Thus Y₀ = H is the actual reference lift and .83 ≤ Y_end ≤ .855.
The functional before leveling is the signed

    v + η (l₀ r + m₀ u_coord)

with table entries l₀,m₀. The unmatched tests and leveling
equalities use the reference heights of rate334 §7. The
only tests on matched labels away from B,Y read the v rate.
Their summands use no tilt coefficients at this order and are
checked separately for each step type. The added Z split is
absent from these tests.

At B,Y first set c_V = 0 in the readings divided by ηΔ.
The r,s,t entries are the same on both ideal steps, and
likewise on both strict steps. Thus the averaged horizontal
motion at B,Y and the drops are exactly the interpolation at
e, with drops d_B(e),42. The left split weight at V averages
to u₀ = λ_i/Δ ∈ [0,1]. The right weight is

    u₀ + Σ λ_l (σ_l−1) / Δ.

The sum uses i ≤ l < j. A right V occurs at a B match only
when the retracted right face is CBy or BNy. To see that
mixing the two rates is harmless, the averaged rise in this
formula lies between the early and late rises evaluated at
the **same e**. Indeed both ideal and strict late ratios
exceed the respective early ratios, so bounding every summand
by the corresponding early or late interpolation and averaging
gives this claim. It suffices to check the two step types at
e with u₀ = 0,1 since the readings are affine in these weights.

For both types and Y_end = .83,.855 the replay verifies all
table tests including 59 zero constant terms with strictly
positive derivatives in each run. The zeros follow exactly as
in rate334 §7, with the two B cancellations given by rows 4
and 6 together with the common ideal drop (row 6 alone fixes
the equality of the two drops). The readings have degree at
most two in e and are affine in Y_end. These checks therefore
give uniform margins at least of order e, using e_l on the
individual v summands before averaging.

Restoring the small c_V costs O(c_V e) on the B readings,
since λ_j e_j/Δ = O(e). The reference heights and leveling
coefficients have errors O(δ e_j+η) by (8), including the
bearing offset. The horizontal leveling rows are exactly the
ones of clear334. All margins persist by taking e₀ small, then
c_V small, then δ small, all absolute, and finally η sufficiently
small for each n. This proves disjointness of the entire stack.
Together with (8) it completes (1).

## 7. Replays and a finite example

    python3 -BS clear334.py
    python3 -BS power334.py
    python3 -BS powersample.py

The second script checks the constants, systems, strict steps
and all cross comparisons. The last gives a separate finite
example with **four early steps and three late ones**, choosing
the switch to exercise the late comparisons several times.
It uses η = 10⁻²⁰, e₀ = .04, c_V = .01, λ₈/η = 10⁻⁷,
sin(q)/η ≈ 85.80272619605807 and decimal approximations to
the ideal steps. With the 10⁻¹³⁰ sphere arithmetic and 10⁻⁷⁵
rounding enclosures of [ratesample](ratesample.py), all 1,224
internal and 9,072 cross comparisons pass. The distance between
different layers exceeds 10⁻⁵⁷ including the extra segments.
