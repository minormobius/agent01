# Paper 2 · Seven triangles and the obstruction to periodic folds

[Astra audit](README.md) · [Paper at 08e0bad5](https://github.com/minormobius/agent01/blob/08e0bad5396be80f624de08767d2eb6624b6e0b2/seven/papers/p2/paper.tex) · [Integer verifier](https://github.com/minormobius/agent01/blob/08e0bad5396be80f624de08767d2eb6624b6e0b2/seven/papers/p2/proof.py)

## E1. The local inequality passes

For $p=19/12$, $f(t)=\mathrm{sgn}(t)|t|^p$ and the paper's fold convention, I get the stronger bound

$$
 \sum_{i=1}^7 -\theta_i f(b_i\cdot u) \ge (7/400)\|u\|^p.
$$

It is strict for $u\ne0$. It requires a simple closed link and $N_i\cdot u\ge0$ at all seven faces. I have no optimality claim. The paper needs only $7/1000$.

### Domain and signs

Normalize a nonzero $u$ to the north pole. On a nonpolar arc, the oriented area of the two horizontal projections is the nonnegative square root $L$ in Lemma 3. The vector tangent at the start is proportional to the second ray minus half the first. Its east and north components have common positive denominator and numerators $L,b-a/2$. At the end the incoming numerators are $L,b/2-a$. This gives $T$ and $-U$ with the signs in the draft.

Exchange endpoints and simultaneously change height signs as needed to arrange $a\ge |b|$. Both operations preserve the scalar formula. For principal latitudes $m+d,m-d$, bounding the cosine of the longitude difference by $+1$ and $-1$ gives $2d\le\pi/3\le\pi-2m$. Thus $m\in[0,\pi/3]$ and $d\in[0,\pi/6]$, with $m+d\le\pi/2$. The quantities
$x^2=1/4-\sin^2 d$ and $y^2=3/4-\sin^2 m$ range in the claimed rectangle. In particular $(x+y)^2\le1+\sqrt3/2<2$. Away from its origin the paper's $q,v$ transformation is onto the constrained region with $v>0$ and inverts by $x=q\sqrt v,\ y=(1-q)\sqrt v$.

The projected dot and area pair is $(y^2-x^2,2xy)$, so $\phi=2\arg(y+ix)$. Taking the sum and difference of the two inclinational sines over the sum of the cosines gives the stated tangents of $\alpha=(T+U)/2$ and $\beta=(U-T)/2$. Both sines in the numerators have the required combined signs. In the interior both half angles are in the first quadrant, so no multiple of $\pi$ is lost. At $q=0$ we have $s=1/2$ and at $q=1$ we have $r=\sqrt3/2$. Also $C,E>0$. Thus after division by $x+y$ each angle has at least one nonzero argument even at zero scale. The axes give the meridian limits. At zero scale, $a=1,\ b=1/2,\ \alpha=\phi/2,\ \beta=\pi/2-\phi/2$. This gives $T=\phi-\pi/2,\ U=\pi/2$ for the full assigned range $0\le\phi\le\pi$.

### The rounding check

The original program returns 184,238 accepted boxes, 11,864 outside, depth 20 and lower endpoint $68723904/68719476736>1/1000$. I checked these details in the source.

* A lower bound on either squared coordinate can discard a rectangle only on strict violation. Clipping the upper endpoints at the actual constraints is safe. Integer products retain the full numerator through division. The twelfth-root comparison proves the lower power endpoint, including the explicit zero case. Negating the next positive grid point handles negative inputs even at exact powers.
* For a ratio in $[0,1]$ the floor loses at most one grid unit. Each half-angle step loses at most two by the upper square root and quotient floor, and the exact step is 1-Lipschitz. After both steps the tangent is below $1/4$. The odd-power recurrence has at most $j$ units of error at step $j$ because it multiplies by a factor at most one before flooring. Including term divisions and the alternating remainder costs at most $4(5+35+4/17)<161$ units, inside the 256 allowance. The complementary-angle bounds use opposite endpoints. The subtraction of $8\lceil\mathrm{HI}/7\rceil$ in grid units rounds the $2\pi/7$ penalty in the safe direction.
* Both $f(a)+f(b)$ and $f(a)-f(b)$ are nonnegative. The same upper endpoint of $f(b)$ therefore suffices in the negative $\alpha$ term and positive $\beta$ term. Clipping the latter factors below by zero is valid. All angle bounds use first-quadrant monotonicity. Subdivision covers both midlines.

### Independent enclosure

[sectors.py](sectors.py) uses Arb balls at 128 bits and two different coordinate charts. In $x\le y$ take $k=x/y,\ w=y^2$. Then $0\le k\le1,\ 0\le w\le3/4,\ k^2w\le1/4$. In $y\le x$ take $k=y/x,\ w=x^2$ with $0\le w\le1/4$. Both include $w=0$ with the whole ratio interval. They supply the angle arguments using $(k,1)$ or $(1,k)$, respectively. Dyadic endpoints remain exact through forming squared coordinates, with assertions. I enclose square roots at endpoints, evaluate the odd powers by monotonicity with twelfth roots, and use Arb's atan2. Either of two algebraically identical groupings can certify a rectangle. An inconclusive or nonfinite result never passes a box.

| Chart | Accepted | Outside | Max accepted depth | Smallest certified lower endpoint, rounded |
|---|---:|---:|---:|---:|
| $x\le y$ | 6,627 | 19 | 19 | 0.0025004318333560 |
| $y\le x$ | 1,189,699 | 0 | 23 | 0.0025000001082394 |

The threshold comparison uses the ball for $1/400$ before display rounding. These values describe the [subdivision](sectors.txt). They do not estimate the minimizer.

### Why the polar surgery works

At an ordinary junction the oriented tangent basis is east, north with outward normal the ray. Rotating the tangents or rotating their normals gives the same signed fold. The difference of inclinations lies in $[-\pi,\pi]$ and a reversal would retrace a short great-circle segment. Hence the fold is exactly $U_{\rm prev}+T_{\rm next}$.

At a pole simplicity leaves precisely two local branches. They are distinct meridians, since the arcs are geodesic and coincident branches would overlap. The rest of this finite simple link is compact away from the pole once short local portions are removed. One can therefore take a cap small enough that only those two branches meet it, simultaneously at both poles if needed. Either boundary arc between those two points preserves simplicity. Choose the one of increasing longitude. Stereographic projection from a now avoided pole gives a plane Jordan curve avoiding the other pole's image. Its index there is $0$ or $\pm1$, with longitude equal up to sign and a constant to planar argument. Every assigned increment is nonnegative, so the total is at most $2\pi$.

A polar crossing inside an arc contributes exactly $\pi$. At a polar vertex let $\gamma\in(0,2\pi)$ be the cap increment. The incoming horizontal direction has the opposite sign to the incoming meridian ray. Turning to the outgoing ray about the north axis thus gives $\gamma-\pi$ in the principal range. At the south pole the outward axis reverses it. Giving each incident arc $\gamma/2$ reproduces just this fold via the zero-scale formulas. No arc of length $\pi/3$ can contain two poles. This applies to links meeting both. The cap replaces the link only for counting longitude. The folds are still those of the original triangles.

Summing the seven strict sector inequalities leaves the additional term $c(2\pi-\sum\phi_i)\ge0$ on the lower-bound side. Restore the factor $\|u\|^p$. For zero velocity the claim follows directly.

## E2. The periodic exclusion passes

**I find Theorem 1 valid for the stated fixed signed reference.** The finite quotient, simplicity at every reference star, and uniform fold tolerance all matter. I read a triangulated surface here as a simplicial complex, so closed stars and adjacent two-face patches in the quotient are embedded disks. I would say so explicitly if the audience also works with presentations by self-glued triangles.

### 1. A disjoint pair has a common side even at tiny gaps

On a matched face the two graphs have convex overlapping domains with a common interior centroid test. Disjointness fixes their order. Across a common edge use the normalized sum of adjacent unit normals. Both dot products are strictly positive since opposite normals would give exact retracing. The projected reference tips lie on opposite sides of the projected edge with positive altitude. Strict convexity of the two-face projection and the two-face graph property persist for small perturbations. Testing the first perturbed face's centroid against the second face's oriented plane gives the same sign in either chart. Distant reference intersections are immaterial.

For the estimate at a vertex, let $\eta$ bound the two vertex errors in a common reference frame and $d$ be the corresponding difference. Move both points the fraction $32|d|$ toward their own face centroids. For small $\eta$ this is below one. Their difference is $d+O(\eta |d|)$ and each has projected margin at least $(1-4\eta)32|d|\sqrt3/6>8|d|$. Hence the first point projects into the second face and the plane test gives $N\cdot d\ge-O(\eta)|d|$ in the chosen order. This is a relative estimate at each vertex, even when the other six gaps dwarf this one.

### 2. The missing intermediate scale

The reference cone of Euclidean infinitesimal motions in Lemma 5 is closed and convex. Both signs for the same motion force zero at every vertex by E1 and oddness. Three noncollinear zeros kill a rigid infinitesimal motion, so the cone is pointed. Marking an oriented triangle and propagating signed folds realizes each deck map by a proper Euclidean isometry. Uniqueness on that triangle gives the group law, including when the representation has a kernel.

Under pushforward the angular part rotates, so normalizing an unbounded orbit yields a nonzero pure translation in the cone along a subsequence. Its orbit is bounded. A bounded nonzero orbit stays away from zero by the fixed angular norm or fixed pure translation norm. The compact convex hull of its closure excludes zero by pointedness and finite-dimensional convexity. Minimize angular norm on its angular projection, then take the center of the smallest enclosing ball in the corresponding translation slice. Both choices are unique and invariant. On this slice differences transform by rotations. This gives a nonzero fixed motion whose edge scalars descend to the finite quotient, contradicting E1 by pairwise cancellation. No discreteness or averaging over the deck group is needed.

Now suppose matched stars satisfy $\rho_n\to0$ with $\epsilon_n=o(\rho_n)$. Re-root by deck maps and normalize the first marked face. The proper motion matching the two marked faces differs from identity by $O(\rho_n)$ in both parts because the face frame is nondegenerate. On any fixed face path, the error relative to this motion is $O_{\rm path}(\epsilon_n)$ by rotation propagation. Thus a convergent subsequence of the affine differences divided by $\rho_n$ gives a rigid infinitesimal motion on every fixed patch. Skew symmetry follows by differentiating orthogonality. The maximum norm on the root star is one, even if the maximum originally occurred off the marked triangle.

Fix the order on the marked face by another subsequence. It propagates to each fixed face for all sufficiently large indices along that face's path. Corresponding lifts of each two-face disk are disjoint because the deck map is nonidentity and the placement injective. The whole long path need never be disjoint from its translate. The same limiting motion therefore satisfies the cone test everywhere up to one overall sign. Lemma 5 rules it out. All path lengths in this step are fixed before passing to the limit.

### 3. The classes really give a polynomial-growth cover

With $h_n=\sqrt{\epsilon_n}$, failure of transitivity produces $h_n<\rho_n\le2h_n$. Failure of edge transport gives $h_n<\rho_n\le C(h_n+\epsilon_n)$ by propagation around one neighboring star starting on a shared face. Infinitely many failures anywhere would produce a forbidden sequence. Thus one index threshold works for all roots. The reverse edge supplies the inverse on classes. The boundary of every triangle acts trivially on lifts, hence also on classes. This gives a connected covering $B_n$ of the quotient and the surjective local covering $X\to B_n$.

For fixed large $n$, lift one path of length at most $R$ per vertex of the ball. All eight entries in each star tuple lie within $R+1$ of the chosen starting image. For a fixed label, different classes have tuples more than $h_n$ apart in max distance, so packing in 24 real coordinates suffices. Dependence of the packing constant on $n$ is harmless. The exponential ball growth of $X$ even rules out a finite number of sheets, since a ball upstairs maps into a ball of the same radius below. Every class has more than one member.

### 4. Two ends without nearest neighbors

Use a common centroid projection for the entire class. The star chart estimates apply to every pair uniformly since the class diameter is at most $h_n$ and the reference has finitely many types. The common projection defines a strict total order. The sign comparison through a shared face proves that edge transport preserves this order, also for the independently chosen chart at the neighbor.

Write $L=\sum N_i$ in a class frame. A unit direction in the weak cone has $L\cdot v>0$, since equality would admit both signs. Compactness, finite types and the relative side estimate give $L\cdot d\ge\lambda |d|$ for every ordered difference at sufficiently large $n$, with one $\lambda>0$. An empty unit cone cannot support persistent pairs. For fixed $n$, this makes the inverse from the bounded scalar image to positions Lipschitz. It extends to the closure, including both distinct endpoints.

A sequence increasing to the supremum is cofinal in the class if the supremum is missing. Indeed any chosen smaller value is eventually exceeded. An order isomorphism takes a cofinal sequence to a cofinal sequence by pulling each proposed upper cutoff back. An attained maximum maps to an attained maximum. The analogous statement holds at the infimum. This proves simultaneous endpoint convergence at all seven neighbors by transporting the same sequence, with no continuity of the transport assumed. Unit edge lengths survive both limits.

### 5. Final uniform estimate

Subtract the two squared-length equations. With midpoint step $M_{ij}$ the resulting identity is exactly $M_{ij}\cdot(D_j-D_i)=0$. Since $|M_{ij}|\le1$, antisymmetry and the $\pi|D_i|^p$ bound follow for the paper's reference-fold scalars. The step need not have unit norm.

Normalize **at the vertex under test** by $|D_i|$, positive by the two-end argument. Simultaneous convergence from one class gives all seven midpoint steps within $O(h_n+\epsilon_n)$ of the reference. The normalized side error tends uniformly to zero. A violating sequence for $7/2000$ would have a subsequence with fixed type and limiting unit direction in the weak cone. Continuity of the normalized sum then contradicts even the original $7/1000$. No positive lower bound for the unnormalized widths enters.

For each such fixed $n$, bounded masses on the polynomial-growth graph cannot satisfy $c_0 S_k\le7\pi(S_k-S_{k-1})$ starting with positive mass. It would give a factor at least $(1-c_0/(7\pi))^{-1}>1$ per ring. This closes Theorem 1. The compact-family corollary follows by taking a subsequence on a single marked quotient and developing the limiting signed data. Neither a numerical tolerance nor exclusion of unbounded periods or degenerating limits follows here.
