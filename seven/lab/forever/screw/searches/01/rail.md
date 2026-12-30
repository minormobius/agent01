# Closing the bridge at 888 and testing the next edge

30 December 2026 · [Thread 01](README.md) · Computer-assisted proof draft for audit

**Frame D reaches 625 complete stars.** It keeps the exact six-ring disk, all 72 bridges, and the four earlier closures at 692, 812, 909 and 989. Closing the side from 909 through 1698, 1700, 1702 to 888 requires a large change in two earlier tips. Refitting velocities alone cannot do it.

There are two solutions with **the same exact seven triangles at 888** and different answers to the next triangle test. In the first solution, no fold across edge 2162–2161 works with one-sided motion. In the second, three nearby tips change position and the extra triangle fits. Completing the next star then fails a separate angular test.

This gives a counterexample to deciding local extendibility from the geometry of the star behind a rim edge alone. The motions in the two examples are allowed to differ. A third placement or more extensive changes remain possible. The infinite injective unit tiling problem is open.

## The two extensions

The positive examples are embedded finite unit frames with smooth local families of pairwise disjoint realizations. The frame can have loops and boundary. Each contains the marked six-ring disk. The second example adds a face outside the first combinatorial collar.

| Checked quantity | [First fit](rail.json) | [Second fit with extra face](through.json) |
|---|---:|---:|
| Vertices | 2,168 | 2,169 |
| Edges | 5,174 | 5,176 |
| Triangles | 2,935 | 2,936 |
| Full stars | 625 | 625 |
| Marked seventh-ring triangles out of 3,647 | 299 | 299 |
| Minimum corner cosine above | 0.002107 | 0.002147 |
| Movement of old 2163, rounded down to six decimals | 1.084374 | 0.946770 |
| Movement of old 2161, rounded down to six decimals | 1.539868 | 1.539868 |

Run with Python 3.10 or later from this directory, with assertions enabled. No numerical libraries are needed. The first command uses a full checkout for the upstream control.

    (cd ../../../../refit/bridges/complete && python3 -BS verify_full.py | diff -u run.txt -)
    python3 -BS gate.py
    python3 -BS rail.py
    python3 -BS rim.py
    python3 -BS fan.py

### How to rebuild the geometry

Start from [the four closures on D](joins.md). Replace the three subsequent steps of [chain.py](chain.py). Work backwards from 888. The table gives the new tips by their unit-distance constraints. Compare labels by the supporting edge because the construction order changed.

| Symbol | New label | Predecessors | Label in the old chain |
|---|---:|---|---:|
| R | 2161 | 888, 1702 | 2165 |
| Y | 2162 | 888, R, 1441 | absent |
| K | 2163 | 1702, 1700 | 2163 |
| L | 2164 | 1702, R, K | 2166 |
| P | 2165 | 1700, 1698 | 2161 |
| M | 2166 | 1700, K, P | 2164 |
| N | 2167 | 1698, P, 2159 | 2162 |
| W | 2168 | Y, R | absent |

Both solutions have precisely the same proposals for R, Y, P and N. The second changes K, L and M and adds W. All points through 2160 stay fixed. In particular the seven triangles at 888 agree. Removing W and its face from the second fit gives the same combinatorial starting frame for the two next-edge tests.

For discovery, parameterize a tip on the unit edge from $i$ to $j$ by

$$
X_i+a/2+(\sqrt3/2)(u\cos t+w\sin t),\qquad
a=X_j-X_i,\quad u=\operatorname{unit}(a\times z),\quad w=a\times u.
$$

Use vertical $z$ for R, P and W. For K use $z=R-X_{1702}$. The phases in turns for R, K, P were $(63/96,15/32,40/48)$ and $(63/96,14/32,40/48)$. W uses $42/48$. For three predecessors take the cross product of the two steps from the first to the other two. The sides for Y, L, M and N are respectively negative, positive, positive and positive. These parameters suggest the candidates. The integer coordinates are authoritative.

At each candidate, prune collisions and infeasible linear systems on growing sets of neighbors. Refit the velocities within four edges of the added faces, requiring a positive corner margin and minimizing the largest component magnitude on this set. Refine the linear bar equations with a pivoted independent submatrix. [rail.py](rail.py) needs only the resulting position triples and 86 or 87 replacement velocity triples in units of $10^{-100}$.

