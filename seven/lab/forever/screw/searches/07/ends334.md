# Seven 07 · Both ends of a shut hinge constrain the tip in 334

1 January 2027 · Draft for independent review · [Exact checks](ends334.py)

Keep the four lifted stars A,B,C,A′ of [lift §4](lift.md#4-a-finite-exclusion-for-approximate-returns).
Take a common limit of the proposed disjoint embedded unit pairs
with both errors tending to zero, without clearance. Use X,Y,Z for
the front tips of AB,BC,CA and x,y,z on the back.

**If Y ≠ A and Z ≠ B, then exactly one of the following holds.**

* y = A and Y = B−A+C.
* z = B and Z = A−B+C.

In particular the opposite-side case of [angle334](angle334.md)
is impossible already on four stars. We exclude every orientation
with the back three regular. On the remaining list a back contact
requires a flat front angle and three successive sign changes
by §6. We give necessary conditions only.

## 1. Use both ends

Here is a local observation for a shut hinge DE with opposite
tips T,T′. Use the limiting positions T = T′ = 0, D = d, E = e.
Suppose both face comparisons are positive in coherent orientation.
In **each** copy let the T face be higher along its oriented normal
than the T′ face. Write U for the limiting unit displacement of T
from one copy to the other, using the subtraction giving the positive
comparisons. Then

    (d+e)·U ≥ 0.                                                      (1)

Indeed normalize on D,E,T by the largest displacement and take
limits V. Opposed normals give V_D,V_E in the plane of d,e. The
[directional test](shut.md#3-a-directional-test-at-a-shut-hinge)
at **each** end gives

    (d+e)·V_D ≥ 0,     (d+e)·V_E ≥ 0.

The direction from the hinge toward either tip perpendicular to
the hinge is −(d+e)/2. Reversing which face is first at the other
end reverses both the normal and the order. The proof of that test
uses just these two triangles, so E can be a boundary vertex.

Use the linearized bars of DET. Subtract the hinge equation
from twice the sum of the other two to obtain

    (d+e)·(V_D+V_E) = 2(d+e)·V_T.                                    (2)

Indeed the left side is 2d·V_D + 2e·V_E by the DE bar. If V_T = 0,
both nonnegative terms vanish and d·V_D = e·V_E = 0 as well.
The plane condition kills both remaining vectors, impossible.
Thus (1) follows, and in this normalization V_T survives. We will
also use that both endpoint inequalities hold on the scale of T.
No comparison of tip speeds is assumed.

## 2. The central C when neither back tip returns

By [axial334](axial334.md), X = C. Use the links

    A     B X Z C z M x
    B     C Y X A x N y
    C     A Z W Y B y z.

The A row applies also at A′. Work at C and its **actual** neighbors
A′ and B. At A′, the opposite tips across A′Z are C and X′ on
A′B′. At B, those across BY are C and the first X. Both X′ and X
have the limiting position of C. Only A′B′X′ is needed at B′.

Suppose y ≠ A and z ≠ B. Use [angle334 §1](angle334.md#1-a-projection-using-a-whole-face)
with C = 0, a = A, b = B, h = √3/2, k = (a × b)/h. Write

    p = Z = a/2 − r(b−a/2) + h s k,    (−r,s) = (cos S,sin S),
    q = Y = b/2 − t(a−b/2) + h u k,    (−t,u) = (cos V,sin V).

In particular r,t ≥ 0 by the two projection tests there. Take
S,V in [π/2,3π/2]. Choose handedness so the back angles on CA,CB
are −β,−γ with β,γ in (0,π). This is possible by [motion §2](motion.md#2-a-three-sector-corner-forces-radial-motion),
which also gives tan(β/2) tan(γ/2) = 2.

Choose positive comparisons on the front at C. Its internal hinges
are open since b·p,a·q ≤ 1/4 exclude W = B,A and p = q. The back
internal hinges are open by hypothesis. Even if a rim hinge shuts,
a sign change there would be isolated at C. So both sides are
positive by [tetra244 §1](tetra244.md#1-which-tips). At A′ the
hinge A′X′ is open, so A′Z cannot change alone. Likewise BY at B.
Both front threes are therefore positive, through the two faces
with normal k on the AB lifts.

Write U for the limiting unit displacement of C. Put

    P = −a·U,      Q = −b·U,      G = √3 k·U.

The back three runs in reverse from the order a,z,y,b. Apply
motion (4) to −U with the negative back parameter. This gives

    P + Q > 0.                                                        (3)

## 3. Which face is higher

In both copies the face at C is higher along its oriented normal
at each of the two shut hinges A′Z and BY. We prove this for BY.
The proof at A′Z exchanges a,b and p,q and reverses link order,
keeping k as the positive height direction. Only the two actual
central neighbors and their own spokes enter this argument.

The normal of CYB is −D where D = (b × q)/h. In one copy the
normalized difference X−C tends on a subsequence to ±D. The
required direction is +D. As in [angle334 §2](angle334.md#2-order-and-the-boundary-of-the-projection),
in the link at B the exits about the repeated C spoke are toward
A at 0, Y at V and y at 2π−γ. If V < 2π−γ, the X leg must precede
the C leg toward Y by nonalternation. The increasing tangent is
−D, proving the sign. The short transverse cut argument there
applies at V = π too.

Otherwise let v = 2π−V, so π/2 ≤ v ≤ γ < π. Put j = sin v > 0,
so u = −j and t = −cos v. If the direction were −D, rescale about C
in units |X−C|. Then

    −h D = j(a−b/2) − h t k,
    −h D + L b = I a + J z,
    J = t/sin β,     I = j − t tan(β/2)/2,     L = j/2 + t cot β.

The half-angle relation gives tan(β/2) ≤ 2j/(1+t), whence

    I ≥ j/(1+t),     cot β ≥ (5t−3)/(4j),
    4j L ≥ 2+3t²−3t > 0.

For t > 0 the edge XB thus pierces the triangle CA′z. The actual
edge to B goes in limiting direction b and the three directions
b,a,z are independent. Divide the displayed intersection by h.
Strict positivity persists under perturbation, with the face and
edge coefficients going to zero in the original scale.

At t = 0 the limiting solution has J = 0. Use the whole XBY
triangle. Add ε q on the left, holding ε > 0 small and fixed,
and solve again for L,I,J. Now J = ε/sin β > 0 by height,
with L,I still positive. This gives an interior intersection
as before. The two triangles have distinct interiors in the
domain. At the exchanged end the actual edge used is X′A′ and
the extra face is X′A′Z. This excludes the other sign in either
copy even at coincident exit bearings.

## 4. Two incompatible inequalities

Apply (1) to A′Z and BY with the same tip C. It gives

    (a+p)·U ≥ 0,       (b+q)·U ≥ 0.                                   (4)

The oriented normal tests at C on the same faces give the second
column below. The first column is (4) doubled.

    3P ≤ r(2Q−P) + s G,       r G ≤ s(2Q−P),
    3Q ≤ t(2P−Q) + u G,       t G ≤ u(2P−Q).                          (5)

For s ≥ 0 multiply the first row by r,s respectively and add,
cancelling G. This gives 2Q ≥ (1+3r)P, also when r or s vanishes.
For s < 0 instead we have P ≤ 0. Indeed normalize the endpoint
motions in §1 on the scale of C. At A′ the velocity in the
a,p plane has form −P a + μ(p−a/2) by the CA′ bar. Its product
with a+p is nonnegative, giving μ ≥ 2P, and its product with k
is nonnegative on A′B′X′, giving sμ ≥ 0. The B row has the
same implications with P,Q and r,t and s,u exchanged.

Thus a negative sine is impossible by (3). For example if s < 0
then P ≤ 0 and Q > 0, contradicting either alternative for u.
With nonnegative sines we obtain

    P,Q > 0,     2Q ≥ (1+3r)P,     2P ≥ (1+3t)Q,
    r+t+3rt ≤ 1.                                                       (6)

If s = 0 then r = 1, t = 0 and the first row forces G ≤ 0
while the second requires G ≥ 3Q. Likewise u cannot vanish.

Finally (6) forces su > 2rt. Indeed r+t ≤ 1 gives
(1−r)(1−t) ≥ rt, and (1+r)(1+t) > 4rt for r,t < 1.
The zero-product case follows from s,u > 0. This contradicts
Δ = su/2 − rt ≤ 0 from [angle334 §2](angle334.md#2-order-and-the-boundary-of-the-projection),
now with the required strict front and back sides. This finishes
the regular back case.

## 5. A back contact requires a flat angle

Suppose y = A. In this section use only the **complete B star**
at the central C. The opposite tips X,C across BY coincide in the
limit. BX and BC are open by Y ≠ A, hence BY keeps its comparison.
Choose the four comparisons through y,C,Y,X,A positive. The other
three are positive as well. The loop A,x,N,y at B is a spherical
triangle of side π/3. Its two internal hinges are open. BA cannot
change alone since BX and Bx are open.

If u ≠ 0, the two opposed normal pairs on BCY,BYX and BXA,ByC
put the limiting unit displacement at B along the intersection
of the planes of BCY and ABC. Thus it is σ times the spoke
toward C, with σ = ±1.

Write i = a−b, j = x−b, l = N−b and e = −b for the C spoke.
The three normal tests on the triangle i,j,l give

    σ = sign det(i,j,l),      e in the nonnegative span of i,j,l.

Indeed the tests are the signed dual basis, and e·i = 1/2
fixes the sign. A unit vector in this cone has product at least
1/2 with i, with equality only at j or l. This follows from the
strict norm decrease in any nontrivial convex combination. Thus
x = C or N = C.

* If x = C, the face BxN supplies a ray from x to the tetrahedral
  apex N over ABC. Across BA, x must be higher than X toward N.
  Otherwise that ray pierces BAX by the centroid test of
  [both334 §3](both334.md#3-an-edge-crossing-at-the-tetrahedron).
  Here σ = −sign(k·N). Read X,A,x at B. The first normal is
  h k and the first face is higher along it precisely for σ = +1.
* If N = C, the ray from N to the apex x similarly forces N
  higher than C toward x across By. Now σ = sign(k·x). Read
  N,y,C at B. Again the first normal is h k and the first face
  is higher along it precisely for σ = +1.

In both cases the directional test at B requires the product
with e−i/2 to be nonpositive for σ = +1 and nonnegative for
σ = −1. Its value is 3σ/4. This proves u = 0, hence Y = B−A+C
in untranslated coordinates. Exchanging ends gives the corresponding
result for z = B, using the full A′ star. Both contacts together
would give r = t = 1, s = u = 0, contrary to p·q ≥ −1/2.

## 6. The flat case forces three changes

In the first remaining case take y = A and q = b−a. Then

    Z = z,    0 ≤ r ≤ 1/3,

and the comparisons must change across **each of A′Z, A′C, Cz**.
Exchange the ends for the other case. In this paragraph and the
proof below A′ always denotes the neighbor of C on the nonflat
side, even after an exchange.

Indeed p·q = −(1+3r)/4 ≥ −1/2. Choose handedness so s > 0,
giving π/2 ≤ S ≤ arccos(−1/3) < 2π/3. Write

    z = a/2 + cos θ (b−a/2) + h sin θ k,     0 < θ < 2π.

The back tip z cannot be b by §5. Choose the comparisons positive
on the front four at C. BC is open, so CBy also has positive
comparison, with normal −h k.

First suppose A′C keeps its comparison. So do A′Z and Cz since
their other flanks A′X′ and Cy are open. In particular the four
faces

    X′A′Z,    CA′Z,    CzA′,    Cyz                                    (7)

all have positive comparisons, where the list denotes incidences
and we orient by the links of §2. Call an outer hinge A′Z or Cz
high if its face containing the edge A′C is higher along its own
oriented normal, low otherwise.

* For θ > S both hinges are high in each copy. At A′ this is the
  disk order from §3, now with bearings 0,S,θ toward B′,Z,z.
  At C the repeated spoke is a, with exits toward b,z,p at
  0,θ,S. The A′ leg to z precedes the y leg to z in increasing
  bearing since S lies between 0 and θ. Thus A′−y points along
  the negative increasing tangent at θ, which is the normal of
  CzA′. Here the increasing tangent is (a × z)/h.
* For θ < S both orders reverse. The argument uses distinct exit
  bearings in each disk, even if an angle is π.
* For θ = S all four faces in (7) have the same limiting triangle.
  Heights along m = (a × p)/h are strictly monotone in list order
  by the [crossing test](../../paths.md#three-consecutive-faces)
  on the two triples at A′ and C. The order agrees between copies.
  Indeed the first three comparisons along m alternate −,+,−.
  Opposite monotone orders would make the three differences of
  heights monotone, which is impossible. Increasing order means
  both hinges high, decreasing means both low.

Use a common normalization on C,A′,Z,z. By §1 applied to A′Z
with tip C and to Cz with tip A′, both C and A′ survive. For
a low hinge all directional inequalities in §1 reverse, with
the same survival conclusion. Opposed normals and the A′C bar
give the velocities

    U_C  = −P a + L(z−a/2),
    U_A′ = −P a + μ(p−a/2),       μ ≥ 0,      L sin θ ≤ 0.

The signs use A′B′X′ and CBy. Put F = cos(θ−S). For high hinges
the following inequalities hold, all reversed for low hinges.

    μ ≥ 2P,      2L F ≥ 2P+μ,
    L ≥ −2P,     2μ F ≥ L−2P.                                         (8)

In the first row take products with a+p at the two endpoints
of A′Z. The first is 3(μ−2P)/4 and the sum by (2) is
3(L F−2P)/2. In the second row take products with z−2a at
C and z, translating A′ to the origin. The first is 3(L+2P)/4
and their sum is 3(μ F+2P)/2.

For θ < S the test of CzA′ at A′ gives μ sin(θ−S) ≥ 0,
so μ = 0. The low inequalities give P ≥ 0 and from the second
row sum 2P ≤ 0, contradicting survival of A′.

For θ > S and θ < π we have L ≤ 0. The high inequalities imply
2P ≥ −L and L F ≥ 2P. Unless L = P = 0 this requires F = −1,
impossible in this interval. For π ≤ θ < 2π, adding the last
inequality of each row gives

    (2F−1)(L+μ) ≥ 0.

Here L+μ ≥ 0. Equality L+μ = 0 would require μ = 2P = −L > 0
by survival, hence F = −1. Then θ = S+π and L sin θ > 0.
Thus F ≥ 1/2, impossible since π/3 < θ−S < 3π/2.

For θ = S with increasing heights, CA′Z is lower along m than
CzA′. The directional test at C on A′C gives
(p−a/2)·U_C ≥ 0, hence L = 0 by L sin θ ≤ 0. The high
inequalities give P = 0. With decreasing heights the test at
A′ gives (p−a/2)·U_A′ ≤ 0, hence μ = 0. The low inequalities
give P = 0. Both contradict survival.

Thus A′C changes comparison, forcing Z = z. At C the adjacent
change must be Cz since CZ is open. At A′ it must be A′Z since
shutting A′z too would shut all three edges of CA′z. This gives
the asserted three changes.

By compactness we now get a uniform positive exclusion tolerance
under fixed positive lower bounds on |Y−A|, |Z−B| and the distances
of both Y,Z from the plane ABC. The same holds with the last two
bounds replaced by lower bounds on |y−A|, |z−B| or instead
on |Z−z|, |Y−y|. No star beyond
the four is assumed. The surviving flat cases and a single front
side contact are open.

Run `python3 -BS ends334.py` here. The checks cover the bar sum,
the crossing and its endpoint, both normal rows, the polynomial
comparison, the two tetrahedral signs and (8). The incidence and
order arguments are analytic.
