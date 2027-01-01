# Seven 07 · A single side contact in 334 forces another shut fold

1 January 2027 · Draft for independent review · [Exact checks](side334.py)

Keep the four lifted stars of [regular334 §1](regular334.md#1-the-rim-signs)
with no clearance assumption. Suppose

    X ≠ C,    Y = A,    Z ≠ B.

Then **x = X or y = A or z = B**. Thus the back three at C cannot
be regular unless AB shuts. Exchanging A,B gives the same conclusion
for the other single side contact. This concerns common limits of
two disjoint embedded unit patches with matching errors tending to zero.

In particular [back334](back334.md), [both334](both334.md) and this
result give a uniform positive tolerance if the four distances

    |X−C|,    |x−X|,    |y−A|,    |z−B|

are bounded below by any fixed positive number. Otherwise take a
common limit by compactness. There is no extra restriction on Y,Z.

## 1. The order at the first AB

Use the convention of [back334 §1](back334.md#1-which-ends-of-which-edges)
for exchanging the ends. On the first actual AB edge the two
stars have shared X,x. At the central C the tested neighbors A,B
are both complete. One of them is the other lift of its label.
In the limit the links in order are

    A     B X Z C z M x
    B     C Y X A x N y
    C     A Z W Y B y z.

Use the regular front three at A and [motion §2](motion.md#2-a-three-sector-corner-forces-radial-motion).
After a choice of handedness the coordinates are

    A = 0,    B = (1,0,0),    C = (1/2,h,0),    h = √3/2,    k = (0,0,1),
    P(b) = B/2 + h (0,cos b,sin b),
    D = (h,−1/2,0),    Z = C/2 + h (cos S D + sin S k),
    X = P(T),    x = P(α),    0 ≤ α < 2π,
    0 < T,S < π,    t = tan(T/2),    tan(S/2) = 2/t.

In a single copy Y and A are tips across BX. Both have a unit edge
toward a C label. Put n = (B × X)/h. The direction of Y−A tends
on a subsequence to ±n. Project C onto the plane of B,X. This gives

    C = (1−cos T) B/2 + cos T X − h sin T n.

If cos T > 0, one of the C edges pierces the other tip's BX face
as in [back334 §3](back334.md#3-a-test-from-the-two-spokes-toward-b).
In detail the tip displaced toward +n sends its edge toward C
through the opposite plane, with two strictly positive coefficients
after rescaling by |Y−A|. The ray and the two face directions
are independent, so the intersection persists on the actual edges.
Thus T ≥ π/2.

In fact the direction must be **+n**. At T > π/2 we have

    −h n + r B = u Z + v C,
    r = (t⁴−t²+4)/(4t(1+t²)),   u = −cos T/sin S,   v = 1/t.

All coefficients are strictly positive. Since B,Z,C are independent
this would force YB through AZC for the other direction, now using
|Y−A|/h as length unit about A. At T = π/2 use YX instead, since

    −h n + (2/5) X = Z/2 + (3/5) C

and X,Z,C are independent there.

Apply the B disk of [both334 §1](both334.md#1-two-disks-at-the-first-ab)
when x differs from both X and C. In transverse angles measured
as in P, the two exits toward X are ordered first the strand to x
through A and then the strand to C through Y, since +n is the
increasing angle direction. Thus C must follow before x to avoid
alternation. Including coincident bearings gives

    0 ≤ α ≤ T.                                                        (1)

## 2. Axial motion at B

Suppose α < T and the back three is regular, i.e. y ≠ A, z ≠ B.
From here on use only the **central C** and its actual A,B neighbors.
At B the comparison on BX cannot change. Its two neighbors BY and
BA are open by X ≠ C and α < T, so a change would be isolated.
Choose comparisons positive through C,Y,X,A,x in this link.

Write a = A−B. The opposed normals on BYX and BXA put the nonzero
limiting displacement direction at B in the form

    d_B = λ a + μ (X−B).

The raw normal products from BCY and BAx respectively are

    h² μ sin T ≥ 0,      −h² μ sin(T−α) ≥ 0.

Thus μ = 0, even when α = 0. Write

    y−B = (C−B)/2 + h (cos v D′ + sin v k),    D′ = (−h,−1/2,0).

The regular back three gives sin v ≠ 0. The positive comparison
on ByC, across the open BC, gives h² λ sin v ≥ 0. Consequently
the axial product toward C is strict with sign ε = sign(sin v).

## 3. The repeated spoke at C

All comparisons at C are positive. The triangle loop A,Z,W,A
is regular, with three distinct spokes of mutual product 1/2.
The other loop A,B,y,z,A is a strictly convex quadrilateral in a
hemisphere by the regular back three. Only the joins can be shut.
Both are flanked by open hinges, so neither can change the sign.

By the proof of the [repeated spoke lemma](short_returns.md#2-two-parallel-edges-force-a-shut-hinge)
these two polygons lie in a common hemisphere. Their orientations
agree by the weak normal tests and their interiors cannot overlap
by winding. We use that proof up to the last step, allowing a
shared segment at a shut join. Indeed the hemisphere pole there
uses the regular quadrilateral and the repeated spoke, and all
triangle spokes have positive product with that spoke. The sense
is ε by the sign of det(A−C,B−C,y−C). Thus ε d_C after normalization
belongs to both closed polygons. Their intersection consists of
the A spoke alone or an edge out of it. A common segment must
follow opposite traversals, with the same length π/3 to the next
vertex in either polygon. The possible other ends are therefore
W = B or Z = z.

By the BC bar the product of ε d_C toward B must be nonpositive.
This rules out the A spoke alone and the entire edge toward B.
Hence

    z = Z,      (B−C)·(Z−C) = (1+3 cos S)/4 ≤ 0.

The regular back relation now gives v = T modulo 2π by the same
half-angle identity as in §1. In particular

    ε = +1,    t ≤ √2,    π/2 ≤ T ≤ S,    0 ≤ a·(y−B) ≤ 1/4.          (2)

## 4. Incompatible angles at the other two centers

The central C transmits the positive comparisons on CA to its
actual A neighbor. At that A use the regular front three and open
AB. The positive comparisons on both sides of CA with z = Z give
g₃ = 0. Write d_A = (U B + V C)/h + e k. The front and ABx tests
of motion §2 give

    U = e cot S,    g₁ = e cos T − V sin T ≥ 0,
    g₂ = e + g₁ ≥ 0,    V sin α − e cos α ≥ 0.

If 0 < α < T then e cot α ≤ V ≤ e cot T, forcing e ≤ 0.
Equality makes the direction zero. Now g₂ ≥ 0 gives V ≤ e/t,
hence cot α ≥ 1/t. Including α = 0, we have

    α ≤ T/2 ≤ S/2.                                                    (3)

Return to B with d_B a positive multiple of a. In the transverse
plane of AB the azimuths of x−B and y−B are α and S/2. Indeed
the latter has transverse coordinates h ((1−cos T)/2, sin T),
of ratio 2/t. The two steps x,N,y have positive comparisons.
The hinges at x,N are open since N = A would require a·(y−B) = 1/2,
and x ≠ y by their different axial products.

The projection of N−B is nonzero since its product with y−B is
1/2. Both projected steps have strictly positive dot products.
For each step subtract the product of the two axial components
from 1/2 and use (2), a·(x−B) = 1/2 and |a·(N−B)| < 1.
Their angles can only decrease in the P convention by the two
normal tests against a, with each decrease less than π/2.
Thus α ≥ S/2 without a wrap. Equality throughout (3) would put all
three on one meridian, with T = S and the x,y spokes at polar
angles π/3 and π/2 from a. No point there has angular distance
π/3 from both. This contradiction proves the claim.

## 5. A bound when AB shuts

Keep the single side contact, allowing either back contact. If
x = X, then **1 ≤ t ≤ 2**. Also if y = A in this case then
N = P(T−δ) where δ = arccos(1/3).

Use the first AB. The three consecutive faces BYX, BXA, BAx
are monotone in height over ABX by the [crossing test](../../paths.md#three-consecutive-faces).
By §1 the first is above the second along n. Thus X−x points
asymptotically along +n. The unit bars give

    Z = cos S B + (1−cos S) X/2 − h sin S n.

If t > 2 then cos S > 0. The projection of Z is strictly interior
to ABX, with equal positive weights on A and X. The XZ edge from
the higher tip therefore pierces ABx by the same rescaling as in
§1. This gives the upper bound. When y = A, the bars from N
to y,B,x leave just the two choices P(T±δ). For the plus choice
the projection has weights 1/3 on all three vertices and the
height along n is h sin δ > 0. This time xN from the lower tip
pierces ABX, giving the claimed minus choice.

Run `python3 -BS side334.py` here with the earlier controls.
The checks cover the strict ray equations, normals, angles and
axial products. The order and cone arguments are analytic.
