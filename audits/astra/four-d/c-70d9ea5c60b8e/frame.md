# The completion claim and the two finite frames

[Astra audit](README.md) · [Request](https://github.com/minormobius/agent01/blob/fdb69157c2cfe815e6a5be03d3056cccd6c54a81/seven/lab/audit3d/README.md) · [Paper 3](https://github.com/minormobius/agent01/blob/e447d9075226b8cd3d2ced3f4d65c1d537904895/seven/papers/p3/paper.tex) · [Sixth extension](https://github.com/minormobius/agent01/tree/e447d9075226b8cd3d2ced3f4d65c1d537904895/seven/lab/refit) · [Computed results](frames.json)

## E3. The finite obstruction holds with weak signs

**Suggested statement.** On a finite oriented unit equilateral triangulated surface whose every vertex has a simple closed seven-arc link in the placement, the only field satisfying
$(P_j-P_i)\cdot(U_j-U_i)=0$ on all edges and $N\cdot U_i\ge0$ at every incident face is $U\equiv0$.

Use *closed link* in the statement. Seven faces strung along a boundary path would lack the closing fold. A complete corner here means a full cyclic star. The placement can have distant self-intersections.

Let $I$ be the complete vertices, and use the paper's outward scalar $J_{ij}=-\theta_{ij}f((P_j-P_i)\cdot U_i)$. Every edge touching $I$ has both faces. Reversing the edge negates the axis and interchanges the normals, preserving the principal signed angle. The two axial velocity components in one common axis agree by the edge equation. Thus $J_{ij}+J_{ji}=0$ by oddness. Summing [E1](periodic.md) gives

$$
 \sum_{i\in I,\ j\sim i,\ j\notin I} J_{ij}
 \ \ge\ \frac{7}{400}\sum_{i\in I}\|U_i\|^{19/12}.
$$

The original $7/1000$ also suffices. When all vertices are complete the left side is empty. This proves the statement, including fields vanishing on any proper subset. A single nonzero value suffices for a contradiction. On a connected complete surface of subexponential graph growth the same conclusion follows for bounded fields from Lemma 4. The argument requires only that the masses and scalars descend if one sums on a quotient.

### Two ways a proposed workaround can fail

1. **Separation of higher order.** For two nearby unit placements $x,y$ of the same finite complete surface tending to $P$, assume disjoint corresponding one-face and two-face patches in a consistent order as in Paper 2. Set $\delta=\max_i|y_i-x_i|>0$. Pass to a subsequence with fixed order and with $(y-x)/\delta$ convergent. Its limit has maximum norm one. The side estimate puts the limit in the weak normal cones after one global choice of sign. Subtracting squared lengths gives exact orthogonality to the average step before taking the limit, hence the linear edge equations at $P$. This contradicts the statement above. Even a flat dependence on the small parameter cannot rescue such a pair. For a family with a common lower-order motion it is the first nonzero **difference** that matters.
2. **The states may live only on lifts.** The preceding normalization needs a field on the finite frame. A field obtained by comparing unrelated states after going around loops need not descend. In the construction as written the common first-order coefficient $U_i$ does descend. If instead there were an injective placement of the whole universal sheet with folds uniformly converging to a fixed simple periodic target, [E2](periodic.md) would already exclude that sequence, independently of its order of separation. Neither argument rules out the unrestricted aperiodic problem.

There is also a direct obstacle to carrying over Paper 3's algorithm unchanged. The last vertex of any order of a closed degree-seven frame has seven earlier neighbors. Moreover $7V/2>3V$, so the full edge derivative cannot have a right inverse on arbitrary edge data. This observation concerns that solver. E3 applies even to a solver that handles dependent constraints. Strict corner positivity plays a separate role in Paper 3's local injectivity proof, where a zero of the interpolated direction would invalidate the projection argument.

### Flow on the actual data

I evaluated each directed fold independently. For previous tip $L$, edge $B$ and next tip $R$, all relative to the tail and of length one, the two arguments of atan2 are $-\det(B,L,R)$ and $1/4-L\cdot R$. These are the signed sine and cosine times $3/4$. [frames.py](frames.py) uses 256-bit Arb balls containing the exact corrected positions and velocities below. It checks each reverse pair, sums all complete-star contributions and separately sums the spokes. The cancellation is exact by the edge equations. Each computed residual ball contains zero and has absolute upper bound below $10^{-50}$.

| Quantity | Paper 3 | Sixth extension |
|---|---:|---:|
| Complete stars | 465 | 483 |
| Edges between complete stars | 997 | 1,049 |
| Spokes to incomplete vertices | 1,261 | 1,283 |
| Total from complete stars | 28.75576900713172 | 32.88221673962226 |
| Net across spokes | 28.75576900713172 | 32.88221673962226 |
| Minimum outgoing sum divided by speed to power $p$ | 0.55151167917188 | 0.55194787483513 |
| Minimizing vertex | 294 | 294 |

The extension reproduces 32.8822 and 0.5519 to the requested four decimal places. The boundary term is a **net** flux. Individual spokes can have either sign. This calculation gives no limit on the number of extra faces a refit could add.

## E4. The construction with boundary passes

I checked sections 4–6 and the topology they use in section 3. Both sets of integer data meet the hypotheses. The new count of 2,065 belongs to the laboratory extension at the same commit as the 2,007-face paper. Both counts refer to the disk around each returning center. Each finite surface also contains 635 faces outside that disk.

### Which cover and which faces

[surface.py](surface.py) reads the oriented triples, checks every link is one path or one cycle and recovers the boundary cycles. [returns.py](returns.py) extracts the components of the strip faces without using stored anchors. The starting 1,725-face piece has Euler characteristic one and one rim, hence is a disk. Each of the 69 disjoint strip disks meets it in two disjoint boundary edges. They have heights 4, 5, 6 with multiplicities 29, 33, 7. Retraction to the two short ends and a connecting side gives the rank-69 free group. The two enlarged surfaces collapse to this same 2,371-face core. I removed respectively 271 and 329 free face-edge pairs followed by 239 and 279 pendant edges and vertices.

| Check | Paper 3 | Sixth extension |
|---|---:|---:|
| Vertices, edges, faces | 2,041 / 4,751 / 2,642 | 2,081 / 4,849 / 2,700 |
| Euler characteristic, genus, rims | −68 / 29 / 12 | −68 / 29 / 12 |
| Through ring five | 847 | 847 |
| Ring six of 1,393 | 1,160 | 1,218 |
| Missing through six | 233 | 175 |
| Complete fifth-rim fans of 385 | 233 | 251 |

I built one collar of the core by giving a rim vertex of incidence $d$ exactly $5-d$ successive outer edges and gluing the intervening triangles. A five takes zero edges and identifies the two adjacent tips. The first rims have lengths at least nine with isolated fives. The resulting complex passes the link checks, all old vertices are complete and all new rim vertices have at most four incident faces. Further collars require no identifications. Standard regular hyperbolic triangles of angle $2\pi/7$ give a complete surface since there are finitely many local tile neighborhoods and each tile lies a uniform positive distance from the exterior of its vertex stars. Thus its universal cover develops to the regular tiling $X$.

I propagated each full finite surface into that collar fixing the core, checking all oriented sides and injectivity on vertices. A breadth-first search in the collared complex gives shell sizes $1,7,21,56,147,385,1008$. Its boundary is at distance at least six, so later collars cannot change this ball. Each path of length at most six lifts from a chosen center. The tiling upstairs has the same shell counts by the seven-triangle fan recursion. Hence projection is bijective on this ball and identifies the triangles incident to distances zero through five. This proves the disk counts by membership, independently of stable face labels. All old oriented faces agree across the two files after translating vertex IDs. The annular completion and the finite surfaces retract to the core, so the full preimage of each surface is connected and simply connected by the induced fundamental group isomorphisms.

### From integers to exact placement and field

I used the two specified removal orders, computing each local right inverse from the Gram adjugate and checking its product with the row matrix exactly. With integer rows $A$ on scale $H=10^{220}$, the tested matrix is $D=A^\top\operatorname{adj}(AA^\top)$ with $AD=\det(AA^\top)I$. After accounting for predecessor errors, each adjusted integer right-hand side has magnitude at most $H+\|A_j\|_1K_j$. The componentwise absolute inverse bound gives the following results.

| Check | Paper 3 | Sixth extension |
|---|---:|---:|
| Vertices with 0, 1, 2, 3 predecessors | 40 / 257 / 738 / 1,006 | 24 / 143 / 1,036 / 878 |
| Global right-inverse bound $K$ | 3,220,141,438,849,890 | 845,381,802,464,315 |
| Both maximum rational residuals | $<10^{-180}$ | $<10^{-180}$ |
| Minimum corner and minimum absolute distinct-ray determinant, floors in $10^{-15}$ | 149,865 | 2,243,726 |
| Squared-chord slope, floor in $10^{-15}$ | 5,723,174,337 | 5,721,516,438 |

For $r=10^{-120}$ the edge square remainder is bounded by $12r^2$ in maximum component norm. The half-correction map sends the box into itself since $K(\|e\|+12r^2)/2<r$, and is even a contraction with constant at most $12Kr<1/2$. The change to the half-squared-length derivative has norm at most $12r$. The Neumann correction therefore costs at most $2K$, globally and for each local block. Correcting the field costs at most $2K(\|Rv\|+1200r)<10^{-99}$. These inequalities are integer comparisons. In particular the independent rows needed for the implicit solves persist.

With component bounds below 100 at the rational centers, perturbing these determinants by the stated corrections changes them by less than $10^{-90}$ by telescoping the six triple products. The chord test has the same ample margin. Consecutive projected turns lie strictly between zero and $\pi$. Relative to the starting ray, the later distinct rays never change from negative back to positive side. No distinct pair is collinear after projection. Crossing the starting ray again would force just such a change since a step is shorter than $\pi$. This gives one turn for a cycle and a strictly positive missing angle for a path.

### Including pairs with shared vertices

I used the [earlier Astra affine dependence test](../c-c2f99053a469b/patch.py), independent of the paper's separating vectors. Floor to scale $10^{32}$ and allow two grid units per coordinate for rounding and exact correction. A sweep checks closed boxes with inclusive comparisons.

| Unordered pairs | Paper 3 | Sixth extension |
|---|---:|---:|
| All | 3,488,761 | 3,643,650 |
| Overlapping boxes with 0 shared vertices | 7,299 | 7,839 |
| With 1 shared vertex | 9,006 | 9,278 |
| With 2 shared vertices | 3,175 | 3,251 |
| Four-point determinants tested | 157,690 | 167,226 |
| Unintended intersections | 0 | 0 |

An unintended equality of two convex combinations, after common weights cancel, supplies a nonzero affine dependence. Coefficients on exclusive vertices must have the signs of their respective sides, allowing zeros. Common vertices allow either sign. Choose a feasible dependence of minimal support. If its kernel on this support had dimension above one, vary along an independent relation until one coefficient first vanishes, preserving the signs. Thus a minimal witness uses at most five points in three dimensions. Every four-point determinant on the surviving pairs has absolute value greater than its perturbation bound. In grid units, if $M$ bounds coordinate differences including padding $r_g=2$, the bound is $6\cdot3\cdot2r_g M^2$ by telescoping. So four points never suffice and on five points the alternating signed minors give the unique relation up to scale. Every five-point candidate fails the sign condition. This establishes finite injectivity including edge and vertex contacts.

### Lifted states and uniform separation

The cuts recovered from strip distance levels give three crossing edges per strip. Every triangle word cancels freely and each based loop traversing one strip crosses its own cut with net exponent one. The disk and strip retraction gives a free basis. Thus distinct lifts over a vertex give a nontrivial difference word.

At $s=3$ combine runs of equal letters in a reduced word. The intervening powers of $L$ have nonzero exponents because adjacent run indices differ. The outer exponents are nonzero since indices start at one. Alternating shear powers take the line of $(1,1)$ strictly into one of the two cones, proving nonscalarity. The entries are polynomials in $s$, including for inverses. Fixing slope $z=\sqrt[3]2$ would imply $c+(d-a)z-bz^2=0$ for matrix entries $a,b,c,d$. At $s=e/m$ transcendence forces a polynomial identity over $\mathbb Q(z)$, then independence of $1,z,z^2$ forces scalarity identically. Thus the initial angle has trivial stabilizer already projectively. Increasing lifts with exact inverse on a reversed edge preserve these distinctions. Local chart transports are consistent by free cancellation.

For the finite generator set the lifted angle increments $g,g'$ are uniformly $O(s)$ by periodicity and smoothness near the identity. Compression changes the derivative by the factor $(1+a^2)/(1+(a+g)^2)=1+O(s)$, uniformly even at large $|a|$, since $|a|/(1+a^2)\le1/2$. Value errors are also uniform. This avoids a hidden compactness assumption on the open state interval.

At one predecessor solve, restriction to the span of the independent reference edge rows makes the derivative invertible. The smooth local solution is defined on a fixed neighborhood of the unperturbed data. Transport changes $stU_j$ by $O(s^2)$ in both value and first state derivative. The common linear term annihilates the edge derivative, so the correction and its first state derivative are $O(s^2)$ by Taylor expansion and the chain rule. Finite induction makes one sufficiently small parameter work for the whole frame. Interpolating on the finitely many chart faces gives the stated facewise spatial estimate. Boundedness follows immediately.

For injectivity, any sequence of collisions as $s\to0$ has a subsequence whose base points tend to the same point by compactness and finite injectivity. Use one small simply connected chart there, with the state at a common vertex. The limiting field $u$ at that point is nonzero by affine interpolation of each face's strict normal products. Projecting perpendicular to $u$ has a locally Lipschitz inverse on the reference patch. At an edge the sectors are on opposite sides, and at an open vertex the positive angular gap bounds intrinsic detours by a fixed multiple of projected distance. For example, when a chord crosses the gap, the route via the apex has length at most a fixed multiple of the chord by the angle bound. One can shrink the chart so a shortest local route stays in the larger chart.

Write the difference as a spatial increment at fixed state and a state increment at fixed base. The first differs from the reference increment by $O(s)d(p,q)$. The second is $s(t-r)(u+o(1))$ by integrating the uniform derivative estimate over the interval between the states. In a collision this first bounds $s|t-r|$ by a constant times $d(p,q)$, then perpendicular projection forces $c_0 d(p,q)\le o(1)d(p,q)$. Thus $p=q$ and $t=r$, incompatible with distinct lifts. Using a state derivative here is essential. A uniform $O(s^2)$ bound on values alone could swallow the gap. The proof is existential in $m$ and permits returns of arbitrarily small separation.

The squared chord across edge $(0,1)$ has state derivative divided by $s$ tending uniformly to the positive number tested above, greater than $5.72\cdot10^{-6}$ for both inputs. The chord determines a distinction in fold magnitude since the squared chord equals $3\cos^2(\theta/2)$. It therefore distinguishes all returns at the marked center.

### Counting the returns

For each oriented strip I took both exit costs by minimizing over the previous two endpoints and the two entrance choices, using actual breadth-first distances inside the disk and the strip. These are attainable walks. The two costs differ by at most one. The 414 states have 137 choices each after omitting the immediate inverse. Subsequent costs run from 5 through 18. The first crossing including approach takes at most 12 and the last walk back at most 6.

For $\lambda=a/b$ multiply the weighted matrix $M$ by $a^{18}$ to make each weight $b^k a^{18-k}$ integral. Starting with ones and taking unrounded powers of this integer matrix, the component test $Mv>v$ passes at the fourth multiplication for 1.411 and the sixth for **1.4113**. Minimum component ratios are at least 1.001145027417 and 1.000114471358 respectively. Each test uses the previous integer vector as $v$.

Fix one first letter. With probabilities $\lambda^{-k}v_j/(Mv)_i$, stopping at subsequent cost at least $N$ has total mass one by strictly positive increments. Each stopped word has probability at most $(\max v/\min v)\lambda^{-N}$ by telescoping. The possible overshoot is 17. Distinct reduced words give distinct centers within $N+35$ steps. This proves the claimed exponential lower bound and allows the slightly larger base above on the same two inputs. I did not optimize the growth rate.

The [reference checks](replay.sh) for the earlier witness, draft and extension also match all three transcripts, including the reported local tip tests. My independent review excludes the local tip tests in section 7, the frontier tables and the search history. None enters the construction in sections 4–6.
