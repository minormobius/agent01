# A four-edge band cannot accumulate by nearly parallel displacement

30 December 2026 · Computer-assisted proof draft for independent review · [First cover](local.md) · [Extra bounds](skew.cpp) · [Order changes](many.cpp) · [Collision controls](hinge_control.cpp)

**Theorem.** For the band of eight unit triangles with the eight full seven-stars, there exists η>0 such that two disjoint embedded unit copies differing by less than η at every corresponding vertex cannot have the eight normalized center displacements within 1/20000 of one unit vector. Faces are affine. The eight displacement lengths can be arbitrarily unequal. This applies even when the common limit would have self-contacts, repeated spokes, and arbitrarily many folds shut.

In fact control of the displacement directions is needed only at the eight centers, and disjointness between the two realizations is needed only between each star and its counterpart. See [the strip consequence](strip_return.md) for an application without a closed loop in the simply connected tiling.

This closes the nearly parallel case of [the two-fold reduction](twofold.md). Both of its limiting templates fail by an intersection within **one** approaching placement. We also handle extra folds and changes of order. The theorem gives no numerical η. It does not settle more general motions or force this geometry to occur in Seven.

## 1. What comes from two copies

Write the two four-edge rims O,M in the same cyclic order. Use the faces

    Oᵢ Oᵢ₊₁ Mᵢ,     Mᵢ Oᵢ₊₁ Mᵢ₊₁.

Call the eight edges common to two of these faces internal. At each rim vertex the three old sectors are consecutive in the star. Four more sectors complete it. We use ordinary simplicial incidences, with distinct spokes in each abstract star.

Suppose the result fails. By translating both copies together and taking subsequences on this connected finite patch we obtain a common limit and a limiting unit displacement direction at each center. Write δ=1/20000. The directions are all within δ of a unit vector w. A shut edge means its two incident triangles coincide in this limit. A change means the centroid comparison of the two copies has opposite signs on those triangles.

We use the following results of the earlier proofs.

