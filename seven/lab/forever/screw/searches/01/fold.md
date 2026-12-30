# A fold must close if this 39-face patch repeats in a bounded region

30 December 2026 · Proof draft for audit · [Replay](fold.py) · [Fixed-tip predecessor](incoming.md) · [Thread 01](README.md)

**The step that failed.** On frame D the two ends 888 and 1702 of a boundary edge can both acquire their seventh triangles with strict motion. Let R be the new vertex across that edge. Even allowing **every position of R** and both ways to finish 888, completing the star of R as well destroys strict motion. This needs just 26 old positions. No velocity or new position is prescribed.

**Two-copy result.** Consider disjoint embedded exact unit copies of the local patch below. For any fixed positive lower bound on five specified distances, distinct copies satisfying it have a positive minimum separation in the space of labeled placements. The separation is existential. In particular, if copies recur infinitely often in a bounded region, the smallest of those five distances must tend to zero. This conclusion allows arbitrarily unequal gaps and even self-contact of a limiting shape. Each of the five distances measures whether a pair of consecutive triangles at R folds shut.

Both results require the specified old geometry. A single static completion, recurrence with folds shutting, a new geometry earlier in the frame and the existence of the infinite unit sheet all remain open alternatives.

## 1. The patch and the claims

Use frame D, with $A=1702$, $B=888$, $C=1700$ and $P=1441$ (called D in the code). Retain the old faces touching the following twelve sites $S$.

    204  205  335  546  547  888  889  1441  1442  1700  1701  1702

This selects 29 faces. Require the following 26 vertices to be within $10^{-8}$ per component of the [frame coordinates](../../../../refit/bridges/complete/side_6b/frame.json) rounded down on the $10^{-12}$ grid, in a common alignment.

    74  123  124  204  205  334  335  336  545  546  547  548  887  888
    889  890  1440  1441  1442  1443  1444  1698  1699  1700  1701  1702

Add seven fresh vertices $R,Y,K,L,W,U,V$ by the ten oriented faces

$$
\begin{array}{llll}
(B,R,A)&(B,P,Y)&(B,Y,R)\\
(A,R,L)&(A,L,K)&(A,K,C)\\
(R,Y,W)&(R,W,U)&(R,U,V)&(R,V,L).
\end{array}
$$

[The input check](fold_input.py) maps the new labels into two successive collars of D and checks all incidences. There are 33 vertices, 71 edges and 39 faces. R was 2161 in the [three positive controls](incoming.md), which included other extensions first. Here the local new labels start at 2157.

Write the rays at R, in cyclic order, as

$$
(b,c,d,f,e,r,y)=(L,A,B,Y,W,U,V)-R
$$

where the subtraction applies to each point. All edges are unit and faces are affine. At each site a **weak field** has nonnegative product with each incident oriented raw normal (the cross of the two steps in face order). It satisfies $(i-j)\cdot(v_i-v_j)=0$ on every edge, writing labels also for positions.

1. **Motion.** On any embedded completion every weak field vanishes on $S$. In particular there is no strictly one-sided field, in either common order.
2. **Copies.** Put
   $$
   g=\min\{|W-B|,|U-Y|,|V-W|,|L-U|,|A-V|\}.
   $$
   Given $\delta>0$, there is $\epsilon(\delta)>0$ such that two disjoint embedded copies with $g\ge\delta$ and the old positions as above cannot agree to within $\epsilon$ at every corresponding vertex. Use one alignment for the two copies. The five pairs are the nonshared tips across $RY,RW,RU,RV,RL$, respectively.

For the bounded-region consequence, infinitely many disjoint copies with $g\ge\delta$ would have a converging subsequence of all coordinates, contrary to 2. Even separate rigid alignments for matching the stencil work for this consequence. In a bounded region take a converging subsequence of the aligning motions too, then use the limiting alignment for the common limit in the proof below.

## 2. Passing from disjoint copies to the tests

Suppose 2 fails. Pass to a sequence of disjoint pairs converging to one placement, using bounded old coordinates and the finite connected unit graph. We work at this common limit. All unit equations persist. Each link at R is a uniform limit of simple spherical polygons. In this section and below no global embedding of the limit is needed.

