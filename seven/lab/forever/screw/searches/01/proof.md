# Proof of the two local classifications

[Results, examples and replay](README.md) · [Verifier](verify.py) · [Force data](patch.py)

Fix one example. Write $p_i$ for the stored positions in the selected patch. Distances between placements are maximum Euclidean vertex errors. A triangle always moves by affine interpolation of its vertices.

**Claim.** There exists an embedded equilateral realization $X$ within $\rho=10^{-10}$ of $p$. The following statements apply to every such $X$.

* If the selected lengths contain a listed minimal excluding set, there are no two disjoint copies within $0.000020$ of $p$ agreeing on all selected lengths. The two highlighted examples have larger radii. This conclusion allows unequal unselected lengths, no differentiability and arbitrarily uneven gaps between corresponding vertices.
* Otherwise there is a smooth one-parameter family through $X$ of pairwise disjoint embedded copies keeping the selected lengths exactly one on some open interval about zero.

All comparisons are in the same coordinates. The patches and all faces are labeled. No assumption about order in a limiting surface is used.

## 1. From stored coordinates to exact unit geometry

The verifier checks the complete triangle list against [disk.py](../../../../disk.py), then takes the union of full stars of the wheel sites. It checks the oriented links and sizes. All edges of this union are included for the next calculation.

Let $f_{ij}(p)=(|p_i-p_j|^2-1)/2$ and $R=Df(p)$. Use componentwise sup norms and matrix row-sum norms here. The checks in **regular** give

$$
\|f(p)\|_\infty<2\cdot10^{-12},\quad
\|B\|_\infty<16,\quad \|RB-I\|_\infty<0.01.
$$

A floating calculation proposes $B$, rounded to multiples of $10^{-11}$. All three bounds use integers. Hence $L=B(RB)^{-1}$ is a right inverse of norm below 20. On the componentwise ball of radius $a=5\cdot10^{-11}$ the quadratic remainder $q_{ij}(h)=|h_i-h_j|^2/2$ has size at most $6a^2$ and Lipschitz constant at most $12a$. Thus

$$
h\longmapsto -L(f(p)+q(h))
$$

maps that ball strictly inside itself and contracts. Its fixed point gives an exact $X=p+h$ with vertex errors at most $\sqrt3 a<\rho$.

For **any** realization within $\rho$, the change in the derivative has row norm at most $12\rho$. The same $B$ gives a right inverse of norm below $16/(1-0.01-16\cdot12\rho)<20$. Any selection of rows inherits this bound by extending a target by zeros. One can also discard columns for vertices unused by the retained rows, by restricting the resulting solution.

**Embedding.** For each pair of distinct faces, **geometry** checks strict separation with margin greater than $10^{-6}$ after normalizing the separating direction. If there are no common vertices, the rows tested are all differences from the second face to the first. At a shared vertex $x$ they are the two steps from $x$ in the first face and the negatives of the two steps in the second face. For a shared edge with step $e$ they are the crosses of $e$ with the two similarly signed third-vertex steps. In the edge case a direction $h$ testing the crosses gives the separating plane with normal $h\times e$ through the edge. These tests separate the triangles except for the prescribed common simplex. The rows change by at most $2\rho$ for differences and $4\rho+4\rho^2$ for crosses, since the underlying steps at $X$ are unit. The strict certificates persist at $X$ and locally around it.

These patches escape even unrestricted Barlow stacking labels. For two sites in such a stacking the planar step has triangular-basis coordinates $(m+k/3,n+k/3)$ for integers $m,n,k$ and the vertical step is an integer multiple of $\sqrt{2/3}$. Thus three times the squared distance is integral. At labels 6 and 45 in A, and 0 and 13 in B, the stored values are about 4.95749 and 6.13873. Each is more than 0.01 from an integer by direct check. Both pairs are at graph distance two, so the possible change is at most $3(4+2\rho)2\rho$.

## 2. Signed forces and zero velocities

Use the coherent face orientation from the input and the **raw** cross product $n_f(p)$ of two consecutive steps out of a corner in the face. At each wheel site $i$ let

$$
C_i=\{y:n_f(p)\cdot y\ge0 \text{ for every incident face }f\}.
$$

For signed weights $w_{ij}=w_{ji}$ supported on wheel bars, put

$$
F_i=\sum_j w_{ij}(p_j-p_i),\qquad B_i=\sum_j |w_{ij}|.
$$

The checker **cone** verifies spanning normals and finds a unit direction $h_i$ with $n_f(p)\cdot h_i>1/4$ for every incident face. This makes the cone pointed with interior. Every extreme ray is among the two signed crosses of pairs of normals retained by all seven inequalities. Indeed an extreme ray needs at least two independent active constraints. Cutting the cone by setting the sum of the normal products to one gives a bounded polygon, so its rays generate it.

