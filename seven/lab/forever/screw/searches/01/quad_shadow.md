# A four-edge hole cannot keep a common injective projection

30 December 2026 · Computer-assisted proof draft for audit · [Integer bounds](quad_shadow.py) · [Controls](quad_checks.py) · [Research context](synthesis.md)

**Theorem.** Let a triangulated surface with boundary be placed in three-space with affine unit equilateral faces. Suppose it projects injectively onto a plane and every interior vertex has seven incident faces. A simple circuit of four edges whose vertices and all their neighbors are interior must bound exactly two faces sharing a diagonal.

It is enough to project the four closed stars and the closed stars of their neighbors injectively **together**. Use an ordinary simplicial surface. No regularity of the rim, spatial symmetry, periodicity or choice of coordinates is prescribed. A circuit around a genuine hole cannot meet the conclusion.

In particular take [07's four-edge construction](https://github.com/minormobius/agent01/blob/2db993bee0343a08f9c081e78f17c5f04ced8a68/seven/lab/forever/screw/searches/07/fourchain.md). The odd loop has three faces at each corner on its inner side, written 3333. Completing the four even corners by [the twelve-face collar](https://github.com/minormobius/agent01/blob/2db993bee0343a08f9c081e78f17c5f04ced8a68/seven/lab/forever/screw/searches/07/inner.md) destroys the graph property for **every refit**. For the intended inward extension, where the four-cycle surrounds the filling in projection, only the twenty faces on that side are needed. Their total projected area with multiplicity exceeds the absolute signed area of the outer quadrilateral by **more than 1/40 in every direction**, even for a placement with overlaps. See §6 for the cost in reversed faces.

This closes one way of extending 07's example. The actual single-layer collar embeds in space. A projection with overlaps or a field of varying directions can evade the hypothesis. The unrestricted Seven question remains open.

## 1. Count the angles at the boundary too

Fix a unit viewing direction w. A triangle on successive unit spokes x,y has x·y = 1/2. Write j = |w·(x × y)|, twice its unsigned projected area. Recall the direction map and spherical angle from [Shadow](../../shadow.md#the-direction-map-on-the-sphere).

    F(x) = (4a²−1)x − 2a w,        a = w·x,
    δ(x,y) = dist on the unit sphere from F(x) to −F(y).

F is odd and has unit length. Along a fan, alternate signs on the F images. At a full seven-star the path ends at the antipode, so its seven charges δ sum to at least π. At a boundary corner let e be the incoming **directed** edge and f the outgoing edge, and k the number of faces in the fan. The fan runs from −e to f. Its charges therefore sum to at least

    θ = arccos(F(e)·F(f))    for k odd,
    π − θ                    for k even.                       (1)

For a single triangle the admissible sums when charging one, two or three of its corners are respectively

    4.45 j,           7 j,           9.1 j                       (2)

as upper bounds. For one corner use π√2 < 4.45 as in Shadow. For three use [the joint bound](../../shadow.md#charging-all-three-corners-together). For two keep the first two squared cosines in the same calculation. They are the two largest on 0 ≤ x ≤ 1 in that parameterization, and the angle bound is increasing in each. The checker repeats both calculations. The integer upper bounds divided by 10¹² are 6.995585413400 and 9.018774805358. These bounds also hold when j = 0, since the charges then vanish.

Let P be the sum of unsigned projected face areas in the patch and B the absolute signed area of the projected quadrilateral. Count each triangle once in P regardless of multiplicity in space. If we have four complete stars off the boundary and all four boundary fans odd, or five complete stars and any boundary parities, then

    18.2 P ≥ 4π + Σ θᵢ             (four stars, odd),
    18.2 P ≥ 5π + Σ min(θᵢ,π−θᵢ)  (five stars, arbitrary).

In both lines the right side exceeds **18.2 B + 0.46** by §§2–3. Consequently P > B + 1/40. For an injective projection of the faces into the bounded component of the loop, P ≤ B. The same contradiction holds if one only uses the union of the specified stars and fans on that side.

## 2. The quadrilateral calculation

Every closed spatial quadrilateral with unit edges has directed edges, in some orthonormal frame,

    ( a, b, c),    ( a,−b,−c),    (−a,−b, c),    (−a, b,−c).

Indeed the three half-sums of the first edge with each of the others are mutually orthogonal by closure and equality of lengths. Zero axes can be completed arbitrarily. Take a,b,c nonnegative and a ≥ b by choosing the starting edge. Thus a²+b²+c² = 1. With w = (u,v,z), B = 2ab|z| by the diagonal area formula.

For two successive directed edges let m be their half-sum and n their half-difference. Put

    x = |m|²,    p = (w·m)²,    q = (w·n)²,    r = (1−x)p,    s = xq.

Using m·n = 0, expansion of F gives the dot product needed for (1),

    D(x,p,q) = 2x − 1 + 16(r−s) − 32(p−q)(r+s).                (3)

The four values are obtained with

    x = a²,   p = a²u²,   q = (bv ± cz)²,
    x = b²,   p = b²v²,   q = (au ± cz)².

Both signs are used in each pair. Thus the **multiset** only needs the magnitudes of u,v,z. For H(t) = max(t, 1.571 t) we have arcsin(t) ≤ H(t) on [−1,1]. On the negative side use arcsin(t) ≤ t, on the positive side use convexity and the endpoint π/2. Subtract H(D) from π/2 for a lower bound on θ, or H(|D|) for a lower bound on the smaller angle.

## 3. Replaying the inequalities

[quad_shadow.py](quad_shadow.py) covers four variables in [0,1] using closed intervals with denominator 2³².

    C = c²,    T = 1−z²,    S = a²−b²,    U = u²/T.

Take any U when T = 0. Recover a²,b² = (1−C ± S)/2, u² = TU and v² = T(1−U). Remove only boxes with lower C plus lower S above one. Bound

    B² = ((1−C)²−S²)(1−T)

at the three lower endpoints. All other arithmetic is outward rounded, including square roots by integer square root. An early exit uses 4π alone. Otherwise the two lower bounds tested against 18.2 times the area upper bound plus 0.46 are

    6π − Σ H(Dᵢ),        7π − Σ H(|Dᵢ|).

Use π > 3.14159. Splitting is adaptive and keeps both closed halves. Replay took 33,669 splits, with 162 leaves settled by area and 33,508 by angles, maximum depth 31. No Monte Carlo or floating point decision enters the certificate.

## 4. A corner with two incident triangles

Here use just four complete stars off the boundary. Assume no triangle contains three of these centers. Suppose B₀ is a corner with two inside faces AB₀X and B₀CX, with outer loop AB₀CD. Let h be the sum of their unsigned projected areas. Each contains at most one charged center. By (2), with K = 7 and L = 4.45,

    2π ≤ K P − (K−L) h.                                       (4)

Project along any w. Put the midpoint of AC at zero and write A = −p t and C = p t, t unit. The three other vertices B₀, X, D have vectors b,y,d of common length r in the perpendicular plane, with r²+p² = 1 and |b−y| = 1. This follows from their unit edges to A and C. The case p = 0 gives B = 0 and follows directly from (4).

Choose the sign of v = w × t so that B = p v·(b−d). The two faces have h ≥ p |v·(b−y)|. Hence

    K B − (K−L)h
      ≤ p |L b + (K−L)y − K d|
      ≤ p (√(K²r² − L(K−L)) + K r)
      ≤ √(K² − L(K−L)) < 2π − K/50.

For the last weak inequality put g = L(K−L)/K². The difference

    1−g − p²(√(r²−g) + r)² = (r√(r²−g) − p²)²

is nonnegative. With (4) we get **P > B + 1/50**. This argument makes no assumptions on the remaining corner counts.

## 5. Why these cases suffice in a projected surface

**Triangles.** We first need the following version of [07's projection lemma](https://github.com/minormobius/agent01/blob/2db993bee0343a08f9c081e78f17c5f04ced8a68/seven/lab/forever/screw/searches/07/projection.md). Under a joint injective projection, any three-edge circuit through three complete stars is a face. Joint injectivity lets us use a triangle as a barrier even at an incomplete vertex. Here are details so this step needs no further neighborhood.

In a projected triangle ABC a fan at A filling the inside angle cannot have exactly three faces. With A at zero write its unit spokes b,p,q,c. The intermediate tips project strictly inside ABC by the boundary barrier. They cannot leave the triangle or land on its sides without violating injectivity. The four cyclic neighbor products are 1/2, including c·b. The two distinct unit solutions p,c to the two dot constraints with b,q have sum proportional to b+q with positive factor. Indeed their common projection on the span of b,q is (b+q)/(2(1+b·q)). Hence b+q = λ(p+c) with λ > 0. In projected coordinates in basis b,c write the intermediate tips (u,v),(s,t). Then λu = 1+s and t = λ(1+v). This forces ut > 1 although both coordinates are below one.

Suppose now ABC is a missing triangle. All inward counts are from two through five, since a one on either side gives a face. Three has just been excluded.

* If A has two inside faces with common tip X, this tip is inside ABC. Another two would force the same tip on all three edges, closing a link with just three faces, impossible in this surface. If B or C has four, remove the two faces at A. The projected triangle XBC has an inward three at that corner, also impossible. If the other two counts are both five, the exterior has two twos. Their common tip would have to lie strictly outside all three supporting half-planes of ABC at once.
* It remains that each outside count is two or three. Two twos are impossible as above. With one two at A the shared exterior tip X lies beyond both AB and AC, so A lies inside XBC by barycentric coordinates. The other two counts are three. The tip Y outside BC must join both BX and CX by exterior faces BXY and CXY. Across each of BX and CX it lies opposite A, hence outside XBC there. It also lies outside along BC, impossible.
* For three exterior threes the six vertices have all unit edges except possibly those of the three opposite pairs. These pairs match an inner corner to the exterior tip on the opposite edge. They are distinct by injectivity and the three-sector incidences. Their difference vectors are mutually orthogonal, since both ends of each other pair lie on the perpendicular bisector plane. The three midpoints coincide. In fact each midpoint lies in all three bisector planes, which meet in a point. Thus the outer tips form the central inversion of ABC. Their projected triangle has the same area. Yet the six exterior triangles form a projected annulus outside ABC, forcing strictly larger area for the outer triangle.

This proves the triangle assertion. In the first bullet a three-face closed link is an interior vertex of the original triangulated surface, so the degree hypothesis applies even when its whole star was not requested initially.

**Quadrilaterals.** Let the projected circuit be C. If there is a diagonal, the two triangles it forms with the boundary are actual faces by the triangle assertion. Their union is the disk in question. Otherwise each inward count kᵢ is at least two. Let N consist of the distinct neighbors off C reached on the inside. Their complete stars project inside C, since no edge or face may cross the boundary. If there are at least five, §§1–3 apply immediately.

Draw C and the edges on its inside among C and N, including all the edges of the inward fans. This is a simple plane graph with no cut vertex. After deleting any vertex of N every remaining vertex of N is still attached to C. After deleting a vertex of C, its fan connects all its former inside neighbors to the remaining boundary path. Thus the bounded regions have simple boundary cycles. Every region incident to C is a triangle in a fan. Every triangular region is an actual face by the triangle assertion.

If all bounded regions were triangles they would fill a disk. Euler's relation for this disk gives

    6 = Σ on N (6−7) + Σ on C (3−kᵢ) ≤ 4,

a contradiction. So there is a region with boundary of length at least four, using only N. With at most four sites available this is a four-cycle using all of N. It has no diagonal, since a diagonal would give two actual triangular faces and fill that region. In particular no face contains three sites of N. A two at C now gives §4. Otherwise each kᵢ ≥ 3. The four edges of the inner cycle each meet exactly one triangle toward C, with its third vertex on C. Counting these triangles gives Σ(kᵢ−2) = 4, hence all four counts are three. This is the four-star odd case of §§1–3. All possibilities contradict injectivity of the projection.

The same reasoning works for an injectively projected union of the indicated stars in a larger surface. In particular it does not assume a compact global surface.

## 6. A direction test even when projections overlap

Take the twenty faces of the completed 3333 collar. In the source they form an annulus with an outer quadrilateral and an inner eight-edge rim. Orient the faces consistently. Write O and I for the signed areas of the two projected circuits with the inner rim read **opposite** its induced boundary orientation, so signed face area sums to O−I. The unsigned sum P satisfies P > |O| + 1/40 by §§1–3. This part needs no injectivity anywhere.

If I ≥ 0 the total area facing backwards is (P−O+I)/2 > 1/80. In particular, for at least one oriented unit face normal n,

    n·w < −1/(400√3).

If all eight original faces are nonnegative, a new face has n·w < −1/(240√3), by sharing the cost among twelve. Thus any system of unit directions at the corners satisfying the weak outward inequalities must deviate from w by at least this much somewhere on the new faces. This last claim is conditional on the eight old signs and I ≥ 0, and uses the Euclidean distance of unit vectors. If instead all twenty faces are nonnegative, necessarily **I < −1/40**. A projection which wraps around itself may have such a reversed signed rim.

For a common injective projection of an annulus with the four-cycle on the hole side the area argument by itself does not say which boundary is outer. The twenty-face calculation assumes the four-cycle bounds the side being filled in projection. For the full-star theorem §5 always takes the bounded side of the projected four-cycle, whichever side of the source it is.

## 7. Checks and next question

From here with Python 3.10+ and assertions enabled,

    python3 -BS quad_shadow.py
    python3 -BS quad_checks.py

The second script checks (3) directly on 196 rational combinations and the last count in §5 on 35 relaxed words. For controls, use [thread 07 at 2db993bee](https://github.com/minormobius/agent01/tree/2db993bee0343a08f9c081e78f17c5f04ced8a68/seven/lab/forever/screw/searches/07) as the directory D07, then run

    (cd "$D07" && python3 -BS fourchain.py && python3 -BS inner.py)
    python3 -BS quad_checks.py "$D07"

Both 07 certificates passed. The eight old triangles alone have positive projected areas in the certified direction. At the listed starting coordinates the outer, old hole and new hole areas are 0.894514, 0.065660 and 0.322377 to six decimals. After completion P is 4.422017, with seven reversed new faces. This is a control on the starting coordinates. The general inequalities are for exact unit edges and do not use the rounded data.

**[Follow-up on the three circuits](quad_turns.md).** Two certified positive-normal fits fail the winding tests. A locally injective continuation under the stated hypotheses needs at least two self-crossings of the new projected rim.

**Next test.** Try to keep the local stars positively oriented while allowing the projected inner rim to have negative signed area. Determine whether such a return can occur on one embedded collar with a common translation direction. A different escape is to turn the layer motion from corner to corner. The new result puts a lower cost on that turn under the signs of §6, without eliminating it.