Each face has a centroid order. Project the two nearby faces along the limiting unit normal, and compare the heights above the limiting centroid. Disjointness gives a consistent strict order over the convex common projection. Orders agree across any shared edge where the limiting faces do not fold shut. Indeed, the sum of the oriented unit normals is then positive on both. Project along this sum. Near the midpoint of the edge both pairs of adjoining faces form graphs over a fixed disk, since the triangles project on opposite sides. Their order passes to the two centroids by going through interior points on either side and using convexity. At each centroid one can rotate the projection continuously to the individual normal, preserving intersection with both face interiors. This uses only the two triangles at the edge.

After passing to a subsequence and exchanging copies, take the old faces in positive order. Their adjacency graph is connected and no adjacent pair shuts, as checked by [fold_input.py](fold_input.py). We extend the order in stages below. On any faces already in this order one can use a weak field on **any selected sites**, nonzero somewhere on that selection. In detail, at a vertex $i$ with displacement $d_i$ from lower to upper copy, each incident ordered limiting normal satisfies

$$
n\cdot d_i\ge-o(1)|d_i|.
$$

Use the [individual gap estimate](proof.md#3-why-disjoint-copies-give-compatible-cone-inequalities) on that face alone. In its plane evaluate both graphs at the midpoint of the projected corners shifted $1.2|d_i|$ along the inward bisector. The wedge clearance is at least $0.1|d_i|$ before the vanishing linear perturbation. Both slopes tend to zero. For each selection divide by its largest absolute displacement component, positive by disjointness, then pass to a subsequence. The axial equations follow by pairing differences with the mean of the two unit steps. Only bars joining selected sites are used. Different selections need no common normalization.

For 1, suppose a weak field is nonzero on $S$. It is nonzero already on the ten sites omitting 889 and C. Indeed the three steps from 889 to 335, 547 and 1442 span space. If those neighbors are stationary then 889 is stationary. With 1701 and A stationary the velocity at C is parallel to the normal of $(C,1701,A)$. This normal has strictly negative product with that of $(C,1699,1701)$, forcing zero velocity. These checks are also in [fold_input.py](fold_input.py). Thus the selections used below all contain a nonzero field in case 1 too.

## 3. Forces that vary over a circle

Use the [old force estimate](rail.md#a-force-bound-on-a-direction). The matrix has three rows per selected site. Its columns are the gradients of half squared lengths for the bars within the selection, then the raw normals at individual selected corners. Bar coefficients are free. A corner coefficient is nonnegative. The checked right inverse estimate at the grid implies

$$
\|M_{\rm grid}^{\,T}v\|_\infty\ge 0.099\|v\|_\infty
$$

on the selected old sites. With $\rho=10^{-8}$ per coordinate the product error there is at most $13\rho\|v\|_\infty$. In particular, after normalization on the old selection some grid corner product exceeds 0.09. We reuse the direction rectangles from [gate.py](gate.py) on ten sites for B, and eleven for A and C. Each velocity is a positive multiple of $(-100,-u,-w)$ with

| Site | $u$ | $w$ |
|---|---:|---:|
| B | 36 to 62 | 33 to 47 |
| A | 5 to 61 | 55 to 115 |
| C | −85 to −43 | 75 to 240 |

For the two-site forces used later take all twelve sites. At a fixed old placement a target $q_*$ may itself depend on that placement. If $\|M_{\rm grid}z-q_*\|_1<\epsilon$, $\|z\|_1<L_0$ and each corner weight is at least $m$, its product with a normalized weak field exceeds $0.09m-13\rho L_0-\epsilon$. This is positive for each row below.

| Target | $m$ | $L_0$ | $\epsilon$ |
|---|---:|---:|---:|
| Old directions | 0.0005 | 22 | $10^{-8}$ |
| Through K | 0.0001 | 14 | $10^{-6}$ |
| Through R | 0.0004 | 90 | $10^{-5}$ |

**Variable forces.** Use $S$ and optionally Y or both R and Y. Include the first three new faces at all selected corners. Let $h$ be the largest actual nonnegative corner product. The old estimate bounds every old velocity component by $11h$. At R the bar equations with B and A bound its products with those unit steps by $11\sqrt3 h$. The same holds at Y with B and P. Each such pair of steps has dot product $1/2$, and their normal has length $\sqrt3/2$. The three-row matrix has smallest singular value $1/\sqrt2$. Thus each new speed is at most $\sqrt{2(2\cdot363+1)}h<39h$ for $h>0$, and zero if $h=0$. With largest component one across the selection, $h\ge 1/39$.

Consequently it suffices to certify at every parameter value a weight vector $z$ with corner coefficients at least one and

$$
\|M z\|_1<1/50.
$$

Pairing with the weak field gives the contradiction $1/39\le h<1/50$. Additional columns on which nonnegative work is required are allowed with the same coefficient bound.

[phase.py](phase.py) maps each parameter interval affinely from $-1\le t\le1$. It encloses the coefficients of each matrix entry through degree three at the midpoint and the fourth derivative divided by $4!$ throughout the interval. Differentiated products, quotients and square roots use the power series identities, with positive denominator and radicand checks. Taylor's theorem gives a polynomial enclosure with interval coefficient of $t^4$. The weights are cubic polynomials with integer coefficients in units $10^{-9}$. For corner columns their constant term exceeds or equals one plus the sum of absolute higher coefficients. Multiply out through degree seven, add before taking absolute values at each degree and row, then sum all bounds. This checks the residual directly. All interval endpoints round outwards on the $10^{-18}$ grid. The subdivision and numerical searches are untrusted.

## 4. All folds on the original edge

Set $X=A-B$, $p_0=P-B$. For a unit axis $a$, put $u=\operatorname{unit}(a\times(0,0,1))$, $w=a\times u$ and

$$
D_a(q)=\frac{\sqrt3}{2}\left(\frac{1-q^2}{1+q^2}u+\frac{2q}{1+q^2}w\right).
$$

The two choices in $R-B=X/2\pm D_X(q)$ for $-1\le q\le1$ cover the circle. Put $s=R-B$. For two unit steps $s,t$ with $j=s\cdot t$, a unit ray making dot product $1/2$ with each must be one of

$$
F_\pm(s,t)=\frac{s+t}{2(1+j)}
 \ \pm\ (s\times t)\sqrt{\frac{1+2j}{2(1+j)^2(1-j)}} .
$$

For $j<-1/2$ there is no solution. At coalescence $j=-1/2$ both signs are included. Singular divisions require subdivision or earlier rejection. Use $Y-B=F_\pm(s,p_0)$.

For the two-copy argument, the three faces at B have the old order already. They connect across BR and BY because $Y=A$ or $R=P$ would require $|A-P|=1$. At least one of BA and BP connects them to old faces, since simultaneous closure there would give $R=1442$, $Y=546$, yet $|1442-546|>1$ with the numbers denoting positions. These distances are verified on the full old tolerance.

The B rectangle eliminates 15 intervals on the shared face and 67 on the remaining tests, which include the sum of the shared normal and twice the normal of $(B,Y,R)$. Four intervals are passed to a larger cover, the negative chart $-0.18\le q\le0.8$. The [90 variable forces](phase.json) eliminate the positive Y branch there in 36 pieces. On the negative Y branch 54 pieces eliminate the two closed ends, leaving only

$$
s=X/2-D_X(q),\qquad 0.490<q<0.625,\qquad Y-B=F_-(s,p_0).
$$

Thus less than 3.3 percent of a turn remains. On this interval $|C-R|>1$ by the input check.

## 5. A bound on each of the next two angles

At R write $b=c/2+\cos T(d-c/2)+\sin T(c\times d)$ and
$e=f/2+\cos E(d-f/2)-\sin E(f\times d)$. Use cotangent of half the angle, decreasing from $+\infty$ to $-\infty$ in one turn from zero. The following enlarged closed ranges suffice.

| $q$ | $\cot(T/2)$ | $\cot(E/2)$ | K boxes | Final boxes |
|---|---|---|---:|---:|
| 0.490 to 0.533 | 0.130 to 0.900 | −0.170 to 0.700 | 303 | 4,125 |
| 0.533 to 0.574 | 0.165 to 0.900 | −0.223 to 0.700 | 359 | 8,762 |
| 0.574 to 0.625 | 0.195 to 0.900 | −0.250 to 0.700 | 496 | 9,828 |

**The A side.** The three new A faces agree in order. Separation $|C-R|>1$ rules out $K=R$ and $L=C$. They connect to the known order across AR or AC, since $L=B$ and $K=1701$ together would imply $|B-1701|=1$.

Use origin A and let $a=R-A$, $p=C-A$, $k=K-A$, $l=L-A$. Cover both charts $k=p/2\pm D_p(z)$ and both branches $l=F_\pm(a,k)$. Use the rectangles at A and C to check the necessary weak signs of $k\times p$ at both, and $a\times l,l\times k$ at A. For the negative chart with cosine and sine in $[0.98,1]\times[-0.04,0.20]$ there is one more test.

If $l\cdot p>1/4$ and $p\cdot(l\times k)<0$, put $N=l\times k$ and $M=k\times p$. Then $N\cdot M<0$ and removing the projection of $N$ along $M$ gives a positive multiple of $k/2-p$. Hence
$$
0\le(k/2-p)\cdot v_K=(k-p)\cdot v_C-(k/2)\cdot v_A .
$$
Normalize on $S$ together with K. If the old velocities vanish, the bars force $v_K$ parallel to $M$, and the two weak signs with $N\cdot M<0$ force it to vanish too. Thus the old field is nonzero. [Four witnesses](workbarwide.json) checked by [workbar.py](workbar.py) prove strict positivity of the opposite expression at the four rectangle corners, sufficient by affinity in cosine and sine.

[branch.py](branch.py) exhausts the two-dimensional domain in 1,158 boxes. All surviving branches lie in the stated T intervals by two signed radial determinants. This excludes $L=B$ even before using the last four faces at R.

**The Y side.** Now the link at R has no immediate reversal. At $c,d$ this follows from $L\ne B$, $A\ne Y$, and at the other five rays from $g>0$ or embedding. In the two-copy argument this gives the remaining four faces the same order.

[port.py](port.py) adds two columns for $f\times e$ at R and Y. At angle zero this normal is $-d\times f$, the opposite of a known one. At each listed endpoint the [25 variable forces](port.json) in total certify that the two products cannot both be nonnegative. At any angle strictly between zero and the endpoint along the shorter arc, the normal is a positive combination of the zero and endpoint normals. Nonnegative products there would imply nonnegative endpoint products too. Zero itself has $W=B$. This leaves precisely the indicated bounds as necessary tests.

## 6. Motion along the two spokes

Let $n_1=c\times d$, $n_2=d\times f$, $\Delta=n_1\cdot f$. Write
$\tau=(4c\cdot f-1)/3$. Since $c\cdot f=X\cdot(Y-B)$ and $\Delta=X\cdot((Y-B)\times s)$, [lean.py](lean.py) checks by the same Taylor arithmetic on 32 equal subintervals that
$$
\Delta>0,\qquad 0.851\le\tau\le0.853 .
$$

The new two-site target places $-c$ at A and $(17/2)d$ at B. Bound cosine and sine in the R chart independently on each of the two halves of the surviving interval. [Eight witnesses](lean.json) give strict positivity at the corners for a nonzero old field, again by the table in section 3.

Normalize now on $S$ together with R. Write $v=v_R=x c+z d+w f$. Pairing with $n_2,n_1$ gives $x,w\ge0$. Put $a=d\cdot v$. Then
$$
c\cdot v=\tfrac12 a+\tfrac34(x+\tau w).
$$
If the old field vanishes then $a=c\cdot v=0$ by the bars, forcing $v=0$ too. Thus the old field is nonzero. By the target and the two bars
$$
\tfrac{17}2 a>c\cdot v,\qquad a>\tfrac{3}{32}(x+\tau w)\ge0 .
$$
This puts the nonzero $v$ in the cone generated by
$$
d,\quad c-d/2+(3/32)d,\quad f-d/2+(3/32)\tau d.
$$

## 7. A weak turn lemma for seven rays

We need a version of the single-turn argument that allows zero normal products, contact with a pole and a nonsimple limit. Here is the topological part separately for audit.

**Lemma.** Let a spherical polygon of seven shorter great-circle edges of length $\pi/3$ be a uniform limit of parametrized simple spherical polygons with corresponding vertices and the same edge lengths. Suppose consecutive arcs never immediately retrace each other. Suppose every oriented edge $i,j$ satisfies $(i\times j)\cdot v\ge0$ for a fixed $v\ne0$. Then the longitudes about $v$ of the nonpolar points occur in nondecreasing cyclic order within one turn. One may assign nonnegative jumps at pole contacts. A simple polygon itself is allowed as a constant sequence.

**Proof.** Use the direction of $v$ as north pole. On any arc avoiding both poles the longitude lifts locally and is nondecreasing, since its derivative has the sign of the oriented product. An edge with zero product follows a meridian away from its pole contacts. Take a generic longitude avoiding the finitely many vertex and constant longitudes. Its open meridian meets the polygon at most once, counting parameter occurrences. Indeed on a compact subsegment away from the poles containing all such crossings in its interior, all crossings are transverse in the same sense. They persist, with no extra crossings there, for the simple approximating polygons by convergence of the individual great-circle arcs. Two successive same-sense crossings contradict separation by a simple closed curve on the sphere. This argument counts even two passages through the same point.

With no poles on the curve this proves the assertion by lifting a full circuit. Otherwise cut the parameter circle at **all** pole visits. The increasing longitude intervals of the pieces have disjoint interiors modulo a turn and total width at most $2\pi$, by the generic meridian test. Every piece has endpoint longitudes given by its one-sided limits. A piece returning to the same pole has positive width. Otherwise it would reverse on a meridian or meet the other pole. It contains at least one full nonmeridian edge and has length strictly greater than $\pi/3$.

There are at most two visits. If both poles occur, passage in each direction costs at least $\pi$ and there is insufficient length for a same-pole piece or two more passages. If all visits are to one pole, each consumes one edge containing that pole, or two for a vertex visit. Each intervening piece also consumes a separate nonmeridian edge. Thus three or more visits would require exactly three visits with at least two in edge interiors. Two interior passages must lie on the same great circle, since a transverse crossing in both interiors would persist in the approximations. Take two such visits consecutive in cyclic order among the three, with no intervening visit. If their outgoing longitudes agree, the next two positive-width intervals starting there overlap. If they differ by $\pi$, the first outgoing longitude equals the second incoming longitude. The intervening positive-width piece consumes a whole turn, leaving no room for the others. Both are impossible.

For one or two positive-width pieces one can now concatenate them in cyclic order, inserting the unused longitude gaps at the poles. The only extra case is a constant-longitude piece connecting opposite poles. Its longitude cannot be interior to the other piece's longitude interval. Otherwise, away from the poles, a subarc of the latter passes from one side of this meridian to the other. In a thin longitude rectangle extending above and below that subarc, the meridian piece crosses from bottom to top and the subarc from side to side. These crossings of the rectangle persist under small perturbations of the two disjoint parameter intervals, forcing intersection in the simple approximants. More explicitly, choose the subarc with endpoint longitudes strictly on either side, choose latitude bounds strictly enclosing the subarc, then narrow the rectangle in longitude so its sides separate the endpoints. Thus a constant piece can be inserted in the gap, including at an endpoint. If both are constant their order poses no restriction. This proves the lemma.

### The first four sectors consume at least half a turn

Use an oriented orthonormal frame in which, for $H_0=\sqrt3/2$ and $\sigma=\sqrt{1-\tau^2}$,
$$
d=(0,0,1),\qquad c=(H_0,0,1/2),\qquad f=(H_0\tau,-H_0\sigma,1/2).
$$
This choice uses $\Delta>0$. From the angle bounds,
$$
n_1\cdot b=\tfrac34\sin T>0,\quad
n_2\cdot b=\tfrac34(1-\cos T)(\sigma/2-\tau\cot(T/2)).
$$
Hence if $n_2\cdot b\ge0$ then $\cot(T/2)\le\sigma/(2\tau)<0.32$, so $d\cdot b=(1+3\cos T)/4<0$. Also $d\cdot e=(1+3\cos E)/4<0$ since $|\cot(E/2)|\le0.700$. Either $n_2\cdot e=\tfrac34\sin E>0$ or $n_1\cdot e=\tfrac34((1-\cos E)\sigma/2-\tau\sin E)>0$. In particular neither $b$ nor $e$ is a pole. The positive products exclude the south pole. For the north pole use $d\cdot v>0$ and, for $b$ with $n_2\cdot b<0$, the weak sign with $n_2$.

If $d$ is a pole it must be north. The positive longitude change from $c$ to $f$ alone exceeds $\pi$ by their displayed coordinates. Otherwise consider two cases.

* If $n_2\cdot b\le0$, write $b=\alpha c+\beta d+\gamma f$. Then $\alpha\le0$ and $\gamma>0$, so $(b\times d)\cdot v=(\alpha n_1-\gamma n_2)\cdot v\le0$. Strict inequality forces more than half a turn from $b$ to $d$. Equality requires $x=0$, $w>0$ and $\alpha=0$, since $d$ is nonpolar. Here $b-(\gamma/w)v$ is a multiple of $d$, strictly negative along $d$ by $d\cdot b<0$. The two projections are opposite.
* If $n_2\cdot b>0$, one of $n_1,n_2$ pairs positively with both $b$ and $e$. If the turn from $b$ through $d$ to $e$ were less than $\pi$, the projected $d$ would be a nonnegative combination of the projected endpoints. Thus $i b+j e-d=\lambda v$ for $i,j\ge0$ with $i+j>0$. Pairing with $d$ forces $\lambda<0$. Pairing with the chosen normal contradicts its weak sign on $v$.

Consequently every ordered pair from $e,r,y,b$ has **nonnegative** cross product against $v$. This includes zero products at poles. The argument did not assume strict motion anywhere.

## 8. Exhausting the final three sectors

[fold.py](fold.py) works in the intrinsic coordinates of section 7. It ranges independently over both cotangent intervals in each row of the table, the full $\tau$ interval, and the two charts
$$
r=e/2\ \pm\left(\frac{1-z^2}{1+z^2}(f-e/2)
        +\frac{2z}{1+z^2}(e\times f)\right),\qquad -1\le z\le1 .
$$
Finally $y=F_\pm(r,b)$. The two choices are tested separately. A vector with strictly negative product on all three generators in section 6 cannot have nonnegative product on $v$. Apply this to the six ordered crosses from $e,r,y,b$, to $e\times b+(b\times c+f\times e)/2$ and to the sums
$$
e\times r+y\times b,\quad r\times b+e\times y,\quad r\times b+r\times y.
$$
Each test uses only nonnegative combinations of necessary signs. Closed boxes are bisected with a common endpoint until excluded. No terminal box is accepted by size. The 22,715 leaves split into 1,654 edge tests, 78 sums before choosing $r$, 1,430 first-ray tests and 19,553 final-ray tests. There is no surviving choice. This finishes both claims.

## Replay and next question

From this directory with Python 3.10 or later, assertions enabled, run

    python3 -BS fold.py
    python3 -BS fold_test.py

The first command checks the incidence, force and interval claims. The geometric and topological arguments above are for human review. The second locates the shared R of the three earlier fits in $0.5345110<q<0.5345113$ and checks rejection after removing a parameter interval, corrupting a bar coefficient or dropping a required corner weight. For full earlier controls run [rail.py](rail.py), [incoming.py](incoming.py) and [verify.py](verify.py) in the same way. The [frame checks](joins.md#reproduction) establish the upstream input. Optional [phase search](phase_search.py) and [transport search](lean_search.py) regenerate the four new JSON files with NumPy and SciPy. Different solver choices are harmless if the exact replay passes.

**Next question.** Can the five closing folds actually provide an escape? When a single fold shuts the rest of the link still connects the two sides by face order. At two or more shuts, order may change. Distinguish these cases before assuming an embedded model of the limit. For a construction retaining strict motion, one must already change the earlier 26-site geometry or choose a different growing boundary.