For $B_i>0$, **force** verifies on every such ray $r$ the sign and squared integer inequality giving $F_i\cdot r>sB_i|r|$. Taking nonnegative sums and using the triangle inequality gives

$$
F_i\cdot y\ \ge\ sB_i|y|\qquad(y\in C_i).
$$

If $(p_j-p_i)\cdot(y_j-y_i)=0$ on the selected bars, then $\sum_i F_i\cdot y_i=0$. Hence every **supported** velocity vanishes. No neighbor is assumed nonzero. A certificate missing the center says nothing directly about its velocity. In particular the two-edge certificate in A covers sites 45, 76 and 77 only. The separate full-support weights force all eight or twelve site velocities to vanish, respectively, with $s=0.063$ or $0.005$. Boundary velocities outside those sites are unrestricted by this conclusion. The perturbation estimate below also transfers these linear conclusions to $X$.

## 3. Why disjoint copies give compatible cone inequalities

Here are details of the finite comparison, adapting [the mouth argument, sections 2–3](../../order_lock.md) to the weaker projection margins here. Write the two placements as $x^1,x^2$ with errors at most $\delta$ from $p$, and $\eta=\delta+\rho\le0.01$. The unit normal $N_f$ of the exact face at $X$ satisfies $N_f\cdot h_i>1/4$ since its raw normal has length $\sqrt3/2$ and differs from $n_f(p)$ by less than $5\rho$.

Project a complete star along $h_i$. The link at $X$ is a simple closed curve on a small sphere by embedding. It avoids both poles and its projected polar angle increases strictly along every link edge by the positive determinants. Its winding is one. Indeed the index of a simple closed curve in the twice-punctured sphere is zero or $\pm1$ by stereographic projection from one pole and the Jordan curve theorem. Thus the projected fan is a disk and the star a graph.

The affine error on a unit triangle has derivative norm bounded by $k=4\eta/\sqrt3$. Every scalar component along any unit direction has range at most $2\eta$, and the triangle has minimum width $\sqrt3/2$. Orthogonal projection of the exact triangle has least singular value $N_f\cdot h_i>1/4$. Since $k<1/4$, straight interpolation to each copy preserves positive determinants and winding one.

Compare the heights of the two graphs at the projected exact center and along the segments to the seven projected exact centroids. These paths stay inside both disks. Up to unprojected distance $0.15$ from the center, clearance from the projected outer boundary at $X$ is at least $\sqrt3/8-0.15>\eta$. Beyond that, within the corresponding triangle the two radial sides have projected clearance at least $0.075/4$ and the opposite edge has clearance at least $\sqrt3/24$, both above $\eta$. Boundaries move at most $\eta$. Disjointness gives one strict order throughout.

At each centroid this order persists while rotating the projection direction by normalized interpolation from $h_i$ to $N_f$. Its dot with $N_f$ remains above $1/4$, so the line through the centroid keeps meeting both face interiors by the same boundary clearance. The two intersections cannot cross. Adjacent sites share a face, hence agree on its normal order. All sites are connected by the wheel bars, whether selected or not. Exchange the copies once if necessary to make copy 2 higher.

Put $d_i=x_i^2-x_i^1$ and $D=|d_i|>0$. For any incident face project onto its exact plane, write $p_1,p_2$ for the two projected corners and $b$ for the inward unit angle bisector at the exact corner. Use the point

$$
z=(p_1+p_2)/2+(6/5)Db .
$$

The two projected linear maps on steps differ from identity by at most $k$. Their inverses differ by at most $m=k/(1-k)$. Each $z-p_j$ is at least $0.1D$ inside both wedge sides and has norm at most $1.7D$. Inversion costs at most $1.7mD<0.1D$, and $(1+m)1.7D\le(1+m)1.7\cdot2\eta<\sqrt3/2$. Thus $z$ is interior to both projected faces. Their order agrees with the centroid by convexity. Each graph has slope at most $m$ and $|z-p_1|+|z-p_2|\le2.6D$ by the parallelogram identity. Consequently

$$
N_f\cdot d_i>-2.6mD\ge-7\eta D,\qquad
n_f(p)\cdot d_i>-(7\delta+12\rho)D.
$$

The error scales with the individual gap $D$, however small.

## 4. Finite exclusion with explicit margins

Set $\lambda=4(7\delta+12\rho)$. Then $d_i+\lambda|d_i|h_i$ belongs to $C_i$. Since $|F_i|\le(1+2\rho)B_i$, the force estimate gives

$$
F_i\cdot d_i\ge [s(1-\lambda)-(1+2\rho)\lambda] B_i|d_i|.
$$

