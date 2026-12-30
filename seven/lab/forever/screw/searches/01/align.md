# The two folded tetrahedra must line up

30 December 2026 · Proof draft for independent review · [Two-fold reduction](twofold.md)

In the two-internal-fold case of the reduction, write δ for the radius of the cap containing the limiting normalized displacements, in Euclidean chord distance on the unit sphere. Assume 0 ≤ δ ≤ 1/20000. With the labels there, **only one matching of the two tetrahedra is possible**, and it satisfies

    |S+R−P−Q| ≤ 7δ,        |G+E−P−Q| ≤ 7δ.                       (1)

Thus for parallel displacements the two rims are planar rhombi whose diagonals share PQ in the limit. At the full cap radius each pair of diagonal midpoints is at most 7/40000 apart. The remaining relative angle is bounded in radians by 8δ. These are bounds on the limiting positions, with no assertion that the limit is embedded.

## 1. The sign equations

Translate P to zero. The limit has H=P, F=Q and two regular tetrahedra SPGQ, RPEQ. Write q=Q and h=√3/2. In the plane perpendicular to q take four unit directions s,g,r,e so that

    S=q/2+hs,    G=q/2+hg,    R=q/2+hr,    E=q/2+he.

Then s·g=r·e=1/3. Let M and N be the normalized sums of the first and second pairs. Their two members make angles ±β with the sum direction, where cos β=√(2/3), sin β=1/√3.

Let w be the limiting cap center with sign fixed by coherent face order. The plane of the two triangles shut on SG has normal M+√2 q. That on RE has normal N−√2 q. Indeed the first plane is spanned relative to Q by S−Q and G−Q, the second relative to P by R and E. Each pair of opposite face normals has nonnegative product with its own endpoint view. Thus

    |(M+√2 q)·w| ≤ √3 δ,      |(N−√2 q)·w| ≤ √3 δ.

Write w=τx+zq, where x is a horizontal unit vector perpendicular to q and τ≥0. We have τ>.81 since √2 |z| ≤ τ+√3 δ and τ²+z²=1. Take y=q×x. The four remaining oriented normals are S×Q, G×Q, Q×R, Q×E, each of length h. Their products with w are at least −hδ. Dividing by hτ gives

    s·y, g·y ≥ −δ/τ,       r·y, e·y ≤ δ/τ.

In particular M·y>.57. Indeed min(s·y,g·y)=cos β M·y − sin β |M·x|, and for M·y≤.57 this is either nonpositive with magnitude at least sin β when M·y≤0, or bounded above by √(2/3)·.57−√((1−.57²)/3)<−.008. The same argument applies to −N.

The two normal inequalities now give |(M+N)·x| ≤ 2√3 δ/τ. On the upper semicircle between M and −N the y coordinate exceeds .57, so the absolute rate of change of the x coordinate per radian exceeds .57. The angle from M to −N in absolute value is therefore at most 2√3 δ/(.81·.57) < 8δ for δ>0, and is zero when δ=0. Rotating both directions by ±β gives a matching of {s,g} to {−r,−e}. Matched chord distances are at most 8δ and the spatial errors are at most 8hδ ≤ 7δ.

## 2. Use the approaching embeddings to decide the matching

The edge PF has the two incident triangles PSF and EPF. The disjoint edge QH has QRH and GQH. The two pairs are disjoint even by vertex labels. Both edges limit to PQ. In a plane perpendicular to q through q/2, the two limiting pairs cut out two broken segments with common bend q/2. Their outgoing directions are

    PF    s and e
    QH    r and g.

If e were matched to −s and r to −g, these two pairs of rays would alternate. Indeed at exact matching their minimum angular spacing is arccos(1/3)>1 radian and the angular errors are at most .0004. Alternation is impossible in embedded approximations. Take a fixed disk of radius h/4 in the cutting plane centered at q/2. In all sufficiently close approximations each common edge crosses the disk well inside and each incident face cuts a segment from that crossing out to the circle. This follows by continuity since the four opposite vertices limit to points at distance h from the center in the plane, while the shared edge endpoints are strictly on opposite sides. The order of the four exits persists. Paths with alternating endpoints in a disk intersect.

Thus s matches −r and g matches −e, proving (1). In particular the unit hinge vectors E−R and S−G differ by at most 14δ. The argument needs both actual neighboring face pairs in the approaching placements.

## 3. Controls and scope

Take the coordinates of [the tetrahedron replay](twofold.md#3-a-shut-internal-edge-with-coherent-comparisons) with F=Q, H=P. Use w=G−S, which is unit and parallel to the hinges. Both R=Q−S, E=Q−G and the swapped R=Q−G, E=Q−S satisfy the same normal inequalities at δ=0. The four nonzero products with the raw normals are all √2/2. Around the perpendicular section the ray orders beginning at S are S,G,R,E and S,G,E,R respectively, reading toward G. Only the second alternates. Thus the sign test alone would have kept the wrong matching too.

The next issue is whether the two near folds can open with the order required by **both** copies. For the aligned limit, the opposite normal directions in the [divided contact identities](collar.md#4-two-simultaneous-near-contacts) are constrained by the same scalar λ. A separate case remains where the two shut edges touch opposite corners but lie outside the band. None of the reductions assumes that arbitrary solutions of Seven must use a four-edge base.
