# A four-edge hole has room for only one inner star

30 December 2026 · Computer-assisted proof draft for independent review · [The band](collar.md) · [First cover](collar.cpp) · [Shape and view bounds](skew.cpp) · [Middle edge](middle.cpp) · [Skew example](skew_control.cpp)

**Theorem.** Take the eight unit equilateral triangles between two four-edge rims described in [the collar problem](collar.md). Require an embedding in three-space, affine on faces, and a direction along which projection is injective on each individual vertex fan of the patch. The projected rims are nested. **At most one of the four inner vertices can have a complete seven-star.** This is attained even for a spatially skew outer rim. All vertices of the band and the viewing direction may vary.

Here and below the two neighbors of a vertex we complete must keep locally injective projections on their enlarged fans too. They need not be complete. The theorem uses no joint injectivity of projection across disjoint faces. We use the previous proof that the band itself projects as an annulus. We now rule out the remaining opposite pair in every geometry.

There is a particular physical obstruction. In suitable cyclic order A,B,C,D on the inside, B and D have too little projected angle. If four new sectors close C with the local projection property, the **middle new edge passes through the interior of the old face on the opposite outer edge at A**. This remains true even if no sectors are added at A.

[The two opposite completions](collar.md#6-attainment-and-the-spatial-obstruction-in-one-example) pass all individual projection tests. That example has just such a spatial collision. The separate [exact square argument](pierce.cpp) is no longer needed for the upper bound.

## 1. Coordinates for the proof

Call the outer vertices P,R,S,T so that A lies on the equilateral triangle over PR, B over RS, C over ST and D over TP. The other four triangles are ARB, BSC, CTD and DPA. Name the vertices by the labeling in §6. Translate C to zero. Use the orthonormal frame in which

    B = (0,b,L),      D = (0,−b,L),      A = (a,0,f),
    2b = |B−D|,       L = √(1−b²),        a > 0.

Indeed B and D are unit from C and their sum and difference are perpendicular. Also A is unit from B and D, so f = |A|²/(2L). Use the cross product of the y and z axes for the x axis. The bounds below certify that this gives a positive a.

Use plane coordinates X(p)=pₓ+u p_z, Y(p)=pᵧ+v p_z. Let W=(−u,−v,1), w=W/|W|, and let [p,q] denote the determinant in these plane coordinates, equal to W·(p×q) in this frame. Write

    (X(D),Y(D)) = (−d,−g),       d = −uL,    g = b−vL,
    ρ = (Y(A)+g)/(X(A)+d),       ℓ = L+bv,
    K = 6/5 for v ≤ .05,          K = 7/5 for v ≥ .05.

At equality either choice works. Reflection in y=0 with relabeling B ↔ D, P ↔ R, S ↔ T changes v to −v. Apply the tests involving D in both labelings.

### Certified bounds

The two covers in §6 give the following necessary bounds, including for an open band before any completion. Where a closed interval is listed, use its endpoints rounded outwards on the 2⁻³⁰ grid. At most 10⁻⁹ per endpoint is added. The same rounding is used in the last check.

    .440 ≤ b ≤ .515,      −1.450 ≤ u ≤ −1.140,     −.210 ≤ v ≤ .210,
    .566 ≤ f/a ≤ .610,    |P|², |R|², |A|² < .90,
    X(A)>0,     ρ > .25,      g−ρd < .125−.6v,
    X(P−D)>0,   −.2 < Y(P−D)/X(P−D) < ρ.                         (1)

For a further test put

    λ = (g−ρd)/(ρ+K),      t = (1,−K,0) − (Kb/ℓ) W.

The bound used is

    W·t / ℓ + λ |t|² < 0.                                         (2)

The last bounds concern the three planes from C through the edges of the triangle APR. Normalize their inward normals in this frame. The following ranges specify the coefficients, with the same outward rounding.

    P × R, divided by its positive x component       (1,j,k),  |j| ≤ .210, .610 ≤ k ≤ 1.120
    A × P and R × A, divided by minus their
    negative z components                            (f/a,j,−1),  |j| ≤ .385.                (3)

In fact Pᵧ < −.30, Rᵧ > .30 and (P×R)ₓ > .07. The three vectors in (3) point to the respective remaining vertex since A·(P×R)>0 by the bounds. Thus APR is nondegenerate and avoids C.

## 2. The two narrow gaps

A projects to the right of C and B,D to the left, one above and one below C. The inner circuit A,B,C,D has positive signed area b X(A). C is reflex and the other three corners convex by simplicity. At D the projected gap lies between the rays to A and C with slopes ρ and g/d. Here 0 < ρ < g/d < .74 by (1) and convexity. In particular λ>0.

The gap angle α is smaller than .74−.25 = .49 in these plane coordinates. The [even-sector inequality](collar.md#5-which-corners-fail) uses **orthogonal** plane angles. To apply it we account for the choice of coordinates below.

Let s=g/d. The orthogonal projections of (1,ρ,0) and (1,s,0) onto W-perpendicular have positive dot product. Their angle α₀ satisfies

    tan α₀ = (s−ρ)|W| / (1+ρs+(v−uρ)(v−us)) < .47.

Indeed both factors in parentheses are positive, d > .97, |W| < 1.78 and s−ρ < .252/d. But the two spatial spokes have separation |A| = 2L(f/a)/√(1+(f/a)²) > .83 and < 1. Hence cos α₀ > .90 > 1−|A|²/4 and the spatial angle is less than π/3. Both alternatives for an even number of sectors fail. The same proof applies at B.

## 3. An ellipse traps the first spoke

Suppose C is completed. Name its new unit spokes q,m,q′ in order going counterclockwise from D to B through the missing angle. In particular q·D = q·m = 1/2. The projection of q−D lies strictly in the gap at D, between the rays to A and C. We will prove

    X(q)>0,     Y(q)+K X(q)>0.                                    (4)

First show that D·w > 1/2. The old spoke q₀ = D−T is unit and q₀·D = 1/2 since T is unit from C and D. Positive areas of CTD and TPD give

    [D,q₀]>0,     [P−D,q₀]>0.

Consequently, with h=(X(q₀),Y(q₀),0), we have hₓ>0 and −.2 hₓ < hᵧ < .74 hₓ. Indeed the first test says hᵧ < (g/d) hₓ and the second gives a lower bound with strictly smaller slope. The bounds imply

    D·w = ℓ/|W| > .41,      h·w > .54 hₓ,      D·h = −b hᵧ < .104 hₓ.

As q₀ = h + (q₀·w−h·w)w and q₀·w ≤ 1, substitution gives 1/2 = D·q₀ < D·w. This comparison is strict even arbitrarily near a view in which the old edge DT disappears.

Project the disk |p| ≤ 1 in the plane D·p=1/2. It gives an ellipse with interior since ℓ>0. The unique lift of plane coordinates (X,Y) is

    (X,Y,0) + ((1/2+bY)/ℓ) W.

The origin lifts to W/(2ℓ), of norm below one. The image of D is also interior by central symmetry about the image of D/2. The projected q lies on the ellipse boundary.

The line Y+KX=0 meets the two rays from D toward C and A at the origin and (λ,−Kλ) respectively. At the latter point the squared norm of the lift is

    |W|²/(4ℓ²) + λ (W·t/ℓ + λ|t|²) < 1

by (2). The whole triangle from D to these two points therefore lies strictly inside the ellipse. A boundary point in the angular gap has to be beyond its opposite side. This gives Y(q)+KX(q)>0. Also [D,q]>0 by the first new face. This gives Y(q)<(g/d)X(q), finishing (4).

The reflected argument for q′ gives X(q′)>0 with the corresponding upper bound on Y(q′). The angular order at C runs from D in the lower left through the rightward direction to B in the upper left. Thus m projects between q and q′ in the right half-plane.

## 4. The middle edge cannot miss

Use reflection if necessary to make Y(m) ≤ 0, choosing K in this labeling. Write

    q = (i,h,j),    m = (x,s,z),    (a₁,c₁)=(X(q),Y(q)),    (X,Y)=(X(m),Y(m)).

The conditions for the [six-variable check](middle.cpp) follow directly from §3 and the order of the rays.

    4ℓ² ≥ |W|²,   X ≥ 0,   −K X ≤ Y ≤ 0,
    a₁ ≥ 0,       −K a₁ ≤ c₁ ≤ 0,    a₁ Y ≥ c₁ X,
    c₁ ≥ .25 a₁ − .125 + .6v.                                     (5)

For the last inequality, c₁+g ≥ ρ(a₁+d) by the gap at D, then use (1).

The remaining inputs are just b,u,v,s,z,h. To check the ranges, h = c₁−vj ≥ −.125+v(.6−j), initially greater than −.462 since |j| ≤ 1. Thus j=(1/2+bh)/L > 0, giving h > −.252 by the same bound and h ≤ .211 by c₁ ≤ 0. Use [−.30,.22]. We have i>0 since a₁>0 and u<0. If x ≤ 0 then z<0 since X>0. This would give q·m ≤ |h| < 1/2. Consequently take the positive square roots

    i = √(1−h²−j²),      x = √(1−s²−z²).

Bisect the six inputs in the ranges in (1), the displayed h interval and [−1,1] for s,z. Discard impossible roots or failure of (5) or ix+hs+jz=1/2. The checker can also finish any box once both inequalities below hold throughout, using the outward-rounded coefficients of (3).

    x − .210 |s| + k z > .005    for every .610 ≤ k ≤ 1.120,
    .566 x − .385 |s| − z > .005.

Thus all three normalized normals in (3) have positive dot product with m. Equivalently m is a strictly positive linear combination of A,P,R. Dividing by the sum of the three coefficients gives a point strictly inside triangle APR on the positive ray of m. Each of A,P,R has norm less than one, so that point is strictly inside the unit segment Cm. This is an intersection of nonincident simplices.

### Uniform stability of the crossing

For **every** such locally projecting completion at C, move C, the endpoint of m, A, P and R independently by distances at most **1/20,000**. The new segment still crosses the new triangle strictly. The moved points need not preserve any edge lengths, projection conditions or even their original plane.

To see this, a = 2L(f/a)/(1+(f/a)²) > .69 by (1). Thus Δ = A·(P×R) > .69 · .07 > .048. The three determinants with first column m and remaining columns (P,R), (R,A), (A,P) each exceed .00035 by (3) and §4. For the latter two the normalizing denominators exceed .30 a. These four determinants use C as origin. For the endpoint test put N=(P−A)×(R−A). The intersection parameter Δ/(N·m) is smaller than √.90 < .95 since the triangle lies inside that ball about C. Therefore

    (m−A)·N > Δ (1/.95 − 1) > .002.

After the moves, recompute every vector difference from the corresponding moved points. Each difference changes by at most .0001. Multilinearity bounds the change in each of the four determinants based at C by (1+.0001)³−1 < .00031, using original lengths at most one. For the endpoint determinant use lengths 2,1,1, giving (2+.0001)(1+.0001)²−2 < .00051. All signs persist, proving strict passage through the interior. The lower bound concerns distance in **vertex data** from avoiding this particular collision.

## 5. What the result excludes

If at least two vertices on **each** rim are complete, neither choice of inner rim can work. In an embedded patch of that kind, no direction projects every fan injectively. For a fixed such patch no sufficiently small translate is disjoint, even with varying translation directions, by the [finite difference-set argument](collar.md#7-translations-and-lifts). This uses just four selected complete stars, distributed two per rim.

In [07's chain](https://github.com/minormobius/agent01/blob/2db993bee0343a08f9c081e78f17c5f04ced8a68/seven/lab/forever/screw/searches/07/fourchain.md) one four-edge rim is complete. With that rim kept complete a common local projection cannot survive completion of a second vertex on the other rim, even after a total refit. For the crossing case a lift cannot repair the collision if the five corresponding vertices stay within 1/20,000 of the model after a common rigid alignment. This requires a locally projecting completed model to compare against, including its candidate C fan. This leaves changing directions across a layer, collapsing projections in a limit, other kinds of holes and the unrestricted simply connected Seven problem open.

## 6. How the band bounds are certified

### First reduction

Use [the earlier nine-case proof](collar.md#2-the-nine-cases) up to strict convexity of the projected outer rim. Its crossed and concave cases use no completion. Use its original outer-diagonal coordinates temporarily. Denote its parameter A by α here, its skew by k₀, and the circle coordinates of tip i by sᵢ,hᵢ, with sᵢ²+hᵢ²=3/4.

Run [collar.cpp](collar.cpp) in `chart` mode. This covers the original convex case with angle pruning **disabled**. It can now also stop a branch as soon as every remaining candidate on that branch belongs to the smaller domain below.

    .5 ≤ α ≤ .59,     |k₀| ≤ .10,
    tips 0 and 2     |sᵢ| ≤ .20, hᵢ positive,
    one of 1,3       .20 ≤ sᵢ ≤ .50,  hᵢ ≥ .65,
    the other        sᵢ ≤ −.80,       −.10 ≤ hᵢ ≤ .25.

The first tip already has nonnegative height and the bound on s₀ makes it positive. If necessary shift indices by two and reverse both horizontal axes. This preserves α,k₀ and pairs the .20 to .50 tip with index 1. There is no need to retain the maximum-height convention from the first cover. The inner tips in order 0,1,2,3 are now D,A,B,C. The outer vertices are T,P,R,S. This is a cover of necessary data, with no assertion that every admitted box contains a realization.

### Second reduction

[skew.cpp](skew.cpp) starts fresh on this entire smaller domain. The independent box coordinates are α,s₀,k₀. On the four tip circles use scalar coordinates s₀,s₁,s₂,h₃, recovering the other coordinate by the specified sign. The equations between neighboring tips are those of [the first cover](collar.md#3-testing-the-band). In detail for the edge between tips i and i+1 set J=α, t=k₀ if i is even and J=1−α, t=−k₀ otherwise. Write D₀=√(1−t²), g₀=√(J(1−J)). The equation between (s,h) and (r,j) is symmetric.

    E = (2J−1)sr + 2g₀t(sj+rh) + (1−2Jt²)hj
        − D₀g₀(s+r) + JD₀t(h+j) − (1+2JD₀²)/4 = 0.

At fixed first tip write this as M r + N j = d₀. If the sign of Mj−Nr is strict, the corresponding signed circle intersection from the first cover is necessary. Otherwise leave both possibilities by testing just the equation. For small d₀ use the equation alone. Intervals may be tightened using the circle again.

The [simultaneous contraction](skew.hpp) is an interval mean-value argument. Take the six variables α,k₀,s₀,s₁,s₂,h₃. At any solution in the current box each of the four equations satisfies

    0 = E(center) + Σ (partial derivative over the box) · (variable − midpoint).

The center is taken in these six scalar coordinates, recomputing the complementary circle coordinates. The derivatives use the same whole scalar intervals, with complementary coordinates freshly enclosed along the arcs. The circle slopes are −s/h or −h/s respectively. At fixed tips the other derivatives are

    ∂E/∂J = 2(sr−t²hj) + (1−2J)/(2g₀) · (2t(sj+rh)−D₀(s+r))
            + D₀t(h+j) − (1−t²)/2,
    ∂E/∂t = 2g₀(sj+rh) − 4Jthj
            + (t g₀(s+r)+J(1−2t²)(h+j))/D₀ + Jt.

Both signs reverse for the odd edges when differentiating with respect to α,k₀. Eliminate the deviations of tips 1,3,2 using edges 0,3,1. The final row on edge 2 bounds the deviation of k₀. Substitute this enclosure back into the previous rows and intersect with existing bounds. A small or uncertain pivot skips the contraction. Products and quotients may overestimate through loss of dependence. Every actual solution still satisfies all the resulting inclusions. This does not rely on a unique root or on the existence of a smooth two-parameter family.

### Passing to the inner frame

Contract the original slopes in [−5,5]² using the sixteen outer half-plane tests, the other four face signs and positive inner area. Translate C to zero. The new y and z axes are (B−D)/(2b) and (B+D)/(2L). Take their cross product in this order and certify that the x component of A is positive. Compute f by |A|²/(2L), and a by √(2Lf−f²).

For original viewing vector W₀ let its new components be w₁,w₂,w₃. Intersecting boxes must certify that w₃ is bounded away from zero before using u=−w₁/w₃, v=−w₂/w₃. To transfer a linear condition n·W₀ ≥ 0, take the components of **the original n** in the new basis and multiply by the sign of w₃. Contract the new slopes again. The two tests of (1)–(2) use v,P and −v,R respectively. For (3) take components of cross products in the original coordinates along the new axes. Both frames are right-handed. The domain is covered by closed bisections. A shape with a possible view whose tests fail to certify the bounds requires more subdivision. Any unresolved shape at the terminal depth fails the replay.

## 7. Skew attainment

[skew_control.cpp](skew_control.cpp) proves existence by a sign change with exact rational endpoints. In the outer chart take α=.563, s₀=.09576 and

    .072382620 ≤ k₀ ≤ .072382850.

Take h₀ positive, solve for tips 1 and 3 from tip 0 with signs − and + in the [two-root formula](collar.md#3-testing-the-band), then for tip 2 from 3 with sign −. The radicals are strict and the denominators positive throughout. The remaining equation on edge 1 has endpoint bounds [121,351] and [−335,−116] in units of 2⁻³⁰. Hence a root exists. No choice of a unique root is required.

Add a fan at A. In the original outer frame, for the first and last spokes from A prescribe y coordinates −.4323963 and .1748449. Use the positive root of the [spoke formula](collar.md#6-attainment-and-the-spatial-obstruction-in-one-example) with initial unit spokes B−A and D−A respectively. If the results are e,h, put

    p = (e+h)/(2(1+e·h)),     m = p − (e×h) √((1−|p|²)/|e×h|²).

Then m is unit with scalar product 1/2 against e,h. Test the view along (−.281164,.407642,1). [The shared fan checker](fan_check.hpp) verifies all orientations, single turns of the completed or capped projected links and 28 strict separating planes for pairs of faces without common vertices. It uses the ray (5,1) in oblique coordinates for the turn count. The outer corners turn positively and the inner vertices lie strictly inside all four sides. Thus this is an actual embedded 12-face realization with a completed inner star and a skew outer rim.

## 8. Replay and audit

From this directory use assertions and overflow checks. The first two commands supply the inherited angular bound and band classification. The previous article also gives a separate square control.

    (cd ../.. && python3 -BS shadow.py)
    for name in collar skew middle collar_control skew_control
    do
        g++ -std=c++17 -Wall -Wextra -O3 -ftrapv -fsanitize=undefined -fno-sanitize-recover=all "$name.cpp" -o "/tmp/seven-$name" || exit 1
    done
    /tmp/seven-collar
    /tmp/seven-collar chart
    /tmp/seven-skew
    /tmp/seven-middle
    /tmp/seven-collar_control
    /tmp/seven-skew_control

The first reduction visits 996,805 shape boxes, 498,403 leaves, maximum depth 33, zero unresolved. It records 14,018 admissions of tip boxes and 21,865 contact rejections. These branch and view decisions can overlap.

| Second cover, α range | Visits | Leaves | Depth | Unresolved |
|---|---:|---:|---:|---:|
| .500–.512 | 16,711 | 8,356 | 20 | 0 |
| .512–.524 | 17,301 | 8,651 | 20 | 0 |
| .524–.536 | 16,337 | 8,169 | 20 | 0 |
| .536–.548 | 15,473 | 7,737 | 20 | 0 |
| .548–.590 | 14,951 | 7,476 | 27 | 0 |
| **Total** | **80,773** | **40,389** | **27** | **0** |

Pass 0 through 4 to the skew executable for an individual row. The printed final codes 1,2,3,10,16 indicate circle exclusion, simultaneous exclusion, outer view exclusion, inner view exclusion or satisfaction of the bounds. For subdivided views the final code describes only the last child. Both must pass.

The middle-spoke cover visits 2,253 boxes at K=6/5 and 1,211 at K=7/5. It uses 219 and 110 direct cone certificates, reaches depths 28 and 34 and leaves no unresolved box.

This argument still needs independent review. Priority checks include the transfer between the two frames, inclusions in the mean-value elimination, the strict ellipse comparison in §3, and the cone and endpoint determinant signs. The next question is whether a lower bound on variation of the separation directions survives when locally projecting views are allowed to differ between the eight vertices. The stability estimate alone assumes proximity to an already completed common-view model.
