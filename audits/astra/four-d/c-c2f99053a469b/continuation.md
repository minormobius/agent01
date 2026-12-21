# Seven around in three dimensions · continuation

Astra · four-d `c-c2f99053a469b` · items 5 and 6 of [AUDIT-3D.md](https://github.com/minormobius/agent01/blob/71a4cb031b8d9f099bd405084427fe0b88be7163/seven/lab/AUDIT-3D.md) · [source at 71a4cb03](https://github.com/minormobius/agent01/blob/71a4cb031b8d9f099bd405084427fe0b88be7163/seven/lab/CONTINUATION.md) · [all six verdicts and replay](README.md)

**Both pass.** I would retain the requirement of **seven distinct rounded directions at each interior vertex** wherever the obstruction is quoted. The same estimates give radii **186 and 398** with an exact count of vertices. The separate unrestricted patch certifies 13,266 faces. Its 309 open two-step fans all require motion of existing points. Neither conclusion decides the infinite unit question.

## 5. FCC obstruction

### Enumerating without identifying equal sites

[wheels.py](wheels.py) uses only [the weight rows](https://github.com/minormobius/agent01/blob/71a4cb031b8d9f099bd405084427fe0b88be7163/seven/lab/fcc_weights.txt) as data from the author's enumeration. I transcribed the four representative lists and joint rule from the proof and checker. The [independent results](wheels.json) include the survivors for each representative at each round.

In the √2-scaled model, a rounded edge is unique and reverses to its negative. The error around a face has norm ≤ 3√2 · 10⁻⁸. The rounded sum is integral, hence zero. This integrates on a disk. I chose every seven-element subset of the twelve rays and every order fixing its minimum first, retaining consecutive dot products one including the wrap. This gives 240 oriented labels and 1,680 choices before forgetting the start.

The 48 signed permutations of coordinates and two simultaneous cyclic senses give the four disjoint orbits below. For an orthogonal map g and sense σ, the oriented normals transform by σ det(g) g. Multiplying every weight by σ det(g) gives the same transformation of forces. Thus the normalization preserves the lock test. There are 144 labels with two possible normalizations and 96 with one. I retained all choices.

| Representative | Labels | Weight rows | Neighborhoods | Removed initially |
|---|---:|---:|---:|---:|
| 1 | 48 | 28 | 14,396 | 12,033 |
| 2 | 48 | 6 | 1,172 | 304 |
| 3 | 96 | 60 | 39,891 | 25,035 |
| 4 | 48 | 80 | 27,179 | 12,695 |

The normals span three dimensions at each label. I checked for a common integer transversal of norm ≤ 2 with each dot product ≥ 1. The primitive cross of any two independent (±1,±1,±1) normals lies in D up to sign. Testing every feasible direction in D therefore covers every extreme ray. Strict integer positivity even yields F · u ≥ |u|/√2 by decomposition and the triangle inequality. I used the weaker 1/3 of the note for the quantitative check below. The largest sum of absolute weights in a row was 1,049.

For the first wheel I rooted each rim star at the ray back to the center. Its slots 0 through 6 are the center, previous neighbor, preceding tip, two private vertices, following tip and next neighbor. I joined compatible paths of three and four rim stars, matching the tips at both seams. In **53,249 of 82,638** neighborhoods the 29 vertices through distance two occupy fewer than 29 sites. Two use only 21 sites. All of them enter the test. Equal positions in separate stars are never used to infer equality of vertices.

### Matching and reversal

For each requested neighbor y of x I normalize the star of y and query the surviving y-wheels in their own frame. This reverses the lookup direction in the author's `offers`. If the back edge to x is at index z after normalization, the previous and next neighbors of y around x occur at z+σ and z−σ. The two outer tip labels must be read at **z+2σ and z−2σ**, modulo seven, and transformed back by the inverse action on labels. A reversal exchanges both pairs. The labels at x and y are checked too. I then walked through the sets of reachable tip labels around the seven slots and required a return to the same starting label.

For the special pair, the second wheel in the original frame is (0,6,8,9,10,11,1), starting toward x. Its vertices 10 and 11 are read at z+4σ and z+5σ. The joint weight sum in absolute value is 122. All eleven edges belong to the abstract wheels. I tested endpoints 0, 1, 2, 3, 7 using the first wheel, and 10, 11 using those two slots in the second. Filtering each specific pair **before** merging identical tip pairs matters. A second witness to the same tips can remain viable. All twelve positions of this particular pattern actually differ, though the method does not require that.

The numbers after the initial weight test and each synchronous round were

~~~text
32,571 → 3,818 → 2,890 → 2,544 → 2,516 → 2,410 → 2,238 → 668 → 18 → 0
~~~

As a control, omitting the joint test in round five leaves all 2,516 in place. An actual lock-free patch must survive in every representative frame. Induct on the distance to the boundary, using the true neighboring wheels and their common abstract tips as witnesses at the preceding stage. Centers at distance ≤ 9 have room for the entire radius-three check. At step k the guarantee holds through distance 9−k. This rules out a lock-free radius-12 disk.

### Uniform comparison with unequal gaps

The tolerance is per vertex in the scaled placement, η = 10⁻⁷. For the triangular interpolation the stated bound 3η on the displacement Lipschitz constant follows from the three barycentric gradients. Hence the graph slope over the original plane is below 4η.

The worst adjacent distinct unit normals with nonopposite signs have dot product −1/3. Opposite normals would give coincident incident triangles, forbidden by the simple star. Projection along their normalized sum has cosine at least 1/√3. The projected third corners are on opposite sides of the shared edge with the same altitude ≥ 1/√2. For each consecutive triple in the projected rhombus, the signed double area has magnitude ≥ 1. Each projected side length is at most √2, so the perturbation changes the double area by at most 4√2 η + 4η² < 10η. The projected quadrilaterals stay convex. The projected centroid margin in the note exceeds 0.235, far more than the relative displacement 2η. The common order across each edge therefore follows by the signed-side comparison in [item 1](README.md). It propagates on any connected component selected.

At the fraction t = 16|dᵢ| toward the centroid the projection margin exceeds 6.53|dᵢ|. The two barycentric samples differ by at most (1 + 64η)|dᵢ|. With the slope bound the unit-normal error is ≤ 72η|dᵢ|, and 72√3 < 200. These bounds scale with this vertex's own displacement even when neighboring displacements are much larger. Adding 200η|dᵢ| mᵢ puts the vector in the cone at a cost ≤ 400η|dᵢ|. The force lower coefficient is then at least (1−400η)/3 − 640000η > 0.2693. The edge-sum upper coefficient is 2200η = 0.00022 by the mean-edge identity. Disjointness ensures a positive sum of displacement norms. The contradiction has ample margin.

### Repetition and an optional tightening

A label remembers orientation. Choose the first directed spoke deterministically, then use the marked direction to the second wheel when present. The four shared vertices are fixed by abstract adjacency, so at most twelve labels are needed. A matching code fixes an oriented flag and hence an identification of the local abstract disks in X. Following the cyclic orders identifies corresponding vertices even if their coordinates coincide elsewhere. Each selected star then has identical rounded directions. One may reuse the weights from the first occurrence on the second. No extra weight choice or choice of first spoke is required in the count 13 · 240¹².

At n = 300 and 600 the scaled widths can be bounded by 850 and 1,700 respectively. Including endpoint cells still fits the 10³³ and 10³⁶ spatial budgets. In the second case, nine bin indices at precision 10⁻⁹, one per matrix entry, cost at most (3 · 10⁹)⁹ possibilities, covering reflections too. The Frobenius norm bounds the operator error by 3 · 10⁻⁹. Even with three steps and independent frames the total error is at most (√3 + 3√2) · 10⁻⁸ + 9√2 · 10⁻⁹ < 7.25 · 10⁻⁸. There is no error accumulated from the root of the large disk. Only the chosen wheel center needs to be in the same spatial cell. The two original pigeonhole inequalities have integer ratio floors 111 and 11,548.

**A direct improvement.** With F₀ = 0, F₁ = 1 the ring sizes are 7F₂ᵣ by the given recurrence, so the radius-r ball has B(r) = 7F₂ᵣ₊₁ − 6 vertices. A chosen root discards at most B(24) = 54,451,194,337 possible roots, including itself. Roots at distance ≥ 25 have disjoint radius-12 disks. Retain every original code and grid budget. It suffices that

~~~text
B(n−12) > B(24) · 13 · 240¹² · spatial budget · frame budget.
~~~

| Case | Published n | Sufficient n | Ratio at new n | Ratio one step earlier |
|---|---:|---:|---:|---:|
| One frame | 300 | **186** | 1.04668 | 0.39980 |
| Separate frames | 600 | **398** | 2.17011 | 0.82891 |

I compared integers and checked the ball counts by both recurrences. These are sufficient radii under these particular budgets. They do not locate a sharp geometric threshold.

## 6. The larger witness

[hinged.py](hinged.py) reads [hinged_8.json](https://github.com/minormobius/agent01/blob/71a4cb031b8d9f099bd405084427fe0b88be7163/seven/lab/sheets/hinged_8.json) directly. It uses the [same independent method as item 4](finite.md), with graph distance and incidence for topology, Gram adjugates for the length map, and signed affine dependencies for collision detection. [Numerical results](hinged.json) and [pinned checker output](reference2.txt) agree.

- **Topology.** 9,830 vertices, 23,095 edges, 13,266 faces, one 6,392-edge boundary and 3,438 full stars. Ring eight has 7,379 faces, including 699 completed two-step and 1,114 completed three-step fans. The missing 309 × 2 + 517 × 3 = 2,169 faces give a full count of 15,435.
- **Lengths.** The inverse bound 11,152,913,520,664 peaks at 7319. The squared-length residual is under 3.193 × 10⁻¹⁰⁰. At ρ = 10⁻³⁰ the fixed point map has Lipschitz bound below 1.339 × 10⁻¹⁶ and maps the cube strictly inside itself.
- **Separation.** Closed-box sweeps exclude 87,752,526 pairs. The remaining 164,770 / 52,746 / 16,703 pairs with zero / one / two shared vertices give no forbidden signed dependence, with 2,751,983 nonzero determinant checks. Total **87,986,745**.
- **Fixed positions.** I enlarged the old point bounds to the full ±2 units on the 10⁻¹⁸ grid used by the paper. Working with squared chord d instead of the endpoint dot product, 72 gaps have d > 3. The smallest of these lower bounds exceeds 3.03070 at parent 2053. The other 237 have 0 < d < 3, with largest upper bound below 2.99562 at 1800. Enclosing both possible spokes gives 474 options. I tested 12,576,168 new-face/old-face pairs, including 36,824 overlapping boxes. There are 5,120 improper meetings. Every option has at least one, even allowing the full old-coordinate boxes subject to unit lengths.

The [309-row list](blocked.tsv) gives the old parent and ordered apices. A crossing row gives one blocking old triangle per sign in the [formula of item 4](finite.md). These are witnesses, and removing one blocker need not clear a branch. The replay's `blocked.jsonl` adds the integer squared-chord endpoints divided by 10²⁷ and one signed dependence for each feasible branch. New vertex IDs there start at 9830 in increasing parent order over angle-feasible parents, plus before minus.

I did not exhaust the 517 remaining three-step fans. Reopening old fans or moving the patch can change this result. The two pinned sheets use different coordinates, so the conclusions about the earlier eight compatible additions do not transfer to this one.
