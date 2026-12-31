# Seven 07 · The largest individual gap and the whole sequence

31 December 2026 · Draft for independent review · [Replay](crest.py) · [Frequency of large gaps](cadence.md)

Fix the displacement ratio at its optimum Q. A single step of
a geometric stack can beat the best average. To do so it must
leave less space for later steps. The exact restriction is a
weighted sum of future gaps, with geometrically decreasing
weights. It is also sufficient up to errors tending to zero.

## 1. Result

Use [clocklimit §1](clocklimit.md#1-scope-and-answer). Take Base
and A with any proper subset of D, the selected neighborhoods
of [ratio](ratio.md), fixed r_U(0) < r ≤ −.365 and w = f(r)−δ
for sufficiently small δ > 0 depending on r. This is the free
branch. For either d₀ ≥ σ, σ = 0,1, take the optimal Q from
[optimum](optimum.md). On a single C¹ motion measure s by the
actual outward displacement of A along X_A. Use times s_j = s₀ Qʲ
for j ≥ 0, with embedded copies and pairwise disjoint images.
Let

    g_j = dist(K(s_j), K(s_{j+1}))/s_j²,     q = Q².

Write Gσ for the sharp average in clocklimit. Two positive
coefficients a,β from §2 depend only on the selected geometry.
Put

    ρ = qa,     θ = qβ,     λ = θ/(1−ρ),     Pσ = (1+λ) Gσ.

Here ρ,λ are small and positive. The geometry, Q and the
three weights are the same for both opening classes.

**Sequence theorem.** A bounded nonnegative sequence u_j is
realizable as g_j = u_j+o(1) if and only if

    u_j + θ Σ_{k≥1} ρ^(k−1) u_{j+k} ≤ Pσ + o(1).                         (1)

Every actual sequence is bounded. One can realize every allowed
sequence on a motion with Lipschitz first derivative. The
approximation is additive, including at target zeros. Every
actual pair has strictly positive distance.

In particular the **maximum limsup** of individual gaps is Pσ.
To attain it, prescribe Pσ at the squares and zero elsewhere.
The weighted tail at successive squares tends to zero. At the
other indices it is at most λ Pσ. Conversely, along any indices
where g_j approaches Pσ, every fixed positive lag has gap
tending to zero. The larger isolated-pair coefficient C_* of
[edgegap](edgegap.md) remains out of reach in a full stack.

The largest increment over the average is of order δ². At
r = −.372359 the expansions are

    Pσ/Gσ = 1 + (71.6683813050…) δ² + O(δ³),
    P₀−G₀ =     (83.5380888950…) δ² + O(δ³),
    P₁−G₁ =     (71.8244923082…) δ² + O(δ³).

The leading relative increment increases with r. See §7 for
the enclosures. [Cadence](cadence.md) gives the sharp peak
under a minimum gap or a prescribed frequency, including a
construction keeping the sharp mean while reaching Pσ.
[Unitstep](unitstep.md) extends the sequence and frequency
results to the active arc for σ = 1.

## 2. Two rows from the inverse

Use the signs, normals, first derivatives Y and corner terms
T_i,T_Z of clocklimit §§2–3, at the **current** Q. We first
allow any velocities permitted there. In particular d₀−σ
and the three excesses s_S,s_I,s_V are nonnegative. The
thirteen inverse velocities and the limiting geometry are
already fixed by optimality of Q.

Number the inputs as in [peak (2)](peak.md#2-a-linear-test-on-all-secants).
Use 0 for the ARTT output throughout this note. The literal
index set I is

    index    0     1     2     3     5     6     7     8    11    12    13
    corner ARTT  UOAU  UOAO  UOAA  UPOP  BGFB  BGFF  CLVC  AORA  AORR  ATJJ.

For a second-order vector W satisfying clocklimit (3) put

    x_i = n_f·W_v + T_i        for the corner fv indexed by i in I,
    z   = H·W_Z + T_Z,         y = q₂ ≥ 0,        h = √3/2.

Here z names the shifted fourth input, separate from the link
coordinate, which is fixed at zero. Subscripts on x refer to
corners until a time index is added. The strain in slot 10 is
given by the chord in clocklimit (3). Slot 9 is y.

The ARTT row and the H product at C have the form

    Σ_{i∈I} c_i x_i + c₄ z + c₉ y = F,
    H·W_C = B + Σ_{i∈I} α_i x_i + γ z.                                (2)

These equations give a direct way to compute the constants.
Set c₀ = 1, α₀ = 0. For input i use the homogeneous column
V of peak.inverse with that input one, all others including
the time normalization zero. Then c_i = −n_ART·V_T and
α_i = H·V_C, with γ = α₄. Slot 9 does not affect C. To
obtain F,B solve the inhomogeneous bars by hingeclock.quadratic
with x_i = 0 for i ≠ 0 and z = y = 0. Read x₀ and H·W_C.
Both constants are affine in the four first-rate freedoms
above by clocklimit §4.

Define

    D = c₄ + Σ_{i∈I} c_i,          m = α₁/c₁,
    b_i = α_i−m c_i,               E = Σ_{i∈I} b_i,
    a = γ−c₄m,                     β = c₄(a−1+E)/D.                     (3)

The decisive signs are

    c_i > 0,     m < 0,     γ < 0,     a > 1,     −1−c₄m > 0,
    b₁ = 0,      b_i > 0 for i ∈ I other than 1.

They follow from §7 and continuity. Thus UOAU uniquely
minimizes α_i/c_i. This is the corner that will absorb any
unused part of the bound.

## 3. Necessity

For the actual motion use W(j) = (X−s_j Y−X(s_j))/s_j² in
the thirteen slots. By clocklimit §5 these vectors and the
gaps are bounded even for C¹ motions. Equations (2) hold
up to o(1). In this section omit additive o(1) terms in
each equality or inequality, and write a prime for the next
index. With w_j = h g_j (distinct from the template w), the
projection inequalities of clocklimit §5 are

    x_i ≥ w_j + q x_i′,        z ≥ w_j + q H·W_C′,        y ≥ 0.        (4)

Indeed adding T_i absorbs the term (1−Q)T_i(Q) in the
literal comparison because (1−q)T_i = (1−Q)T_i(Q).
For the mixed Z,C comparison the entire T_Z is on the
first side. AJGA can be dropped for the upper bound.

Use the first equation of (2) in the second to get

    H·W_C = U + a z + Σ b_i x_i − m c₉ y,          U = B+mF.

Shift the fourth input by a constant,

    z_* = qU/(1−qa),     v = z−z_*,     K = F−c₄ z_*.

Then the equations we need are

    Σ c_i x_i + c₄ v + c₉ y = K,
    v ≥ w_j + q (a v′ + Σ b_i x_i′ − m c₉ y′).                          (5)

All unqualified sums over i are on I. Set t = (a−1)v + Σ b_i x_i.
Taking this combination of the inequalities gives

    t ≥ (a−1+E) w_j + ρ t′.                                             (6)

The discarded y′ contribution is nonnegative. Now take the
combination with weights c_i,c₄ and use the budget at both
indices. It gives

    D w_j + q c₄ t′ + c₉ y + q(−1−c₄m)c₉ y′ ≤ (1−q)K.                   (7)

In particular the y′ coefficient has the favorable sign.
Iterate (6) in (7), dropping both y costs. Boundedness and
0 < ρ < 1 kill the terminal term. The total effect of all
omitted errors tends to zero since it is bounded by a fixed
multiple of their tail supremum. We obtain

    g_j + θ Σ_{k≥1} ρ^(k−1) g_{j+k} ≤ (1−q)K/(hD) + o(1).               (8)

K is maximized with d₀ = σ and all three excesses zero.
Indeed it is affine, and at δ = 0 it equals F, whose four
slopes are strictly negative by clocklimit §4. They stay
negative for small δ. This argument requires no uniform
bound on the four rates.

For these maximizing rates use the constant solution of
clocklimit §4. Here y vanishes and every inequality (4)
is an equality with g_j = Gσ. All steps through (8) are
equalities too. Consequently

    (1−q)K/(hD) = (1+λ)Gσ = Pσ                                         (9)

at those rates. This proves necessity and gives a second
formula for Pσ.

## 4. Inverting the inequality

First take a nonnegative target u_j satisfying (1) with no
error. Use the maximizing first rates and write w_j = h u_j.
We prescribe the following bounded sequences with y = 0,

    p_j = Σ_{n≥0} qⁿ w_{j+n},
    x_i = p_j                       for i ∈ I except 1,
    v_j = w_j + ρ v_{j+1} + q E p_{j+1},
    x₁ = (K − c₄ v_j − (D−c₄−c₁)p_j)/c₁.                              (10)

The v recurrence has a unique bounded solution by summing
forward. Take z = z_*+v. These prescriptions determine W(j)
by clocklimit (3), with ARTT correct by (2).

All of (4) hold with equality except possibly at UOAU.
In particular the fourth comparison is exact since b₁ = 0.
Equation (6) is also exact. Substitution in the budget gives

    c₁ (x₁−q x₁′−w_j) =
        hD (Pσ − u_j − θ Σ_{k≥1} ρ^(k−1) u_{j+k}).

This proves the last inequality. Thus the scalar restriction
accounts for all unused freedom needed in the inverse.

AJGA also has enough room. Its shifted product is an affine
function J(p_j) of p_j alone, since W_A uses only slots 3
and 11 and the fixed clock. The slope is j₃+j₁₁ < 0 from
peak (3). Uniformly for 0 ≤ p ≤ hPσ/(1−q) = K/D we have
J(p) > p by a fixed margin. At δ = 0 the upper endpoint is
F/D and this is the strict AJGA test of clocklimit, repeated
in §7. In particular J(p_j)−q J(p_{j+1}) exceeds w_j for
small q. This proves all adjacent product inequalities.

## 5. Small positive margins

We reduce the general target in (1) to an exact one with
a slowly vanishing lower bound. All operations change the
target by o(1).

First erase a finite prefix so that the other terms are
at most 2Pσ. This is possible by (1) and positivity. With
λ < 1/8 the future contribution alone is at most 2λPσ.
At each index subtract the positive part of its current
excess over Pσ, computed simultaneously using the erased
sequence. The subtraction is possible even at small entries,
since the future contribution is less than Pσ. Decreasing
future terms can only help. Call the result u, so 0 ≤ u ≤ Pσ
and (1) holds exactly.

Next take ε_j = 2^(−j−1) and replace u_j by

    (1−ε_j)u_j + ε_j Pσ/4.

The left side of (1) is now at most

    (1−ε_j) Pσ + ε_j λ Pσ + ε_j (1+λ) Pσ/4 ≤ Pσ.

This follows by first using the common multiplier 1−ε_j,
then allowing for the smaller reductions at later indices.
Thus (10) still applies and w_j ≥ h Pσ ε_j/4. In particular
s_j/w_j can be made uniformly small by decreasing s₀, since
Q < 1/2. Below, u denotes this modified target.

## 6. One motion for the whole sequence

### Interpolation and the displacement coordinate

Use the exact bar construction of clocklimit §6. Fix the
optimizing first velocities. Keep its cubic source openings
and its D rotation. Let W⁰ be the initial analytic quadratic
coefficient in the thirteen slots. Each V_j = W(j)−W⁰
solves the homogeneous inverse equations with zero time,
gap and strain inputs, by (3) of clocklimit. These fields
form a bounded sequence.

In an auxiliary time s interpolate V_j between the nodes
s_j in the variable log(s/s₀)/log Q, using a smooth convex
interpolation constant near each endpoint. The resulting
V(s) has V, sV′, s²V″ bounded. Use the analytic family of
endpoint §2 with velocity perturbation sV(s). At each point
the thirteen positions have expansion

    X − sY − s² (W⁰+V(s)) + O(s³).

The expansion is uniform since the coefficients range over
a compact set. Choose the three auxiliary quadratic rotations
at S,I,V as in clocklimit §6. The three products M·W_S,
H·W_I and L·W_V there can be made sufficiently large uniformly
over the interpolated data, taking S first. None affects (10).

As in clocklimit §7, the position map before substitution
has form X+s A(s,v) with A analytic and v = sV(s). Its second
derivative is uniformly bounded on the punctured interval,
since
v′ = O(1) and v″ = O(1/s). The first derivative extends
continuously, hence is Lipschitz. The actual displacement is
s+O(s³) with derivative tending to one. Invert it to use
exact displacement as time. One may extend the interpolation
constantly just above the first node. At each measured s_j
the displayed expansion still uses V_j to order two, since
a time change O(s³) changes V by O(s²). All bars and the
leading cubic differences from current sources are preserved.

### Distances and nonconsecutive pairs

We give the comparison details for varying W. Use precisely
the same supports as in clocklimit §6. Their strict first-order
tests persist with uniform errors for bounded W, including
the mixed edge tests whose normals to first order use only
Y. Within one copy the cubic source differences have their
original directions. The four UZP comparisons there still
use the large H·W_I against P, chosen uniformly. This proves
embedding throughout the small positive interval.

For nodes j and j+k, k ≥ 1, let b = Qᵏ. On a literal support
the product between matched tips, divided by s_j², is

    x_i(j) − b² x_i(j+k)
        + (1−b²) [ T_i(b)/(1+b) − T_i(Q)/(1+Q) ] + O(s_j).             (11)

Indeed the only change from clocklimit (7) is using the
later W at the second tip. The bracket is nonnegative by the
ray signs there. Iterating (4) bounds the first difference
below by Σ_{l=0}^{k−1} qˡ w_{j+l} ≥ w_j. The AJGA inequality
from §4 iterates the same way. On the sum of the two normals
at AO one adds both bounds, with length at most 2h.

For the first ZP and second CD plane the comparison at
k = 1 gives w_j+O(s_j) after division by s_j², by the
recurrence for v in (10) and the equality in (5). For k ≥ 2
the positive linear product has coefficient at least
(Q−Q²) H·Y_C. This dominates all bounded quadratic errors
at fixed Q. At S against B and V against F the corresponding
linear coefficients are at least (Q−Q²) M·Y_B and
(Q−Q²) L·Y_F for k ≥ 2. At k = 1 the large quadratic
products chosen above dominate all later corrections there.

The other split comparisons have the signs of clocklimit
§6. In particular a cubic follower of B or C changes (11)
by O(s_j) after scaling. The shifts at I against UPOP,
at S against BGFB, at V against BGFF and at Z against
reversed CLVC give a positive multiple of b s_j before
scaling, with errors O(b s_j²) uniformly in k. D against
UOAU is favorable up to cubic error. The D products from
CDI and the right path keep strict linear margins at fixed r.

All these supports therefore give distance at least
u_j s_j²−O(s_j³) by convexity and the normal lengths h+O(s_j).
By §5, choose s₀ small enough that this is always positive.
For k = 1, equality to leading order follows at **A on UOA**.
Its x₃ is p_j, so the first difference in (11) is w_j.
A common projection near A in the two UOA faces gives
the matching upper estimate, since the UOA normal derivative
vanishes. The projection can move O(s_j) into the faces
with cost O(s_j³). Thus g_j = u_j+O(s_j) for the modified
sequence, which proves the claimed o(1) result for the
original sequence. The construction works with both auxiliary
paths and restricts to every stated D deletion.

## 7. Coefficients and replay

    python3 -BS crest.py

The replay takes the same 26 free root enclosures as
[clocklimit.py](clocklimit.py), including the free continuation
at the old U join. At δ = 0 it computes c_i, α_i directly
from each homogeneous column and tests every strict sign in
§2. The identity α₉ = 0 follows also from the order of the
inverse. It checks Pσ < 1.22 and the strict AJGA surplus at
F/D for both rates at δ = 0. Thus Pσ < C_* for sufficiently
small positive δ by edgegap §6. Strict signs extend by
continuity. The formulae defining the weights use the actual
geometry at positive δ.

At δ = 0 the bounds over the whole arc are

    2.04 < a < 2.18,            1.25 < β < 1.37.

At r = −.372359 the following are lower endpoints of open
enclosures of width 10⁻¹⁰, also at δ = 0.

| Quantity | Lower endpoint |
| --- | ---: |
| m | −.0209565589 |
| γ | −.7769797617 |
| a | 2.1263122034 |
| β | 1.3230081758 |
| βΛ² | 71.6683813050 |
| G₀ βΛ² | 83.5380888950 |
| G₁ βΛ² | 71.8244923082 |

Here Gσ in the table is its limiting value and Λ is from
ratio (2), common to both classes on this branch. Since
Q = Λδ+O(δ²), λ = β(r,0)Λ²δ²+O(δ³), proving the expansions
in §1. The three functions a,β,βΛ² at δ = 0 have strictly
positive derivatives along the free arc. To verify this,
use ratio.tangent and propagate the value and derivative
through columns 1,4 and the sum of the input columns for I
and 4. If the last solve gives total weight D−1 and total
H product R, then β = c₄((R−1)/D−m). For Λ use
−S_w/(c₄ H·Y_C) as in ratio, with the mixed derivative
in directions w and the tangent from uzp.rows. The replay
uses integer polynomial enclosures throughout. Its finite
period checks are explained in [cadence](cadence.md).
