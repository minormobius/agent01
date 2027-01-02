# Seven 07 · Every finite 334 stack can beat the large-stack threshold

Draft for independent review · [Replay](finite334.py) · [Previous bounds](unit334.md)

**Yes, two disks can beat L. So can every fixed finite number.**
The gain in the leading coefficient decays exponentially in the
number of disks. The lower bound uses successively larger negative
openings. For the upper bound, keep track of how much room is lost
in just four vertex balls. The loss must grow down the stack, even
when consecutive openings are unrelated.

## 1. Statement

Use [unit334 §1](unit334.md#1-results). The 17 faces have the links

    B    C Y X U x N y
    C    A Z W Y B y z
    A    V I Z C z M j.

Each disk is embedded with all its bars unit, including |x−j| = 1.
Each label is within Euclidean distance η of the template at bearing
π−q, in one common frame. Write q_n(η) for the supremum of small
q ≥ 0 allowing n disjoint disks. Put L = 85.80272619599…
as defined by the six balls of [unit334 §4](unit334.md#4-two-optimizations-in-vertex-balls).
There are absolute c,K > 0 such that for every n ≥ 2 and sufficiently
small η,

    c / 2.1^(n−1) − Kη  ≤  q_n(η)/η − L  ≤  76 / 1.54^(n−1) + Kη.      (1)

The upper bound needs only the distance constraint on xj. In the
lower bound all extra segments are clear except at their own ends.
The constants 1.54 and 2.1 leave the exponential rate open.

For each fixed n the coefficient L_n = lim q_n(η)/η exists. In
fact use sin q in a small fixed interval at zero. The moving
template is semialgebraic in this parameter, including the chosen
branch at M. The bar, tolerance and intersection tests are
semialgebraic too, using quantified barycentric coordinates for
the closed simplices. Thus the supremal sin q divided by η is a
bounded semialgebraic function of η, so has a one-sided limit
by semialgebraic monotonicity. Replacing sin q by q costs O(η²)
in this quotient by unit334 §2. The argument also works with
clear extra segments, without asserting equality of the two
fixed-n coefficients.

In particular, prescribe q = (L+g)η with g positive and small.
If η/g is sufficiently small, the maximum count is

    Θ(1 + log(1/g)).

Indeed the construction takes every such q up to its stated lower
bound, and the right side of (1) applies with Kη ≤ g/2. These are
local results about the specified template.

## 2. The loss on one disk

Use scaled coordinates (r,u,v) as in [slide334 §1](slide334.md#1-an-exact-template-and-two-openings),
and [r,u,v] for the orthonormal components (r,hu,hv), h = √3/2.
Cross products below are the usual numerical cross products of
these triples, with signs specified explicitly. As in unit334,
α is the v component of A−y in the individual frame fixing B,y,C.
Write

    G = q/η − L,           p = −α/η,             l = 9h.

It suffices to take G > K₀η for a sufficiently large absolute K₀.
Then q = O(η) and every disk has p > 0 by unit334 §§2–4. Moreover
p ≤ 2/l + O(η) by |A−y| ≤ 2η and unit334 (3).

Let vₖ, μₖ be the optimal velocities and positive multipliers for
L. Write uₖ for the actual displacement from the moving template
divided by η, in the original common frame. Retain the loss

    S = Σ over C,z,x,M of 2 μₖ (1 − vₖ·uₖ) ≥ 0.

Every summand is nonnegative since |vₖ| = 1 and |uₖ| ≤ 1. Then

    S + G ≤ B₀ p + O(η),             B₀ = 294.51224432248… .            (2)

In fact take the six labels C,A,U,z,x,M, using the y multiplier
and velocity for A. By unit334 (7) the sum of the six scalar products
weighted by 2μ is 12√10 D₀ − b − (m+a)p + O(η), with m,a as in
unit334 §4. The sum of the weights is L. Subtract, use unit334 (5)
and discard the two nonnegative losses at A,U. This gives (2)
with B₀ = 479/2 + m + a.

## 3. Eight tests on successive disks

Number the disks from highest to lowest on ByC. Take two in this
order and denote normalized differences uₖ₂−uₖ₁ by Δₖ. All the
following first-order formulas have additive error O(η) uniform
in the disks, even if their differences are much smaller than 1.

Use [pair334 §§2,5](pair334.md#5-from-order-to-contact) and the
order convention of [bearing334 §3](bearing334.md#3-why-the-lower-end-also-pays).
Both AVI and ByC on the first disk lie above both on the second.
The same holds for AjV and BNy at the back, where the transverse
order reverses around the hinge and the radial direction reverses
as well. In particular the v orders at front and back agree.
For an ordered face f = ijk write

    n(f) = (Pⱼ−Pᵢ) × (Pₖ−Pᵢ) / h

at the flat template in orthonormal components. The directions
toward the second disk for corresponding faces are

    +n     AVI AjV AMj AzM
    −n     ByC BNy BCY BYX BXU BUx BxN CWY.

For clarity, n(AVI) and −n(ByC) point down. From AjV continue
over the open edges Aj and AM. The B signs use the coherent
comparisons of [middle334 §2](middle334.md#2-a-strict-product-at-c)
and [flat334 §§2–3](flat334.md#2-the-central-order-and-a-strict-sign).
CWY continues from BCY across the open CY. The order assertions
are uniform by passage to the common labelled limit, as in
bearing334 §3. At a matched corner the indicated normal product
is nonnegative up to O(η). To see this, move O(η) from the limiting
corner toward the centroid to read both graphs. Their slopes
over the flat face are O(η), giving O(η²) error before division.

BCY and BYX have opposite v orders. Hence Δ_B and Δ_Y have
v components O(η). Use eight scalar variables r,s,t,C,U,y,N,z
where the last five are v components of the corresponding Δ,
and the first three give, by the BY bar,

    Δ_B = [r,s,0],              Δ_Y = [r + 3(t−s)/2,t,0].

To recover the needed Δ, solve linearized bars as in unit334 §4,

    C on BY,   X on BY,   U on BX,   y on BC,   N on By,
    z on Cy,   x on BUN,             M on Azj.

The v coordinate at X is immaterial since BX and UX are horizontal
in the limit. For the last solve use

    Δ_A = Δ_y + (p₁−p₂)[−3√5,−2√5,1],
    Δ_j = Δ_N + (p₁−p₂)[−6√5,0,0].

These follow from unit334 (3). The rotation to the original frame
affects the normalized splits by O(η).

Here are eight linear forms Rᵢ, each ≥ −O(η).

    n(AMj)·Δ_M         −h(y+p₁)          −hN          n(AzM)·Δ_z
    hU                 −n(CWY)·Δ_C       −n(CWY)·Δ_Y
    .081 r − s − 3.86 p₁.                                                (3)

The first seven come respectively from AMj, AVI₁ against ByC₂
at A₁,y₂, AjV at j, AzM, BXU and twice CWY. The eighth uses the
small but positive slope of the back face toward N.

### The near-B test

In this paragraph take actual v coordinates in the original frame.
Put P = √5 p₁. The B products on BUx and BxN give

    s ≤ O(η),                  r + s/2 ≥ −O(η).

Match horizontal projections on the indicated triangles using
fractions η times the listed coefficients. Errors O(η²) in the
projection, including any negative parts O(η²) in the fractions,
cost O(η³) in v. Indeed each comparison uses two triangles tending
to the same horizontal triangle. Move the projected points O(η²)
toward its centroid to obtain a common projection in both interiors.
Every slope is O(η).

* BYX₁ is below BYX₂. Use B₁ to X₁ with coefficient r+s/2 and
  B₂ to Y₂ with r−s/2. The two v increments per unit fraction
  have absolute values ≤ 2η/h. Consequently

      (v(B₂)−v(B₁))/η² ≥ −4r/h − O(η).

* AVI₁ is below ByC₁ since the opening is negative. Use V₁ to I₁
  with 2P and B₁ to y₁ with 4P. Indeed V₁−B₁ has horizontal
  components η(3P,−2P)+O(η²) in scaled coordinates. Also
  v(V₁)−v(B₁) = O(η²) by unit334 (3) and the negative sign.
  Thus the upper bound for the difference after division by η²
  comes from (4P v(y₁)−2P v(B₁)−2P v(I₁))/η, giving

      (v(V₁)−v(B₁))/η² ≤ 8P/h + O(η).

* Let W = s+2P. If W ≥ 0, compare AjV₁ above BNy₂. Use V₁ to A₁
  with max(J,0), B₂ to N₂ with W and B₂ to y₂ with max(−J,0),
  where J = r−3P+W/2. Indeed the ray from B to N has horizontal
  components (1/2,−1). The N increment includes sin q in addition
  to the two label errors. Thus

      W q/η ≤ (v(V₁)−v(B₂))/η² + 2(|J|+W)/h + O(η).

Here W ≤ 2P+O(η), |J| ≤ r+4P+O(η). Combining gives
85.8 W ≤ (6r+20P)/h + O(η), also true for W < 0. Rounding outwards
using r ≥ −O(η) gives the last row of (3).

## 4. Growth of the loss

Eliminate the eight scalar variables in §3. The resulting identity is

    S₂−S₁ = Σ λᵢ Rᵢ + a₁ p₁ + a₂ p₂ + O(η),
    all λᵢ > 0,                a₁ > 137,         a₂ > 14.9.              (4)

For reproducibility the multipliers in row order are approximately

    3.98320  8.81341  3.68089  3.75391  5.61963  31.82702  18.85674  37.43397.

The [replay](finite334.py) forms the columns of (3) and
−Σ 2μₖ vₖ·Δₖ on the four retained labels. It solves the transposed
eight by eight system by interval elimination with nonzero pivots,
then evaluates the two remaining coefficients by subtraction. It
uses the first certified cube of radius 10⁻¹¹ in unit334 §4 and
outward intervals on the 10⁻⁵⁰ grid. No rounded multiplier enters
a sign test.

Apply (2) to both terms on the right of
S₂−S₁ ≥ 137p₁+14.9p₂−O(η). With G' = G−Kη and K sufficiently
large to absorb both errors, this gives

    (294.52−14.9)(S₂+G') ≥ (294.52+137)(S₁+G').

Assume G' positive. The ratio exceeds 1.54. Iterating from
S₁+G' ≥ G' to S_n+G' ≤ 76 by (2) proves the upper bound of (1).
The uniform error was absorbed **before** iteration.

## 5. An increasing sequence of openings

Start from the exact L optimizer of unit334 §4, with parameters
T,Ω,D₀,b,f. Fix large constants K₁,K₂ and a small constant δ > 0.
Take

    ρ = η − K₁η²,       t = D₀ρ/4,        λᵢ = δη (2.1)^(i−n),
    q = Lρ + ξ − K₂η²,                   0 ≤ ξ ≤ λ₁.                  (5)

It suffices to use ξ = λ₁ for (1). We specify each disk at λ = λᵢ
before applying the common translation ρT and rotation by normalized
quaternion (1,ρΩ/2). Start at the template for q. Put a = −1.1λ.
The following are changes in scaled coordinates.

    B      (24.90,−4.53,−18.675t) λ
    Y      u change .01λ, same v as B, solve r on B near −1

    label    v change                         unit centers
      C      −47.095λ                              BY
      X      −3t + λ                               BY
      U      −4t + 3.655λ                          BX
      y      −4.326λ                               BC
      N      bρ − .01λ                             By
      x      free                                  BUN
      z      fρ − 24.222λ                          Cy
      A      as y plus a                           Cz
      Z      as z plus a/100                       CA
      I      as C plus λa/100                      AZ
      V      as B plus ta                          AI
      j      free                                  AVx
      M      free                                  Azj
      W      free                                  CZY

Choose all solves near the flat solution. The last bar at j is
included directly. The horizontal minors and the triple
determinants needed for these successive solves are nonzero by
[slide334 §1](slide334.md#1-an-exact-template-and-two-openings)
and [split334 (4)](split334.md#2-what-equality-forces) for j.
At λ = 0 the five labels A,Z,I,V,j retract exactly to y,z,C,B,N,
even for nonzero ρ,q.

**Tolerance.** Let wₖ be the physical derivative in λ at the flat
origin. It is given by the linearized bars of §3, including the
X height rate 1, with (r,s,t) there equal to (24.90,−4.53,.01) and
the change of p equal to 1.1. Here t in the triple is the Y rate
of §3, independent of the drop scale in (5). Use the Z rate relative to z equal
to −.011[−3√5,−2√5,1] and solve W on CZY. The replay checks

    vₖ·wₖ < 0          C y A I U z Z x M,
    |vₖ|² < .9         B V N j X Y W.

Here vₖ uses the stack extension of the optimizer with X,Y
heights −3D₀/4,0 before rigid motion. The displacements from
the template at q are ρvₖ+λwₖ+O(η²), uniformly by analyticity.
First take δ small so the leading norm is at most ρ on every
label by expansion of the square. Then choose K₁ large. These
estimates only need q ≤ 90η.

**Back sign.** Use the individual B,y,C frame of unit334 §2.
Before the common rigid motion this change of frame costs O(λ).
The two common bars give the relative estimates for A and I in
unit334 (3). The equations [split334 (4)](split334.md#2-what-equality-forces)
hold before testing embedding. Analytic retraction gives σ = O(λ).
Consequently

    α = a(1+O(λ)),        ι = (λa/100)(1+O(λ)),        ν = ta + O(λ²),
    d = D₀ρ + (−4.326−3.655)λ + O(η²),
    Q = q + bρ + (−.01+4.326−47.095)λ + O(η²).

For d use the height of y−U, and for Q that of N−B−y+C. Both
vectors vanish at the flat limit. In particular ι,ν = O(η|α|),
and the two transverse errors w,e at j in unit334 (3) have
this bound by the linearized equations. Thus the diagonal identity
unit334 (4) applies independently of the sign tests. It gives

    4e/(√2 α) = Q − 12√10 d + (479/2)α + 4√5 ι/α + O(η²)
               = q − Lρ − Eλ + O(η²),
    E = 12√10 (−4.326−3.655) − (−.01+4.326−47.095)
        + (479/2) 1.1 − .04√5 ∈ (3.28,3.29).

Since ξ ≤ λ, choose K₂ large to make the expression negative
uniformly even as λ/η tends to zero. Hence e > 0. In particular
j is strictly below BNy since its relative height is −e/cos Q.

## 6. Embedding and separation

For embedding apply the negative tests of
[below334 §4](below334.md#4-embedding-for-both-signs).
The normalized splits from y,z,C,B,N retain their directions.
For Z−z use the common centers C,A and divide by a/100. For I−C
use A,Z and divide by λa/100. Thus these estimates are relative
even for tiny λ. The X,U drops divided by t are 3,4 up to O(δ+η)
and their directions approach vertical as δ,η decrease. This
preserves all 131 strict face tests and 17 segment tests.

For the five remaining face pairs the following signs suffice.

* AVI is below ByC by α,ι,ν < 0, since λ/t is small. N is above.
* AjV is below BNy by §5 at j. At A,V the gains in v relative
  to this plane divided by a are respectively 1+O(η) and
  t+2√5 tan Q+O(λ+η²), both positive.
* Relative to B the plane BXU has equation

      v + t ((4+O(δ+η))r + (1+O(δ+η))u) = 0.

  This follows by solving on X,U. It puts I,A above by the X,U
  drops, x below, and V above with gain divided by t|a| equal
  to 10√5−1+O(δ+η).

For two arbitrary levels λ < λ' put Δ = λ'−λ and u = λ/Δ.
Then 0 ≤ u ≤ 10/11. At a match of labels i on the left and j
on the right under the retraction, the displacement in physical
coordinates before the common rigid motion is

    Δ (Wᵢⱼ(u) + O(η)),            Wᵢⱼ(u) = (1+u) wⱼ − u wᵢ.            (6)

Indeed there is equality at λ = λ' = 0 and both parameters are
O(Δ). The endpoints of the interval in u suffice for **all**
linear tests on a common functional.

As in [below334 §5](below334.md#5-separation-including-the-off-axis-tilt),
include Bxj in each disk for cross comparisons. The replay handles
the 324 ordered pairs as follows.

* In 278 pairs also match the limiting coincidences X = C, U = y.
  A common functional is level on the limiting matches. Its values
  at unmatched corners lie strictly on the respective sides. For
  each match it is strictly positive on (6) at both endpoints,
  or on the signed vertical for an X,U drop. Without matches it
  orders all nine differences strictly. The replay selects sums
  of cross products using approximate signs, then verifies every
  strict inequality by outward intervals. The exact perpendicularities
  follow from the cross factors. Level on the actual left matches
  by an O(η) correction using independence of the edges. The drop
  directions have O(δ+η) errors, so the margins are at least a
  constant times Δ.
* For the other 46 pairs use the triples (l,m,z) of unit334 §6.
  Write H₀ = tan Q₀ with sin Q₀ = sin q + bρ, and take the functional

      z [v + K u_coord + t(l r + m u_coord)/4],

  where u_coord is the scaled second coordinate and K = H₀ if
  both retractions contain N, zero otherwise. At zero λ,λ' the
  X,U drops and raised N are exactly those of unit334 §6.
  The unmatched tests and horizontal rank checks there apply
  unchanged. In particular N only on the left helps. When matched,
  v+H₀ u_coord is level on B,y,N. The changes at either level
  are O(δt), so leveling on the left costs O(δ+η) in l,m and
  preserves the unmatched signs.

  Away from B,Y the matched v rates in (6) have strict signs.
  At matches over B,Y let Wᵢⱼ(u) = [r₀,u₀,v₀] and let χ indicate
  the actual label V. The signed gain divided by tΔ is

      z [−18.675 − 1.1 ((1+u)χ(j)−uχ(i))
         + (l r₀ + m u₀)/4 + (K/t)u₀] + O(δ+η).

  This uses the exact B,Y,V heights. The replay verifies strict
  positivity even omitting the K term at both endpoints. Where
  K is present z = −1 and u₀ < 0, so it helps.

This proves disjointness with gap at least a constant times ηΔ.
The matching upper estimate follows by reading BCY near B as in
below334 §5, since the v step at B is O(tΔ). All choices of small
δ and large K₁,K₂ are independent of n. Equation (5) now proves
the lower bound in (1) with c = δ and K ≥ LK₁+K₂.

## 7. Finite checks

Run `python3 -BS unit334.py` and `python3 -BS finite334.py`.
In addition to the uniform certificates the latter constructs
two examples using the printed optimizer seed at ρ = η.

    disks      η         sin(q)/η         largest λ/η       gap exceeds
       2      10⁻¹⁰      85.80275            .000018           10⁻²⁸
       8      10⁻¹⁴      85.80272625         .000010           10⁻³⁸

All label errors are strictly below η. Successive λ have ratio
2.1. The sphere solves and rotations use the 10⁻¹⁰⁵ grid with
outward rounding. As in [unit334 §8](unit334.md#8-replays) the
replay checks 153 internal pairs per disk and 324 comparisons per
pair of disks, including the extra segments, here with rounding
allowance one unit per coordinate on the 10⁻⁶⁰ grid.
