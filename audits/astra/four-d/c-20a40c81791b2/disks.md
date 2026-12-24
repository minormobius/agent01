# Section 7 · A two-ring patch that requires a screw

[Audit index](README.md) · [Paper, lines 197–222](https://github.com/minormobius/agent01/blob/de98eb6342b9b8782cb0caa666aa5897cbfca39f/seven/papers/p4/paper.tex#L197-L222) · [Integer results](results.json) · [Independent witnesses](witnesses.json) · [Checker](verify.py)

**The table reproduces.** There is a stronger distinction between the three exceptions. Around vertex 1 of disk C every nonzero rigid field weakly positive at the face corners of the two-ring patch has nonzero pitch. This gives a finite example of why it is useful to address screws. Around vertices 1 and 2 of D, a translation alone suffices. All three patches exclude every such nonzero rigid field when enlarged to three rings.

| Test | C, `side_6` | D, `side_6b` |
|---|---:|---:|
| Complete one-ring stars with a strict translation each | 617 | 617 |
| Available two-ring centers | 232 | 232 |
| First excluded at two rings | 231 | 230 |
| First excluded at three, by vertex ID | 1 | 1 and 2 |
| Least absolute paper minor, floored in $10^{-16}$ units | 135761469260 | 231472826744 |
| Least absolute new minor, same units | 2460476046613 | 2533999422786 |

The one-ring directions and the rigid motions can differ between centers. The count at two rings is for a **single** motion shared by every corner of the tested patch. The frames carry nonrigid fields that satisfy their edge equations. This test leaves those fields available.

## A direct test of screw pitch

Use the center $o$ as origin and $K(x)=a\times(x-o)+b$. The signed pitch per radian for $a\ne0$ is $(a\cdot b)/\|a\|^2$. The dot product is unchanged by shifting the origin. The following integer choices give strictly positive corner products at radius two.

| Disk and center | $a$ | $b$ | Minimum product on the verification grid, rounded down |
|---|---|---|---:|
| C, 1 | $(−541,−203,−534)$ | $(7926,−4645,8192)$ | 8.7086 |
| D, 1 | $(0,0,0)$ | $(5917,−4923,8192)$ | 23.2033 |
| D, 2 | $(0,0,0)$ | $(3428,−4306,8192)$ | 15.4360 |

These are unnormalized products. More importantly, on C at 1 let $z=b_z$. For **every** weak solution other than zero the following strict bounds hold with the printed axes and orientation.

$$
 \begin{aligned}
 -8z &< 100a_x < -5z, & -4z &< 100a_y < 0,\\
 -8z &< 100a_z < -4z, & 90z &< 100b_x < 100z,\\
 -60z &< 100b_y < -55z.
 \end{aligned}
$$

The first pair forces $z>0$ and $a_x<0$. Consequently

$$
 a\cdot b < (-0.05\cdot0.90+0.04\cdot0.60-0.04)z^2=-0.061z^2.
$$

This excludes translations and pure rotations. Reversing the allowed overall side negates both vectors and preserves the pitch. The nonzero example above ensures the conclusion is nonvacuous.

**How to check the ten inequalities.** For a face normal $n$ given by the oriented edge cross product and corner $x$, write
$R=((x-o)\times n,n)$. Then $R\cdot(a,b)=n\cdot K(x)$. In the first entry for C vertex 1 in `box`, codes 12, 13, 56, 166, 170, 191 select six independent rows. Their positive cone contains the normal $h=(1,0,0,0,0,0.08)$ for the first lower bound. The other entries give the upper bound and the next four lower/upper pairs in coordinate order.

The checker forms the matrix $M$ of each six-row set. Replacing row $i$ by $h$ gives determinant $D_i$. Each $D_i$ has the same strict sign as $D=\det M$, with the error margins below. Hence $h=\sum_i(D_i/D)R_i$. At least one of the six products must be positive on any nonzero weak solution by independence, proving strictness. The smallest absolute determinant among these bases and replacements exceeds 0.00013117. As a smaller translation-only test, the four normals of faces 4, 18, 55, 63 already have a strictly positive dependence of rank three at this center.

## Independent computation

The paper and the cited [frame commit](https://github.com/minormobius/agent01/tree/63895cf6c598cdfdf0e3f2642062b483caba3179/seven/lab/refit/bridges/complete) use identical Git blobs for the two frames. I used the full frames to verify the correction bound. Then I restricted the motion test to the first 2,240 triangles. The two original decimal sheets have exactly these oriented triples.

**Exact geometry.** I reconstructed the link order and edge set from the triangles. The full frames have $(2175,5183,2936)$ and $(2157,5144,2916)$ vertices, edges and faces respectively. For the derivative of the half-squared lengths, remove vertices of current degree at most three in rounds, then solve in reverse order. At each stage form the Gram right inverse of the earlier-neighbor rows and verify the matrix product with cleared denominators. Each earlier neighbor with bound $K_j$ increases a unit right-hand side bound to $1+\|p_i-p_j\|_1 K_j$. Multiplying by the absolute inverse entries and rounding up gives maximum component bounds

* $K_C=14{,}532{,}217{,}682{,}224{,}886$
* $K_D=609{,}386{,}160{,}691{,}138{,}332$.

Both are below $10^{40}$. Direct rational checks place squared-length and velocity residuals below $10^{-180}$. For $r=10^{-120}$, solving the linearized equations against minus half the squared-length errors and quadratic terms maps the component box to itself since $K(10^{-180}+12r^2)/2<r$. Its Lipschitz bound $12Kr$ is below $1/2$. At the corrected placement the right inverse costs at most $2K$ by the Neumann series. The field correction costs at most $2K(10^{-180}+12\cdot10^6 r)<10^{-71}$. The original unnormalized corner products exceed $10^{-30}$ and retain their signs by multilinearity, with component speeds below $10^6$. Holding the central velocity constant over a single star therefore gives the one-ring tests.

**Selection and verification.** The isolated disks have one boundary cycle, Euler characteristic one, full interior links, and concentric cycles of sizes 7, 21, 56, 147, 385, 1008. Each pair of adjacent parents has one shared tip. Exactly the vertices 0 through 231 have all neighbors complete. Collecting the faces at vertices of distance less than two or three gives 35 or 112 triangles, respectively.

[search.py](search.py) reads only the two frame files. It maximizes a common corner slack in a bounded box of velocities. To find exclusions it optimizes independent linear objectives over convex combinations of rows summing to zero. The floating point search proposes supports. [verify.py](verify.py) tests those proposals with integers and separately verifies all paper supports and motions. At every one of the 464 centers the new set of seven rows differs from the author's set.

The verifier uses the cyclic sum of three cross products to get the area vector. Taking the exterior product of the six columns in seven dimensions yields all maximal minors. The checker applies alternating signs, tests strict common sign, then checks the column identities exactly. A positive dependence forces every weak product to vanish, and rank six then forces the motion to vanish. In `witnesses.json` the keys are center IDs. `support` and `box` use the paper's zero-based code $3j+k$ for corner $k$ of face $j$. `no_translation` uses face indices. `positive` and `translation` refer to radius two. `radius` is the exclusion radius.

## Stability under coordinate changes

The paper floors at $G=10^{32}$ and uses a generous $1000/G$ per-entry error. The determinant allowance $720\cdot6\cdot10^5\cdot1000/G<10^{12}/G$ is safe for the corrected points. Both paper minima exceed $10^{-5}$. I also checked a larger neighborhood to cover the original decimal coordinates.

Let $\delta=10^{-10}$ about the same grid in component norm. The exact unit placement is within $2/G$. [Rational comparisons](results.json) put the decimal inputs within $1.52426522\times10^{-12}$ and $6.500422389\times10^{-11}$ of the grid respectively. For any perturbation within $\delta$, each edge and lever changes by less than $4\delta$ in Euclidean norm. Throughout the comparison, edge norms are below 1.001, levers below 3.01 by patch radius, and normal norms below 0.9 by comparison to the exact area vector of norm $\sqrt3/2$. A cross-product difference bounds the normal change by $9\delta$. The six-entry row changes in Euclidean norm by at most

$$
 (4\cdot0.9+3.01\cdot9+9)\delta < 40\delta.
$$

Row norms are less than 3, including the fixed normalized target rows. Telescoping by rows and using Hadamard's inequality bounds a determinant change in dimension $k$ by $k\cdot40\delta\cdot3^{k-1}$. This is $5.832\times10^{-6}$ for $k=6$. All required determinants clear the corresponding bound. Each strict test clears $40\delta$ times the coefficient 1-norm as well. This stability result concerns the section 7 inequalities. Arbitrary nearby coordinates need not define an exact unit placement.