Write $\ell^a_{ij}$ for the length of an edge in copy $a$. Replacing $p_j-p_i$ by the mean of the two edge vectors costs at most $2\delta$ per vector. Its dot with $d_j-d_i$ is half the difference of squared lengths. Summing gives

$$
-\tfrac12\sum_{ij}w_{ij}[(\ell^2_{ij})^2-(\ell^1_{ij})^2]
\ \ge\ [s(1-\lambda)-(1+2\rho)\lambda-2\delta]\sum_i B_i|d_i|.
$$

Each undirected edge occurs once. In particular, if the bracket is larger than $g(1+2\rho+2\delta)>0$, then

$$
\sum_{ij}|w_{ij}|\ |\ell^2_{ij}-\ell^1_{ij}|>g\sum_i B_i|d_i|>0 .
$$

The checker **finite** uses exact fractions for the constants in the results table. Equality of all selected lengths is impossible. When just one weighted length is free, its change has sign opposite to its weight. This gives the single-release directions using the two highlighted cores.

For the linear claim at $X$ take arbitrary velocities in the exact normal cones, allowing zero velocities. Each raw product at $p$ is then at least $-5\rho$ times speed. The same cone adjustment works with $\delta=\rho$. Replace the stored step by the exact step at cost at most $2\rho$. The positive bracket forces vanishing on the support whenever the exact axial derivatives vanish.

## 5. From positive velocities to disjoint families

For each passing test let $E$ be the set of constrained bars and $v$ the stored proposal. At $p$ the checker **motion** verifies

$$
\|v\|_\infty\le1,\quad \|R_Ev\|_\infty<10^{-8},\quad
n_f(p)\cdot v_i>10^{-5}\quad(i\in f).
$$

At $X$ use the restricted right inverse of section 1 to cancel the derivative residual. The exact tangent $V$ differs by at most $20(10^{-8}+12\rho)$ per component, hence less than $4\cdot10^{-7}$ per vertex. All corner products stay positive since the raw normal error is below $5\rho$. The implicit function theorem, using surjectivity for $E$, gives a smooth curve of configurations through $X$ with tangent $V$ and all lengths in $E$ identically one. Each nearby configuration is embedded by section 1.

To see pairwise disjointness, suppose there are collisions between times $t<s$ with both tending to zero. Pass to fixed faces $f,g$ and convergent barycentric coordinates in them. At zero the two limit points coincide at some $z$ in their common simplex. Denote the moving face points with these sequence-dependent barycentric coordinates by $a_f$ and $a_g$. Then

$$
\frac{a_f(t)-a_g(t)}{s-t}
=\frac{a_g(s)-a_g(t)}{s-t}\longrightarrow V(z).
$$

Here $V$ is interpolated affinely. Its product with every incident oriented face normal at $z$ is strictly positive.

* On the same face the left side is tangent, a contradiction.
* For a shared edge, at time $t$ write $e$ for its step as traversed in $f$ and $c,d$ for the two third-vertex steps from its tail. The raw normals are $e\times c$ and $-e\times d$. Their products with the opposite steps $d,c$ agree. On a difference from $g$ to $f$ at least one of the two normal products is therefore nonpositive, also in the coplanar case. Pass to a subsequence using that same normal.
* For a single shared vertex $x$, the checker repeats the vertex separation test with an extra row $-v_x$, and separately with $+v_x$ for reversed face order. The margin $10^{-6}$ exceeds both the step and velocity errors. Thus some fixed direction takes nonnegative values on every difference from $g$ to $f$ for nearby times but a strictly negative value on $V(x)$.

All cases contradict the limit. This proves the assertion on an entire sufficiently short time interval. No uniform lower bound on the time interval is claimed.

## 6. Exhaustion

Let $W$ be the 14 or 23 wheel bars. In **minimal** every nonzero integer weight list is checked on its selected bars. Any superset of such a selection is excluded. For every mask in **maximal**, **jobs** takes the indicated wheel bars together with every edge outside $W$ and verifies a motion as above. This proves every subset of that selection passes.

The two lists are antichains and no passing mask contains an excluding mask. For $n=|W|$, the number of supersets common to masks $m_1,\ldots,m_k$ is $2^{n-|\cup_j m_j|}$. Apply inclusion-exclusion, then do the same on complements for the passing masks. The totals sum to $2^n$ in both cases. Thus the small lists capture all minimal exclusions and all maximal passes, independent of the search. In particular the intersection of the minimal masks is exactly the set of single releases that work. All extra bars are arbitrary by monotonicity.

The 14 two-star tests in A and the two individual radius-two tests in B use the full edge lists of their smaller domains. Removing faces changes the disjointness requirement, so these additional positive statements have their own velocity and separation checks.
