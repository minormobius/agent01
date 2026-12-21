# Seven around in ordinary space · a local obstruction and a larger disk

Research note, 21 December 2026. Pending independent review. The infinite exact-unit problem in three dimensions is open.

## 1. How far must the sheet leave the lattice?

Take the simply connected {3,7} triangulation X. A placement is affine on each triangle, has unit edges and is required to be one-to-one on all points. A disk of radius r consists of the first r complete rings around a vertex, as in [disk.py](disk.py).

Let D be the twelve permutations of (±1,±1,0). Call a disk **close to FCC** if there is one orthogonal frame in which each directed unit edge is within Euclidean distance 10⁻⁸ of some d/√2 for d in D, and the seven outgoing directions at each interior vertex round to **seven different** vectors. No bounds on accumulated position errors are imposed. Different vertices may round to the same site.

**Claim A.** A disk of radius 300 close to FCC cannot be placed injectively.

**Claim B.** In every injective disk of radius 600, some radius-12 subdisk fails this test **in every frame**. Each radius-12 test is allowed its own frame.

In particular, no uniformly small adjustment of the universal cover of *any* seven-around surface in the nearest-neighbor FCC lattice can give an injective unit sheet, provided the reference stars have distinct neighbors. For example, displacements at most 5 × 10⁻⁹ in unit-edge coordinates suffice for the exclusion. No assumption of periodicity, an embedded base, or a chosen order of the lifts is needed. The result leaves open both other directions and limits where a vertex star folds back onto itself. The numbers above are conservative.

There are two ingredients. Every such rounded radius-12 disk contains a small configuration whose edge lengths prevent two disjoint nearby copies. Exponential growth forces two copies of the same configuration close together. The first ingredient is a finite computer-assisted proof. Its verifier uses Python 3.10+ and only integer arithmetic for the geometric tests.

```sh
python3 fcc_obstruction.py
```

### 2. The finite check

Scale all positions by √2 for the rest of the proof. Round each directed edge to D. The sum around a triangle is integral and has norm at most 3√2 × 10⁻⁸, so it vanishes. The reversed edge gets the opposite vector. A disk is simply connected, so these vectors integrate to a reference placement p. In a consistent orientation, a star is encoded by a cyclic list s of seven distinct elements of D with consecutive differences in D. Its oriented normals are the cross products of consecutive entries. Each has three coordinates equal to ±1. The star is embedded since the link follows a simple cycle of edges of the cuboctahedron. Only the local stars have to be simple.

At a vertex i let Cᵢ consist of vectors u with N · u ≥ 0 for every one of these normals. Select some edges with nonzero signed integer weights wᵢⱼ. At **each endpoint** form

    Fᵢ = Σⱼ wᵢⱼ (pⱼ − pᵢ).

We call this a lock if the selection is nonempty, Σ |wᵢⱼ| ≤ 1100 counting each edge once, and Fᵢ · u ≥ |u|/3 for every u in Cᵢ. We can take any connected component of the selected edges.

[The verifier](fcc_obstruction.py) checks that the normals at each star span space and admit a vector m with |m| ≤ 2 and N · m ≥ 1 for every N. Thus Cᵢ is pointed with interior. Every extreme ray lies on two independent bounding planes. The code takes both signs of all nonzero crosses of two normals and keeps the feasible ones. These vectors have length at most 3. Strictly positive integer dot products with Fᵢ imply the claimed bound by nonnegative combination and the triangle inequality.

**One wheel.** A wheel consists of the center 0, its neighbors 1 through 7 in cyclic order, the spokes and the seven rim edges. A neighborhood assigns the full star at each of these eight vertices. Forgetting the first entry of a link, 1,680 ordered walks give 240 oriented labels. The code checks that signed coordinate permutations and simultaneous reversal of orientation take every label to one of four fixed representatives. These operations preserve existence of a lock. If the normal convention changes sign, negate every weight.

For each representative, at each rim site start its star with the next rim neighbor, center and previous rim neighbor. Enumerate all possible completions. Across each rim edge the two stars must agree on the tip of its other triangle. The code checks this even at the last edge. No other coincidence of positions is used to identify vertices.

