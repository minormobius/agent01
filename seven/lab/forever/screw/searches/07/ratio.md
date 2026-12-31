# Seven 07 · The best successive time ratio at the shut hinge

31 December 2026 · Draft for independent review · [Replay](ratio.py)

How much of the previous layer's displacement can the next layer
keep? For smooth motions near the selected links of [band](band.md)
the optimal fraction is **Λσ(r) δ + O(δ²)**, where δ = f(r)−w.
We optimize over the link and all first-order velocities. Two
comparisons, at U and Z on the same face, account for the whole
first-order cost.

There is a gain from slowing the opening at D precisely on the
side r < r_U ≈ −.385334915. At r = −.392 the leading coefficient
rises from about 7.2145 to 8.1153. At r = −.372359 both answers
are about 7.36008. **Adding any three triangles at D leaves both
answers unchanged.** The extra folds can open at rate δ².

## 1. Scope and numerical results

Use the shut template and the labels of [bridge §1](bridge.md#1-scope-and-uniformity).
Take Base and A, with any proper subset of the D row.

    Base   UOA UAB UBC BDC UCS USZ UZP UPO AGB BGF BFE BED CDI CIL CLV CVS
    A      AOR ART ATJ AJG
    D      DEX DXY DYW DWI

Let −.4 ≤ r ≤ −.365 and w = f(r)−δ with δ > 0 sufficiently small.
At time zero take the limiting Base and A geometry X of
[peak §1](peak.md#1-scope-and-parameters) at u,t,w,r,z, using
the same signs and any u,t,z in a sufficiently small fixed
neighborhood of the selected u,t,z at r in band. In particular

    U = D = 0,   A = a,   B = S = b,   C = E = Z = c,   P = I = p,
    F = V,       O = o,   N = b × c,   H₁ = c × p,      h = √3/2.

No extra restrictions are imposed on tips added at D. All
faces are unit equilateral. Allow a one-sided continuously
differentiable motion from X. Use coordinates and time satisfying

    X(s) = X − sY + o(s),       D₀ = −a·Y_A = 1,       s ≥ 0.

Equivalently, the time unit is fixed by the outward component of
the initial motion at A. The two bars to B,C give Y_D−Y_U = d₀ N.
Consider two classes indexed by σ.

* σ = 0 allows the opening rate d₀ to vary freely.
* σ = 1 requires d₀ ≥ 1. Equality suffices for the construction.

At each fixed r,δ and on one fixed motion, take pairs of embedded
copies at s > s′ > 0 with disjoint images, s tending to zero.
Call any limit of s′/s an attainable ratio. Let Qσ be the supremum
of attainable ratios over the indicated motions. Also consider
the supremum using infinite pairwise disjoint sequences with
convergent successive ratios. For **either** definition,

    Qσ(r,δ) = Λσ(r) δ + O(δ²).                                         (1)

The constants are uniform in r. The upper estimate needs only
pairs. The construction gives geometric sequences with mutual
distance at least a constant times δ² s for a pair with larger
time s. One can start at a fixed small multiple of min(η,δ²)
to satisfy all six mark bounds of tolerance η.

This is a local result about smooth motions through the specified
coincidences with the given normalization. An arbitrary stack
can vary its limiting geometry or use unrelated displacements.
We make no optimality claim for those stacks.

### How the coefficients change

The table entries are lower endpoints of open intervals of width
one unit in the last displayed place. The switches r_T and r_U
are those of band.

| r | Λ₀, free opening | Λ₁, unit opening |
| --- | ---: | ---: |
| −.4 | 9.451193172 | 6.767305083 |
| r_T ≈ −.399869375 | 9.449971055 | 6.766373180 |
| −.392 | 8.1153 | 7.2144 |
| r_U ≈ −.385334915 | 7.5012976165 | 7.5012976165 |
| −.372359 | 7.3600799815 | 7.3600799815 |
| −.365 | 7.283611 | 7.283611 |

Λ₀ is strictly decreasing. Λ₁ decreases to its minimum at r_T,
increases to its maximum at r_U, then decreases. The two agree
throughout r ≥ r_U. These statements concern the coefficients
as δ tends to zero. The proof uses derivative signs on closed
intervals in §6.

## 2. The two prices

Use the linear inverse of [peak §2](peak.md#2-a-linear-test-on-all-secants).
A corner word means the face cross product dotted with Y at
the last letter, with CLV reversed. The input after D₀ is

    m = (UOAU UOAO UOAA UZPZ UPOP BGFB BGFF CLVC q b₀ AORA AORR ATJJ).

Here Y_E−Y_C = q N and b₀ = (c−b)·(Y_Z−Y_B). Denote the three
output products by

    ARTT = S + Σ aᵢ mᵢ,      UZPU = H + Σ bᵢ mᵢ,
    AJGA = J + j₃ m₃ + j₁₁ m₁₁.

As in [band §2](band.md#2-the-comparison-at-a), write

    M₁₁ = −J/j₁₁,      S̄ = S + a₁₁ M₁₁,      H̄ = H + b₁₁ M₁₁.

Use a star for evaluation at the selected root u⋆,t⋆,f(r),r,z⋆.
Write V⁰ for its velocity in the thirteen slots of the inverse,
using just m₁₁ = M₁₁⋆ and zeros elsewhere. Define

    ν = −S̄ᵤ⋆/H̄ᵤ⋆,                K = −(S̄_w⋆ + ν H̄_w⋆),
    B₄ = −(a₄⋆ + ν b₄⋆),         α = H₁⋆·V⁰_C,       β = H₁⋆·N.
    Λσ = K / (B₄ α + ν σ β).                                           (2)

Here H̄ᵤ⋆ < 0. At z⋆ = 0 the barred and unbarred partials in
u,w agree. The multiplier ν is zero on the free branch and
strictly positive below r_U. K,B₄,α,β are strictly positive.
The formula is continuous at both geometric switches by the
common roots and the expression for ν. Its denominator charges
the Z comparison at rate B₄ and the U comparison at rate ν.

### A quantitative consequence of the local maximum

Put R = |(u,t,z)−(u⋆,t⋆,z⋆)|. Suppose the inputs m and all
three output products are nonnegative. Then z ≥ 0 by AJGA.
For some uniform c > 0 and bounded constants, we have

    (B₄ + O(R+δ)) m₄ + v UZPU + c R²
      ≤ K δ + O(δR + δ²),            v ≥ 0,    v = ν + O(R+δ),           (3)
    Y = V⁰ + O(R+δ)                 in the thirteen inverse slots.       (4)

Here is the argument to keep the exact coefficients in (3).
Away from r_T on the two z⋆ = 0 branches, use ARTT + ν UZPU
with a small positive weight on AJGA. By band (6) and the
signs in [uzp §2](uzp.md#2-which-corner-limits-the-motion) and
[fourth](fourth.md), one can keep all slack coefficients strictly
negative and the z derivative of the constant term negative.
At w = f its maximum loses at least c R² by the negative definite
u,t Hessian, stationarity in u,t and z ≥ 0. Its w derivative at
the root is −K since J vanishes identically at z = 0.

On the interior branch and near r_T on both sides use band (7)
with v = ν − 500000 H̄ and the positive AJGA weight canceling
the m₁₁ coefficient. Here v stays positive. The constant term
is S̄ + ν H̄ − 500000 H̄². Its value and gradient in u,t at the
root vanish, its z derivative vanishes or points out of the
feasible region, and its Hessian in u,t,z is negative definite.
Again the w derivative there is −K since H̄⋆ = 0. All coefficients
except that of m₁₁ are strictly negative.

In both cases the AJGA row has no m₄ term. Taylor expansion in
w proves (3), retaining the indicated two products and dropping
the other nonnegative costs. Compactness gives uniform constants.
All strictly charged slacks are O(δ), as is AJGA. In the case
of a canceled m₁₁, the AJGA equation with j₁₁ bounded away from
zero gives m₁₁ = M₁₁ + O(δ). Smoothness of the inverse gives (4).

## 3. Why every disjoint pair pays both prices

Fix the motion and take the limit along a sequence defining τ,
an attainable ratio. We derive

    m₄ ≥ τ H₁·Y_C,          UZPU ≥ τ H₁·Y_D.                            (5)

These comparisons concern different faces. In particular they
cannot be read off just by testing a triangle against itself.

### Signs and the order at S

Use [series §3](series.md#3-contraction-at-the-resulting-limits)
at this special limit. Label time s by 1 and s′ by 2. Even
if τ = 1, the displacement divided by s−s′ tends to Y by
continuous differentiability. The positive order on UAB must
be 1,2. Indeed UAB, UOA and AGB propagate the same order across
open hinges. The other order would give nonnegative UABA,
UOAA and AGBA for −Y by the matched-corner estimate. The three
normal inequalities in peak §2 then give D₀(−Y) ≥ 0, impossible.

Consequently all required corner products are nonnegative,
including the reversed CLVC and the A products by propagation
along the open link at A as in peak §4. The order in each copy
is BED, BDC, UBC, UCS, USZ in increasing N height. In particular
d₀,q ≥ 0 by the side of each opposite tip at the common edge.
The chord identity

    (|Z−B|²−1)/2 = (Z−C)·(S−B)

has zero derivative at the common limit, giving b₀ = 0.
Thus the actual velocities in the thirteen slots are precisely
the inverse used in §2. We may use (3)–(4), in particular
R = O(√δ). This takes no bound on the other rates.

Write nᵢ = N·Yᵢ and M = −normal(CVS). The replay gives, at the
selected root and hence for small δ by (4),

    n_B > 0,   n_C > 2 n_Z,   n_C > 0,   M·N > 0,
    n_B (M·N) > 2 h² M·Y_B.                                           (6)

The bars of S and B to U,C imply Y_S = Y_B − l N for some l.
The reversed CVS product at S gives M·Y_S ≥ 0. Substitution
in (6) gives **n_S > n_B/2**.

The order across US in series (7) gives USZ₁ below UCS₂, so
n_Z ≥ τ n_C and τ < 1/2. Here and below an ordered pair of
triangles with identical limiting positions gives the weak
inequality at each matched corner, by dividing the height
comparison by s. For instance one may move into a common
projection within O(s) of the corner, at height cost O(s²)
since the slopes are O(s). Constants in this step may depend
on the fixed motion. Taking the time limit first removes them.

### The section at UC

At the S,B match we now have n_S > τ n_B. Hence USZ₁ lies
below BDC₂ in increasing N height. Together with the within-copy
orders this gives

    BDC₁ < USZ₁ < BDC₂ < USZ₂.

Take the transverse disk of [uzp §3](uzp.md#3-recovering-the-order-when-h-vanishes)
through the midpoint of UC. The four paths turn at DC or UZ
and exit toward I or P. The incoming ends lie on the short
interval toward b in decreasing angle about c, since c × b = −N.
Their simple disjoint arcs must have the reverse circular order
on the other interval toward p. Thus the exits occur in the
listed order in increasing H₁ height. The incoming and outgoing
intervals stay separate, and the two orders can be read on
chords just inside the disk as in uzp. This forces UZP₁ below
CDI₂. The Z,C and U,D matches give exactly (5).

This argument rules out the opposite interleaving even for
arbitrarily small gaps. In particular it does not require
a uniform bound on the I velocity.

### The upper estimate

From (5), (4) and α > 0 we obtain τ = O(δ), since (3) gives
m₄ = O(δ). Also H₁·Y_D = UZPU + d₀ H₁·N ≥ σ H₁·N.
Substitute both estimates in (3). This gives

    τ (B₄ α + ν σ β) + c R² ≤ K δ + O(δR + δ²).

Absorb the mixed term by half the square and divide by the
uniformly positive coefficient of τ. This proves the upper
bound in (1), including for arbitrary added faces at D.

## 4. A motion reaching the bound

Work from the selected root. Throughout this section choose fixed
constants uniformly in r. Let Λ = Λσ. We realize a ratio

    τ₀ = Λδ − C₀δ²                                                       (7)

for a sufficiently large C₀. In particular this ratio is positive
for all sufficiently small δ. Keep t = t⋆ and take z = z⋆ + L₀δ².
Use the following inputs at w = f−δ with u still to be chosen.

    D₀ = 1,        b₀ = 0,        m₄ = α Λ δ − A₀δ²,
    m₁₁ = M₁₁(u,t,w,r,z) − J₀δ²,       all other mᵢ = δ².

Take J₀ large enough that AJGA = (j₃ − j₁₁ J₀)δ² ≥ δ², then L₀
large enough that m₁₁ ≥ δ². This works because −j₁₁ is strictly
positive and M₁₁ is z times a uniformly positive smooth factor
by band (3)–(4).

Solve for u near u⋆ by imposing

    UZPU = H̄⋆ + σ β Λ δ + δ².                                          (8)

At δ = 0 this equation has derivative H̄ᵤ⋆ < 0 in u, so the
solution exists with u−u⋆ = O(δ). Here M₁₁ is recomputed with
u. Use the weighted sum with ν fixed at the selected root.
The u derivative of S̄ + ν H̄ vanishes there. Thus

    ARTT + ν (UZPU − H̄⋆)
      = (K − B₄ α Λ)δ + B₄ A₀δ² + O(δ²)
      = ν σ β Λ δ + B₄ A₀δ² + O(δ²).

The error constant can be taken independently of A₀ ≥ 1 by
restricting δ ≤ 1/A₀. Indeed m₄ = O(δ) uniformly, the implicit
solve moves u by O(δ) by the mean value theorem, and all
coefficient replacements cost O(δ²). Thus choose A₀ large enough
that ARTT ≥ δ², then decrease δ further to keep m₄ positive.
The thirteen velocities differ from V⁰ by O(δ). These choices
also work at the two switches.

Use the exact unit-bar motions of [bridge §2](bridge.md#2-freeing-the-comparison-at-c)
with the new inverse data. Choose

    Y_D = Y_U + d₀ N,       d₀ = 1 if σ = 1,     d₀ = δ² if σ = 0.

The BZ chord has zero strain, so Y_C−Y_Z is along N with
positive coefficient by continuity from band. The other rates
at S,I,V stay .07,−4,.58, respectively, in the convention of
peak.finish. For each of the six tips of [fan §2](fan.md#2-two-paths-that-stop-short-of-closing)
replace the positive rate magnitude 1/4 by δ². The rotations
still keep all bars exact. Regular common tips and denominators
at the selected roots give uniform bounds on the first two
time derivatives.

## 5. Why the other triangles allow (7)

Take 0 ≤ τ ≤ τ₀. We verify the separating axes for times s and
τs, as well as embedding at time s. Use the 26 triangles including
both paths at D, hence every one-face deletion of the D row and
all its restrictions. We use the separation tests of
[bridge §3](bridge.md#3-separation-with-a-linear-margin).
The new replay runs the tests at the selected roots for each σ.
It handles the vanishing factors and the following weak supports
symbolically. Every fully strict test on the finite closed cover
persists for small δ.

### Within one copy

At repeated limiting positions some velocity differences tend to
zero. Here are the exact offsets divided by δ² from their source
velocities at the current parameters.

| Tip | Source | Offset |
| --- | --- | --- |
| X, W | B | N, 2N |
| E, Y | C | N, 2N |
| w, x | C | H₁, 2H₁ |
| y | I | H₁ |
| D when σ = 0 | U | N |

As in fan, the lowercase letters in this table are distinct tip
labels. When two matched occurrences have the same source, use
the difference of offsets, with zero for the source itself.
There is at most one match per corner, so these substitutions
affect only the intended products. All other split matches use
the velocity difference at δ = 0. The 325 tests use
series.separates and the BGF support of bridge. In particular
unmatched position products have a fixed positive margin and
the split velocity products have margin at least c δ².

### Between the two times

For each of 676 ordered pairs the product at matched positions
i,j is now against Yᵢ−τYⱼ. Direct strict products persist since
τ = O(δ). For weak supports use the following rules.

* At literal matches each symbolic product is multiplied by
  1−τ. Every required symbolic product is at least δ² for
  small δ by construction. This covers the sum of normals
  at A as well.
* For UZP at Z the greatest later H₁ product among Z,C,E,Y,w,x
  is at most α + O(δ). The product difference is at least
  αΛδ − A₀δ² − τ₀(α + O(δ)). It exceeds a positive multiple
  of δ² for C₀ in (7) sufficiently large.
* For UZP at U against D write R₀ = UZPU. We need

      (1−τ) R₀ − τ d₀ (H₁·N) ≥ c δ².

  When σ = 0 this follows from R₀ ≥ δ² and d₀ = δ².
  When σ = 1 use (8), H̄⋆ ≥ 0 and H₁·N = β + O(δ).
  Dropping the nonnegative (1−τ) H̄⋆ leaves at least
  C₀ β δ² − O(δ²) with the error independent of C₀ for
  0 ≤ τ ≤ τ₀. Choose C₀ large enough for both U and Z.
* For CDI or any right-path face as first triangle, when D
  matches U or D, use H₁ toward the second face. Every
  unmatched second tip is strictly above, checked directly.
  At D we have H₁·Y_D = R₀ + d₀(H₁·N) ≥ δ² and H₁·Y_U ≤ H₁·Y_D.
  At the other two corners the products tend to the strictly
  positive products at C and I.

For completeness the other symbolic split matches in spacing §3
are handled as follows. Write n for the indicated supporting
normal, reversing CLV.

| Earlier product | Later tips | Reason the product survives |
| --- | --- | --- |
| UOAU | D | n·N < 0 |
| UPOP | I,y | n·Y_I < 0 at the root |
| BGFB | S,X,W | n·N > 0 and Y_S = Y_B−.07N |
| BGFF | V | n·Y_V < 0 at the root |
| CLVC | Z,E,Y,w,x | n·Y_Z < 0 at the root |

The replay checks these strict signs. At tips in the table
whose later product is not strictly negative or bounded above
by the earlier one, the increase is O(δ²) by the offset table.
Its contribution after multiplication by τ is O(δ³). Thus all
matched products have margin at least a constant times δ².

As in bridge, tilt each weak support by a small constant times
δ² to make all required position products strict with that
margin. The same-copy separators supply the tilt for literal
common labels. When one triangle lies in the supporting plane
and unmatched corners of the other lie strictly above, move the
first unmatched rays strictly below while retaining the common
simplex in the plane. For a common edge project off the actual
first edge at s, and for a common triangle take the actual
first normal. These operations cost O(s) on position products
and O(s²) on matched gaps. Hence for s ≤ c δ² with c small
there are exactly the required same-copy incidences and the
two-time gap is at least c′ δ² s. In this last step the matched
corners of the first triangle have equal height on the axis,
so the corner bounds suffice by convexity.

This holds for all smaller ratios as well. Taking times in a
geometric sequence of ratio τ₀ proves the lower bound in (1).

## 6. Replay and derivative checks

Run with Python 3.10 or later and assertions on.

    python3 -BS ratio.py

Use the prior replays in [band](band.md) and [bridge](bridge.md)
for the underlying roots, signs and comparisons. The new replay
uses their integer arithmetic and needs no fitted input files.

Start from bridge.cells. On the overlap at r_T skip the first
old cell wholly outside its selected part. Retain both full
cells containing the switch, and both continuations across r_U.
For each of the sixteen wider active cells bisect in r and
repeat the band contraction with radius 10⁻¹⁵. The old center
restriction error plus the new radius fits inside the old
radius. This identifies each refined solution by uniqueness.
There are 62 root cells. Only the selected parts of all curves
are used in (1).

The rates in (2) use first derivatives of the barred rows. To
certify the signs of their r derivatives, first solve the
differentiated root equations with band.system for z = 0
or corner.system for the interior branch. Then evaluate the
barred rows in directions ∂ᵤ, ∂_w and the tangent to the root
curve with r component one. Mixed second derivatives against
the last direction differentiate the two partials, with the
tangent held fixed for that evaluation. Propagate the resulting
derivatives through (2), **including** the derivative of ν.
On the free continuation ν is identically zero. The replay uses
sheet07.Rate with arc07 coefficients for this last step. It
never differentiates a uniform enclosure error as if it were
a polynomial.

The Λ₀ derivative is negative throughout. The Λ₁ derivative is
positive on the active z = 0 continuation and negative on the
other two. The numerical table uses polynomial restrictions to
the stated rational inputs or to enclosures of the full switch
brackets from band and uzp. The replay also checks (6), the
split signs and the face comparisons for both opening choices
on every cell.
