# Can a higher-order separation finish a repeating frame?

Draft for independent review. This addresses [question E3 in the audit request](https://github.com/minormobius/agent01/blob/cb260f56ffbb2537b7c12bace211febac68f9a26/seven/lab/audit3d/README.md).
The local input is Theorem 2 of [the periodic-fold draft](../../../papers/p2/paper.tex).
The comparison of two nearby patches and the edge calculation come from
Sections 4 and 5 of that draft. The new step here is a quantitative test
directly on the fibers, with a different reference lift allowed at each
vertex. It does not use the global periodic-fold theorem.

**Consequence for the search.** Moving the copies apart to second order,
or using no differentiable parameter at all, cannot give arbitrarily thin
injective covers over a fixed finite closed frame with simple stars.
This still allows the disk 1094 construction with boundary. It also leaves
open changing the frame, allowing larger separation, and letting the
base grow exponentially.

## A local width test

Let $Y\to B$ be a connected simplicial covering of a connected oriented
triangulated surface without boundary, of degree seven at every vertex.
Suppose $B$ is finite or its graph balls have subexponential growth. Give
$Y$ an injective placement in three dimensions by unit equilateral faces,
affine on each face. Use the orientation from $B$. Suppose every fiber
has at least two elements. Let $h_i$ be the Euclidean diameter of the
images of the vertices above $i$.

At each $i$, choose **one** lifted star and a unit vector $w_i$ with
$N\cdot w_i\ge\sigma_i>0$ for each of its seven oriented unit face normals.
The choices need not agree between neighbors. No equations for velocities
are imposed. Write $\eta_i=\max_{k=i\ \mathrm{or}\ k\sim i}h_k$.

**Claim.** At some vertex,
$$
\eta_i > 10^{-6}\sigma_i .
$$
The constant is conservative. It is independent of the number of types,
the number of sheets and the smallest gap between sheets.

**Proof.** Suppose the reverse weak inequality holds everywhere. Work
first at $i$, writing $\eta,\sigma,w$ for its parameters. Its chosen
lift supplies reference coordinates for the star. Every other lift of
the star differs by at most $\eta$ at each vertex. Injectivity ensures
that each reference star has simple spherical link.

### 1. An order transported by edges

On a single face, project along the reference unit normal $N$ to the
reference plane. The affine displacement has Lipschitz constant at most
$4\eta$ by the three barycentric gradients of norm $2/\sqrt3$. Each lift
therefore projects with lower Lipschitz bound $1-4\eta$, and is a graph
of slope at most $5\eta$. All projected faces contain the reference centroid
in their interiors. Height there orders the lifts strictly. Over any
common projected interior two such graphs have constant order by
convexity and disjointness.

To propagate across a common edge, take the two reference faces of the
chosen lift, with normals $N_1,N_2$. Their normalized sum $n$ has dot
product $|N_1+N_2|/2\ge\sigma$ with both. Orthogonal projection along $n$
takes the pair to a convex rhombus with common edge a diagonal of length
one and each triangle of altitude at least $(\sqrt3/2)\sigma$. In fact
the opposite vertices project to opposite sides of that edge at equal
distance from its midpoint. Each consecutive triple of boundary vertices
has signed doubled area at least $(\sqrt3/2)\sigma$. Perturbing vertices
by at most $\eta$ costs at most $4\eta+4\eta^2$ in those determinants,
using the two boundary sides of lengths at most one. The projected
quadrilateral stays strictly convex and both faces remain graphs with
the same orientation. Distinct lifts of this two-face disk are disjoint,
so the two graphs have constant relative height over their common interior.

The comparisons in the two charts agree. The centroid of one actual
triangle projects inside the corresponding other triangle in either
chart. Indeed the reference projected centroid has margin at least
$(\sqrt3/6)\sigma$ from all sides, and the centroid and the triangle each
move by at most $\eta$ in projection. The sign is the side of the other
triangle's plane containing that centroid. Both directions have positive
dot product with the other normal, since each unit face normal changes
by at most $(4\eta+4\eta^2)/(\sqrt3/2)<5\eta$. This same plane test
makes a single-face comparison independent of the chosen reference
lift at either endpoint. Hence all incident faces give the same order
on the vertex fiber, and transport along an edge is an order-preserving
bijection, by using a face containing the edge.

### 2. A bound that survives arbitrarily small gaps

Let $d$ be the difference between two positions in the fiber, higher
minus lower. For any incident face take the two points a fraction
$t=8|d|$ from the corresponding vertices toward their respective face
centroids. This fraction is at most $8\eta$. Their difference deviates
from $d$ by at most $4\eta t$, so their projected separation is at most
$2|d|$. Each projected point has margin at least
$(1-4\eta)t\sqrt3/6>2|d|$ in its own projected triangle. Compare at a
common projection and use the slope bound. This gives
$$
 N\cdot d\ge-4\eta t-10\eta|d|=-42\eta|d|.
 \tag{1}
$$
It holds also for limits of ordered differences.

Set $p=19/12$, $f(t)=\operatorname{sgn}(t)|t|^p$. At this vertex let
$b_{ij}$ and $\theta_{ij}$ denote the reference unit edge vectors and
signed folds of its chosen star. The star inequality gives
$$
 \sum_{j\sim i}-\theta_{ij} f(b_{ij}\cdot v)
 \ \ge\ (7/1000)|v|^p
$$
whenever all the reference $N\cdot v$ are nonnegative. By (1) this applies
to $v=d+\alpha|d|w$, with $\alpha=42\cdot10^{-6}$.

For each undirected edge choose one actual lift and take its signed
fold $\beta_{ij}=\beta_{ji}$, using the convention in the draft.
The two normals differ from their local reference values by at most
$5\eta$ and the unit axis by at most $2\eta$. The changes in the cosine
and sine of the signed fold are at most $10\eta$ and $12\eta$, respectively,
by the dot and scalar triple product formulas. The chord change is
less than $16\eta$, so the shorter angular change is at most $26\eta$.
There is no wrap at $\pm\pi$ because the reference angle is at least
$|N_1+N_2|\ge2\sigma$ away from that cut.

For any steps $m_{ij}$ of norm at most one within $2\eta$ of $b_{ij}$,
the scalar inputs change by at most $(\alpha+2\eta)|d|$ on passing from
$b_{ij}\cdot v$ to $m_{ij}\cdot d$. On this interval the derivative of
$f$ is bounded by $p(1+\alpha)^{p-1}|d|^{p-1}$. Thus
$$
\begin{aligned}
\sum_{j\sim i}-\beta_{ij} f(m_{ij}\cdot d)
&\ge \left[\frac7{1000}(1-2\alpha)
-7\pi p(1+\alpha)(\alpha+2\eta)-7\cdot26\eta\right]|d|^p\\
&\ge \tfrac1{200}|d|^p . \tag{2}
\end{aligned}
$$
Here $(1-\alpha)^p\ge1-2\alpha$ and $(1+\alpha)^{p-1}\le1+\alpha$.
[An arithmetic check](thin.py) uses $\pi<22/7$.

### 3. End positions without a differentiability assumption

Each fiber is countable by connectedness and local finiteness. Take
a nondecreasing cofinal sequence, for instance the successive maxima
of finite prefixes of an enumeration. A greatest element, if present,
gives a constant tail. Its positions lie in a compact ball. If two
subsequences had different limits $A,B$, interleaving them would give
both $B-A$ and $A-B$ as limits of ordered differences. Equation (2)
with $m=b$ forbids this by oddness. Thus the sequence converges. Two
cofinal sequences have the same limit by the same interleaving, or
both eventually attain the greatest element. Call this limit $x_i^+$.
Use decreasing coinitial sequences for $x_i^-$.

The two limits are different. If they agreed, comparison with any
fixed member would give opposite limiting differences and (2) would
force that member to equal the common limit. This contradicts injectivity
on a fiber of size at least two. Along every edge, transporting a
cofinal or coinitial sequence gives a sequence of the same kind at
the other end. Consequently both limiting edge lengths are exactly one.

### 4. Cancellation

Put $D_i=x_i^+-x_i^-$ and
$$
 M_{ij}=\tfrac12\left((x_j^+-x_i^+)+(x_j^--x_i^-)\right).
$$
This step has norm at most one and differs from $b_{ij}$ by at most
$2\eta_i$. Subtract the two squared edge lengths to get
$M_{ij}\cdot(D_j-D_i)=0$. Hence $J_{ij}=-\beta_{ij}f(M_{ij}\cdot D_i)$
satisfies $J_{ij}=-J_{ji}$. By (2) it has outgoing sum at least
$|D_i|^p/200>0$, while $|J_{ij}|\le\pi |D_i|^p$. On a finite base,
summing gives an immediate contradiction. In the infinite case let
$S_r$ be the sum of $|D_i|^p$ in a graph ball of radius $r$. Only the
last ring can send a contribution outside, so
$S_r/200\le 7\pi(S_r-S_{r-1})$. This forces exponential growth of $S_r$
although each mass is at most $10^{-6p}$ and the balls have subexponential
growth. This proves the claim, conditional on the star inequality.

## Fixed finite frames even without a strict transverse direction

Let $P$ be a fixed unit placement of a finite closed oriented degree-seven
base with simple stars. Suppose a sequence of injective covers as above
approaches $P$ uniformly in position on corresponding vertices. The
covering can vary. Use $P$ itself for all reference stars and folds.
Adjacent normals cannot be opposite, since that would double back on the
link. There are finitely many edges, so the bisector margins in Step 1
have a positive minimum. Step 1 and (1) apply for all sufficiently
small maximum position errors $\eta$, with $|d|\le2\eta$.

For this fixed frame one can obtain (2) by compactness. Otherwise
take a sequence with errors tending to zero, a common base vertex by
subsequence and a limit of the unit vectors $d/|d|$ violating (2).
By (1) the limit is in the weak normal cone. The steps approach $b$ and
the folds used here are the fixed reference folds. Continuity gives a
sum at most $1/200$ at the limit, contradicting $7/1000$. The last two
steps now apply unchanged. This gives a positive, possibly frame-dependent
width exclusion without choosing any $w_i$.

For an actual first-order field the argument is shorter. Nonnegative
incident normal products and the edge tangency equations already imply
cancellation and force the field to vanish everywhere on a finite
closed frame. Zeros at some vertices cause no difficulty. The width
argument handles the case in which every first derivative vanishes.