Each line of [fcc_weights.txt](fcc_weights.txt) gives the representative number, seven spoke weights and seven rim weights starting with edge 12 and ending with 71. A zero omits an edge. A bit for a rule survives the intersection of the eight masks exactly when every incident endpoint passes the force test. The 174 rows were found by searching linear programs on subsets of the wheel, rounding candidate weights and retaining rules covering many neighborhoods. The proof only needs the verified inequalities.

| Representative | Neighborhoods | Removed by a lock |
|---|---:|---:|
| 1 | 14,396 | 12,033 |
| 2 | 1,172 | 304 |
| 3 | 39,891 | 25,035 |
| 4 | 27,179 | 12,695 |
| Total | 82,638 | 50,067 |

**Compatibility.** A neighborhood at x must have a possible neighborhood at each neighbor y. The two agree on the four star labels at x, y and the two common neighbors. The function `offers` takes a neighborhood centered at y, moves each possible x to the origin in every representative frame, and records those four labels and the slot of y around x. It also returns the two star labels at the outer tips across the rim edges before and after y. These tips are neighbors of y, so the labels are known. All lookups by position here are *within a single wheel*, where the eight positions are distinct.

For each slot compose the relation between its two tip labels with that of the next slot. The last output must equal the first input. This test is necessary because adjacent slots share a tip as an abstract vertex. It can accept combinations that do not extend. Four simultaneous rounds reduce 32,571 neighborhoods to 3,818, 2,890, 2,544 and 2,516.

**Two wheels.** One further weight vector suffices. Number D lexicographically from 0. Take representative 3, whose directions are (11,10,8,5,2,3,6). At neighbor 7 require directions (5,2,3,6,9,11,10) starting toward the old center. They lead in order to vertices (0,6,8,9,10,11,1). Use

| Edge | 01 | 02 | 03 | 07 | 12 | 23 | 71 | 7–10 | 7–11 | 10–11 | 11–1 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Weight | −1 | −23 | 9 | −6 | 12 | −10 | −2 | 10 | −25 | −11 | 13 |

In this case test the force condition on the actual star labels supplied by the two neighborhoods. If it holds, disallow this particular pairing before composing the tip relations. Five more simultaneous rounds give 2,410, 2,238, 668, 18 and **0**.

To see the radius bound, suppose a radius-12 disk contains no lock with all selected stars present. Every actual neighborhood centered at distance at most 9 from the root survives the single-wheel check, in every representative frame. After round k every actual neighborhood at distance at most 9−k survives, by using its actual neighbors in the previous round. Even the joint check uses only stars at distance at most two from that neighborhood center, hence vertices at distance at most three. This contradicts the empty list at round nine. The result gives a lock inside one or two neighboring wheels with all needed faces within distance three of the first wheel center.

### 3. Why the lock has a uniform exclusion distance

