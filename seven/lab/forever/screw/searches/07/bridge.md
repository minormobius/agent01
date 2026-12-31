# Seven 07 · Packing below the shut-hinge curve

31 December 2026 · Draft for independent review ·
[Replay](bridge.py) · [Two-variable arithmetic](sheet07.py)

At the fully shut hinge, with OB free, complete U,A,B,C and
leave out any one of the four triangles completing D.
For **every** fixed shape

    −.4 ≤ r ≤ −.365,          .83 ≤ w < f(r),

the maximum count at separation d and mark tolerance η is

    Θ(1 + η²/d + log(1 + η/d)).                                       (1)

Here f is the curve of [band §1](band.md#1-scope-and-results).
This fills the interval between the construction of [fan](fan.md)
and the local one just below f. The region in (1) occupies between
**.64447377193 and .64447377194** of the original parameter
rectangle. The straight boundary in fan gave 25/48.

Thus at d = η² each deletion allows order log(1/η) copies,
whereas completing D leaves only boundedly many. There is no
neighborhood condition in (1). Whether other limiting links
extend this region past f remains open.

[Spacing](spacing.md) gives a sharp pair distance estimate and
a count up to an additive constant on the new motion itself.
The limiting comparison there is at Z, even for the part of the
curve where another comparison at U changes the choice of link.

## 1. Scope and uniformity

Use the six marks, frame and embedded unit equilateral triangles
of [series §1](series.md#1-patch-and-frame) at H = 0. In one common
frame U,D,O,A,B,C are within η of 0,0,o,a,b,c respectively.
Write r = a·c, w = o·b, N = b × c and h = √3/2. All other vertices
are free. Distance means minimum distance between whole copies.
Use these faces with no identifications except by label.

    Base   UOA UAB UBC BDC UCS USZ UZP UPO AGB BGF BFE BED CDI CIL CLV CVS
    A      AOR ART ATJ AJG
    D      DEX DXY DYW DWI

Keep Base, A and any proper subset of D. Formula (1) holds for
every d > 0 and sufficiently small η > 0, uniformly on each closed
subregion a positive distance below f. There is also an infinite
disjoint family at each such template and positive tolerance.
The upper bound in (1) follows already by restricting to Base
in series. The quadratic lower bound comes from the complete disk
in [order](order.md), which has count Θ(1 + η²/d) throughout.

There is a uniform lower bound even as the template varies with η.
Write W = W(r,η) for the local cutoff in band and ξ = W−w.
For .83 ≤ w < W, the unrestricted count satisfies

    m ≥ c₀ (1 + η²/d + log(1 + η/d) / log(1/ξ)),                       (2)

with an absolute c₀ > 0 for sufficiently small η. Near f the
logarithmic term follows from band (1) by allowing its local
families. Away from f it follows from (1) here. Take the larger
of the two constructions for the quadratic and logarithmic terms.
No unrestricted upper bound with the divisor in (2) is asserted.

## 2. Freeing the comparison at C

Take a selected root u,t,f,r,z₀ from band. Write m₀ for its AORA
value, zero except on the new branch to the left of r_T. Use

    0 < δ = f(r)−w ≤ .0055,      z = z₀+δ,

keeping u,t fixed. Take the positions X from peak.geometry at
u,t,w,r,z. In the notation of [band §2](band.md#2-the-comparison-at-a)
use D₀ = 1, the BZ strain b₀ = 0 and these remaining coordinates.

    UOAU UOAO UOAA UZPZ UPOP BGFB BGFF q AORR ATJJ     δ/100 each
    AORA                                                m₀ + δ/100
    CLVC                                                p

Here q is the coefficient of N in Y_E−Y_C. We write the actual
motion as X−sY+O(s²). A corner word is the unnormalized oriented
normal of its face dotted with the indicated Y, reversing CLV.

Determine p by imposing **ARTT = 50δ**. More explicitly, let V be
the bar inverse with p = 0 and G its column for CLVC, numbered 8
with D₀ in slot 0. With n the normal of ART set

    b₈ = n·G_T,       L = n·V_T − 50δ,       p = −L/b₈,       Y = V+pG.

The inverse is linear. G vanishes at U and A by the order of
the solves. Over the full closed strip the replay gives

    −34 < b₈ < −23,            660 < ∂δ L < 1102,
    ∂δ UZPU > 4.9,             ∂δ AJGA > 1.8.                          (3)

At δ = 0 the selected equations give L = AJGA = 0 and UZPU ≥ 0,
including both switches. Thus 19δ < p < 48δ. Every prescribed
positive corner product, including the three in this calculation,
is at least δ/100. This use of CLVC lets the velocity at C vary
while the two tests at U and A retain their margins.

Use the exact unit-bar construction of
[peak §5](peak.md#5-a-matching-construction), now with q = δ/100.
In particular Y_C−Y_Z is a positive multiple of N, Y_S = Y_B−.07N
and Y_D = Y_U+N. The opening and F determinant are checked by
fourth.finish. The remaining common tips and all inverse solves
are regular by the strict denominator and radicand tests. Transport
the R,J spokes as in peak. The I,V rotations have rates −4,.58.
The smooth motions and their first two time derivatives have
uniform bounds on a common short interval by compactness.

Use the two paths at D from [fan §2](fan.md#2-two-paths-that-stop-short-of-closing).

    left       DEX   DXY   DYW
    right      DwI   Dyw   Dxy

In vertex labels only, lowercase w,y,x denote separate auxiliary
tips. Take prefixes of lengths k and 3−k for k = 0,1,2,3.
After renaming the auxiliary tips this realizes each deletion.
Smaller subsets follow by restriction.

## 3. Separation with a linear margin

For some uniform a₀ > 0 the copies K(s) embed and satisfy

    dist(K(s),K(s′)) ≥ a₀ δ s
    for 0 < s ≤ a₀ δ,      0 ≤ s′ ≤ a₀ δ s.                           (4)

K(0) is the limit image. We detail the axes since a merely
positive margin depending on δ would give less information.

There are 26 triangles including both auxiliary paths. Use the
325 unordered comparisons within one copy and all 676 ordered
comparisons against the limit as in [series §4](series.md#4-a-geometric-sequence-of-embedded-copies).
At a common limiting position of i in the first face and j in
the second, the tested vector is Yᵢ−Yⱼ for split labels within
one copy, or Yᵢ against the limit. The axis points from the first
face toward the second. Require strict position products for
unmatched corners and perpendicularity to shared limiting edges
or triangles. With no matches use all nine differences.

**Within one copy.** Direct tests give a uniform positive margin
on unit axes by the finite closed cover, with the factor δ/100
removed from Y_E−Y_C at a CE match. This only changes that one
test, since each triangle has distinct limiting corners.

For BGF against UCS, USZ or CVS use its normal toward the other
face. Its products with U−B, C−B, N and Y_F−Y_V are strictly
positive. Indeed the B,S comparison is Y_B−Y_S = .07N. For CVS
the second match is F,V, so the plane contains BF. Tilt slightly
through the shared vertex or edge to put the unmatched BGF
corners strictly below. Those rays are independent modulo the
shared simplex, so a uniform small tilt suffices. All same-copy
position margins are thus bounded below by a positive constant.
The split velocity margins are at least a constant times δ.

**Against the limit.** Direct tests again have uniform strict
margins. For the remaining pairs use these supporting planes.

* In peak.supports_old use the first face, reversing CLV, with
  every unmatched second corner strictly above. Tilt as above.
* In peak.supports take either face or UOA when the matched
  labels agree literally. The plane has the two weak sides.
  A strict position separator is available from the same-copy
  test. If all positions match there is nothing to tilt.
* At two A faces matching only at A, also allow the normals
  of AOR, AJG, UOA, or the sum of the AOR and UOA normals.
  For the sum, AO lies in the plane. Check all other rays on
  their strict sides. The same-copy separator again makes the
  weak inequalities strict. For example the sum works from
  UOA toward AGB even as the projected AO ray collapses.

In each case all matched velocity products before tilting are
uniformly positive or are among the rows proved in §2, with
the two products added for the sum. Thus they are at least a
constant times δ. The normals are bounded. Add a sufficiently
small constant times δ of the tilt, preserving these bounds and
giving unmatched margins of order at least δ. The normals used
are bounded away from zero, including the sum by the strict ray
tests when used.

As in series, for a shared edge project the axis off the actual
first edge at s. For a shared triangle use its moving normal.
This costs O(s) on positions and O(s²) on matched differences,
since those differences start at zero. Thus for s sufficiently
small compared to δ the same-copy tests leave exactly the
prescribed intersections. The ordered tests separate the first
triangle from the second at zero by at least a constant times
δ s, by taking convex combinations. Moving the second triangle
to s′ costs O(s′). This proves (4).

## 4. Covering the parameter rectangle below f

For fixed δ > 0 in the strip take an initial time a small
constant times η and decrease geometrically by a factor a₀δ
(reduce a₀ if necessary). By (4) this gives infinitely many
disjoint copies. Keeping times down to d/(a₀δ) gives the
logarithmic lower bound in (1), using a single copy if needed.
All choices are uniform for δ bounded away from zero.

The maximum of f(r)−(.845+(r+.4)/3) is below .005456189011 by
[band §6](band.md#6-reproduction-and-interval-certificates). Thus
the strip overlaps the fan range for every r. Fan supplies the
remaining lower bound down to .83. This proves (1).

For the area calculation integrate f−.83 over r and divide by
.035 times .04. Use the degree-eight root polynomials of band,
integrating each coefficient with exact rational endpoints in
its normalized coordinate. Bound the integrated error by cell
length times uniform root error. Omit the full brackets for r_T
and r_U, each of width 10⁻¹⁵, charging between zero and .04
times their lengths. The replay checks that the pieces and
the two brackets tile the r interval exactly.

## 5. Replay

Run with Python 3.10 or later, assertions enabled.

    python3 -BS bridge.py

The replay repeats the 47 root cells from band, fourth and uzp,
including both continuations over each geometric switch. The
derivative and strict interval tests run over the full cells.
Identities and nonnegative starting signs at δ = 0 are used
only on the selected parts. See band for root selection,
continuity, joins and the switch brackets.

[Sheet arithmetic](sheet07.py) uses two variables in [−1,1],
one for r and one for δ, with a polynomial of total degree six
and a symmetric uniform error, all in units 10⁻³⁰. Dropped terms
cost their absolute coefficient sum. For a product start with
the product of the two norms (absolute coefficient sum plus
error). Subtract the absolute value of each retained monomial
product **before** cancellation. This leaves the discarded
products and the full error contribution. Round each retained
coefficient down and charge one grid unit per coefficient and
one for the error. For a proposed reciprocal or square root
use the residual rules of [fourth §6](fourth.md#6-replay).
The derivative in (3) propagates by the chain rule independently
of the uniform value error.

For face tests bisect as needed by binomial substitution,
retaining the error and charging all coefficient roundings.
Convert the constant and two linear terms to shrink.Form in
units 10⁻¹², adding the discarded tail and uniform error plus
four grid units for rounding. A comparison proved on a parent
is inherited by both children. There are 149 terminal face
cells. The auxiliary inequalities for [spacing](spacing.md)
are checked in the same replay.
