# Nearly parallel separation forces an adjacent fold to shut

30 December 2026 · Proof draft for independent review · [Two-copy theorem](local.md) · [Seven-star control](link_control.cpp)

Fix the finite patch consisting of the eight triangles between the two four-edge rims and the eight complete seven-stars of [the local theorem](local.md). Orient it coherently. A **shut** edge has its two incident unit triangles coincident in the limit. Equivalently their two opposite vertices coincide.

**Uniform alternative.** For every g>0 there exists η>0 with the following property. Take two disjoint embedded unit realizations with corresponding vertices less than η apart. Suppose all eight displacements at the rim vertices, normalized separately, lie within Euclidean distance 1/20000 of some unit direction. Then in **each** copy some interior edge has opposite vertices less than g apart. In fact one can use the same edge in both copies.

There is no assumption of a globally embedded limit, or even an embedded individual limit star. No numerical η is proved. In any converging sequence of such pairs with vanishing differences, a common limit must have an adjacent fold shut. This still leaves open a sequence of tightly nested folds.

The proof also applies to [the cut-open test](local.md#6-even-a-cut-open-band-can-be-tested) with the limiting star embedding assumption removed. Keep the hypotheses on limiting incidences, coherent orientation, disjoint approaching pairs and the available adjacent face pairs. As there, use a fixed finite patch. The proof concerns limits agreeing on the repeated positions.

## 1. Weak angular order without a simple limiting link

Suppose the uniform alternative fails. Translate each pair together to fix a marked vertex of the first copy. By connectedness and unit lengths pass to a common labeled limit. No edge shuts there, since then its opposite vertices approach each other in both copies. Take limiting unit displacements at the eight centers as in [§2 of the two-copy proof](local.md#2-why-disjoint-copies-give-weak-angular-order). All its centroid and corner comparisons apply. The only local condition used for propagation of the order is that adjacent faces do not fold shut.

At one center take its limiting direction v as north. Its link is a cyclic sequence of seven spherical arcs of length π/3. Each approximating link in either copy is a simple oriented polygon. Their convergence is uniform, and smooth along each parametrized arc. In the limit there is no immediate retracing at a vertex, since that would be a shut fold. Every face normal has nonnegative product with v. Therefore longitude is nondecreasing away from the poles. At least one arc has strictly increasing longitude by the [seven-star area inequality](../../shadow.md).

We give the extra arguments needed when the **limiting** polygon can touch itself.

### Positive longitude intervals cannot overlap

For distinct face planes the [transverse intersection test](local.md#2-why-disjoint-copies-give-weak-angular-order) applies unchanged. Two open sectors with overlapping projected angular interiors would intersect transversely after translating one by v. On scaling by the inverse length of the center displacement, this intersection persists in the disjoint approximating copies.

For the same face plane, a common open longitude interval would give two traversals of a common spherical subarc. Projection on that plane is invertible. Choose a point in the subarc away from all vertices and from the intersections with all other great circles. Every traversal there has the same orientation since the normal product is strictly positive. A sufficiently short transverse test arc through this point would therefore have at least two crossings of the same sign and no others on every sufficiently late approximating polygon. Indeed each crossing persists in the interior of its own arc and all the remaining pieces stay away. This is impossible on a simple closed curve on the sphere, whose transverse crossings on an arc alternate in sign. So the total increase of longitude off the poles is positive and at most 2π.

### Count passages through poles, with multiplicity

Count an occurrence at an arc endpoint just once. If two passages are in arc interiors, their planes coincide. Otherwise choose positive multiples of their pole directions differing by v, exchanging the order if needed. For opposite poles use lengths 1/2,1/2 and for the same pole use 3/2,1/2. This is again a transverse intersection of open sectors after translation.

There can be **at most two passages in all**.

* If both poles occur, two transitions between opposite poles use at least six units of length, measuring in π/3. A return to the same pole costs more than one unit, as a subpath of length at most one consists of at most two nontrivial great-circle pieces and a return would require immediate retracing. Four transitions between opposite poles already cost twelve.
* Suppose all passages are at the same pole. Between consecutive visits there are at least two whole arcs, counting only arcs traversed in full on that part of the path. For two vertex visits at least three are needed by the ban on immediate retracing. Between a vertex visit and an interior visit one whole arc and a proper fraction cannot return, by unequal lengths. Between two interior visits the initial and final fractions lie on the same great circle, by the plane test above. One intervening whole arc would have to lie on that circle too since it has nonantipodal endpoints there. Without retracing, fewer than three units along one great circle cannot return. The case with no whole arc is immediate.
* Thus four visits already require eight whole arcs. For three visits with at least two interior visits we need six whole arcs plus at least two arcs split by the visits. With one interior visit we need seven whole arcs plus the split arc. With three vertex visits we need nine whole arcs. All exceed seven.

### Fill the gaps

A path between visits of constant longitude must be a meridian from one pole to the other, by absence of retracing. The remaining path cannot cross this longitude in the interior of its longitude interval. To see this, take a narrow longitude strip about the meridian away from the poles. A crossing path would have a compact subpath traversing a narrower strip from left to right, with latitudes strictly between the two poles. Choose the top and bottom of a rectangle beyond these latitudes. A subpath of the meridian crosses it from bottom to top. The parameters of these two subpaths are separated. This crossing of the two pairs of opposing sides persists on the approximating links by taking a slightly narrower rectangle, contradicting simplicity. This argument allows a constant stretch along the meridian before the crossing path exits on the other side.

Now [the longitude assignments](local.md#2-why-disjoint-copies-give-weak-angular-order) work with visits in place of distinct poles. With zero or one visit the positive total and endpoint directions suffice. With two vertex visits insert the complementary gaps of two ordered intervals, splitting each gap into two steps of size at most π. With one interior visit the two paths run from 0 to α and from β to π, with 0 ≤ α ≤ β ≤ π after a rotation. This uses disjoint interval interiors and the meridian test if one path is constant. Two interior visits remain impossible. The common plane would require overlap of two directed semicircles or a full turn crossing a meridian. Thus even the possibly nonsimple limiting link has weak angular order.

## 2. Check the places that used distinct positions

Apply [the local covers](local.md#3-recover-the-shape-bounds-without-a-common-projection) to the limiting band. None of the following uses of distinctness requires a simple limiting link.

* The positive area of the selected outer rim in the reference view guarantees nonzero diagonals. The other rim can be tested by the face and fan inequalities alone.
* At the divided contact tests λ=0 would give H=P, repeating the first and third spokes at R, or the rotated counterpart. The two intervening triangles would coincide.
* At C the exceptional first spoke q=T would repeat a spoke across CD. The exceptional middle spoke m=D would repeat a spoke across Cq. Each is precisely a shut edge.
* The final intersection of Cm with APR or DPA persists in each approaching embedding. This uses the strict cone tests, including [both neighboring triangles at a shared-edge hit](local.md#choosing-the-triangle). No assumption that nonincident limit faces are disjoint is needed.

These are contradictions, proving the alternative. For the cut-open version all references to an intervening pair use the indicated incidences in a selected star. For the last test use the available adjacent pair in the approaching realizations. The theorem does not require the speed along any edge to be constant.

## 3. A control where a spoke repeats but no fold shuts

The distinction matters even for true unit layers. Let 0<t≤1/4 and let J be the half-turn about the vertical axis. Use the following seven unit spokes in order.

    c = √(1−t²),       z = 1/(2c)
    a = (0,−t,c),      b = (√(1−z²),0,z),      d = Ja
    e = (b+d)/3 + √(8/9) (d×b)
    h = Jb,            i = Je,                 j = 2(h+i)/3 − a
    order  a, b, e, d, h, j, i

Indeed b·d=b·a=1/2, so |b+d|²=3, |d×b|²=3/4. Thus e is unit with e·b=e·d=1/2. Rotation gives h·i=i·a=1/2, and h·a=h·d=1/2. The vector j is the reflection of a in the plane of h,i since (h+i)/3 is its orthogonal projection. Thus every successive pair has scalar product 1/2.

The projected order starts at −π/2, then 0, then e strictly in the first quadrant, then π/2 and π. The ray j lies strictly between h and i in the third quadrant, before returning to a. Hence each star is a graph and a vertical translation by t gives a disjoint second copy. At t=0, a and d agree at the north pole. The limit fails to be embedded, although every two-step chord stays longer than 3/4. Both pole visits are needed in the order argument.

Run the [local replays](local.md#7-replay-and-review), then

    g++ -std=c++17 -Wall -Wextra -O3 -ftrapv -fsanitize=undefined -fno-sanitize-recover=all link_control.cpp -o /tmp/seven-link
    /tmp/seven-link

The additional check uses 32 closed subintervals of [0,1/4] and certifies the quadrant, determinant and two-step chord inequalities. The length identities follow algebraically above. This control is one star, not a realization of both four-edge rims.

The next problem is to classify the possible locations of shut folds. In particular, can a single one suffice if the centroid order still propagates around the other side of each complete star?