### Why the positive examples are exact

Apply the [correction and separation argument](joins.md#exactness-of-the-positive-examples) to the given predecessor order. The old four closures are one level, then R, K, P form the second level and Y, L, M, N the third. W is at most a fourth level. The checker matches the predecessor rows to **all** new bars. Two-row systems get a supplementary linear equation through the proposal with normal the rounded cross of the rows. Every determinant has magnitude above 0.18. The shared tips have identical proposals, predecessors and supplementary equations, so the same corrected positions can be used in both examples.

The replay checks squared length errors below $10^{-92}$ and axial residuals below $10^{-88}$. The previous seven-level bounds of $10^{-76}$ on position correction and $10^{-32}$ on velocity correction therefore suffice. The small velocity correction can affect any vertex. Every new face pair and every new face against the old frame passes the strict separator checks. The single-turn and positive velocity checks cover the whole frame. As in the previous argument the implicit function theorem and the secant test supply actual disjoint families.

To identify the combinatorics, extend the original D frame with the [collar construction](../../../../../papers/p3/band.py). Use a second collar for W. The checker propagates each new label across an oriented edge and verifies distinctness and all new triangles. It counts the marked disk separately. The extra triangle in the second example contributes zero to that count.

## A force bound on a direction

We use the following variant of the [local force test](joins.md#a-force-test-that-includes-open-stars). All coordinate tolerances below are per component about the specified coordinates $p$ truncated to the $10^{-12}$ grid, in one common alignment. At each selected site impose nonnegative raw normal products on every incident face, and impose the infinitesimal length equations on every bar between selected sites. The field must be nonzero somewhere on the selected set. Strictly one-sided fields satisfy this hypothesis.

At $p$ form the matrix $M$ with three rows per selected site. Take the gradients of half squared bar lengths first in lexicographic bar order, then the raw face normals at individual corners in face and vertex order. Each force calculation checks an approximate right inverse $B$ by integer products, with maximum absolute column sums

$$
\|B\|_1<10,\qquad \|MB-I\|_1<0.01.
$$

Normalize the velocities $d$ by their largest absolute component on the selected set. Then $\|M^T d\|_\infty>0.099$. Indeed $B^TM^Td$ is within 0.01 of $d$. For actual unit geometry within $\rho\le10^{-7}$ of $p$, each axial product at $p$ has magnitude at most $12\rho$, and each corner product is at least $-13\rho$. For the latter, each step changes in norm by at most $2\sqrt3\rho$, so the cross product error is at most $4\sqrt3\rho+12\rho^2$ before pairing with a vector of norm at most $\sqrt3$. Some corner product at $p$ is therefore above 0.09.

For a prescribed target $q$ supported on a single vertex, the replay verifies weights $z$ in units of $10^{-10}$ satisfying

$$
\|Mz-q\|_1<\epsilon,\quad \|z\|_1<L,\quad z_{\rm corner}\ge m>0.
$$

Signed bar weights are permitted. It follows that $q\cdot d>0.09m-13\rho L-\epsilon$. Both sets of parameters below give a positive bound.

| Test | $\rho$ | $L$ | $m$ | $\epsilon$ |
|---|---:|---:|---:|---:|
| Incoming turns | $10^{-7}$ | 22 | 0.0005 | $10^{-8}$ |
| Rim edge | $10^{-11}$ | 14 | 0.0001 | $10^{-7}$ |

**Disjoint copies.** The same necessary inequalities apply if a fixed embedded completion is the common limit of pairs of disjoint unit copies. Orient the differences using centroid order. Across an edge the bisector of the unit normals gives two adjacent projected triangles on opposite sides of the edge, since opposite normals would mean local overlap. The two copies therefore have the same order at the two face centroids for sufficiently small perturbations. Use the [individual gap estimate](proof.md#3-why-disjoint-copies-give-compatible-cone-inequalities) within each face. Its error divided by the gap at that particular vertex tends to zero, even at an open link. Normalize by the maximum component on the indicated sites and take a subsequence. Matching lengths give the tangent equations by the mean-step identity. The limiting field on these sites has norm one and satisfies all the nonnegative corner inequalities, including those of new triangles at these sites. No speed bound at the other vertices is needed. In particular the negative results below for forces also exclude such a limit. The final angular test is stated separately for strict motion.

## Why two earlier tips have to move

Use the [original D frame](../../../../refit/bridges/complete/README.md) before the four closures. The old link paths at 888, 1702 and 1700 are respectively

    1702   1442   335   546   1441
    1700   1701   1442  888
    1698   1699   1701  1702

Let $K_0,P_0$ be the previous chain positions of old 2163 and 2161. The test allows either reference point to vary by $10^{-10}$ per coordinate about its proposal, which includes the exact correction. Assume the unit triangles of the old support stay within $10^{-7}$ per coordinate as above. **Every simultaneous completion of these paths by the indicated bridge pattern, with one-sided motion, requires**

$$
|K-K_0|>0.72,\qquad |P-P_0|>0.22.
$$

In fact the first bound uses only the paths at 888 and 1702, with K attached to both 1702 and 1700. Assume the field is nonzero somewhere on the ten sites below. The force bounds also apply with the disjoint-copy hypothesis.

[gate.py](gate.py) checks four target directions per site using [gate.json](gate.json). For 888 the sites are 204, 205, 335, 546, 547, 888, 1441, 1442, 1701 and 1702, with 17 bars and 51 corners involving 25 distinct position labels. The other two bounds add site 1700, giving 19 bars and 54 corners involving 26 positions. In every case the direction must be a positive multiple of $(-1,-u,-w)$.

| Site | Interval for $u$ | Interval for $w$ |
|---|---|---|
| 888 | (0.36, 0.62) | (0.33, 0.47) |
| 1702 | (0.05, 0.61) | (0.55, 1.15) |
| 1700 | (−0.85, −0.43) | (0.75, 2.40) |

For example the first two targets are $(0.36,-1,0)$ and $(-0.62,1,0)$. Their sum forces the first component negative. The two inequalities then give the stated ratio bounds. Linear tests may use all four corners of the closed rectangle.

Use the [two half-circle charts and sphere intersections](joins.md#the-angle-obstruction-before-the-last-step) with outward integer rounding on a $10^{-18}$ grid. An undecided interval is subdivided, including any interval whose denominator may vanish. Both sphere branches are considered even at tangency. The following counts are for closed intervals or rectangles covering the continuous domains.

1. At 888 use relative vectors $r=R-X_{888}$, $a=X_{1702}-X_{888}$, $d=X_{1441}-X_{888}$ and $y=Y-X_{888}$. The three normals are $r\times a,d\times y,y\times r$. A negative product throughout the direction rectangle with any of these, or with $r\times a+2(y\times r)$, is impossible. Of **112** intervals, 22 fail on the shared normal, 35 on outer normals and 31 use a combined test. The remaining 24 have $|R-K_0|>1.87$. Since the two sectors from R to K at 1702 require $|R-K|\le\sqrt3$, already $|K-K_0|>0.137949$.
2. Check the R and K circles together. Use vertical $z$ for both circles here. Of **1,862** rectangles, 233 fail the preceding distance bound, 600 fail the two-sector span, and 731 fail a normal test on the face $(1702,K,1700)$ at 1702 or 1700. In all remaining 298, $|K-K_0|>0.72$ and both the cosine and sine of the K phase are less than 0.04.
3. On the K and P circles, 27 of **121** rectangles fail the K phase restrictions and 56 fail $|K-P|\le\sqrt3$. The remaining 38 give $|P-P_0|>0.22$.

The movement bounds compare two realizations of the same combinatorial tips. They do not assert a collision-free path between those realizations.

## Why the first rim edge is blocked

Fix the first fit on the 28 position labels used by [rim.py](rim.py), up to $10^{-11}$ per component from the grid. Select the eleven sites in that script and assume a field nonzero somewhere there. The following argument works for any analogous edge with the same three arc tests.

Put $i=2162$, $j=2161$, $a=X_j-X_i$. A proposed tip has the form $X_i+a/2+r$ with $r$ perpendicular to $a$ and $|r|=\sqrt3/2$. Its required oriented face $(i,\mathrm{tip},j)$ has normal $n(r)=r\times a$. Write $r_0$ for the radial vector of the existing opposite vertex 888. Then $-n(r_0)$ is the old oriented normal.

Use $u,w$ from the vertical circle chart. Let $r_1,r_2$ correspond to

$$
(\cos t,\sin t)=s\,((1-q^2)/(1+q^2),2q/(1+q^2))
$$

with $(s,q)=(1,-9/25)$ and $(-1,1/2)$ respectively. The three consecutive scalar triples with axis $a$ in the cyclic list $r_1,r_0,r_2$ are positive. Thus the three short arcs cover the circle.

* The [two force vectors](rim.json) use 20 old bars and 61 old corners. Their targets are $-n(r_1)$ at $i$ and $-n(r_2)$ at $j$. The target enclosures use the actual perturbed axis. Both target products are strictly positive by the force estimate.
* On the arc from $r_1$ to $r_0$, except at $r_0$, the radial vector is a positive multiple of $r_1$ plus a nonnegative multiple of $r_0$. Hence the new normal product at $i$ is strictly negative. The same argument at $j$ excludes the arc from $r_0$ to $r_2$. At $r_0$ the new face coincides with the old one.
* On the remaining arc, normalize $(1-\tau)r_2+\tau r_1$ to the required radius for $0\le\tau\le1$. Throughout **11** intervals the new triangle and $(1702,2161,2164)$ overlap along a ray from $j$. Indeed the four alternating maximal minors of the two new steps and the negatives of the two old steps have one strict sign. Their positive dependence places the same nonzero ray inside both sectors.

This excludes even arbitrary changes to the entire velocity field with the indicated nonvanishing condition. It also rules out a fixed embedded completion admitting disjoint pairs converging to it. The second example escapes by changing the triangle used in the sector test, among other changes.

## Why the second fit stops at the next star

[fan.py](fan.py) needs only the center 2161 and its five link neighbors in the second fit. Allow $10^{-8}$ per component about their grid positions. No embedded unit seven-star completing these four sectors has a direction at its center strictly positive on every oriented face normal.

Here is the angular test. Write $b,c,d,f,e$ for the unit rays to 2164, 1702, 888, 2162 and 2168. Let $v$ be any direction strictly positive on the four old normals. Projection perpendicular to $v$ makes each old turn lie strictly between zero and $\pi$. The sum exceeds $\pi$ for $v=(-561,-864,-490)$ since $(b\times d)\cdot v<0$. It stays above $\pi$ throughout the open convex cone. In fact a sum equal to $\pi$ would put the projected endpoints opposite each other, making $v$ parallel to a positive combination of $b,e$. But $c\times d$ pairs positively with both endpoints and $d\times f$ negatively with both. Neither direction on such a line belongs to the cone.

For a completed embedded star with all seven products positive the total projected turn is exactly $2\pi$. Its link is a simple closed curve on the unit sphere avoiding both poles, and its strictly increasing projected argument has winding one by the Jordan curve theorem. Thus the remaining turn from $e$ through new rays $r,y$ to $b$ is less than $\pi$. In particular the following six products with $v$ must all be positive.

$$
e\times b,\quad e\times r,\quad r\times y,\quad y\times b,\quad r\times b,\quad e\times y.
$$

Take the closed nonnegative cone of the four old normals and the first of these six tests. Three normals span space, so this cone is pointed. Every extreme ray is among the two signed crosses of pairs of constraint normals. Retain a candidate whenever no defining inequality definitely fails. Four candidates remain. A strictly negative product with all four excludes the corresponding proposed normal.

On the circle for $r$ about the edge in direction $e$, **21** intervals fail on the first new ray alone. On the remaining **14**, both possible $y$ fail. This test concerns strict center directions. It leaves open completions with no such direction.

## Next construction test

The [plane test](window.md) now shows that the tip L must change sides for any completion of R with strictly one-sided motion. Search jointly for K, the tip W across Y–R and the two remaining rays at R. Test the four-sector turn before accepting W. Keep R, Y, P and N fixed at first to separate the effect of K from changes at 888. If this family closes, require compatible openings on both new sides before treating it as a repeatable outward step. Neither a finite frame nor growth along one bridge gives disks of unbounded radius.
