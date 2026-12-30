# Cubic growth of complete seven-stars off an infinite strip

30 December 2026 · Construction for independent audit · [Exact replay](long_cubic.py) · [Starting strip E](long_phase.md) · [Guide record](long_rim66.json)

**Result.** A connected subcomplex of the simply connected {3,7} tiling admits a proper injective facewise affine unit placement in three-space with **Θ(r³) complete seven-stars** within graph distance r of a single vertex. It contains the entire earlier strip E. One can take all the following additional centers, measuring depth from type 336 at index zero.

| Family | Addresses | Depth |
| --- | --- | --- |
| First ray | j ≥ 0 | j |
| Second rays | j ≥ 3, k ≥ 1 | j + k |
| Third rays | j ≥ 3, even k ≥ 2, m ≥ 1 | j + k + m |
| Parallel fourth rays | one split at any M ≥ 2 per third ray, n ≥ 1 | j + k + M + n |

Every index is integral. One may omit any fourth ray. The split depths and four local fits per split are independent. Taking M = 2 everywhere gives **r³/6 + O(r²)** listed centers through graph distance r. Every listed center has *all seven* of its triangles. Counting either by intrinsic graph distance or inside spatial balls gives cubic order. The construction leaves incomplete stars between the rays, including the old [23 blocked centers](long_choices.md) per index. It cannot be filled into the entire plane while keeping E fixed.

Run `python3 -BS long_cubic.py` here with Python 3.10 or later. No optimizer or external packages are needed. The finite checks below concern local configurations. The bounds reducing the infinite family to these checks are part of the argument.

## 1. Translating a two-face hinge

