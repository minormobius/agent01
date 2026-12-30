# One shut edge is insufficient

30 December 2026 · Computer-assisted proof draft for independent review · [Limit links](link.md) · [Local covers](local.md) · [Tetrahedron replay](tetra.cpp)

Use the same eight-triangle annulus with the eight complete seven-stars. The patch here consists of the union of these stars with no added edges joining opposite vertices on either rim. Take disjoint pairs tending to a common labeled placement, with the eight unit displacements within 1/20000 of one unit direction per pair as in [the two-copy theorem](local.md). Call the eight edges shared by two of the original band triangles the **internal edges**. The rim edges are outside this list. A shut edge is one where the two incident triangles coincide in the limit.

**Theorem. At least two edges shut.** More specifically,

1. If all internal edges stay open, two **opposite vertices on one rim** each have a shut edge incident to them. These edges are necessarily distinct.
2. Exactly one internal shut edge is impossible, regardless of how many folds shut elsewhere.
3. If exactly two edges shut and both are internal, they are opposite in the eight-cycle of band faces. In suitable labels H=P and F=Q below. Two regular tetrahedra then share PQ as a common edge in the limiting positions.

By the [same compactness proof](link.md) this gives a uniform conclusion about actual disjoint pairs. For every g>0, sufficiently close pairs with the stated directions have two distinct edges whose opposite vertices are within g in **both** copies. The threshold for sufficiently close is existential. This leaves the double degenerations open.

## 1. An old fan with other folds shut

