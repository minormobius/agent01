# The missing edge at 28 is too short for every choice of four angles

In the [146-star construction](long_straight_146.md) one might discard the entire fifth ring and rebuild just the star at 28. Even that fails. There is a quantitative obstruction involving only the fourth disk, with a margin of more than 6% of a unit edge.

## Claim

Translate 28 to the origin. Its old link is 27–11–29. From each end E of this link attach two equilateral triangles (28,E,A), (28,A,U). Write B,V for the two new tips from the other end. Allow **all four angles** to vary independently. Require the added triangles on each side to meet the fourth disk only as prescribed. There is no need to impose any separation between the two new sides for the following estimate.

For either control, including any exact unit fourth disk within coordinate distance 10⁻⁵ of that control at the 26 sites used by the test, the terminal rays obey

    U·V > 14/25,       |U−V|² < 22/25,       |U−V| < 0.939.

Closing the link 27–A–U–V–B–29–11 requires |U−V| = 1. Thus freeing just the fifth ring cannot work here. Even with arbitrary changes elsewhere, a successful repair must move at least one of the 26 sites outside that box. At each original control at least two sites in a specified enlarged set of 45 must change.

Here the two controls are the exact sample at k = 10⁻⁶ and the earlier interval family for sufficiently small positive openings. The box is applied to the coordinates in the common frame. This local obstruction does not decide the existence of another fourth disk with a completable fifth ring.

## Rational charts

For unit rays e and c with e·c = 1/2 define

    R(e,c,d,t) = e/2 + d ((1−t²)(c−e/2) + 2t e×c)/(1+t²).

The signs d = ±1 and −1 ≤ t ≤ 1 cover the entire circle of possible next rays. Take A = R(E,11,d,sx), then U = R(A,E,h,y). In this formula labels denote rays from 28. We use 0 ≤ x ≤ 1 and s = ±1. The second chart uses signed y and h = ±1.

The [integer replay](long_straight_chord.py) proves that each side must lie in the following outer bounds. All retained second charts have h = +1. Endpoints in the table are exact.

| E | d | s | x interval | y interval |
|---|---:|---:|---|---|
| 27 | −1 | −1 | [0.480, 0.915] | [−0.004, 0.600] |
| 29 | −1 | −1 | [0.430, 0.695] | [−0.042, 0.535] |
| 29 | +1 | +1 | [0, 0.010] | [−0.340, 0.050] |

The [first filter](long_straight_gates.py) checks the complementary x intervals by the one-variable Bernstein test. For each surviving interval, the second filter covers the full negative chart and both excluded tails of the positive chart. The witnesses are intersections of disjoint edges and triangles in the old disk and the two proposed triangles. As in the [two-angle proof](long_straight_paths.md), either a strict test or two tests with opposite weak requirements on one determinant certify a collision, including equality.

## Why degree two suffices in each angle

Each ray A has a quadratic numerator in x over 1+x². The numerator for U has degree at most two in each of x,y over (1+x²)(1+y²). A signed volume can contain both A and U. By multilinearity in homogeneous point coordinates the bilinear term only uses A×U, and

    A×U = h ((1−y²) A×E + 2y (A/2−E))/(1+y²).

This follows from A×(A×E) = A/2−E. Thus every volume after clearing the same two positive denominators still has degree at most two in **each** variable. Its values on the tensor grid {0,−1,1}² determine it exactly. The verifier uses enclosing integer intervals for those values and linear interpolation in the coefficients, treating each admissible exact old disk separately. On the d = +1 chart, x = 0 identifies A with 11. A determinant containing both labels vanishes there identically in y. The verifier removes that exact factor x for x > 0, avoiding an artificial undecidable sign at the endpoint.

For a single variable, samples a,l,r at 0,−1,1 give power coefficients a,(r−l)/2,(r+l)/2−a. On an interval [L,H] a quadratic with coefficients a,b,c has Bernstein coefficients

    a + bL + cL²,   a + b(L+H)/2 + cLH,   a + bH + cH².

The code applies these transformations axis by axis. All coefficients of one strict sign imply that sign throughout the closed rectangle, since the basis functions are nonnegative and sum to one. Recursive midpoint subdivision uses the exact averaging identities for this basis with outward rounding.

## The last comparison

The two sides use independent variables. Consequently (U·V−14/25) times the four positive denominators has degree at most two in each of the four variables. For **both** possible pairings in the table, all 81 Bernstein coefficients are strictly positive on the full product box without any subdivision. This proves the chord estimate without selecting a branch for the final triangle.

On each enlarged control box the first filters accept 10 and 17 exclusion leaves, including 5 and 2 paired tests. The three second filters accept respectively 51+1, 47+1 and 107+106 leaves, with the second summand counting paired tests. The [data](long_straight_chord.json) store the witnesses and the three outer bounds.

## Single-vertex changes

The verifier takes the union of the old labels used above with the witnesses for the [pin tests](long_straight_paths.md#from-angles-to-changes). A unique change in this enlarged set would have to be at a site used in the angle or chord tests. At 25 of those sites a four-neighbor determination or a forbidden reflection rules it out. At 104 the neighbors 9, 21 and 105 allow at most one other position. The entire four-angle proof succeeds again after that reflection.

Run `python3 -BS long_straight_chord.py` with assertions enabled after the [baseline checks](long_straight_111.md#replay-and-next-question). The verifier reconstructs both 146-star controls. The next search should allow coordinated changes across several boundary segments. Moving a single obstructing triangle without reconstructing its neighbors can leave another collision at the same angle.