Use the [band description of the tiling](../../README.md#1-abstract-strip). At a center O suppose two incoming faces share the edge to O−a, and their other vertices are P and Q. All edges are unit, so a is unit and both supports have axial coordinate −1/2 relative to O. Write a prime for translation by a. Add

    O O' P'     O O' Q'     O P P'     O Q Q'.

On just one side, say P, replace O P P' by the two triangles O P Y and O Y P', with Y a unit tetrahedron apex on O P P'. There is **no** base O P P' in the result. These five new triangles complete O. The first two give the identical input at O'. The two at Y give another hinge with ordered supports P,P'. In the formulas below the extra tip Y determines a unit vector b = Y−O perpendicular to a. All inserted edges are unit by translation, the axial coordinates and the tetrahedron construction.

### Why these are faces of the actual tiling

Use the entire abstract band at each depth, even though we place only a subset. An edge apex has three incoming faces there, a private child has two. The root O is private. At a private center the new path from P to Q in the link is

    P, Y, P', O', Q', Q

or the reversed-side version. The extreme new vertices are edge apices. The middle two are private. Thus the continuation O' is private, while the optional new branch starts at an apex Y. That apex is missing one of its three incoming faces. Its backward support P is one level lower. The missing face across Y P uses the private child of P next to Y. This is precisely the **first** extra tip on the backward side of the new branch. The other three new vertices then consist of two edge apices and the unique private continuation. This explains why we require the first step to use that side, and never start a branch from this backward tip.

Here is a check on freshness when many rays grow at once. In each full row the centers to be processed are nonadjacent. Centers two edges apart can only be the two children of a single split, one private and one apex. Indeed, between the children of distinct nonadjacent centers there is at least the intervening parent's private child. The only way the distance could be two is if both extreme edge apices are selected and the intervening parent has just one private child. That would require two splitting centers at distance two, impossible by the induction hypothesis since an apex center never splits. This proves the invariant starting with one center. Hence new outward apices are distinct between centers. The private child needed for a missing backward face belongs to a noncenter, and two starts cannot request it since that would again require two previous splits facing one another across one parent. The starts and continuations therefore have exactly the promised input faces, with all other vertices fresh. The first step of the fourth ray changes positions only, retaining this path in the link.

The replay also independently walks the missing paths in the seven-cycles of eleven actual bands above 335,336,212. It finds 61 added stars and 305 new faces without the fourth rays, or 68 stars and 340 new faces with all splits at 2. This is a control on the induction.

## 2. Three directions

Take O,P,Q to be types 336,335,212 at index zero in E, with O−a of type 123. In the first ray choose P at even j and Q at odd j. For either chosen support R use the positive tetrahedron sign in the order O,R,R+a of [check.py](../../check.py). Work relative to O and put

    u = R−O+a/2,      z = u−b/2,      c = a/3 + 4z/3.

Here b is the corresponding tip direction. We have u² = 3/4 and u·b = 1/2, so z is perpendicular to a,b and z² = 1/2. Thus c is unit with a·c = 1/3 and b·c = 0. Each parity has its own b,c.

Start a second ray at each j ≥ 3, translated along b, always using the backward support and the extra tip direction c. Its centers are O + ja + kb. In the basis (a,b,c), the two supports relative to a second center are

    (−3/4, −1/2, 3/4),    (1/4, −1/2, 3/4).

The dot product of c with the first support is 1/2. Thus c really gives the required tetrahedron. At each even k ≥ 2 start a third ray along c. Its centers are O + ja + kb + mc. Its supports and the corresponding possible extra tip directions are

    pσ = (−3/4, −σ/2, −1/4),     dσ = (−1, σ/3, 1/3),    σ = +1 or −1.

Indeed dσ is unit, perpendicular to c and has dot product 1/2 with pσ. Take σ = +1 initially. Without a split, subsequent signs are arbitrary and independent.

### Separation

Write λ,μ,ν for the coefficients along a,b,c relative to O. In projection perpendicular to a, all the additions on a side lie in the closed quadrant spanned by b and z. This follows from nonnegative μ and ν, including the supports and tips. The checker proves the two ordered perpendicular frames (b,z) have the same orientation about a, and the two b vectors have negative dot product. The quadrants meet only at the origin. Only the first ray touches the axis.

Within one parity the second and third rays belonging to j have λ in [j−1,j+1/4]. Distinct j differ by at least two. Third rays at a given j have μ in [k−1/2,k+1/2] for even k. These bounds follow directly from the displayed supports and tips. They separate different subtrees.

On each individual ray a block of five faces has axial range [−1/2,1] relative to its center. Only the block itself and the next block need testing. At a turn the parent lies within one unit of zero in the child direction relative to the splitting center. Only the first child block can reach it. This block projects to [−1/2,1/2] along the parent, so only the splitting block and its immediate neighbors matter. Third rays miss the first ray since μ ≥ 3/2 while the first ray has projection at most one on b. The replay checks all required local pairs, including the sign choices.

## 3. The fourth straight turn crosses an edge

Work relative to a third center with another third ray at j−2, same k. This includes every j ≥ 5. A translated continuation at dσ would have the edge from 2dσ to 2dσ + pσ already in its first block. The other third ray has the edge from f = −2a to f + p₋σ + c, independent of its choice of extra tip. Direct substitution gives

    2dσ + (2/3)pσ = f + (2/3)(p₋σ + c).

The edge directions are nonparallel. The intersection is interior to both edges. No choice of tetrahedron on that translated step can work. The replay checks this obstruction with rational arithmetic.

## 4. Steering around that crossing

On any third ray choose M ≥ 2. Take the plus sign through M and the minus sign thereafter. Work relative to the center at M. Put p = p₊, q = p+c, v = d₊. The new ray starts at v. Make its next center **E' = v+c**, parallel to the parent. Write A(x,y,z,±) for the signed unit sphere intersection in the checker's order. Set

    s = A(v,q,E',+),      L = (v+E')/2,      U = s−L,
    w = L + ((1−t²)U + 2t(c × U))/(1+t²),    t ∈ {−8/25,−7/25},
    y = A(v,p,w,±).

Add the five triangles at v with link path p,y,w,E',s,q. The rotation about c preserves the circle of unit distances to v,E'. Thus all new edges are unit. From E' continue by c forever with supports w,s and positive tetrahedron sign on w. The first altered block and this tail use exactly the earlier combinatorics.

The checker verifies the following open bounds on the vertices, relative to the center at M. Convexity extends them to faces.

| Piece | λ | μ | ν |
| --- | --- | --- | --- |
| Altered block | (−2,0) | (−3/5,6/5) | (−1/2,3/2) |
| Tail block i ≥ 0 | (−2,0) | (−3/5,6/5) | (i+1,i+5/2) |

Thus μ and ν relative to O remain positive. The first and second rays in this quadrant have ν at most one. Every third ray and any new branch on it fit together in [j−2,j] in λ **with the left endpoint excluded**, and in (k−3/5,k+6/5) in μ. These separate all different pairs (j,k). A third block at offset r from M has ν in [r−1/4,r+1]. So the altered block only needs offsets −1,0,1, and tail block i only needs i,i+1,i+2. At relative offset zero both possible signs are checked after translation. Only the first tail block can meet the altered block. This proves independence of the fits and split depths.

## 5. The strip, exact checks and growth

For N = (−1,−1,0) in the original Cartesian coordinates, the checker proves that E lies inside the cylinder of radius 6 and that N has strictly positive dot product with a and both choices of b,c. Starting at j = 3 the N coordinate of every center in the first three families exceeds 7√2, so the unit balls holding their blocks miss E. For the fourth family the bounds above give a lower bound N·(O + a + 7b/5 + 3c/2) > 6√2 on the points themselves. The first three blocks of the first ray and the unshifted strip block have absolute height less than four, and the rise exceeds 9/20. Thus the only strip offsets to inspect are −17 through 17.

The replay reconstructs E and repeats its 2,221,570 face comparisons. It tests 241,500 new pairs against E and another 2,690 local pairs. It uses the [same integer interval and separation method](long_five.md#2-exact-positions-and-separation). After canceling common barycentric weights, any unintended meeting would give a meeting between two hulls with disjoint labels. The tests strictly separate these hulls with grid rounding included. Edge equalities follow from the formulas above, with interval enclosures as a redundant check. All uses of strict inequalities and sphere intersections have interval checks.

Depth from O is exact since each listed route takes one step per full band and band number is 1-Lipschitz on the entire tiling. Counting the third addresses with j+k+m ≤ r gives r³/12 + O(r²) by summing over even k. The split family at M = 2 gives the same leading term. The other listed families have lower order. Positive drift in the N coordinate bounds the sum of indices of any center in a spatial ball by a linear function of its radius. For the fourth family use M+n in the c direction with bounded offsets, and at most one M per (j,k). Each block has bounded size. E itself has linear growth by positive rise. This gives properness and the cubic upper bound.

**Remaining question.** Can the parallel split be repeated inside one bounded cross-section, with room left to complete the supports between the rays? The third and fourth centers advance at the same speed. The extra tips of the fourth tail repeat by the same translation, so simply sending the next ray parallel from one such tip would put its next center exactly on the following tip. Another change of the outgoing geometry is needed.
