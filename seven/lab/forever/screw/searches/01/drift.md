# Small changes of view force a nearly flat pair of triangles

30 December 2026 · Computer-assisted proof draft for independent review · [Common-view theorem and notation](skew.md) · [Band bounds](skew.cpp) · [Middle edge](middle.cpp)

## Result

Start with an **open** eight-triangle band admitting one reference view in which its individual fans project injectively. Use [the inner frame](skew.md#1-coordinates-for-the-proof), including C=0. Suppose we add four sectors at C. The enlarged fans at D,C,B may now use **three different views**, each injective on just that fan. Require each of their two slopes u,v to differ from the reference by at most 1/4000. Let ε be the maximum absolute slope change from C's view to either neighbor's view, so ε ≤ 1/2000.

Then either the middle edge at C pierces APR as before, or on at least one side the first new spoke is very close to the viewing direction at the neighboring vertex. More precisely, choosing the side D by reflection if needed, let q be the first new spoke at C from D, and let w be the unit direction used at D with positive z component. Then

    |q − w| < 55 ε,     |(D−T) − w| < 210 ε,
    |q + T − D| < 265 ε.                                           (1)

When ε=0 the crossing is forced. Since C=0, D−T is exactly the point which would complete the planar rhombus with vertices C,T,D,D−T. Thus any spatial embedding in this test needs a nearly flat continuation across CD or CB. The alternative narrows the search even when the new directions are chosen independently. We have no existence claim for the escape.

The slope restriction is in the frame of the band. For instance unit directions within Euclidean distance 1/13000 of the reference, with coherent signs, suffice. The reference z component exceeds 1/1.78 and the perturbed one exceeds .56. A slope change is at most √(1+1.451²) times the unit-vector change divided by .56, by subtracting the two ratios.

## 1. Recover the angle bounds at the right vertices

[The expanded cover](skew.cpp) first identifies possible **reference** views exactly as in the common-view proof, then pads each slope interval by 1/4000 for the inequalities. Only the reference needs to satisfy the original band constraints. The replay certifies (1)–(3) of [the band bounds](skew.md#certified-bounds) on the padded boxes, with these additions.

* At D the slope of P−D is below .15. At B use reflection. At C the projected determinant of S,T is strictly positive.
* The ellipse inequality holds for K=1.2 up to v=.051 and K=1.4 from v=.049. This overlap permits choosing K by **C's** v even for the proof at D.

At D use its own view. The rays from D to P,A,C all have positive horizontal coordinate. The slope to P is smaller than both the slope ρ to A and the slope g/d to C, since g/d > .18 by the coordinate bounds. The last step P to A of the old fan turns positively. Thus the entire old fan turns positively, by local injectivity. Its chain from C through T,P to A sweeps less than one turn. Since P has smaller slope than C, this requires ρ < g/d. The gap for the new face is exactly the small sector from A to C. The same argument holds at B. In particular neither neighbor can itself complete seven sectors in these views by [the narrow-angle proof](skew.md#2-the-two-narrow-gaps).

At C, use its own view. The S to T step fixes the orientation of the old fan. B and D still project to the upper and lower left. Thus the new order goes from D through the right side to B.

## 2. Pass from D's view to C's view

Use subscripts on X,Y to distinguish views. The [ellipse proof](skew.md#3-an-ellipse-traps-the-first-spoke) uses only the two old faces CTD, TPD for its strict comparison at the pole, the gap at D, the face CDq, and the certified coordinate inequalities. All three faces belong to D's enlarged fan. Hence with K chosen from C's view,

    X_D(q)>0,    −K X_D(q) < Y_D(q) < .74 X_D(q),
    Y_D(q) ≥ .25 X_D(q) − .125 + .6v_D,
    4(L+bv_D)² > 1+u_D²+v_D².                                   (2)

Suppose X_D(q) > 31ε and the analogous inequality holds on the B side. Each projected coordinate of a unit vector changes by at most ε between the two views. Thus X_C(q) > 0 and

    Y_C(q)+(K+.08)X_C(q) > .08·31ε − (1+K+.08)ε ≥ 0.

Use the strict first inequality of (2) for ε=0. The last two tests of (2) give, in the C view,

    Y_C(q) ≥ .25 X_C(q) − .127 + .6v_C,
    4(L+bv_C)² ≥ 1+u_C²+v_C² − .01.

The errors are at most 1.85ε and 8ε respectively by the slope ranges and differentiation. Reflect to obtain the other bounding ray in the right half-plane. The middle spoke lies between them. Choose reflection so its projected second component is nonpositive in C's view.

Run the [middle-spoke proof](skew.md#4-the-middle-edge-cannot-miss) with these relaxed constants, K replaced by K+.08, and all variables in C's view. The same input range for the y component h of q works. In fact h ≥ −.127+v_C(.6−q_z) > −.464, whence q_z > 0 and then h > −.254. The proof still gives strict passage through APR with both normalized margins above .005.

## 3. What failure of the transfer costs

If the intersection is avoided, reflect if necessary so that 0 < X_D(q) ≤ 31ε ≤ .0155. From now on use D's view only. Let H(p)=(X(p),Y(p),0). By (2), |H(q)| < 1.73 X(q). Also q·w > 0 since D·q=1/2, D·w>0 and the orthogonal component of q has norm at most |H(q)| < .027. Consequently 1−q·w ≤ .51 |H(q)|² and |q−w| ≤ 1.01 |H(q)| < 55ε.

For either p=q or p=D−T we have D·p=1/2 and

    D·w − 1/2 = (1−p·w) D·w + J X(p) + H₁ Y(p),
    J = −u(L+bv)/|W|² > .27,      0 < H₁ = b−v(L+bv)/|W|² < .61.

This follows by resolving p along w and its orthogonal complement. Write q₀=D−T. The old edge satisfies X(q₀)>0 and −.2 X(q₀) < Y(q₀) < .74 X(q₀) by the ellipse argument. The expression for q₀ is at least (J−.122)X(q₀). For q it is below (J+.48)X(q), since .51·1.73²·.0155+.61·.74 < .48. It follows that

    X(q₀) < 5.15 X(q),      |H(q₀)| < 1.25·5.15·31ε < .10.

In the last inequality use the product before rounding the coefficient. As for q we have q₀·w>0, hence |q₀−w| ≤ 1.01 |H(q₀)| < 210ε. The triangle inequality now gives (1).

## Replay

First run the [common-view checks](skew.md#8-replay-and-audit). With the same executables run

    /tmp/seven-skew drift
    /tmp/seven-middle drift

The padded shape and view cover visits 81,391 boxes in the same five ranges, with 40,698 leaves and maximum depth 28. The relaxed middle test visits 9,429 and 1,733 boxes with depths 43 and 38. Both covers finish with zero unresolved. The original unpadded counts are unchanged.

The next question is whether a C fan approaching this rhombus can remain embedded on two neighboring lifts at once. Also open is how to handle bands that have no common reference view even before adding the new triangles. Neither is forced into this test by the unrestricted Seven problem.
