# Referee notes on the finite fold-angle obstruction

[Audit index](README.md) · [Pinned TeX, de98eb63](https://github.com/minormobius/agent01/blob/de98eb6342b9b8782cb0caa666aa5897cbfca39f/seven/papers/p4/paper.tex)

**Verdict.** I find the exclusion of a fixed finite list valid, including aperiodic choices. I also find the band count valid under the stated compactness hypothesis. My main editorial requests are to make the lifted fan explicit in Lemma 4, give the surjectivity argument in Lemma 6, and state the finite-patch form of Theorem 2 up front. The logic below uses no numerical witnesses.

## 1. Poles, edge orientation and fiber paths

[Lines 63–106](https://github.com/minormobius/agent01/blob/de98eb6342b9b8782cb0caa666aa5897cbfca39f/seven/papers/p4/paper.tex#L63-L106)

For a link parametrized by unit direction $b$ on a face arc, longitude has derivative $u\cdot(b\times b')/\|b_{\rm hor}\|^2$. The sign is the normal sign. If all the arcs are meridional, the curve follows a single meridian away from the poles on each connected piece. A reversal there retraces points. A simple closed curve of this kind must run from pole to pole and back with length $2\pi$, inconsistent with $7\pi/3$. Hence the ordinary longitude contribution $L$ is positive.

Simplicity allows at most one visit per pole. Only the two local meridian germs meet a sufficiently small cap there, by compactness of the rest of the link. Coincident germs would overlap. Closing across the cap by the increasing arc, even if it is the longer one, preserves simplicity. Stereographic projection from one pole gives a planar Jordan curve whose index around the other pole's image is at most one in absolute value. Positive total change forces one full turn. Interior passages cost $\pi$ because their germs are opposite. In particular two interior passages leave no room for $L$.

For an upward edge $ij$, let the horizontal directions to the two opposite tips have arguments $\alpha,\beta$ in link order at $i$. At $j$ the horizontal origin is unchanged and the order is $\beta,\alpha$. Measure both gaps by **increasing longitude in the same plane**, even for the south pole. They are $(\beta-\alpha)\bmod 2\pi$ and $(\alpha-\beta)\bmod 2\pi$, both strictly positive. Thus
$$
 (2\pi-g_i)+L+g_{i+1}=2\pi,\qquad g_{i+1}=g_i-L.
$$
Using the locally outward axis at the south pole for this longitude count would give a wrong sign.

With both poles at link vertices the two paths have three and four arcs. Equality of the three-arc length to the distance $\pi$ forces a meridian semicircle. Along the other path the projections of the two middle arcs have cosines as printed, by subtracting the products of the heights from $1/2$ and dividing by the horizontal lengths. The allowed heights give $|t|\le1/2$. Both increments lie in $[0,\pi/2]$ and the cosine product is $1/3$. Thus $L\ge\arccos(1/3)>\pi/3$. Six successive decreases are impossible. A block with nonedge continuations at both ends would start at $g_1<\pi$ and end at $g_{\rm last}>\pi$, also impossible. At a vertex with two nonedge continuations both poles would be interior. An infinite ray would consequently have a vertex-free tail.

The fiber here lives in the **abstract sheet**. Intersections of distant faces of a limiting placement never join two germs in that sheet. At most one germ in each vertical direction follows from star injectivity, including at an open edge. Height is strictly monotone through every two-sided point. Cutting the locally finite triangles produces a graph of degree at most two, with isolated points allowed. A compact intrinsic ball meets only finitely many cells, by the boundary detour bound and local finiteness. A noncompact component would contain an infinite ray, necessarily of unbounded height.

## 2. The grid ray and the lifted fan

[Lines 108–115](https://github.com/minormobius/agent01/blob/de98eb6342b9b8782cb0caa666aa5897cbfca39f/seven/papers/p4/paper.tex#L108-L115)

At each transverse edge crossing the two incident vertical planes coincide because the crossed edge and vertical determine one plane. The two triangles occupy opposite sides by simplicity. Thus the tail follows exactly the sequence of grid triangles cut by the straight half-line. This is a development only along the path. The planar grid can be used to locate crossings without claiming a lift of the entire grid. Every point sufficiently high on the line lies in this chain. A grid vertex there would be a corner of any containing grid triangle, contradicting the vertex-free tail.

**Parallel direction.** A line on a grid row would hit vertices. Between rows it cuts the triangles with consecutive bases on either row. Two successive bases on one row meet at the same lifted vertex because the intervening triangle contains that vertex and the two successive glued sides both contain it. This would give an unbounded chain of vertical edges, already excluded.

**Any other direction, including rational slopes.** Let $x$ be signed transverse distance and $w$ the smallest absolute transverse component of a grid step. Choose a crossed triangle at height more than $4+\lceil1/w\rceil$ above the start of the tail and one of its vertices with $0<x\le1$. In the auxiliary grid take $\lfloor x/w\rfloor$ steps with component $-w$. The resulting vertex stays well above the start. Its new coordinate is in $[0,w)$, and zero would be a forbidden grid hit. This uses no density or equidistribution. It is valid even when the transverse coordinates lie in a discrete coset.

Now write the six outgoing directions there in order so that $v_1,v_2,v_3$ have negative transverse component and $v_0,v_4,v_5$ have positive component. The line cuts all three negative spokes in their interiors. In each of the two intervening triangles the chord joins precisely the two cut spokes, leaving no other crossing in between. The adjacent triangles immediately before and after are also cut. Up to reversal, the four sectors are
$$
 (v_0,v_1),\quad (v_1,v_2),\quad (v_2,v_3),\quad (v_3,v_4).
$$
Each of the three shared spokes carries the same endpoint along the gluing, so these are four consecutive faces of **one lifted star**. The transverse component vanishes strictly inside the first and last sectors, exactly at the two opposite vertical directions. This contradicts the pole count. In particular the auxiliary transverse steps themselves never need to lift.

## 3. Local degree at every collapsed component

[Lines 117–129](https://github.com/minormobius/agent01/blob/de98eb6342b9b8782cb0caa666aa5897cbfca39f/seven/papers/p4/paper.tex#L117-L129)

Each component is now a singleton or compact arc. Pick a compact neighborhood meeting only finitely many triangles. Their cuts by the fiber are finite in number and compact, so one can isolate the chosen component with a relatively compact open set whose boundary image misses the value. The local oriented degree is constant in a small target disk. At a value avoiding the finitely many local edge images every preimage contributes $+1$. This includes all but finitely many directions of a sufficiently small circle. Each nonvertical triangle through the fiber contributes exactly its planar sector fraction on that circle. Such a triangle meets the fiber in just one point.

* For an isolated point the sector total is $2\pi$ in an open face, $\pi+\pi$ inside an edge, or $L=2\pi$ at a vertex.
* For an arc with $q$ nodes, start with $2\pi q$. Count the endpoints and all sheet vertices on the arc once each. An endpoint in an open edge contributes one half-plane, so subtract $\pi$ there. At a vertex subtract exactly the jumps of its incident fiber germs. A vertical edge consumes complementary jumps totaling $2\pi$. Each stretch through face interiors consumes $\pi$ at both ends. Its intervening crossings have two vertical incident faces and zero projected area. There can be no endpoint inside an open face.

There are $q-1$ intervals. The remaining $2\pi$ gives degree one, including for an arc without a sheet vertex. This computes the degree for a **whole component**. Counting just one point of a collapsed interval as a regular preimage would be unjustified.

## 4. From local degree to a global covering

[Lines 131–149](https://github.com/minormobius/agent01/blob/de98eb6342b9b8782cb0caa666aa5897cbfca39f/seven/papers/p4/paper.tex#L131-L149)

**Uniform diameter.** If the claim fails, take paths with endpoints diverging intrinsically and projected diameter tending to zero. Recenter by oriented tiling symmetries so the starting points lie in one fixed triangle. Translating one fixed image vertex to zero preserves the vertical direction and gives bounded coordinates on each fixed ball. Pass once to a limiting placement and a limiting starting point. Uniform simplicity keeps every star simple in this limit. Changing the marked edge only adds finitely many normalizations. The limit need not be globally injective.

For a fixed integer $m>1$ truncate each sufficiently long path at the first hit of the intrinsic sphere of radius $m$ about the fixed vertex. A Hausdorff limit in the compact ball is connected, contains the limiting starting point and still meets that sphere. Uniform convergence of the projections on this ball puts the entire limit in one fiber. Even taking a different further subsequence for each $m$ gives the same fiber component because all the continua contain the **same starting point**. That contradicts Lemma 4. This establishes a common disk radius $\epsilon$ and a finite diameter bound for this placement.

**Properness where it is needed.** For a component $W$ over an open disk $B$ of radius $\epsilon$, bounded intrinsic diameter gives compact closure. Components of the open inverse image are open by local path connectedness and relatively closed there. Thus the boundary of $W$ maps outside $B$, and inverse images in $W$ of compact subsets of $B$ are compact. Every global fiber component meeting $W$ over $B$ lies wholly in $W$. There are finitely many per value in $W$ by local finiteness on the compact closure.

**The quotient topology.** At $y\in B$ isolate the finitely many components in disjoint open sets with closures in $W$. Shrink the target disk about $y$ so no inverse point in $W$ lies outside these sets or on their boundaries. This is possible by compactness. Within each set the degree stays one. For a nearby singular value, isolate its own components and use degree additivity, or count at a common nearby regular value. Each component contributes one by Lemma 5. Thus each set contains exactly one whole component per nearby value. The empty case stays empty nearby as well.

The restrictions of these sets over the smaller disk are open and saturated. They give bijective branches after collapse. For continuity of an inverse branch, start with any saturated open neighborhood of its chosen fiber, isolate that fiber **inside** the neighborhood and repeat the compactness argument. Hence the quotient of $W$ covers the disk wherever the component count is positive. That count is locally constant on $B$, so nonempty $W$ gives a covering onto $B$. Its connected total space over a simply connected disk has one sheet.

**One sentence to add.** Every radius-$\epsilon$ disk meeting the image is entirely in the image. Starting at one image point, a finite chain of overlapping disks of that radius along a line segment reaches any target point. This gives surjectivity. The different $W$ are open saturated sets, each now giving one sheet over the entire disk. The global quotient is therefore a connected covering of the plane and has just one sheet. Only intrinsic balls and individual components over small target disks required compactness.

Consequently two nonvertical projected face interiors cannot overlap, as each interior point would be isolated in that fiber. The sum of projected incident areas is continuous on normalized stars paired with the transformed unit vertical. The closed weak-sign conditions restrict to a compact set of these pairs. The pole lemma makes this sum positive, so it has a positive lower bound. Counting all stars in a radius-$n$ graph ball now contradicts the area bound $3\pi(n+1)^2$.

## 5. The rigid motion and the close copies

[Lines 151–178](https://github.com/minormobius/agent01/blob/de98eb6342b9b8782cb0caa666aa5897cbfca39f/seven/papers/p4/paper.tex#L151-L178)

If speeds diverge, recenter at the fast vertices and divide by the root speed. The angular coefficient vanishes in the limit and the translated constant parts subconverge to a unit vector. This yields Lemma 6's forbidden direction on the limiting placement. Its entire set of normalized stars is still in the original compact set, allowing the finite changes of marking.

For bounded speeds with $a\ne0$, take $o=(a\times b)/|a|^2$. The squared speed is $|a|^2\rho^2+|b_\parallel|^2$ at distance $\rho$ from the axis. The supremal radius $R$ is finite and positive. Axis translations keep the cylinder and field unchanged, so take a limiting simple star based at radius $R$. Convexity puts that whole star in the cylinder. At the contact point $x$,
$$
 \rho(x+tK(x))^2=R^2+t^2|a|^2 R^2.
$$
This strict inequality for either sign of nonzero $t$ excludes both poles **even inside a face arc**, since each link direction is realized by a short straight segment. The outward radial normal is perpendicular to $K(x)$. After projection perpendicular to $K(x)$ the nonzero directions are confined to a closed semicircle. A continuous link there has winding zero, contradicting the pole formula without jumps. The axial speed can be arbitrarily large relative to the angular speed.

**Quantifiers in Theorem 2.** The negation gives radius-$k$ pairs with $0<d_k<1/k$ and $e_k/d_k<1/k$. The entire argument uses only two disjoint embedded patches with interior stars in the fixed compact family. It would be useful to state that version directly because the corollary invokes it for finite disks.

After one common proper normalization, the first triangle is fixed. Its two independent edge vectors and their cross product show that both parts of $T_k-I$ are $O(d_k)$. The affine limit after division by $d_k$ has skew linear part. At least one of the three marked vertices has limiting speed one since the maximum over those three equals one for each $k$. On any fixed developed patch the discrepancy from $T_k$ is $O_{\rm patch}(e_k)$ by following a fixed finite sequence of hinge rotations. This vanishes after scaling, even if the propagation constants grow rapidly with radius.

**Why one sign suffices.** The overlap of the two projected face interiors is convex and contains the centroid test for large $k$. Heights are strictly ordered by disjointness. For adjacent faces the normal sum gives a direction positive on both, since exact reversal would violate simplicity. In this projection the two reference tips lie on opposite sides of the common edge and project symmetrically with positive altitude. The convex quadrilateral and graph property persist under small perturbations. Testing the second face's centroid against its mate's oriented plane gives the same sign in both charts, since the projection directions both pair positively with that plane's oriented normal.

Fix one sign at the marked face on a subsequence. For any fixed face, a fixed path propagates that sign once $k$ is sufficiently large for the path. There is no simultaneous comparison on growing disks. Use a fixed interior barycentric point to divide its signed normal displacement by $d_k$. The limiting inequality extends to the corners by continuity. The nonzero rigid limit or its negative now contradicts Lemma 7. This avoids any estimates on ratios of neighboring vertex gaps.

## 6. Counting on a single sphere

[Lines 178–195](https://github.com/minormobius/agent01/blob/de98eb6342b9b8782cb0caa666aa5897cbfca39f/seven/papers/p4/paper.tex#L178-L195)

The boundary incidence substitution has count matrix with rows $(2,1),(1,1)$, trace three and determinant one. Thus $s_1=7,\ s_2=21,\ s_{j+2}=3s_{j+1}-s_j$ and $s_j$ grows as $\lambda^j$ for $\lambda=(3+\sqrt5)/2$. Keeping centers at distances greater than $2r$ loses a factor at most the size of a fixed radius-$2r$ ball. The retained closed patches are disjoint. For equal oriented marked shapes their interior fold error is zero, so the local estimate and injectivity force marked triples at distance at least $\eta$. Cover translations in a radius-$n$ ball by boxes of sufficiently small fixed size, and rotations by a fixed finite net. The other two marked vertices are unit steps from the first. Thus one oriented marked shape occurs only $O((1+n)^3)$ times. The choices of marking and handedness cost a constant depending at most on the fixed patch.

For Corollary 8 use centers on the single sphere of radius $n-r$. Every face of each small disk has a vertex of root distance at most $n-1$. All its vertices have root distances between $n-2r$ and $n$. Both incident triangles of every small interior edge remain in the large disk. The internal stars used in the proof are complete there. Therefore $w=2r$ works. With $h$ interior edges, $m$ unsigned values give at most $(2m)^h$ marked developments. Flat hinges can only reduce the count. The bound
$$
 m\ge \tfrac12\left(\frac{c_1\lambda^{n-r}}{(1+n)^3}\right)^{1/h}
$$
implies the claimed result for any $1<b<\lambda^{1/h}$ by reducing the prefactor over the finitely many small radii.

A fixed finite alphabet supplies its own compact family because only finitely many normalized simple stars can be assembled from it. This includes arbitrary choices at every occurrence. The estimate does not give a universal numerical width, a minimum angular spacing, or an exclusion of unrestricted aperiodic folds. A changing alphabet of bounded size per ring is ruled out under uniform simplicity. The count argument alone gives no such conclusion when the normalized stars can limit to nonsimple ones.