Here is a quantitative form of the [local argument in THREE.md](THREE.md#3-why-the-same-bases-fail-for-exact-edges). Suppose two copies x and y lie within η = 10⁻⁷ of the same reference positions p at every vertex of the selected stars. Assume their images are disjoint and corresponding selected edges have equal lengths. Retain one connected component of the lock. Write dᵢ = yᵢ − xᵢ.

**Consistent side.** On a reference triangle each barycentric function has gradient norm 1/√(3/2) < 1. Affine interpolation of either vertex error therefore has Lipschitz constant at most 3η. Orthogonal projection onto the reference plane has lower Lipschitz bound 1−3η on this parametrization, and the moved triangle is a graph of slope at most 3η/(1−3η) < 4η. Over the common projected interior the two graphs have strict, constant order.

The order agrees across every edge of a selected star. For adjacent oriented unit normals n₁,n₂ project along the unit vector e parallel to their sum. The normals cannot be opposite since the two reference triangles would coincide. Their dot product is at least −1/3, so e · nᵢ ≥ 1/√3. The projected pair is a convex rhombus with common diagonal √2 and altitudes to that diagonal at least 1/√2. Both projected copies still form convex quadrilaterals split along that diagonal. Indeed the four consecutive signed double areas have magnitude at least 1 before perturbation and change by less than 10η. Each copy gives one continuous graph, hence constant order on the common convex interior. At the projected centroid of either x-face the corresponding y-face still covers the point, since the original projected margin is at least √(3/2)/(3√3) and vertex errors are at most η. The order there agrees with projection along its own reference normal. Both directions have positive dot product with the moved y-normal by the slope bound, so both measure the same signed side of its plane. This propagates a single order along the connected stars. Exchange x and y so y is above.

**Vertex estimate.** With n = N/√3 take the point of the x-face a fraction t = 16|dᵢ| from xᵢ toward its centroid. Here 0 < t ≤ 32η. At the same barycentric coordinates the displacement differs from dᵢ by at most 4ηt. In the reference plane both projected points have interior margin at least (1−3η)t√(3/2)/3 > 5|dᵢ| in their respective triangles. Their projected distance is at most 2|dᵢ|. Thus at the projection of the first point we can compare both heights. Using the y-slope bound,

    n · dᵢ ≥ −4ηt − 8η|dᵢ|,     N · dᵢ ≥ −200η|dᵢ|.

Consequently uᵢ = dᵢ + 200η|dᵢ| mᵢ belongs to Cᵢ. Since |Fᵢ| ≤ 1100√2 < 1600,

    Fᵢ · dᵢ ≥ ((1−400η)/3 − 1600 · 400η) |dᵢ| > |dᵢ|/4.

On the other hand the mean of the two copies' edge vectors is orthogonal to dⱼ−dᵢ by equality of squared lengths. That mean differs from the reference edge by at most 2η. Summing by edges gives

    |Σᵢ Fᵢ · dᵢ| ≤ 2η Σᵢⱼ |wᵢⱼ| (|dᵢ|+|dⱼ|) ≤ 2200η Σᵢ |dᵢ|.

This is impossible. The estimate permits arbitrarily different gaps at adjacent vertices.

### 4. Forcing the repetition

The ring sizes in X start with 7,21 and satisfy aₙ₊₁ = 3aₙ − aₙ₋₁. In a ring, aₙ₋₁ sites are apices above old edges with two parents, the rest have one. The next ring contributes one apex per edge and respectively one or two more vertices per site. Thus the radius-r disk has more than 2ʳ vertices. Inside radius n−12 pick roots greedily at pairwise graph distance at least 25, deleting fewer than 7²⁶ candidates per pick by the degree bound. Their radius-12 disks are vertex-disjoint.

For each root choose a witnessed configuration from section 2. Record its wheel center in space to a grid of side 10⁻⁸ in scaled coordinates. Record the oriented star labels in the actual rounded frame for one or two wheels, in deterministic order (start each list at the lexicographically first direction). Mark which of the twelve directions leads to the second center, or mark the single-wheel case. At most 13 · 240¹² codes suffice since the two wheels share four vertices. A matching code transports the same selected edges, positions relative to the wheel center, and incident faces. Even outside vertices need only correspond face by face with consistent adjacency in each selected star. The abstract disks here are copies of the same regular triangulation.

For n = 300 a single frame works. The scaled sheet fits in [−425,425]³ about its initial vertex, so fewer than 10³³ spatial boxes suffice. Since

    2²⁸⁸ > 7²⁶ · 10³³ · 13 · 240¹²,

two codes and boxes agree. Use the first center and the common rounded directions as the reference. Both copies have error at most (√3 + 3√2) × 10⁻⁸ < η, using paths of length at most three. This contradicts section 3 and proves A.

For n = 600 suppose every selected radius-12 disk passes the test in some frame. Use fewer than 10³⁶ spatial boxes and also record each of the nine entries of its orthogonal matrix to a grid of side 10⁻⁹, using at most (3 · 10⁹)⁹ choices. The inequality

    2⁵⁸⁸ > 7²⁶ · 10³⁶ · 13 · 240¹² · (3 · 10⁹)⁹

still forces repetition. The two matrices differ in operator norm by at most 3 × 10⁻⁹. Using the first frame adds at most 9√2 × 10⁻⁹ to the error, still below η. This proves B. ∎

## 5. An unrestricted partial eighth ring

[The new witness](sheets/hinged_8.json) gives **13,266 unit equilateral triangles** in ordinary space. It has 9,830 vertices, 23,095 edges and 3,438 complete seven-triangle stars. The first seven rings are complete. There are 7,379 faces in the eighth, with 2,169 still missing. Of 2,639 gaps between the triangles on old rim edges, 1,813 are now full. The remaining 826 consist of 309 two-triangle gaps and 517 three-triangle gaps.

Run in this directory. The first two require only the Python standard library. The last is a separate numerical check using the viewer.

```sh
python3 patch_exact.py sheets/hinged_8.json
python3 fixed_fans.py sheets/hinged_8.json
node check.mjs sheets/hinged_8.json
```

The exact length and nonintersection proof is [THREE.md §1](THREE.md#1-the-finite-patch), applied to the new data. The right inverse bound is 11,152,913,520,664. The squared length residual before the fixed point argument is below 10⁻⁹⁸. The checker accounts for all 87,986,745 triangle pairs. Of these, 164,770, 52,746 and 16,703 pairs with zero, one and two shared vertices reach the separating-plane tests. The separate viewer reports zero cuts and Euler characteristic one.

**Every remaining two-triangle gap requires moving existing vertices.** This statement is about the certified patch, including every exact solution within its small coordinate boxes. Seventy-two gaps are too wide. At each of the other 237, both ways around intersect old triangles. The checker [fixed_fans.py](fixed_fans.py) uses the same coordinate intervals as the separation check.

To see completeness, translate the common vertex to zero and call the two existing unit directions L,R. Write h = L · R. The missing unit direction must have dot product 1/2 with both. If 1+2h < 0 it cannot exist by Cauchy–Schwarz applied to L+R. Otherwise let

    m = (L+R)/(2(1+h)),     t = L × R.
    The two candidates are m ± t √((1−|m|²)/|t|²).

The checker verifies all necessary denominators are positive. It encloses the expressions by outward rounding on the 10⁻¹⁸ grid with integer square roots. For each candidate it exhibits a segment pq of one triangle crossing the strict interior of another triangle xyz. The signed distances of p,q to the plane of xyz have opposite signs. The three values

    (q−p) · ((a−p) × (b−p))     for (a,b) = (x,y),(y,z),(z,x)

all have the same strict sign. These are proportional to the three barycentric coordinates of the intersection in that plane. The spatial index only suggests blockers. Missing a blocker would leave a case unresolved and fail the check. This proves no such gap can be filled while the old vertices stay fixed. There is no analogous exhaustion here for the three-triangle gaps.

### 6. Continuing the search

If neither endpoint of an old rim edge has a completed outer fan, the apex on that edge is still free to rotate about the edge. [hinges.cpp](hinges.cpp) samples these rotations and pairs them before trying to fill the intervening gap. A three-triangle gap needs one additional circle parameter before the two-candidate formula applies. Once a fan has been filled, the two apices it uses become fixed for subsequent proposals in that batch.

With a positive tolerance the program also tries shortened or tilted proposals and minimizes the sum of squared length errors on the new edges. [hinges.py](hinges.py) then moves the whole sheet using [contact.cpp](contact.cpp). If strain remains, it removes recently proposed fans near the worst errors and retries. The final Newton polish and collision filters guide the search. A new file is written only after the integer certificate succeeds.

The first two batches from the 11,018-face baseline gave 11,631 then 11,772 faces. The successful relaxed passes went through 11,980, 12,354, 12,414, 12,660, 12,850, 12,957, 13,012, 13,106, 13,197 and 13,242 faces. At that point the interval test left only three two-step gaps unresolved. A final pass without moving the old seed coordinates filled all three and six three-step gaps, giving 13,266. The angular sampling on three-step gaps is heuristic. Early experiments used development versions of the driver with different schedules. The saved geometry is the reproducible input to the proof.

To search further, use NumPy, SciPy, a C++17 compiler and a fresh output path. An example biased toward moving existing vertices follows. A run can finish without improvement.

```sh
g++ -std=c++17 -O3 -march=native contact.cpp -o ./contact
g++ -std=c++17 -O3 -march=native -shared -fPIC hinges.cpp -o ./libhinges.so
export OPENBLAS_NUM_THREADS=1
python3 hinges.py ./contact ./libhinges.so sheets/hinged_8.json next.json \
    --tolerance .34 --angles 360 --samples 300 --pairs 1900 --seed 362 --prune .30
```

For a pass like the final one, use `--angles 1 --pairs 1 --samples 10000 --seed 43 --skip-relaxation` with zero tolerance. For the 309 blocked gaps, a useful next experiment is to let the search reopen a neighboring complete fan if doing so releases an apex. Any such trade must be assessed by the net number of certified faces.
