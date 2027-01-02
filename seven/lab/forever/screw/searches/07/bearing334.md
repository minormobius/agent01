# Seven 07 · Only the top disk can keep a large split past π

2 January 2027 · Draft for independent review · [Exact checks](bearing334.py) · [Eight disks](bearsample.py)

**π is the only nearby fixed bearing allowing even two splits
comparable with D.** Below π a unit back separation excludes even
one disk sufficiently close to the template. Above π the top
disk can keep a split of order D. The total on all other disks
is at most a constant times ηD/(θ−π), and this order is attained
when θ−π ≥ η. The distinction between the two ends comes from
following the faces at the actual BU edge in the same disk.

## 1. Template and weighted bound

Use the [17 faces and notation of split334 §§1–2](split334.md).
In the calculations U is unprimed A, and A,V,I,j are A′,B′,X′,x′.
The cyclic links are

    B    C Y X U x N y
    C    A Z W Y B y z
    A    V I Z C z M j.

In the [slide334 frame](slide334.md#1-an-exact-template-and-two-openings)
with metric diag(1,3/4,3/4), remove the factor 72. Put θ = π+p
and change only these entries of the template

    N = j = (0,−1+cos θ,sin θ),
    x     = (0,−1+cos(θ+δ),sin(θ+δ)),    δ = arccos(1/3),
    M     on the same local unit solve to A,z,j.

The determinant at M is nonzero by slide334. The moved positions
keep the template bars, including xN and xj. All assertions are
uniform for |p| and η sufficiently small. Require every labelled
vertex within η of this moved template, in one common frame, and
use pairwise disjoint embedded disks with unit bars and |x−j| = 1.
D is the supremal distance between corresponding vertices across
the family. The upper bounds need no assumption on the segment xj.

* For p < 0 a single disk requires |p| = O(η).
* For p ≥ 0 order the disks from highest to lowest by the v
  height of ByC at the fixed projected template centroid. For
  any family of size at least two, put

      σ = |A−y| + |I−C| + |V−B| + |j−N|,
      w = 1 on the first disk if present,   1+p/η everywhere else.

  Then

      Σ w σ = O(D),       Σ w |I−C| = O((η+p)D).                       (1)

  In particular Σ |I−C| off the top is O(ηD).
* Conversely on any finite or countably infinite linear order
  of size at least two prescribe D and positive splits sᵢ with

      D ≤ c₀ η,              Σ wᵢ sᵢ ≤ c₁ D.                            (2)

  For absolute positive constants c₀,c₁ these can all be realized
  with that diameter and order, |jᵢ−Nᵢ| = sᵢ, |Iᵢ−Cᵢ| = Θ((η+p)sᵢ)
  and the extra segments xj clear except at their own ends.

Thus for L ≥ 2 the largest possible minimum split, up to constant
factors, is ηD/((η+p)L). One can simultaneously have top split
of order D. These are local results. For |p| sufficiently small
compared with η either sign also allows [split334](split334.md)
at π with half the tolerance by smoothness of the moved template.

## 2. Rotated equations and the two signs

Write c = cos θ, s = sin θ, and let α,ι,ν be the v components
of A−y, I−C, V−B. Put j−N = (r,cd−se,sd+ce). In one disk, up
to additive errors O(ησ) in each row,

    A−y = α R,      I−C = ι R,            R = (−3√5,−2√5,1),
    V−B = (−3√5 α, 2√5(α−2ι), ν),
    d   = −2√5 c ι + s(α+ν)/2,
    r   = −3√5((1−c)α+cι) + 3s(ν−α)/4,
    e   = d/√2.                                                         (3)

The first three vectors are unchanged from [split334 (4)](split334.md#2-what-equality-forces).
In the rotated frame the bar vectors N−y and N−B are
(∓1/2,1,0). Pair these with (j−N)−(A−y) and (j−N)−(V−B)
respectively, all in the same frame. This gives the d,r rows.
The last row uses N−x = (0,2/3,−2√2/3) there. Each subtraction
of squared lengths uses the average bar vector, within O(η) of
the moved one. This accounts for the errors even for tiny σ.
In particular σ is bounded by a constant times |α|+|ι|+|ν|.

As in split334, AVI with AjV and ByC with BNy are two disjoint
graphs over nearly equal convex quadrilaterals in r,u. Let ε = +1
if the first graph lies above the second on their overlap, −1
otherwise. On the front triangles the v slopes are O(η). On
the back triangles the slopes of v−(s/c)u are O(η). Thus with
E a sufficiently large constant times ησ,

    εα, ει, εν ≥ −E,        εe ≤ E,
    ε[−2√5 s(α−2ι) + cν] ≤ E.                                         (4)

Indeed at any matched corners P,Q use a common point of the two
projected triangles within O(|P−Q|) of both corners. From the
first projected corner go a large fixed multiple of |P−Q| in
a fixed strictly interior direction of the limiting wedge.
The direction stays interior from the other corner since the
initial offset is at most |P−Q| and the sides have lengths
bounded below. Hence the height correction in the relevant
function is O(η|P−Q|). On the back multiply by c < 0, reversing
the sign, and use the j,N and V,B comparisons.

For s > 0 the d and e equations and (4) give

    |ι| + s(|α|+|ν|) = O(E).

Since σ is positive this proves the single disk claim. For
s ≤ 0 write h = −s. The same equations and the last test of (4)
give

    |ι| ≤ O(hσ + E),       2√5 h |α| ≤ |ν| + 4√5 h |ι| + O(E).

Absorbing O(h²σ) for small h yields

    p σ = O(|ν| + ησ).                                                 (5)

## 3. Why the lower end also pays

In **one** disk compare AVI with BXU. They approach the same
triangle. At the midpoint of the limiting segment from B to y
cut a small transverse disk in the u,v plane. Follow AVI to
AjV through AV, and BXU to BUx through BU. The back exits are
in the order j then x, near bearings θ and θ+δ in increasing
angle. The two strands are disjoint. Therefore at the front
exit near bearing zero BXU must precede AVI, or the four ends
alternate. As in [middle334 §4](middle334.md#4-comparing-the-ends-of-different-copies)
use a chord normal to that ray to read the order at a common
interior projection. Thus AVI is above BXU. The matched corner
test of §2 at V,B gives

    ν ≥ −O(η |V−B|).                                                   (6)

In this comparison |X−I| and |U−A| can both be much larger than
σ. The wedge test uses only the displacement at V,B.

Take any finite ordered subfamily of size at least two. By
[pair334 §§5–6](pair334.md#5-from-order-to-contact) we have
Σ σ = O(D), and both AVI and ByC of each disk lie above both
of the next. The order here is exactly the positive comparison
on CAZ from the higher to the lower disk. The reading is fixed
by Y away from U and Z away from B with Z nonhorizontal.
The signs and bounds hold uniformly by the same compactness
argument, since the moved templates stay in this reading.

Write Δ for the next disk minus the present one. We use

    |Δv(B)| = O(η |ΔB|),              Σ |ΔB| = O(D).                    (7)

Indeed the coherent comparisons on BY give opposite v orders
on BCY and BYX. Apply the corner test of §2 at B to each pair
of corresponding faces, all with slopes O(η). For the sum, put
b = (−1/2,−1,0). By [middle334 §2](middle334.md#2-a-strict-product-at-c)
the functional −b·ΔC is strictly positive in every limit after
normalizing by max(|ΔC|,|ΔB|,|ΔY|). This step uses the B star
and the front comparisons at C only, with x independent of j,
as in [flip334 §6](flip334.md#6-dropping-the-y-mark-as-well).
The product is in the given metric. Compactness gives a uniform
lower bound by a positive constant times that maximum before
normalizing. Now telescope.

At each disk i after the first, compare AVI there with ByC of
its predecessor at Vᵢ,Bᵢ₋₁. By the block order and (7),

    νᵢ ≤ v(Bᵢ₋₁)−v(Bᵢ) + O(η |Vᵢ−Bᵢ₋₁|)
       ≤ O(η (σᵢ + |Bᵢ−Bᵢ₋₁|)).

Together with (6) this gives Σ |νᵢ| = O(ηD) off the first disk.
Apply (5) and then the ι bound of §2 to obtain (1). For arbitrary
families take finite subsets, adjoining an earlier member when
the first in the subset is not first in the family.

## 4. Opening above π

Let P = sin p ≥ 0. Start at the moved template. Use parameters
t > 0, 0 ≤ λ ≤ κt, 0 < a ≤ κt with κ small. Give B increments
(λ,0,−tλ). Give Y increments λ/100 and −tλ in u,v and solve BY
for r. The following rows solve unit distances to the indicated
centers in order. With two centers prescribe the stated change
in v from the moved template.

    C BY   −λ/5             X BY   −3t+λ/10      U BX   −2t+λ/100
    y BC   −4λ/25           N By   −λ/400        x BUN
    z Cy   −λ/5
    A Cz    as y plus a     Z CA    as z plus a
    I AZ    as C plus (t+P/20)a
    V AI    as B plus (t+6P)a
    j AVx                   M Azj                W CZY

Use the local analytic branches of [split334 §3](split334.md#3-a-motion-with-an-adjustable-split).
Their minors remain nonzero. At a = 0 the exact retraction
A,Z,I,V,j → y,z,C,B,N still holds. The differences thus factor
by a. In particular

    |j−N|/a = 6√5 + O(t+p),      |I−C|/((t+P/20)a) = |R| + O(t).

The I estimate uses (3) with just the two bars to A,Z, giving
error O(t |I−C|) before division. The first ratio extends
analytically, so we can solve for a at any sufficiently small
positive split with a bounded by the split.

Here are the small signs needed in the [13 plane comparisons of
split334 §4](split334.md#4-embedding-the-disk-and-the-extra-segment).
At zero λ the BCY and ByC planes are horizontal and BNy has
gradient (0,tan p). Their gradient increments are λ/4000 times

    BCY  (−800,−400)       ByC  (−640,−480)       BNy  (−640,−310)

up to O((t+p)λ). Relative to BCY, y gains (160+O(t+p))λ/4000.
Relative to BNy, C,Y are below by tan p plus respectively
(170+O(t+p))λ/4000 and (10+O(t+p))λ/4000. X,U are below all
three planes by their t drops for small κ. At U the shift in u
relative to B is O(t²+λ). At X a positive tan p helps.

On the upper faces A gains a over y in v, and I gains (t+P/20)a
over C. At V the gain over B relative to BNy, divided by a, is

    t + (6−2√5)P + O(κt+(t+p)²).

For BCY and ByC use t+6P with O(κt) error. At j the gain over
N relative to BNy, divided by a, is

    (12√5−√10)t + (1/2−√5/10)P/√2 + O(κt+(t+p)²).                     (8)

Indeed take the a derivative at zero λ,a. Its t coefficient
at p = 0 is [split334 (7)](split334.md#3-a-motion-with-an-adjustable-split).
At t = 0 use (3) exactly on the derivative with α = 1, ι = P/20,
ν = 6P. This gives d = (√5/10−1/2)P + O(P²). The required
gain is e/c. Analyticity after factoring out a bounds the
remaining errors. The strict signs at x,M persist.

This proves the same plane separations. The 123 other face pairs
and the 17 tests of xj use the same strict covectors as split334.
Indeed the limiting directions at A,Z,I are R, at V and j
respectively (−3√5,2√5,0) and (−6√5,0,0), up to positive scale.
The drops at X,U divided by t are vertical with entries −3,−2
up to O(κ+t). These facts apply as p,t tend to zero independently.

## 5. Separating the layers uniformly in p/t

Take λ₂−λ₁ = Δ > 0. We claim distance at least a constant
times tΔ between the disks including the extra segments, and
maximum corresponding displacement between Δ and 3Δ, if

    a₁ ≤ κ Δ,             (1+P/t)a₂ ≤ κ Δ.                             (9)

In particular the larger opening on the left needs no factor
1+P/t. We include Bxj in place of the segment for this comparison
only. Match by retraction, so the 18 triangles read as the
12 triangles of [slide334 §2](slide334.md#2-embedding-and-projection).

At zero opening the λ rates at the origin, multiplied by 4000, are

    B  (4000, 0,    0)    Y  (4060, 40,    0)    C  (4060,−40,−800)
    X  (4060,−40, 400)    U  (4000,−80,   40)    y  (4000,−80,−640)
    N  (3940,−40, −10)    z  (solve r,u,−800).

Use the retraction and solve the three bars at x,M,W. The replay
checks the rates and the physical speed bound 2. Matched
displacements divided by Δ equal the corresponding unscaled
rates up to O(κ+t+p). Compare first at zero opening, then use
(9) on each side. This proves the displacement bounds with
the exact first coordinate at B.

For each ordered pair take a bounded linear functional with
the right face higher. Level it on the actual left matched
vertices. We verify positive margins of at least order tΔ on
the right matches, and at least order t on the unmatched
corners. The replay gives the following exhaustive cases.

**258 strict pairs.** Use the strict test of [signed334 §4](signed334.md#4-between-disks-of-either-sign)
at zero opening. For these tests additionally identify X,U with
C,y at the limit. The two extra matches use the t drops from
§4, perturbed by O((κ+t)t). Retraction matches have strict
rate signs, and unmatched corners have strict constant signs.
The leveling correction is o(1) by independence of the edge
rows as p,t go to zero. With no common corner use strict signs
on all nine differences.

**60 tilted pairs.** Use the [spread334 table](spread334.py)
of triples l,m,b with these additional rows

    CBy BUx   2   4  −1       CBy BxN   2   4  −1
    CBy BNy   0   4  −1       BXU BNy   6  −4   1
    BUx BNy   6  −4   1.

Read each triangle by its retraction. The functional is

    b [v − H u + t(l r + m u)/4].

Use H = tan p if N occurs in either retracted triangle and
the left triangle is not CBy. Otherwise use H = 0.

At zero p,λ,a the matched values agree through first order in t
and all unmatched signs are strict at order zero or one. This
uses only the drops at X,U and the strict sign at x. For the
H correction measure relative to B. At the moved N the change
in v is exactly canceled by H times the change in u from B
in the sense that v(N)−v(B) = H(u(N)−u(B)) at the template.
The tilt term there changes by O(p²t). The x signs remain
strict. On every other unmatched vertex the new term
−bH(u−u(B)) at the template helps or vanishes, as checked
row by row. When N occurs with H = 0 it is an unmatched
right vertex in the CBy rows, where the drop P helps.
All matched values on the left thus agree up to
O((κ+t+p)t), including the perturbations by λ and a.
Adjust l,m by O(κ+t+p) to level them exactly. The replay
checks full horizontal row rank.

Away from B,Y all retraction matches have strict v rate signs
at the origin. At B,Y use the exact v step −tΔ before opening.
The u step at B is zero. In rows using H the only possible
matched member of B,Y is B. If L is the applicable unscaled
base rate, the signed gain divided by tΔ before opening is

    b [−1 + (l L_r + m L_u)/4] + O(κ+t+p),

strictly positive by the replay. An opening at the right V
changes the gain by O((t+P)a₂) = O(κtΔ). The left V occurs
**only with b = −1** in this table. Its signed contribution to
right minus left is

    a₁ [t+6P − H(2√5+O(t+p)) + O(t)] ≥ −O(κtΔ).

Here 6 > 2√5 pays for the entire P term, however large P/t
is. This is the reason for the asymmetry in (9).

**Six remaining pairs.** The left reading is BXU or BUx and
the right is BUx or BxN. In these pairs B itself is matched,
never V. Take

    −u + γ v + l γ t r,
    γ = √2/4 if x is matched,  1/4 otherwise,
    l = 2 if U is matched,      3/2 otherwise.

The limiting values agree on the matches. If U is matched,
adjust l to maintain equality on BU. The residual is
O((κ+t)t) since the U drop is 2t, and the BU difference
in u is O(κt+t²). If x is matched adjust γ to level Bx.
The total correction is O(κ+t+p). Indeed divide the BU
equation by t when present. Its l derivative tends to γ
at zero λ/t, while the Bx equation has limiting γ derivative
−2√2/3 and zero l derivative. At an unmatched U on the left
the gain down from B is (2−l)γt to first order. Every other
unmatched sign is strict at order zero. The step at B gains
(l−1)γtΔ with the adjusted values, and U,x when matched
have strict rate signs by the replay.

These tests separate all 324 pairs. In particular ByC decreases
in graph height with λ, by the corresponding tilt test on its
two copies. This also follows at the projected centroid from
the rates at C,y and the O(t) slope.

## 6. Fitting the prescribed splits

Fix κ small enough for the preceding tests and take t a fixed
small multiple of η so all positions stay within η. Take c₀
small enough that D ≤ κt. Define bᵢ = wᵢsᵢ, S = Σ bᵢ and put

    qᵢ = (Σ_{j<i} bⱼ + bᵢ/2)/S.

The span of the qᵢ is at least 1/2. Indeed take pairs enclosing
finite subsets whose total mass tends to S. Also
qⱼ−qᵢ ≥ max(bᵢ,bⱼ)/(2S) for i < j. Subtract the infimum
and divide by the span to get coordinates of span one with
the same lower bound on differences.

Multiply these coordinates by τ varying in [D/3,D] to obtain λᵢ.
Solve for aᵢ as in §4. Since aᵢ ≤ sᵢ and the right disk in every
pair has weight 1+p/η, (9) follows for sufficiently small c₁ in
(2). Indeed 1+P/t ≤ O(1)(1+p/η). The resulting diameter lies
between τ and 3τ and is continuous in τ even for infinite
families, by the uniform derivative bound in the inverse solve.
This gives the requested diameter. The second split follows
from §4. In a finite list with equal weighted masses the
minimum distance is at least a constant times ηD/L.

## 7. Numerical instance with certified intervals

[Bearsample](bearsample.py) takes P = 1/100, t = 1/10000
and λ = 10⁻⁷, 2·10⁻⁷, …, 8·10⁻⁷. It checks

    top |j−N| = 2·10⁻⁸,     each other |j−N| = 10⁻¹⁰,
    8.24609·10⁻⁷ < D < 8.24610·10⁻⁷,       minimum distance > 10⁻¹²,
    top 6.977·10⁻¹² < |I−C| < 6.978·10⁻¹²,
    elsewhere 3.488·10⁻¹⁴ < |I−C| < 3.489·10⁻¹⁴.

Use the outward interval method of [split334 §7](split334.md#7-exact-finite-instance).
The reference positions for selecting sphere branches are those
at π, with the N height explicitly lowered by P before applying
its λ rate. Use a bracket of radius 10⁻⁴⁹ in a with opposite
residual signs, and test the whole bracket on the grid 10⁻⁸⁰.
After enclosing all coordinates within one unit on the grid
10⁻³⁵ the replay uses the same supporting planes for 1224 internal
and 9072 between-disk tests. This example is independent of the
unspecified smallness constants in the asymptotic result.

Run `python3 -BS bearing334.py` and `python3 -BS bearsample.py`.
The first checks (3) on each column after rotation at five
distinct rational points of the unit circle. The substituted
equations have degree at most two in cosine and sine and hence
numerator degree at most four in the tangent half-angle.
It also checks the rates, plane signs and finite comparisons.
The graph orders, uniform error estimates and diameter argument
are analytic.