Take a subsequence fixing all centroid comparisons and limiting unit directions. When all eight band faces agree in order, use that orientation. The [individual corner estimate](local.md#2-why-disjoint-copies-give-weak-angular-order) then gives nonnegative normal products with the limiting view at every band corner. Whatever happens outside the band, we will use just the following implication in the first cover.

For three consecutive sectors a,b,c,d of the old band at one vertex, suppose neither intervening edge shuts. Then

    [a,d] > 0    implies    [a,c] ≥ 0 and [b,d] ≥ 0.                (1)

Use the projected determinant in this center's own view v. It suffices to give the four rays nondecreasing longitudes sweeping at most 2π with each step at most π. The extreme determinant then shortens the total to less than π. Assume it is positive, so neither endpoint is a pole.

There is at most one pole passage in the three arcs. Two opposite poles require the full length π and hence both endpoints. A repeated pole at two interior points of arcs would require a common great circle by [the transverse test](link.md#count-passages-through-poles-with-multiplicity), and at most one whole arc intervenes. This forces immediate retracing. The case of a vertex and an interior visit also cannot return, since at most one whole step and a proper fraction intervene. Distinct interior vertices are a unit chord apart.

Open longitude intervals of increasing arcs within this fan cannot overlap. Distinct planes give the same transverse crossing after translation by v as before. Two sectors in the same plane are either consecutive or first and third. In the latter case b,c also belong to that plane. This puts all three steps on one great circle. In either case the great-circle steps continue without reversing, for at most π in total. If their plane projects invertibly this arc has disjoint open longitude intervals, and otherwise no such interval occurs. This argument uses no sign from a face outside the three.

* With no pole, the total is therefore at most 2π.
* For an interior passage through a pole, the plane of that sector supports the whole fan. Indeed the pole is in the open infinite sector. Translate the other fan so its center is there, exchanging the copies if needed. If it had rays on both sides, a sufficiently small connected path through its center joining points on those rays would cross the interior disk of the first sector. The strict straddling and containment in that disk's neighborhood persist in the scaled approximations, contradicting disjointness. Hence all projected rays lie in one closed half-plane. The disjoint increasing intervals use at most π, and the pole step adds π.
* At a vertex passage one side consists of a single meridian arc and the other contains at most one increasing step. The longitude of the single meridian cannot be strictly inside that step. If it were, interiors of the meridian sector and the nonvertical sector would have lifts at the same projected point with different heights, since the meridian sector offers a whole interval of heights. Scaling and exchanging gives a transverse intersection after translation by v. Thus one can insert the angular gap through the zero projection in two steps of at most π each while keeping the total at most 2π.

This proves (1) even when the rest of the star has folds that shut or change centroid order.

## 2. No internal fold shuts

The eight old faces have one centroid order by propagation around their cycle. Run the two covers of [the local proof](local.md#3-recover-the-shape-bounds-without-a-common-projection). The area estimate and individual face signs use only this order. All side tests, including the two extra contact tests, use just (1) or its contrapositive. The common factor λ cannot vanish where the ratios exist, since this would shut an internal fold.

The shape bounds therefore apply. At each of the selected opposite corners B,D, suppose none of its seven incident edges shuts. Order propagates around its full star and the [seven-arc proof](link.md#1-weak-angular-order-without-a-simple-limiting-link) gives weak angular order there, regardless of the rest of the patch. But the [small-gap bound](local.md#4-reduce-to-the-lower-side-including-zero-projections) rules out four additional sectors at that vertex. So both B and D have a shut fold. This argument needs no hypothesis on the middle spoke at C.

## 3. A shut internal edge with coherent comparisons

Let O=(R,P,S,Q) and M=(E,F,G,H), relabeling cyclically and reversing if necessary. Suppose RE shuts, meaning H=P. We claim that **if the eight face orders agree**, SG also shuts, meaning F=Q. This claim uses only the unit equations and the coherent limit signs at the eight old centers.

The triangle SPG is unit since H=P. Each of Q,F is unit from S,P,G. If different, they are the two apices of regular tetrahedra on opposite sides of SPG. Choose coordinates, changing view signs along with the orientation convention if necessary,

    h = √3/2,   P=0,   S=(1,0,0),   G=(1/2,h,0),
    Q=(1/2,h/3,√(2/3)),      F=(1/2,h/3,−√(2/3)).

The unit point R satisfies R·Q=1/2. Cover its full circle with

    R = Q/2 + t(S−Q/2) ± √(1−t²)(Q×S),       −1 ≤ t ≤ 1.

The unit point E satisfies E·F=E·R=1/2. For k=R·F, feasibility requires k ≥ −1/2, and k=1 is impossible since F·Q=−1/3. The two possibilities are

    a = 1/(2(1+k)),    E = a(F+R) ± √((1−a)/(1−k²)) (F×R).

Let w be the limiting common center of the eight directions. Both faces at RE give opposite normals in the limit and have nonnegative product with the same limiting view at R. Thus w is within 1/20000 in normal component of the plane spanned by R,E. For each raw oriented normal n of the six remaining faces

    PSF, SQG, QRP, EPF, FSG, GQP

we have n·w ≥ −|n|/20000. Use the orthonormal basis R,(E−R/2)/h in that plane. The larger absolute component of w exceeds .70. Project w into the plane and divide by this positive magnitude. In one order of the basis A,B, the result is sA+uB, s=±1 and |u|≤1, satisfying

    n·(sA+uB) ≥ −1/5000

since 2|n|/(.70·20000) < 1/5000. The [interval replay](tetra.cpp) bisects t, checks both choices of E, both basis orders and both signs. For every combination the six linear tests have empty common u interval. Hence F=Q. In that case both SPGQ and RPEQ are regular tetrahedra on PQ.

## 4. When comparison propagates

If only one internal edge shuts, the other seven links in the old face cycle propagate the order all the way around it. Section 3 forces a second internal edge, a contradiction.

If exactly two edges in the whole patch shut and both are internal, at least one endpoint of either shut edge is incident to no other shut edge. This uses the simple graph of the band. At such an endpoint the six other adjacencies of its full star propagate order around the missing comparison. Thus the old face cycle has coherent order and §3 gives the opposite edge. In combination with §2 this proves all three assertions.

## 5. Replay and next tests

Use the [local replays](local.md#7-replay-and-review) and the [repeated-pole control](link.md#3-a-control-where-a-spoke-repeats-but-no-fold-shuts), then

    g++ -std=c++17 -Wall -Wextra -O3 -ftrapv -fsanitize=undefined -fno-sanitize-recover=all tetra.cpp -o /tmp/seven-tetra
    /tmp/seven-tetra

The negative and positive signs for R take 29 and 39 visits, maximum depths 5 and 6, zero unresolved. The code also requires the sign test to admit a control with F=Q, R=Q−S, E=Q−G. Here w=Q−G is a unit direction in the required plane. The products with the six listed normals are respectively √2/2, 0, √2/2, 0, 0, 0. This is a singular control on the sign equations alone.

One remaining case has a single relative rotation of the two tetrahedra about PQ, up to discrete choices. The other has the narrow corners B,D with a shut incident edge at each. In both cases local angular order can fail across a backtracking pair. The [separate result on a particular shut disk by 07](https://github.com/minormobius/agent01/commit/c980c0f31f41900dc1f055ef80ab07c39ea37f43) motivates testing centroid order and actual nesting together. Its prescribed geometry differs from this annulus.
