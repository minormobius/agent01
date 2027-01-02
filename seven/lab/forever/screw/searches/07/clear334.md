# Seven 07 · The cost of keeping the 334 segments clear

Draft for independent review · [Interval proof](clear334.py) · [Four disks](clearsample.py)

**The exponential factor increases from 1.906864406133… to
2.028831547118… when the unit segments must stay clear.** It
already increases by the full amount if we forbid just one kind
of contact between successive disks. The proof turns the piercing
in [rate334 §8](rate334.md#8-consequences-and-the-extra-segment)
into a necessary *linear* inequality on every step.

## 1. Statement

Use [rate334 §1](rate334.md#1-statement-and-scope) with the same tolerance
η, template at π−q, 17 faces, common frame and unit distances.
For the clear version require also that each segment xj meets
its own disk only at its ends and misses every other disk and
segment. Let L_n^c be the limiting supremal q/η for n disks
as η decreases to zero. The limit exists by the argument of
[finite334 §1](finite334.md#1-statement). With L = 85.80272619599…
as there, for some absolute c,C > 0 and every n ≥ 2,

    c R^(−n)/n ≤ L_n^c − L ≤ C R^(−n),
    2.028831547118 < R < 2.028831547119.                                (1)

In particular (L_n^c−L)^(−1/n) tends to R. The ratio of the
clear gain to the distance-only gain has nth root tending to
1.906864406133… / R. A factor of n is still open in (1).

For the upper bound it suffices to order the disks from highest
to lowest on ByC and require only that the **interior** of xj
on each disk miss the **interior** of BxN on its immediate
successor, in addition to the original disk and distance
conditions. Use this weaker rule even just to bound a limsup.
The lower bound meets all the clear conditions.

## 2. A necessary comparison without filling the triangle

Pass to the first-order limit for fixed n as in
[rate334 §2](rate334.md#2-the-first-order-data). By finite334 the
clear leading gain is positive, so it suffices to consider
a limit G = lim q/η − L > 0. Every disk has negative opening,
with p = lim −α/η > 0. Use two successive disks, numbered 1
and 2 here. Let Δ_k denote the limiting displacement from the
first to the second at k divided by η. Write p,p' for their
opening parameters and use the eight step variables

    r,s,t,C,U,y,N,z

of [finite334 §3](finite334.md#3-eight-tests-on-successive-disks).
In particular Δ_B = [r,s,0] and Δ_Y = [r+3(t−s)/2,t,0], where
[r,u,v] stands for orthonormal components (r,hu,hv), h = √3/2.
All inequalities in this section concern the limiting variables.

The two vectors comparing the tips of x₁j₁ to those of x₂N₂ are

    J = lim (N₂−j₁)/η = Δ_N + [−6√5 p,0,0],       K = Δ_x.

Here we used [unit334 (3)](unit334.md#2-the-actual-frame-and-the-diagonal-calculation).
Use the numerical normals n of finite334. Put

    b₀ = −n(BxN) / √(2/3),       d₀ = −n(BUx) / √(2/3),
    −D₁ = b₀·J,       E = b₀·K,       A = r(J),       C₁ = r(K).

The notation r(vector) extracts its first component. We claim

    −D₁ ≥ 0.                                                            (2)

This is the corner comparison at j₁,N₂ one would use for Bxj
against BxN. There is no assumption that the rest of Bxj can
be added to the disk.

### The crossing test

The x corner of the actual BxN faces gives E ≥ 0. Suppose
D₁ > 0 and E > 0. Then clearance requires

    A E + C₁ D₁ ≤ 0.                                                     (3)

Indeed take the moving plane of B₂x₂N₂ with normal tending to b₀.
The signed distances up to a common normalization at j₁,x₁,
divided by η, tend to D₁,−E. The plane cuts j₁x₁ at a fraction
tending to D₁/(D₁+E) from j₁. At this fraction the point on N₂x₂
minus the point on j₁x₁, divided by η, tends to
(E J+D₁ K)/(D₁+E). In the limit the N to x direction has zero
first coordinate and B−N has first coordinate −1/2. Thus the
intersection's barycentric weight on B₂ divided by η tends to

    2(A E+C₁ D₁)/(D₁+E).

To see this even with the tilt of the actual edge, expand the
O(η) displacement in the independent B₂−N₂ and x₂−N₂ directions
and take the limit of the coefficients after division by η.
The other two barycentric weights tend to strictly positive
limits. A positive value would therefore pierce the interior,
proving (3).

### Why the crossing cannot escape past the edge

Set

    u = −s+t/2,       v = U/(2√2),       m = −N/(2√2).

All are nonnegative. Indeed s ≤ 0 by the B corner on BUx,
t ≥ 0 by the Y corner on CWY, and U ≥ 0, N ≤ 0 by the U and
j corners of finite334 (3). Use auxiliary coordinates (r,u_coord,
v_coord/(2√2)) with metric diag(1,3/4,6). In these coordinates
the two normal functionals b₀,d₀ have rows (1,1/2,1) and
(0,−1,1). The linearized bars give

    Δ_N = (r+3(s−t)/2, 2s−t, −m),
    Δ_x = (r+(s−t)/2+2v, 2s−t+4(v+2m)/3, (v−m)/3).

These formulas are checked on the five rational columns
r,s,t,v,m by [clear334.py](clear334.py). Substitute and use
the N corner on BxN and x corner on BUx to obtain

    b₀·Δ_N = r + 5s/2 − 2t − m = 6√5 p − D₁ ≥ 0,
    d₀·Δ_x = 2u − v − 3m ≥ 0,
    A+D₁ = u+m,                 E−C₁ = v+m−u,
    E = r + 3s/2 − t + 3v + m ≥ u + t/2 + 3v + 2m.                     (4)

Suppose D₁ > 0. We will show

    r ≤ 6√5 p,                  7u ≤ 6√5 p.                            (5)

If u = 0 then s = t = v = m = 0, and r = 6√5 p−D₁. This
includes the possibility E = 0. Otherwise E > 0 and (3) gives

    (u+m) E ≤ w D₁,            w = v+m−u.

Hence 0 < w ≤ u−2m by (4). In particular D₁ ≥ E. Since t ≤ 2u,

    E − r = −3u/2 − t/4 + 3w + 3u − 2m ≥ 0.

Moreover E ≥ 4u−m+3w by (4), whence

    D₁ ≥ (u+m)(4u−m)/w + 3(u+m) ≥ 7u + 2m.

This proves (5), including the case of equality in (3). Finally
the coarse front comparison in finite334 (3) gives

    3.86 p ≤ .081 r − s ≤ 6√5 (.081+1/7) p < 3.86 p.

This contradiction proves (2) on every step, with no tolerance
error left in the first-order limit. In particular no limiting
tangency or zero value of E was excluded by assumption.

## 3. Growth with the new row

Keep the notation of [rate334 §§2–4](rate334.md). In particular
B₀ = 294.51224432248…, D = 2.27274648675…, Q₀ = 12√10 D and
H* = .854433998773… is the positive root from the W ball. Use

    F = D(r+s/2) − H* s − Q₀(s+2√5 p).

Rate334 (6) gives F ≥ −O(τ_i)(p+p') on step i, with
τ_i = 1.54^((i−n)/2). The proof uses only the disk hypotheses.
Replace the fourth row of rate334 §4 by (2) on the **unit**
normal scale. The six rows f_j are now

    n(AMj)·Δ_M,    −hN,    n(AzM)·Δ_z,    −n(BxN)·J,    −n(CWY)·Δ_Y,    F.

Write T_k for the individual ball losses of rate334 §2 and
S = T_C + T_z + T_x + T_M. As there, solve for λ_j,d_A,d_U by
equating the coefficients of the eight step variables in

    S̃'−S̃ = Σ λ_j f_j + a p + b' p',         S̃ = S+d_A T_A+d_U T_U.      (6)

The interval replay certifies positive λ and gives in row order

    λ ≈ (.62833, 4.78706, .59216, 15.53690, 15.73935, .15934),
    d_A ≈ −.806043,    d_U ≈ −.147118,      −.807 < d_A,d_U < 0,
    162.30545 < a < 162.30546,             69.34929 < b' < 69.34930.

Define R exactly as (B₀+a)/(B₀−b'). These data use the same
certified optimizer cube and outward elimination as rate334.
They give the interval for R in (1).

**Starting the iteration takes two steps.** Take e_i = K₀ τ_i
with K₀ fixed large enough to absorb the error from F in (6).
For the step from i to i+1 put

    P_i = S̃_i + G + (e_i−b')p_i.

The sum of the six nonnegative losses plus G is at most B₀ p_i.
Thus, since e_i is increasing,

    P_{i+1} ≥ P_i + (a+b'−2e_i)p_i,
    −(.807 B₀+b')p_i ≤ P_i ≤ (B₀−b'+e_i)p_i.                           (7)

Retain the initial block where e_i ≤ 1. This drops only a fixed
number of final layers. On that block the increment is at least
229p_i. By rate334 (3) and the loss bound,

    (B₀−14.9)p₂ ≥ 137p₁,                 p₂ ≥ .48 p₁.

Consequently P₃ ≥ (229 × 1.48 − .807 B₀ − b')p₁ > 30p₁ ≥ 30G/B₀.
From here the growth factor in (7) is at least

    1 + (a+b'−2e_i)/(B₀−b'+e_i) = R − O(e_i).

As in rate334 §4 the e_i have bounded sum and the factors exceed
one, so multiplication loses only a fixed constant. The final
retained P is bounded, proving the upper bound in (1). Enlarge
the constant for the bounded range of shorter stacks.

## 4. Steps approaching equality

Use the linear solves of [rate334 §5](rate334.md#5-finding-an-attaining-step)
in exactly the same order. In step coordinates

    (r,s,t,C,X,U,y,N,z,p,p')

fix p = X = 1. Call the velocity difference from the bars at k
w_k, using the split coefficients p−p' at A,V,j and initially
zero at Z,I. Put

    𝒥 = 12√10 (y−U) − (N−y+C) + (479/2)(p'−p).

Set the six f_j in §3, v_A·w_A, v_U·w_U and 𝒥 to zero.
The system is nonsingular. Its solution w* is approximately

    (23.10617, −3.87591, 0, −43.83743, 1, 3.45810,
     −4.08287, 0, −22.60647, 1, 2.02883155).

Again the last entry is exactly R. The stationary identity
in rate334 §5 gives B₀(p'−1)−𝒥 for the sum of all six loss
increments on this step. Since the A,U increments vanish,
(6) gives B₀(p'−1) = a+b'p'. For a strict step w⁺ use the
following exact decimals.

    (23.36842, −3.91605, .01, −44.35724, 1, 3.50724,
     −4.15420, −.01, −22.89885, 1, 2.06033).

All f_j are positive on w⁺ and 𝒥(w⁺) > 3. On C,z,x,M,y both
steps have v_k·w_k < 0, and this is also true on A,U for w⁺.
For small ε > 0 take

    w = (1−ε)w* + ε w⁺,           σ = (1−ε)R + 2.06033 ε,
    H = (1−ε)H* + .83 ε,         d_B = (1−ε)Q₀(s*+2√5) + 50 ε.

Here σ is the last entry of w, s* the second entry of w*.
The equality F = 0 at w* fixes the initial value of d_B at
51.42170022916… .

### Fitting the layers

Use the construction of [rate334 §6](rate334.md#6-fitting-the-layers)
with these data. Specifically, set ε = ε₀/n with ε₀ an absolute
small constant. Take δ > 0 sufficiently small independently of n,
then η sufficiently small for the given n. Use

    λ_i = δηε σ^(i−n),           S_i = Σ_{k<i} λ_k,
    q = Lη + λ₁,                 q_i = λ₁/(2.06033−1) w⁺ + S_i w.

The vector q_i has last entry minus penultimate entry λ_i. Write
r_i,s_i,t_i for its first three entries. Before the common rigid
motion prescribe [r_i,s_i,−η d_B S_i] at B. At Y prescribe the
u and v changes t_i and Hη−42η S_i and solve on B. Use the
remaining entries in the vertex table of rate334 §6 unchanged,
including the X height (H−D)η+X_i and the splits at Z,I,V.
The solve on A,V,x at j keeps |x−j| = 1 exactly.

Here are the checks needed to transfer the estimates in that
section. The slack at W is of order ε by the same simple root,
so the O(δε) changes in normalized velocities fit there. The
unused balls B,V,N,j,X,Y still have fixed slack. The inward
products on the other labels have magnitude at least a constant
times ελ_i, by the signs above and λ_i = λ₁+(σ−1)S_i. As before,
Z has an O(ελ_i/10000) correction to the strict z step and I
moves with C to first order. The quadratic costs O(λ_i²) in
squared distance are absorbed by the ηελ_i gains for small δ.

The negative splits have the same directions as in rate334.
In particular the height change at V relative to B in the
ByC frame is −εηλ_i/100 + O(λ_i²). For the back comparison
at j we have

    4e/(√2 α) = λ₁ − 𝒥(q_i) + 4√5 ελ_i/10000 + O(η²),
    𝒥(q_i) > 3λ₁/(2.06033−1) + 3ε S_i.

Thus the first expression is negative for small η. The drops
of X,U have positive sizes D−H,D in units of η up to O(δε+η),
and V stays above BXU with sign given by
√5(2D+2H)−ε/100 + O(δε+η). These are all the sign conditions
for the five plane comparisons in rate334 §6. The 131 strict
internal face comparisons **and the 17 segment comparisons** of
[below334 §4](below334.md#4-embedding-for-both-signs) apply by
the limiting directions alone. Hence xj clears its own disk
except for its ends.

## 5. Comparing two layers including their segments

For cross comparisons only, add the entire triangle Bxj on each
side. This gives 324 ordered pairs. Write i < j for the layers,

    Δ = S_j−S_i,         u = λ_i/Δ ∈ (0,1],        λ_j/Δ = u+σ−1.

Use [rate334 §7](rate334.md#7-all-cross-comparisons) with d_Y = 42.
In particular at a retraction match the displacement from left
to right divided by Δ is the step velocity on the retracted
label plus the right split minus the left split, up to O(η).
The factors for the split columns are −(u+σ−1) and −u, with
an extra ε/10000 at Z and zero first-order split at I. Apply
these corrections only at A,Z,I,V,j. The solves at M and W
already include their moving centers. Each test is affine in u,
so a common functional at 0 and 1 suffices.

**258 strict pairs.** The replay certifies strict supports at
ε = 0, including the near matches X,C and U,y by their vertical
drops. The supports persist for small ε after leveling on the
actual left matches.

**16 pairs with weak signs.** Use the following axes, positive
to the right, with the limiting zeros in the last column.

    left                         right            axis          zeros
    ACz AIZ AZC AzM Cyz           AzM             n(AzM)         zz Zz
    BCY CWY                       CWY             −n(CWY)        YY
    AzM AMj                       AMj             n(AMj)         MM
    AMj                           AjV BNy BxN Bxj (0,0,−1)       jN jj
    BYX                           CWY             (0,1,1)        YY
    Bxj                           BNy BxN         −n(BxN)        jN at u=1

The first five rows use the same identities as in rate334 §7,
in particular t = N = 0 at w*. On the last row at u = 1
the jN reading is exactly f₄ of §3. At u = 0 it is strictly
positive because the negative term −6√5 p in J is absent.
Every zero has positive derivative in ε at the indicated
endpoint or endpoints. The replay checks this by taking half
the difference at 1 and −1, exact for these quadratic readings.
It also certifies a secondary functional level on the matches
and strict at all unmatched corners whenever needed. Add ε
times a sufficiently small positive multiple of this functional
before leveling, as in rate334 §7.

**50 tilted pairs.** Use the same table and signs as in rate334
§7. The extra pairs AjV and BNy against Bxj use the retraction
of Bxj to BxN. At a matched j the first-order v rate is that of
N. For AVI against Bxj use the AVI against BxN test, since j is
unmatched and its leading height is Q₀ just as for N. Thus the
horizontal leveling rows keep the same rank. At B and Y use
the exact drops d_B and 42 in the readings divided by ηΔ.

Counting both endpoints on matched tests, there are 59 zero
constant terms. The replay verifies these by affine substitution
in D,H*,Q₀ for flat ties, by N = 0 for vertical ties at j,N,
and by the two equal values of d_B at ε = 0 from F = 0 for the
ties at B. All have strictly positive derivatives. The other
readings are strictly positive at zero. The errors in normalized
drops and in the tilt coefficients after leveling are O(δε+η)
as before. They are dominated by the margins of order ε.

This proves separation for every pair of layers. We obtain

    q/η − L = δε σ^(1−n) ≥ c R^(−n)/n

since ε = ε₀/n and σ/R = 1+O(1/n). This finishes (1).

## 6. Replays

Run each script with assertions enabled.

    python3 -BS rate334.py
    python3 -BS clear334.py
    python3 -BS clearsample.py

The first checks the shared W calculation and the distance-only
comparison. The second verifies the rational identities in §2,
the dual and primal systems on the 10⁻⁵⁰ outward grid and the
324 comparisons above. Strict supports are checked by intervals
even when selected numerically.

The last uses four disks at η = 10⁻¹⁷, sin(q)/η = 85.80272621,
the same inputs at which [ratesample.py](ratesample.py) finds
three piercings. Take ε = .01, λ₄ = 10⁻⁷ η and the displayed
script's decimal approximations giving σ ≈ 2.029146531647522.
The sphere solves use a 10⁻¹³⁰ grid and separation uses the
10⁻⁷⁵ rounding enclosures of ratesample. The 612 internal and
1,944 cross comparisons pass, with distance between different
layers greater than 10⁻⁴⁶ even including the segments.