* [Centroid order](local.md#2-why-disjoint-copies-give-weak-angular-order) gives nonnegative product of the signed normal of each triangle with the limiting displacement direction at an incident center. Pass to a subsequence fixing the signs. Only shut edges can change, by projecting the two pairs of faces near an interior edge point. These arguments compare corresponding faces and their neighbors in the two stars about the same center.
* On an old three-sector fan with coherent signs and neither intervening fold shut, [the short fan test](twofold.md#1-an-old-fan-with-other-folds-shut) applies even if other folds shut. At a complete star with no shut edges we have [weak angular order](link.md#1-weak-angular-order-without-a-simple-limiting-link), even if the limit link is nonsimple. Both tests use the two stars at that center alone.
* Conventions on sign can be reversed simultaneously with w and the eight limiting directions. After the internal edges are shown open, take all old face signs positive in the displayed orientation.

Here is the crossing test we will use in **one** copy. Translate a common vertex to the origin. Suppose spokes x and x′ converge to the same ray and x,y,z tend to independent vectors. If in the limit

    lim (x′−x)/|x′−x| = a x + b y − c z,           b,c > 0,          (1)

then the faces on x,y and x′,z, required to meet only at the common vertex, intersect in their interiors for sufficiently late copies. Indeed the three coefficients vary continuously. With ε=|x′−x| the actual relation is x′+εc z=(1+εa)x+εb y with the actual coefficients. Scale this nonzero vector down into both interiors. When the repeated tips are unit distance from the same two hinge endpoints, the limiting difference direction is a unit normal to the limiting face. To see this, subtract their squared distances to each endpoint and pass to the limit. There is no bound needed on ε relative to any other error.

## 2. No internal fold can shut

Use the cyclic vertex word

    R E P F S G Q H

with outer rim R,P,S,Q and inner rim E,F,G,H. Each consecutive triple is a triangle, reversing orientation on alternate steps. By relabeling suppose RE shuts, so H=P in the limit.

### Both opposite hinges

Suppose F=Q as well. Then R,E,P,Q form a regular tetrahedron. Consider the actual separation H−P in one approaching copy. Pass to a subsequence with limiting normalized direction v. This is a normal to REP.

* If v points away from Q, work at R with x=P−R, y=E−R, z=Q−R, x′=H−R. In (1), c>0 by the normal component. Dotting with y−x/2 gives b=c/3>0 because the three unit vectors have mutual products 1/2. Thus RPE meets RQH.
* If v points toward Q, work at E with x=P−E, y=F−E, z=R−E, x′=H−E. Now b>0 by the normal component and c=b/3 by the same calculation with z−x/2. Thus EPF meets EHR.

This excludes both opposite hinges without a sign assumption or even the [alignment bound](align.md). The test involves the four successive triangles at a single hinge.

### Opposite hinge open

Suppose F≠Q. By [the tetrahedron calculation](twofold.md#3-a-shut-internal-edge-with-coherent-comparisons), Q,F are the two opposite apices on the unit triangle SPG, at distance √(8/3). If all comparisons agree, [tetra.cpp](tetra.cpp) already excludes this case.

For clarity, a shut at position i of the eight-letter word means that the letters at i−1 and i+2 coincide, with R at position 0. Positions 1,7 would give R=F or Q=E, impossible by |F−Q|>1 and unit RQ,EF. Positions 3,5 would give P=G or S=H, impossible. Position 4 was excluded. Thus the only possible other shuts are 2 and 6, giving E=S and G=R respectively. At least one is needed for a change, since a single cut leaves the face cycle connected. Reverse the word about the midpoint of RE and relabel if necessary to have E=S.

Now R and G are unit from P,S,Q. Hence R=G or R is its reflection through PSQ. There are at most three independent runs of signs, in this order of oriented faces:

    HRE, RPE, EPF, PSF, FSG, SQG, GQH, QRH
      b    a    a    +    +    +    b    b

We fixed one overall sign. If R≠G then b=+. In particular no sign propagation through an exterior fold is needed. [many.cpp](many.cpp) checks all six cases in the coordinates of the tetrahedron calculation. Each signed raw normal n must satisfy n·w ≥ −δ|n|. Scaling the largest component of w to magnitude one costs at most √3, so allow an additive 1/10000 in all eight inequalities. Isolate the two free components in [−1,1], on all six signed charts. Four passes of interval contraction reject all 36 charts.

## 3. The old band and its rim comparisons

With every internal fold open, the old signs agree. Apply the two shape covers as in [§2 of the two-fold proof](twofold.md#2-no-internal-fold-shuts), with the extra checks in hinge mode. Use [the inner frame](skew.md#1-coordinates-for-the-proof), C=0. The inner rim is A,B,C,D, the outer one P,R,S,T, with A over PR, B over RS, C over ST and D over TP. We have the [padded bounds](drift.md#1-recover-the-angle-bounds-at-the-right-vertices), plus

    |A−S|, |A−T| > 1,        D·S, B·T < .24,
    (D×T)·P > 0,             (D×T)·S < 0,
    w_C·T, w_C·S < 0.                                               (2)

Here w_C is the unit direction with positive inner z component as in the earlier bounds. At C the projected determinant of S,T is strictly positive, so this sign of the view gives positive order. At D the strictly positive step P to A does the same, and similarly at B. The signs used for this orientation are coherent throughout the old band.

### An isolated change on an inner rim edge is impossible

Write X,Y,Z,W for the old fan at an inner vertex in either order. We need

    |X−Z| ≠ 1,    X≠Z,    Y≠W.

At A,B,C,D respectively take D P R B, A R S C, B S T D, C T P A and their reversals. The distances in question are among |C−P|, |C−R| strictly between 0 and 1, the four distances exceeding 1 by (2) and the unit lengths from C, and |B−P|, |D−R|. The last two squared equal 1−4bPᵧ and 1+4bRᵧ respectively, both above 1.

Suppose the edge to W changes. It shuts, so the link in the limit reads

    X Y Z W Z U V    cyclically.

Suppose also that neither neighboring edge at the center shuts. In particular W≠U. Another change somewhere is necessary. It cannot be at U since V=Z would require |X−Z|=1, or at V since U=X would require the same. Nor can it be at Y, an internal edge. Thus it must be at X, giving V=Y.

The link now contains the spherical equilateral triangle Y Z U with two out-and-back arcs from Z to W and Y to X. The steps Y→Z and Z→U each have an open piece covered just once. Indeed the triangle's vertices are linearly independent. An extra arc from a triangle vertex cannot overlap the opposite great circle on an interval. To overlap an incident side, equal lengths require equal other endpoints. This is excluded by the inequalities above, W≠U and U≠X.

These two steps must have the same comparison sign. Intersect the two nearby embedded stars with the sphere of radius 1/4 about the common limiting center. This gives disjoint oriented simple closed curves, since the nearby centers are inside and all rim edges outside, and the stars are radial from their own centers. The entire second curve lies on a single side of the first. Near each singly covered interior point only the corresponding arcs enter a small transverse disk on the sphere. Their side comparison is exactly the face order, with the same convention on both arcs. Indeed one can compare along the limiting face normal projected onto the sphere's tangent plane there, which is that normal itself. The nearby faces are ordered graphs and the transverse derivative stays positive. The induced choice of side of the first curve is consistent along the star by the coherent orientation. This proves equality of the two signs. But between those steps the edge to W was the only change. This is impossible.

### No inner rim edge changes

If an inner rim edge changes, at both ends the preceding argument requires an adjacent shut edge. The adjacent edge on the old face is internal and cannot shut. Thus the new face across the rim would have all three edges shut.

Here is a short proof that this is impossible, also following [the thin-stack test](../../paths.md#three-consecutive-faces). Of three neighboring triangles tending to a common central triangle, two of their opposite tips must approach from the same side of its plane on a subsequence. At the shared vertex of those two hinges, write u,z for the unit spokes of the central triangle, u·z=1/2. The neighbor along u has third spoke with planar projection

    z′ = (cos α) z + (1−cos α)u/2

and height (√3/2) sin α with α positive tending to zero. The other projected spoke u′ is analogous with angle β. These projections both lie in the two neighboring projected sectors for small positive angles. At z′ the first height exceeds the second because sin α > (1−cos α)tan β/2. At u′ it is smaller. Scale toward the vertex into the triangles and interpolate to obtain a forbidden intersection. Thus inner rim comparisons all agree with the band.

## 4. Force both folds at C even with extra folds present

At D the old fan runs C,T,P,A. The [short fan test](twofold.md#1-an-old-fan-with-other-folds-shut) and the slope bounds force the small remaining gap from A to C as in [the rim calculation](rim.md#1-locate-the-two-folds). DA cannot shut, since the last old face has strict positive sign at D and the new face must agree in order.

Suppose CD does not shut either. With no shut in the star the [weak angular order and even-sector argument](local.md#4-reduce-to-the-lower-side-including-zero-projections) already contradict completion. Otherwise, in the closing path

    A U V W C

there is a backtrack at U,V or W. Delete any such two steps. The remaining two steps have nonnegative projected signs at D:

* Removing the middle pair leaves the first and last, both agreeing with the band.
* Removing the first pair gives V=A. The last two agree since a shut at W would force A=C. The last step agrees with the band.
* Removing the last pair works by reversal.

The [two-step argument](rim.md#1-locate-the-two-folds) forbids this, including a zero gap or a zero projected spoke. Hence CD shuts. By reflection CB shuts too.

At C the new path is D q m q′ B, where q=T and q′=S in the limit. The interior edges to q,m,q′ cannot shut. For q this would require D=m and hence |D−S|=1, for q′ it would require |B−T|=1, and for m it would require S=T. Thus all the signs at C agree.

## 5. The two sides of CD both give intersections

The limiting unit vectors S,T,m have all mutual products 1/2. The determinants of S,T then T,m then m,S against w_C are nonnegative and the first is positive. Since w_C·S<0, expansion in this basis gives det(S,T,m)<0. Thus

    m = (S+T)/3 − √(8/9) (S×T).

By (2), D·(S×T)>0 and D·m < (.24+.5)/3 < 1/4. Put N=D×T. In one actual copy the normalized difference q−T must tend on a subsequence to one of ±N/|N|.

**Positive side.** Apply (1) at D, with x=T−D, y=P−D, z=C−D and x′=q−D. Here x×z=N and N·y>0 by (2), giving b>0. Dotting with z−x/2 gives

    3c/4 = b(3/4−|P|²/2) > 0,

using the unit distances of P from T and D and |P|²<.90. Hence DTP intersects DqC.

**Negative side.** Apply (1) at C with x=T, y=S, z=m and x′=q. The denominator det(T,S,m) is positive. With v=−N/|N|, the two numerator signs are

    det(T,v,m) = (1/4−D·m)/|N| > 0,
    −det(T,S,v) = (1/4−D·S)/|N| > 0.

Hence CTS intersects Cqm. In either case this contradicts embedding in the approaching copies. This proves the theorem.

## 6. Replay

Use C++17 with assertions and overflow checks. The first executable retains its own controls and the shape counts in [the local proof](local.md#7-replay-and-review).

    (cd ../.. && python3 -BS shadow.py)
    for name in collar skew tetra many hinge_control collar_control skew_control
    do
        g++ -std=c++17 -Wall -Wextra -O3 -ftrapv -fsanitize=undefined -fno-sanitize-recover=all "$name.cpp" -o "/tmp/seven-$name" || exit 1
    done
    /tmp/seven-collar local
    /tmp/seven-skew hinge
    /tmp/seven-tetra
    /tmp/seven-many
    /tmp/seven-hinge_control
    /tmp/seven-collar_control
    /tmp/seven-skew_control

The two covers give 1,691,012 and 88,831 shape visits, 845,508 and 44,418 leaves, zero unresolved. The opposite-apex check takes 29 and 39 visits. The extra sign check contracts 24 and 12 slope charts, rejecting all, and accepts the two-opposite-fold control. Both known 12-face embeddings survive. The 16-face control still has a spatial crossing.

[hinge_control.cpp](hinge_control.cpp) rotates H off P at the [two tetrahedra](align.md) and q off T at the [square](rim.md), about the respective unit hinge. It tests just the two pairs of faces in each local argument. The tangent half-angle parameters are ±1/16, ±1/4096 and ±1/1048576. The negative choices give crossings at R and C and the positive ones at E and D, with the other test in each pair negative. No finite sample replaces the limit argument (1).

Independent review should check the one-sided comparison on singly covered link pieces, the indexing of the possible internal shuts and the four crossing determinants. The shape and angle estimates depend on the earlier [area bound](collar.md#1-a-view-bound-independent-of-bending), [contraction proof](skew.md#6-how-the-band-bounds-are-certified) and [limit link argument](link.md).
