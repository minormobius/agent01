# A positive lower bound on how much neighboring layers must turn

30 December 2026 · Computer-assisted proof draft for independent review · [First cover](collar.cpp) · [Local signs](local.hpp) · [Second cover](skew.cpp) · [Last circle](pole.cpp)

Consider the eight unit equilateral triangles between the four-edge rims O and M, indexed modulo four in the same cyclic order.

    Oᵢ Oᵢ₊₁ Mᵢ,     Mᵢ Oᵢ₊₁ Mᵢ₊₁

Complete the seven-stars at the eight vertices and fix **any embedded** such patch in three-space. All faces are affine.

**Two-copy theorem.** In a neighborhood of this placement, take any two disjoint embedded copies. Write vᵢ for the displacement between corresponding vertices, normalized **separately at each vertex**. Then no unit vector w satisfies

    |vᵢ − w| ≤ 1/20000   at all eight rim vertices.                 (1)

Only the limit patch needs the exact unit lengths. The neighborhood depends on the placement. For example, the two copies may be related by a refit and their eight displacement lengths may be arbitrarily unequal. In particular arbitrarily close layers cannot separate by moving all eight vertices nearly parallel, even in a family whose other vertices vary freely.

The bound is in Euclidean chord distance on the direction sphere. It applies uniformly over compact families of embedded limit patches by a subsequence argument. We have no uniform neighborhood across degenerating embeddings. The result concerns a four-cycle in a **base proposed for lifting**. There is no assumption that the simply connected Seven tiling itself has such a nonfacial loop. [Section 6](#6-even-a-cut-open-band-can-be-tested) gives conditions for applying this to an unrolled loop with distinct ends.

## 1. The local statement

Orient the band coherently as above. A local view at a vertex is a unit direction. Take the spokes of the fan in oriented order. Assign each projected spoke its longitude, measured in the oriented perpendicular plane. A zero projection can be assigned any longitude. Require that

* successive longitude increments belong to [0,π],
* the sum is at most 2π for a partial fan, exactly 2π for a closed one.

Call this **weak angular order**. In particular every incident oriented normal has nonnegative product with the local view. Longitudes of zero spokes have to work simultaneously on their two sides. On changing to other positively oriented linear plane coordinates, carry the longitudes along as rays. The conditions persist since the change respects cyclic order and antipodes.

**Local theorem.** Suppose every vertex of the embedded band has weak angular order on its own fan, including any additional sectors, and the eight unit views satisfy (1). One of the two rims has at most one complete star. Thus even two completions on each rim are impossible. A skew example [attains one on the restricted rim](skew.md#7-skew-attainment) with a strict common projection.

The proof below also closes the exception in [the earlier three-view result](drift.md). In that setting the band bounds are already available and one can start at §4. The nearly flat rhombus can change which triangle is hit. It cannot remove the intersection.

## 2. Why disjoint copies give weak angular order

Suppose two disjoint copies tend to the same embedded placement. Pass to a subsequence of their eight unit displacement directions and the putative centers w in (1). The bound persists in the limit. Choose the order of the copies, negating w if needed.

The [centroid order and individual corner estimate](fold.md#2-passing-from-disjoint-copies-to-the-tests) give nonnegative scalar product of each oriented face normal with every incident limiting direction v. Here are the details needed here. Order each pair of corresponding faces by height above its limiting centroid in the limiting normal direction. At a common edge the limiting triangles do not fold shut since the limit is embedded. Projection along the sum of the two unit normals gives graphs near an interior edge point on a fixed disk, with a common strict height order. This passes to both centroid comparisons by continuing over the interiors and rotating the direction to the respective normals. At each rotation the line through the limiting interior point still meets both nearby interiors, and disjointness preserves the order. All the faces are connected by such edges. At a vertex with displacement d, use the two graphs over the limiting face plane. From the midpoint of the two projected vertices move 2|d| along the limiting inward angle bisector. This lies inside both projections for sufficiently late pairs, by the 60° angle and convergence. The two slopes tend to zero. The common order implies n·d ≥ −o(|d|) for the oriented limiting unit normal n. This estimate uses no ratios of different vertices' displacements.

At one center, the spherical link of the limit star is a simple polygon of seven arcs of length π/3. Take v as north. Off the poles longitude is nondecreasing along the arcs by the normal signs. At least one arc has strictly increasing longitude. Otherwise all face planes contain v, contrary to the [positive projected area of a seven-star](../../shadow.md).

**Two open intervals of increasing longitude on distinct arcs have disjoint interiors on the longitude circle.** Otherwise the two corresponding infinite face sectors project onto a common open wedge. They cannot be coplanar since the projection would be invertible on their common plane and the embedded star would overlap. Choose a projected point where the heights differ. Scaling both lifts by the same positive factor and exchanging the sectors as needed makes the difference exactly v. Thus the star of infinite sectors and its translate by v intersect transversely in two face interiors. Centering at the first vertex and dividing by |d| gives this configuration on bounded sets in the limit. The intersection persists in the actual pair, impossible. In particular total longitude increase away from the poles is at most 2π.

It remains to account for the poles themselves. A passage through a pole in the interior of an arc costs π since the two projected endpoints are opposite. At a vertex pole any gap from 0 to 2π can be split between the two incident steps. Each pole occurs at most once by simplicity.

* With neither pole, the positive total is a multiple of 2π, hence exactly 2π. With one pole, the complementary gap has the required size by the endpoint directions.
* With two vertex poles, the two intervening paths trace ordered longitude intervals with disjoint interiors. Insert their two complementary gaps in cyclic order. If a path has constant longitude, it is a full meridian from pole to pole. The other path cannot cross that longitude by simplicity. Both paths cannot be constant.
* With one interior pole and one vertex pole, start just after the interior pole at longitude 0. The first path runs from 0 to α and the second ends at π modulo 2π. For two nonconstant paths, disjoint interiors require α ≤ π and the second path to run from some β in [α,π] to π. Indeed ending at π forbids the first interval from containing π in its interior and wrapping through 0 would overlap the first interval. The same description holds if one path is a full meridian, which the other cannot cross. Insert β−α at the vertex and π at the interior pole.
* Two interior poles would have to lie in the same face **plane**. Otherwise v/2 and −v/2 in the two open sectors give the same transverse intersection after translation. In a common plane the outgoing and incoming longitudes at each pole are the same antipodal pair. If the first path joins opposite longitudes, the second joins the very same ordered pair, giving overlap. If it joins equal longitudes, one path must make a full turn and the other must be a meridian at the opposite longitude, violating simplicity.

This constructs weak angular order at every center. The local theorem now proves the two-copy theorem.

## 3. Recover the shape bounds without a common projection

Use the signed area B of a projected oriented circuit in the reference direction w. The [perimeter estimate](collar.md#1-a-view-bound-independent-of-bending) gives total unsigned area at least 2√272/(9·18.2). A face with negative sign in the reference view has absolute projected area at most (√3/4)/20000 by its sign in an incident local view. Consequently

    B(O) − B(M) ≥ 2√272/(9·18.2) − 16(√3/4)/20000 > 1/5.

Exchange the rims and reverse both circuit orders if necessary so B(O) ≥ −B(M). Thus B(O) > 1/10. This step requires no turning-number theorem or containment of one projected polygon in another.

Take [the outer diagonal coordinates and tip formulas](collar.md#2-the-nine-cases) with the larger diagonal first, first tip of maximum absolute height and positive height sign. As there, reverse the view signs with the orientation convention when necessary. The shape parameter α is in [1/2,1], the signed tilt has absolute value ≤ .95 and the reference slopes u,v are in [−10,10]. The notation W=(−u,−v,1) gives |W|<15. For a unit view within δ of the reference, either slope changes by at most

    δ |W|²/(1−δ |W|) ≤ |W|²/19985,      δ=1/20000.

This follows by subtracting ratios and using √(1+u²),√(1+v²) ≤ |W|. In the first cover use both reference area inequalities, the eight individual face signs, and the following tests. For a fan with rays a,b,c,d in order, if [a,d]>0 then the fan sweeps less than π and [a,c],[b,d] are nonnegative. Brackets here are projected determinants in that fan's view. Test each face in its own enlarged slope box, propagating back to the reference by the same enlargement. Test both side inequalities together when the extreme determinant is strictly positive throughout the enlarged box.

### Two extra tests at near coincidences

Use [the shared factor λ](collar.md#4-two-simultaneous-near-contacts) and the same divided tests at opposite edges RE and SG, allowing each bracket its own enlarged slopes. In particular, when both ratios exist, H−P = λd and F−Q = λe, where P and Q denote the two opposite outer vertices called P₁,Q₁ there. Then λ is nonzero by embedding. The two sums of incident double areas are nonnegative in the respective edge endpoint views. This still rules out strictly opposite signs of [d,E−R] and [e,G−S].

There are two further conflicts. At r the ordered fan reads p,z,y,a and at z it reads y,r,p,b. For the first edge use (r,p,z,y,a,b)=(R,P,E,H,Q,F), for the second (S,Q,G,F,P,H). Write y−p=λt. When [p−r,a−r]>0 the short fan gives

    λ [p−r,t] = [p−r,y−r] ≥ 0.

At z there are two ways to get the other sign.

1. If [r−z,b−z]<0 then the whole fan at z sweeps at least π. So [b−z,y−z] ≥ 0, and [b−z,p−z] ≤ 0 by the last face. Subtraction gives λ [b−z,t] ≥ 0. Strictly opposite bracket signs at r and z are impossible.
2. If [y−z,b−z]>0 the short fan gives −λ [p−z,t] = [y−z,p−z] ≥ 0. Strictly equal nonzero bracket signs at r and z are impossible.

Use both cyclic placements of the opposite edge pair. These tests handle the limits where the direct linear inequalities alone leave unresolved boxes.

The first cover puts every possible shape in [the smaller domain](skew.md#6-how-the-band-bounds-are-certified), allowing the indicated half-turn of the labels. The second cover starts fresh on the whole domain, using **only the eight face signs** with separate slope allowances. It imposes neither sixteen outer half-planes nor positive inner area. In the inner frame it first certifies that the absolute reference z component exceeds 1/2. Thus 1/4000 bounds each local slope change by the same ratio estimate. Transfer the eight normals as before, propagate each sign separately, then check [all padded bounds](drift.md#1-recover-the-angle-bounds-at-the-right-vertices) on the full enlarged inner slope box. From here the earlier three-view problem and the eight independent views use the same argument.

## 4. Reduce to the lower side, including zero projections

Use the [inner-frame notation and bounds](skew.md#1-coordinates-for-the-proof). In particular C=0, D=(0,−b,L), B=(0,b,L), A=(a,0,f). Write X=x+uz, Y=y+vz for the projection of (x,y,z). Subscripts C and D indicate the local view in use. In formulas involving wᵢ take its sign with positive inner z component. At D, the projected rays to P,A,C have positive X, with the slope to P strictly below those to A and C. The angle from C through T,P to A in the old fan forces ρ ≤ g/d as in [the three-view proof](drift.md#1-recover-the-angle-bounds-at-the-right-vertices). Equality is now allowed. The step from P to A has strictly positive determinant, fixing the positive order even if some earlier projections vanish. The small remaining gap cannot take four sectors by [the even-sector bound](skew.md#2-the-two-narrow-gaps), also valid with weak steps. Indeed the spherical path via a meridian and a parallel still has length at most the absolute latitude change plus the chosen longitude increment, even at a pole. Reflect for B.

If C closes, name the new spokes q,m,q′ in order from D to B. The strict determinant at S,T fixes positive order at C. The old path from B to D runs through the left half-plane since B,D project to the upper and lower left. Thus the new chain runs through the rightward ray. Choose the reflection so the **assigned** longitude of m lies between D and that ray. Then

    Y_C(m) ≤ 0,   Y_C(q) ≤ 0,   [D,m]_C ≥ 0.

This choice is useful even if one of the projections is zero. Only the lower bounding spoke q needs to be tested.

Use D's view in the [ellipse argument](skew.md#3-an-ellipse-traps-the-first-spoke). Set q₀=D−T. The two old signs give X_D(q₀) ≥ 0 and

    −.2 X_D(q₀) ≤ Y_D(q₀) ≤ .74 X_D(q₀).

Thus D·w_D ≥ 1/2 with equality only when q₀=w_D. In particular if q projects to D, then q−D is a unit pole with D·(q−D)=−1/2, forcing q=D−w_D=T. This repeats a spoke at C and is impossible. So the new ray at D is defined and belongs to the closed gap.

The ellipse argument now gives

    X_D(q) ≥ 0,   −K X_D(q) ≤ Y_D(q) ≤ .74 X_D(q),
    Y_D(q) ≥ .25 X_D(q) − .125 + .6 v_D.                           (2)

Indeed the triangle cut from the gap is in the closed ellipse disk. Even if D and the origin lie on the ellipse, the open segment between them is interior by strict convexity. The third vertex is interior whenever λ>0 by the certified strict inequality. For λ=0 the gap is a ray and the same segment argument applies.

Put ε=max(|u_C−u_D|,|v_C−v_D|) ≤ 1/2000. If X_D(q)>31ε, use [the transfer estimates](drift.md#2-pass-from-ds-view-to-cs-view). They give X_C(q)>0 and Y_C(q) ≥ −(K+.08)X_C(q). Since m follows q and precedes the rightward ray, its projection belongs to this same closed cone, allowing zero. This gives all the relaxed inputs to [middle.cpp](middle.cpp) without using q′. Even for zero projection the positive-root convention holds. Indeed q has positive x,z as there, and if m has nonpositive x it has nonpositive z by X_C(m) ≥ 0, contradicting q·m=1/2. The checked conclusion is strict intersection of Cm with the interior of APR.

## 5. The remaining small circle

Assume 0 ≤ X_D(q) ≤ 31ε. The [near-pole calculation](drift.md#3-what-failure-of-the-transfer-costs) gives |q−w_D| ≤ 55ε, including q=w_D when X_D(q)=0. The normalization map on (−u,−v,1) here has differential norm ≤ 1/1.5, so

    |q−w_C| ≤ (55+√2/1.5)ε < .028.

We need a sharper comparison with q₀. Since Y_C(q) ≤ 0 we have Y_D(q) ≤ ε. Write X=X_D(q), X₀=X_D(q₀). In [the identity for J and H₁](drift.md#3-what-failure-of-the-transfer-costs) use J>.27, 0<H₁<.61. The quadratic term for q is at most .51·1.73² X² ≤ .024 X. Thus

    (J−.122) X₀ ≤ D·w_D−1/2 ≤ (J+.024) X + .61 ε,
    X₀ ≤ 66ε,       |q₀−w_D| ≤ 1.01·1.25·66ε,      |q−q₀| < .070.

For the middle bound, the orthogonal component has length ≤ 1.25 X₀ and the sign along w_D is positive by D·q₀=1/2. These bounds also cover ε=0.

Two determinant signs will control the end near D. Both D and T are unit distance from P, so P·q₀=0 and P·D=|P|²/2. Since |P|>.30,

    (D×P)·(q×D) = |P|²/4 − P·q > 0,          (D×P)·q > 0.         (3)

For the second sign, |(D×P)·q₀|² = |P|²(3/4−|P|²/4) > .52|P|² by the Gram determinant. Its sign is positive since (D×P)·w_D>0 by the projected slopes to C and P at D, and |q₀−w_D| < .042. The sign persists at q.

D and m are distinct unit points on the same circle q·p=1/2. Write

    m = q/2 + (D−q/2) cos θ + (q×D) sin θ,    0 < θ < 2π.

In fact θ < π. Otherwise the nonnegative determinant [D,m]_C and |q−w_C|<.028 imply

    (√3/2)|cos(θ/2)| = |q·(D×m)| / |m−D| < .028.

It follows that |m−(q−D)| < .056. But Y_C(D)<−.25 and |Y_C(q)| ≤ 1.023·.028, forcing Y_C(m)>0. This proves the claimed range, even at zero determinant. Formula (3) now gives (D×P)·m > 0 by expanding m in D, q×D and q.

### Choosing the triangle

Write AP, RA, PR for the three positively normalized normals A×P, R×A, P×R in [the band bounds](skew.md#1-coordinates-for-the-proof). They point toward the remaining vector of APR. Also (A×D)·P>0 since AP·D=−bj−L<0. It suffices to prove either of the following lines.

    AP·m ≤ 0,    (D×A)·m < 0                     use DPA with (3)
    AP·m ≥ 0,    RA·m > 0,    PR·m > 0           use APR

These are precisely positive cone tests with one possible zero coefficient. In the first case the coefficients of A and P are strictly positive, so the intersection lies strictly short of m even though |D|=1. All three vertices in the second case have norm below one. Thus Cm intersects a nonincident triangle.

The [integer replay](pole.cpp) uses b,u_C,v_C from the padded bounds and |q−w_C|<.028 componentwise, intersecting with q_z=(1/2+bq_y)/L and the positive root for q_x. Bisect also r in [0,1] in each of two charts, r=tan(θ/2) and r=cot(θ/2). In the first,

    (1+r²)m = D + 2r(q×D) + r²(q−D).

In the second reverse the constant and quadratic coefficients. Only the sign of Y_C(m) is needed for pruning. When testing D×A in the first chart divide out r **before** enclosing the expression. This handles arbitrarily close approaches to D without a cutoff.

For the choice at AP·m=0 the replay verifies both lines. To see the branch in the code using the y component s of the scaled m, the normalized y coefficients satisfy

    j_AP − j_RA = ((P×R)ₓ + (f/a)(P×R)_z)/(−Pᵧ Rᵧ) > 0.

Thus if s<0, AP·m ≥ 0 implies RA·m > 0. Otherwise use the direct lower bound for both normals. In particular if the line meets the common edge AP, all the other cone inequalities hold strictly. After small independent perturbations of the six points C,m,A,P,R,D, the determinant of A,P,m based at C still chooses at least one of the two triangles. The signs of all the other relevant determinants and the strict segment endpoint tests persist by continuity. This stability is pointwise, with no uniform radius claimed as m approaches D.

## 6. Even a cut-open band can be tested

The proof uses embedding of the individual limit stars, plus avoidance of the last collision. In particular the coincident tips H=P in §3 would already repeat a spoke at R. In §5 the shared-edge test matters if the old band comes from a loop with lifted ends that almost meet.

Here is a precise version. Take a fixed finite, oriented, face-connected patch with pairs of disjoint embedded realizations approaching the same limit. Suppose no two adjacent faces fold shut in the limit. Suppose the limit data give the eight unit band faces and full stars as above, allowing **different occurrences** of a band label to converge to the same position. Require the following.

* Each of the eight complete stars occurs in the patch with the indicated band incidences and consistent orientation, and each such limiting star is embedded. Each of their eight selected centers satisfies (1) in the approaching pairs with the same w per pair.
* For every possible labeling in the proof, the two adjacent faces DPA and APR occur together with their common edge, disjoint as abstract simplices from the selected new middle edge at C. A single copy of the unrolled band including all adjacent pairs and the specified full stars suffices when these nonincidences hold.

Then such a sequence is impossible. Centroid order propagates along the finite patch. The blow-up at each selected center uses just its own star, and §3 uses identities between **limiting** positions. A strict crossing persists in the individual approaching placements, including a crossing on AP by the last paragraph of §5. Thus the argument needs neither a closed lifted loop nor a globally embedded limiting band. It does require agreement of the repeated labels in the limit and the indicated local hypotheses.

## 7. Replay and review

From this directory, with assertions on, run

    (cd ../.. && python3 -BS shadow.py)
    for name in collar skew middle pole collar_control skew_control
    do
        g++ -std=c++17 -Wall -Wextra -O3 -ftrapv -fsanitize=undefined -fno-sanitize-recover=all "$name.cpp" -o "/tmp/seven-$name" || exit 1
    done
    /tmp/seven-collar local
    /tmp/seven-skew local
    /tmp/seven-middle drift
    /tmp/seven-pole
    /tmp/seven-collar_control
    /tmp/seven-skew_control

Both local covers accept a final zero-based row index for separate replay. Counts are shape boxes. Subdivisions of views are internal to a test. Admissions and contact decisions can overlap across branches.

| First cover α | Visits | Leaves | Depth | Admitted | Contacts 1 / 2 / opposite |
|---|---:|---:|---:|---:|---:|
| .500–.590 | 500,829 | 250,415 | 28 | 13,813 | 21,895 / 994 / 4,056 |
| .590–.710 | 578,553 | 289,277 | 28 | 0 | 12,654 / 11,365 / 10,074 |
| .710–.800 | 328,323 | 164,162 | 23 | 0 | 5,456 / 11,943 / 3,419 |
| .800–1 | 283,307 | 141,654 | 23 | 0 | 17 / 175 / 904 |
| **Total** | **1,691,012** | **845,508** | **28** | **13,813** | **40,022 / 24,477 / 18,453** |

| Second cover α | Visits | Leaves | Depth |
|---|---:|---:|---:|
| .500–.512 | 16,905 | 8,453 | 20 |
| .512–.524 | 17,507 | 8,754 | 20 |
| .524–.536 | 16,545 | 8,273 | 20 |
| .536–.548 | 15,699 | 7,850 | 20 |
| .548–.590 | 22,175 | 11,088 | 29 |
| **Total** | **88,831** | **44,418** | **29** |

The relaxed middle replay visits 9,429 and 1,733 boxes. The two final circle charts visit 17 and 69, reaching depths 5 and 7. The first uses one DPA test and eight tests permitting either face. The second uses 31 APR tests and four permitting either. All covers finish with zero unresolved. The first executable checks that both singular controls survive without the divided tests and fail with them. Both 12-face controls embed and the 16-face two-completion control retains its spatial crossing.

Independent review should prioritize the pole passages in §2, the common factor and two local signs in §3, and the near-zero determinant in §5. A next question is whether the exact edge equations force wider directional spread or exclude a coherent field entirely. A second is how to treat a sequence whose individual limit stars fold shut. No necessity of this band in a general infinite construction is proved.
