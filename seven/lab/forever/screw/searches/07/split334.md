# Seven 07 · A large split with both back bars unit

2 January 2027 · Draft for independent review · [Exact tests](split334.py) · [Eight disks](splitsample.py)

**Yes.** On every one of L layers we can impose simultaneously

    |x′−x| = |N−x| = 1,         |x′−N| = D / (6(L−1)).                 (1)

Here L ≥ 2 and D is the prescribed small diameter in corresponding
vertices. Even the extra segment xx′ is clear of the disks except
at its own ends. Thus the largest possible minimum split has
order D/L by [pair334 (2)](pair334.md#1-statements).

Exact equality does force a loss elsewhere. Within η of the flat
template the splits at X′ from C sum to O(ηD), and this smaller
order is attained at the same time as (1).

## 1. Scope and the more general result

Use the [slide334 template](slide334.md#1-an-exact-template-and-two-openings)
and the 17 closed unit equilateral faces with these cyclic links.

    B    C  Y  X  A  x  N  y
    C    A′ Z  W  Y  B  y  z
    A′   B′ X′ Z  C  z  M  x′

All labelled vertices of every layer are within Euclidean distance
η of the given template in a common frame. D is the supremum of
the distances between corresponding vertices of distinct layers.
These are local disjoint embedded disks. The segment in the
construction adds no triangular face. We make no claim that it
is an edge of the whole tiling.

For every sufficiently small η > 0 and 0 < D ≤ c₀ η, with an
absolute c₀ > 0, we can prescribe the splits sᵢ = |x′ᵢ−Nᵢ| > 0
in any finite or countably infinite linear order of size at least
two. A sufficient condition is

    H = sup   Σ max(sᵢ, sⱼ) ≤ D/6,                                   (2)

where the supremum runs over finite increasing sublists and the
sum over successive pairs i,j in the sublist. In a finite list use
all entries, since insertion cannot decrease the sum. For any
list Σ sᵢ ≤ D/12 suffices. The back separations are exactly one
and every layer satisfies

    |X′ᵢ−Cᵢ| = Θ(η sᵢ).

For a finite list consecutive set distances, including the extra
bars, are Θ(ηD max(sᵢ,sᵢ₊₁)/H). In particular (1) gives minimum
distance Θ(ηD/L) and minimum |X′−C| of the same order. Constants
are uniform over the lists. We do not optimize the factor 6.

Conversely, for **any** such disks near this template with
|x′−x| = 1, even without the extra segment, as η tends to zero,

    Σ |X′−C| = O(ηD),
    Σ |x′−N| = (4√15/9) Σ |A′−y| + O(ηD) ≤ (8√15/9 + o(1))D.          (3)

The upper bounds only require D ≤ 2η, automatic in this frame.

## 2. What equality forces

In calculations write U for unprimed A and A,V,I,j for
A′,B′,X′,x′. Use the slide334 coordinates (r,u,v) on axes
i,h f,h k, metric diag(1,3/4,3/4), without the multiplier 72.
In one disk put

    σ = |A−y| + |I−C| + |V−B| + |j−N|.

Write α,ι,ν,ℓ for the v components of those four differences.
With R = (−3√5,−2√5,1), the following equalities have errors
O(ησ) in each row.

    A−y  = α R
    I−C  = ι R
    V−B  = (−3α√5, (2α−4ι)√5, ν)
    j−N  = ((−6α+3ι)√5, −2ι√5, ℓ)
    0    = √5 ι + (√2/2) ℓ.                                           (4)

Subtract the two squared bar lengths to each common center, C,z
for the first row and A,Z for the second. For V,B compare bars
to A,I with bars to y,C respectively. For j,N compare bars to
A,V with bars to y,B. Each equation pairs the difference of
bar vectors with their average, so replacing the latter by its
limit costs O(ησ). In each step the two horizontal equations
are invertible. The replay checks the minors and all four columns.
The last row uses the two unit distances to x and the limiting
N−x = (0,−2/3,2√2/3).

**The two terms in that last row cannot cancel to first order.**
Project onto r,u. The adjacent triangles AVI, AjV give a
piecewise affine graph and so do ByC, BNy. Both project to
small perturbations of the same strictly convex rhombus with
diagonal By. They remain convex in projection and have slopes
O(η). The two graphs in space are disjoint, so their height
order on the common projected domain is constant.

To read this order at I and j, use the same barycentric weights
in each matched pair of triangles. Give the relevant corner
weight 1−2Kη and the others Kη each, with K a sufficiently large
fixed constant. The projections differ by O(σ) and have boundary
clearance at least a constant times Kη by nondegeneracy.
Since σ ≤ 8η, one can correct the second projection to the first
in the same triangle. This changes v by O(ησ). The weighted height
differences were ι + O(ησ) and ℓ + O(ησ). Thus for one sign ε in
this disk both ει and εℓ are ≥ −O(ησ). Equation (4) forces

    |ι| + |ℓ| = O(ησ).

In particular |I−C| = O(ησ) and j−N = (−6α√5,0,0) + O(ησ).
Since |R| = 9√3/2 this gives the factor 4√15/9 in (3).

By [pair334 §6](pair334.md#6-the-cost-over-a-whole-stack)
the sums of |A−y| and |I−C| are each at most (2+o(1))D,
and the sums of |V−B| and |j−N| are O(D). The template fixes
the reading there, with Y away from U and Z away from B,
j = N and x distinct from M in the limit. Hence Σ σ = O(D)
and summing proves (3), also for infinite families by finite
subsets. Using errors proportional to σ avoids a cost per disk.

## 3. A motion with an adjustable split

Use a small t > 0, 0 ≤ λ ≤ κt and 0 < a ≤ κt, with κ a small
fixed positive constant. All increments below are relative to
the template. Follow the analytic branches of the unit solves.

* Move B by (λ, −700λ/4000, −tλ).
* Give Y increments 8λ/4000 in u and −tλ in v. Solve BY for r.
* Give C increment −7170λ/4000 in v. Solve CB,CY for r,u.

Continue in the following order, solving unit distances to the
listed centers.

    X BY     U BX     y BC     N By     x BUN    z Cy    A Cz
    Z CA     I AZ     V AI     j AVx    M Azj    W CZY

At the two-center solves prescribe v increments

    X   −3t + λ/10         U   −2t + λ/100
    y   −7160λ/4000        N   −260λ/4000        z   −7820λ/4000.

For A,Z,I,V use the changes at y,z,C,B respectively plus

    A,Z      a             I,V       ta.                               (5)

The third sphere at j imposes the required unit back separation.
All solves have nonzero minors by [slide334 §1](slide334.md#1-an-exact-template-and-two-openings)
and the new checks. For j the vectors from A,V are horizontal
and independent at the template, and x has nonzero height.
At a = 0 there are exact coincidences

    A,Z,I,V,j    →    y,z,C,B,N,

respectively, by local uniqueness. Call this substitution the
retraction. Thus the differences factor analytically by a.
The difference I−C even factors by ta, since at equal prescribed
heights I and C solve the same two bars to A,Z regardless of how
those centers move. In particular

    I−C = ta (R + O(t)),
    j−N = a ((−6√5,0,0) + O(t)).                                      (6)

The leading derivatives follow from (4). Consequently s = |j−N|
extends from a ≥ 0 as a times a positive analytic function, with
a derivative in a strictly above 13.3 near zero. For every small
prescribed s > 0 the unique local solution has a < s/13.3,
subject to the stated range as verified in §6.

We also need the sign of the much smaller height at j. It is

    v(j)−v(N) = ta (12√5−√10 + O(κ+t)).                               (7)

To check it, first fix λ = 0 and prescribe the height addition
at j as Lta in the two-center solve j AV. The residual |j−x|−1
vanishes at a = 0. In its a derivative there, the first coordinate
of N−x gains √2 per unit t, by the xB,xU equations with U moving
at (0,0,−2). This pairs with −6√5. At λ = 0 the other positions
in the retracted j solve are fixed in t. The I and j height
columns contribute √5 and L√2/2, by the bar calculation in
(4) before imposing the last row. The V height column has zero
product. Thus the residual is

    ta (−6√10 + √5 + L√2/2) + O(a(t² + λ + a)).

Here variation in λ costs O(λ) on the a derivative and the
remainder in a is O(a²). The expansion holds with one L
derivative on [20,26] as well. Dividing by ta gives an error
O(κ+t), since a,λ ≤ κt. The leading expression has a simple
root strictly between 20 and 26. The actual root gives exactly
the local three-center solve, proving (7). The term a/t here can stay of order κ. This is why the change
from [signed334 §7](signed334.md#7-exact-equality-on-any-subset)
requires controlling κ in the cancellation estimate.

## 4. Embedding the disk and the extra segment

For 123 of the 136 face pairs, and **all 17** comparisons of xj
with a face, the replay gives the strict covector tests of
[slide334 §2](slide334.md#2-embedding-and-projection).
Match corners by limiting position. With no match require
strict separation on all corner differences. Otherwise use
a common value at the matched positions and strict signs on the
unmatched ones. At matches of different labels also require
strict signs on the directed splits. For A,Z,I from y,z,C use
R, for V from B use (−3√5,2√5,0), and for j from N use
(−6√5,0,0), each up to positive scale. The leading Z direction
follows by its two bars to C,A shared with z. As usual, X,U
split down from C,y or I,A, with differences divided by t within
O(κ+t) of the vertical vectors with last entries −3 and −2.

For two or three matches continuously adjust the covector to
remain level on the first member's actual matched vertices.
The edge or face rows stay independent, so this costs o(1).
The strict signs on the normalized splits persist, taking κ
small first. Thus the only possible intersection is the
prescribed common simplex. This also applies to the segment
test against BxN with one shared end and one split end.

For the remaining 13 pairs the left face lies strictly above
the indicated plane, with the right faces on or below it.

    left      plane      right
    AVI       BCY        BCY BYX BXU
    AVI       ByC        ByC
    AjV       BNy        BCY BNy BUx BXU BYX BxN ByC
    AMj       BNy        BNy BxN

Here is the height check. For each of BCY, ByC, BNy the
gradient of v in r,u is λ/4000 times the following row, with
error O(λ(t+λ)).

    BCY    (−7170,−3585)
    ByC    (−7160,−3590)
    BNy    (−7160,−3320)

All three gradients vanish at λ = 0 for every t. Relative
to BCY, y lies above by (10+O(t+λ))λ/4000. Relative to BNy,
C and Y are below by (270+O(t+λ))λ/4000 and
(260+O(t+λ))λ/4000 respectively. Equality here at λ = 0
is harmless. X,U are below all three by their drops on scale
t, since λ ≤ κt. Also x is strictly below and M above at the
limit. This checks the right faces. On the left compare A,I,V,j
with y,C,B,N respectively where used. Their gains in v are
a,ta,ta and the positive quantity in (7). Correcting for
horizontal differences costs O(λa) by the gradient bounds,
so all four gains persist. No minimum a is required.

## 5. Separating two layers

Let Δ = λ₂−λ₁ > 0 and assume

    max(a₁,a₂) ≤ (156/4000) Δ.                                         (8)

We prove set distance Θ(tΔ) including the extra bars and a
bound (31/10)Δ on every corresponding vertex displacement.
For these comparisons only, include the entire triangle Bxj
on each side. It contains the bar and retracts to BxN.

At each corner P let L_P denote its λ derivative at the origin
with a = 0 and let Q_P be its a derivative there. The table
gives 4000 L on the starting labels.

    B   (4000, −700,    0)    Y   (5062,     8,     0)
    C   (5062,−1408,−7170)    X   (5062, −1408,   400)
    U   (4000,−2116,   40)    y   (4000, −2116, −7160)
    N   (2938,−1408, −260)    z   (solved r,u, −7820)

The two bars solve the remaining coordinates of z. Retraction
gives L on A,Z,I,V,j. Their Q values are R,R,0,(−3√5,2√5,0)
and (−6√5,0,0), respectively. Solve x,M,W by their three bars.
The replay checks every differentiated length including xj.

For P on the left and S on the right with the same retraction,

    (S₂−P₁)/Δ = L_P + (a₂ Q_S − a₁ Q_P)/Δ + O(t).                       (9)

Indeed compare at zero opening along λ, then open each at its
own λ. All derivative errors are O(t), multiplying Δ,a₂,a₁.
If P = S the correction uses just a₂−a₁. For distinct labels
with the same retraction at most one Q is nonzero. Thus in
each comparison it suffices to test the base rate and the two
extremes with 4000 times the leading vector in (9) equal to

    4000 L_P − 156 Q_P,     4000 L_S + 156 Q_S.

In particular we need a maximum in (8), even though the two
openings can both be large. This tests each matched displacement
individually on the same covector. The strict physical speed
bound 31/10 at the extremes and base gives the stated
displacement bound for small t by convexity and (9).

The replay uses [signed334 §4](signed334.md#4-between-disks-of-either-sign)
with those rates in all 18² comparisons.

* For 278 pairs take the strict covector test of §4 with the
  right member higher. At matches with the same retraction use
  (9). At the remaining matches use the X or U split on scale
  t. After leveling on the actual left matches we have a margin
  at least a constant times Δ, since Δ ≤ κt.
* For 46 pairs match by retraction only. Use
  σ [v + t(l r + m u)/4] from the
  [tilt table](spread334.py), changing the BUx against BYX row
  to (l,m,σ) = (6,10,+1). At zero λ,a the matched values agree
  through first order in t, and all unmatched signs are strict
  through that order. Level the actual left matches by changing
  l,m by O(κ+t). Indeed the errors are O(κt+t²) and after
  division by t the horizontal rows have full rank. Thus the
  unmatched margins remain at least a constant times t.
  At each match away from B,Y after retraction, the v component
  of (9) already has the strict sign. At B,Y let r₀,u₀ be the
  leading horizontal components of (9), and χ the indicator
  of the actual label V. Divide the right gain by tΔ to get

      σ [−1 + (χ(S)a₂ − χ(P)a₁)/Δ + (l r₀ + m u₀)/4] + O(κ+t).

  This uses the **exact** extra rise ta of V. As in (9) the
  opening terms use only a difference or a single parameter.
  The replay verifies strict positivity at all three rates.

These finitely many covectors are bounded, giving the lower bound
on set distance. For the upper bound use BCY exactly as in
[spread334 §3](spread334.md#the-matching-upper-bound). Move from
B of the first face a fraction KΔ toward its centroid with K
large and fixed, then match horizontal projection on the second.
The projection clearance is sufficient by nondegeneracy. The
vertical difference at equal weights is O(tΔ+Δ²) by the exact
B height, and correcting in projection costs O(tΔ) by the
slope of the second face.

## 6. Assigning the splits and diameter

Take κ sufficiently small for §§3–5, then take t a fixed small
multiple of η. All positions are within η of the template by
analyticity. Choose c₀ in §1 so D ≤ c₀η ensures D ≤ κt.

For each index i define pᵢ as the supremum in (2) restricted
to lists ending at i, divided by H. Allow a singleton with
sum zero. Then 0 ≤ pᵢ ≤ 1 and for i < j,

    pⱼ − pᵢ ≥ max(sᵢ,sⱼ)/H.

Just append j to any such list. The span of the pᵢ is one,
since we can add these inequalities on finite lists approaching
the supremum. In the finite case consecutive differences equal
the stated bound by insertion. In particular every sᵢ ≤ H.

Vary τ in [10D/31,D] and take λᵢ = τ pᵢ. Use the inverse in
§3 to realize the prescribed sᵢ. The local solution satisfies
aᵢ < sᵢ/13.3 ≤ D/(6·13.3) < κt, so we stay in range. On
every pair with step Δ,

    max(aᵢ,aⱼ)/Δ ≤ H/(13.3τ) ≤ 31/(60·13.3) < 156/4000.

Thus (8) holds. The resulting diameter lies between τ and
(31/10)τ by the first coordinate of B and §5. The positions
have a common Lipschitz bound in τ by the analytic inverse
with derivative bounded away from zero in the forward solve.
This holds also as sᵢ tends to zero. Hence the supremal
displacement varies continuously. The two endpoints bracket
D and give (1)–(2) with the exact requested diameter. Equations
(6) and t comparable with η give the second split estimate.

## 7. Exact finite instance

[Splitsample](splitsample.py) takes t = 1/1000 and eight
parameters λ = 10⁻⁶, 2·10⁻⁶, …, 8·10⁻⁶. It certifies

    |x′−x| = 1,          |x′−N| = 1/2000000   on all eight,
    0.0000205009 < D < 0.0000205010,       minimum distance > 10⁻¹⁰,
    2.906·10⁻¹⁰ < |X′−C| < 2.907·10⁻¹⁰.

Thus each split exceeds D/(6·7). Three matching errors are
below 1/100 and both side distances exceed one.

Use the same orthonormal sphere solves and separating axes as
[sample334](spread334.md#6-eight-explicit-disks), with outward
intervals on the grid 10⁻⁸⁰. At each λ a short iteration only
selects a center for a. Endpoint evaluations on a bracket of
radius 10⁻⁴⁹ certify opposite signs of |j−N|² − (1/2000000)².
The solve on the whole bracket checks the same local branches,
nonzero divisors and positive radicands, so a root exists by
continuity. All subsequent tests enclose the whole bracket.

Each physical coordinate is enclosed within one unit of an
integer on the grid 10⁻³⁵. Directed products on any chosen
integer axis subtract twice its one-norm in grid units for
rounding error. Shared edges use interval determinants, shared
vertices use strict ray separation, and disjoint simplices use
strict separation of all corner differences. There are 1224
internal tests including xj and 9072 between layers including
the covering triangles Bxj. This certificate invokes no
unspecified smallness threshold.

Run `python3 -BS split334.py` and `python3 -BS splitsample.py`.
The first checks the identities and finite comparison tables.
The estimates for small parameters and arbitrary families use
the analytic arguments above.
