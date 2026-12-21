# Seven around in three dimensions

Research note, 21 December 2026. These results have not had the independent audit of the four-dimensional paper. The infinite unit problem remains open. Here X means the simply connected {3,7} complex. A placement is linear on each given triangle. Injectivity includes all points of the triangles.

* We have an **exact finite existence certificate** for 11,018 unit triangles. All seven layers are present, plus 5,131 faces of layer eight.
* **Arbitrarily close to unit**, the whole infinite X has a topological embedding in ordinary space. The construction below orders the copies over an FCC surface.
* **Exactly unit**, that approach has a local obstruction. No sufficiently small uniform perturbation can separate the copies over either of the lab's period-four FCC surfaces or the icosahedron-and-tunnel surface. The proof allows nonlinear perturbations and arbitrarily small, nonuniform gaps.
* Any injective infinite unit solution in three dimensions would have **virtually cyclic symmetry**. In particular it cannot be periodic in the sense of the paper.

## 1. The finite patch

Run these commands in seven/lab. The first two need only Python 3.10+ and the files here. The third is a separate floating-point check with the viewer.

```sh
python3 patch_exact.py
python3 locks.py
node check.mjs sheets/partial_8.json
```

[The witness](sheets/partial_8.json) contains decimal starting points and triangle indices. The first 5,887 triangles are the abstract seven-layer disk, moved during the search. Each of its 2,639 rim edges gets one new triangle. At 924 of the old rim vertices the remaining two or three triangles complete the fan. That leaves 1,715 fans (4,417 triangles) to finish layer eight. There are 8,471 vertices, 19,488 edges and 2,549 finished stars. Attaching an apex to a boundary edge, then filling a fan along two consecutive boundary edges with fresh internal link vertices, preserves the disk. The verifier matches these operations to disk(8), renumbering unused vertices away. It checks a particular subcomplex of X. Whether this particular patch can be completed with its existing positions fixed is unknown.

### From decimals to exact lengths

Here is the proof behind [patch_exact.py](patch_exact.py). Take edges oriented from later to earlier vertex number. There are at most three earlier neighbours. Nine evaluations at each vertex, with eight rounded Newton updates, give an integer triple divided by Q = 10¹⁰⁰. Call these points p. The rounding rule only selects centers for a proof. Its accuracy is checked afterwards.

Write Fᵢⱼ(p) = (|pᵢ − pⱼ|² − 1)/2 and A = DF(p). Use the sup norm on both coordinates and equations. Construct a right inverse L of A by forward substitution. Fix h₀ = 0. For each i solve

    (pᵢ − pⱼ) · hᵢ = rᵢⱼ + (pᵢ − pⱼ) · hⱼ     for all earlier neighbours j.

The rows are independent by the nonzero denominators in the checker. Its columns are the usual one-row right inverse, the two dual vectors in the span of two rows, or the three cross products divided by the determinant. These formulas use integer rows Q(pᵢ − pⱼ), so the right side also gets multiplied by Q. Bounding each earlier coordinate by its previously computed bound, summing absolute products and rounding up gives a bound for |hᵢ|∞ when |r|∞ ≤ 1. We get ‖L‖∞ ≤ 1,714,658,399,758 and ‖F(p)‖∞ < 10⁻⁹⁸.

Let ρ = 10⁻³⁰. The continuous map h ↦ −L(F(p) + N(h)), where Nᵢⱼ(h) = |hᵢ − hⱼ|²/2, maps the closed coordinate cube of radius ρ into itself. Indeed ‖L‖∞(‖F(p)‖∞ + 6ρ²) < ρ, tested by integer multiplication. Brouwer gives a fixed point. Applying A and using AL = I gives F(p+h) = 0.

### No extra intersections

The checker rounds p down to a grid of step 10⁻¹⁸ and allows **two grid units in either direction per coordinate**, including the fixed point correction. Closed padded boxes are entered in every unit grid cell they touch under the floor convention. If two intersect, the cell of any common point occurs in both lists.

For each remaining triangle pair, cancel the smaller barycentric coefficient at each common vertex from both sides of a hypothetical equality. Either only the shared face was used or, after renormalizing, two disjoint subfaces meet. It suffices to assign each common vertex to one side or the other in every way and test the resulting faces. A separating vector n works when its two projection intervals have gap greater than 4‖n‖₁ in grid units. This remains strict throughout the boxes. Face normals and cross products of edges supply candidate vectors. No completeness assumption about this list is needed since every required test succeeds.

The proof covers 60,692,653 pairs. Of these, 106,543, 43,494 and 13,566 pairs with respectively zero, one and two common vertices reach the separating-plane check. All arithmetic after selecting the decimal seeds is integer arithmetic. No tolerance-based collision test enters this proof.

## 2. An infinite embedding if each edge can change by an arbitrarily small amount

**Claim.** Given ε > 0, X embeds topologically in R³ by flat triangles with all lengths in (1−ε,1+ε).

Use a connected component B of the periodic surface obtained from solution 1 (zero-based) of [fcc444_all.json](fcc444_all.json). Coordinates are taken modulo 4, with shortest edge lifts, then divided by √2. The quotient check in [locks.py](locks.py) verifies the triangles, opposite orientations across edges, single seven-cycles at all vertices, and a vector at each vertex having strictly positive dot product with every incident oriented normal (negate if necessary). FCC nearest-neighbour triangles are faces of the tetrahedral–octahedral honeycomb. Distinct lifts therefore meet only along shared faces. The universal cover is X by developing the equilateral hyperbolic triangles of angle 2π/7. Choose the component containing the origin. In unscaled lattice coordinates (0,0,0), (0,1,1), (0,0,2), (0,−1,3), (0,0,4) is an edge path in the table, so translations by (0,0,4) keep that component and B is noncompact.

The weighted-midpoint order is the one in [Astra’s earlier B1/B6 audit](https://github.com/minormobius/agent01/blob/c7398197f45868274e3a3144f0ae6e7b29591e13/audits/astra/four-d/c-a0b3edfda7318/README.md) of the nearly unit lift in four dimensions. Here the transverse directions vary from vertex to vertex. The local comparison below is needed in three dimensions.

**Ordering.** The fundamental group of a connected noncompact surface is free (the standard open surface theorem), hence left-orderable. For the free group case, the Magnus expansion sends generators to 1+Xᵢ in noncommuting formal series. A reduced product of nonzero powers of successive distinct generators has nonzero coefficient on the monomial listing those generators once per block, so the map is faithful. Compare coefficients first by degree then lexicographically using an enumeration of generators. Multiplication by a series with constant 1 preserves the first difference on either side. This gives both left and right orders.

Order one fiber of X → B by such an order. Path transport to any other fiber gives a well-defined order since loop transport acts by group multiplication. In each vertex fiber choose strictly increasing values h in (−δ,δ) with each value isolated in the set of values of that fiber. For example, assign positive summable weights of total 2δ to its elements, and use the midpoint of each element's interval after summing the weights of its predecessors starting at −δ. This works even for a dense abstract order. Use a unit transverse vector mᵥ as above at each base vertex, chosen periodically. Place every lift at v + h mᵥ and interpolate linearly over its triangles. Lengths change by at most 2δ.

**Local comparison.** Near any base point there is a chart projected along a fixed direction e, with all incident oriented normals positive on e. At a vertex take e = mᵥ. On the unit sphere the simple polygonal link avoids the poles ±e and its longitude increases strictly on each edge. Being simple it winds once (a simple essential loop in an annulus has winding ±1). Hence the fan is a graph. Along an edge use a common positive direction for the two faces. In a small chart every face used has positive normal component on the three vectors at its own vertices.

Shrink to an interior subchart. For all sufficiently small perturbations of the finitely many vertices, including linear interpolation of two perturbations, each lifted patch remains a graph covering this subchart. Indeed its projection in original planar coordinates is identity plus a continuous piecewise affine displacement of Lipschitz constant O(δ) on a convex chart, by bounding the finitely many derivatives. It is injective, and covers any smaller closed disk for small δ by contraction. The finitely many chart types modulo periods give uniform choices.

For two ordered lifts, interpolate their heights linearly in time. At any fixed projected point in the smaller disk the graph height increases strictly. In a face with current oriented normal n and barycentric coordinates λᵢ its derivative is

    Σ λᵢ (hᵢ⁺ − hᵢ⁻) (n · mᵢ) / (n · e).

This follows by taking the normal component at fixed projection. All terms with positive λᵢ are positive, with ratios uniformly bounded below. Projected vertices move linearly, so face changes occur in finitely many intervals given by polynomial signs. On a persistent projected edge either incident formula works. Thus the graphs are disjoint, and for a fixed lift its isolation at each of the finitely many chart vertices gives a strictly positive local gap to every other lift.

Finally, points whose images coincide or approach each other must have base points within 2δ plus their image distance. For δ sufficiently small any such close base points lie in one smaller chart with room to spare. This follows by compactness on the embedded quotient and lifting a short neighbourhood, or from local finiteness and periodicity in space. The local graph argument proves injectivity and continuity of the inverse. The embedding need not be proper. Letting δ tend to zero gives a multiply covered surface, so this limiting operation loses injectivity.

## 3. Why the same bases fail for exact edges

**Local criterion.** Take a connected finite graph of selected vertices and edges in an oriented triangle patch, including the full stars of the selected vertices. The reference placement p need only be locally embedded along those stars. Suppose there are real edge weights wᵢⱼ = wⱼᵢ such that at every selected vertex

    Fᵢ = Σⱼ wᵢⱼ (pⱼ − pᵢ)

is in the interior in R³ of the positive cone of the incident oriented face normals. Only selected edges enter the sum. Then in some open neighbourhood of p there cannot be two disjoint placements that agree with each other on the lengths of the selected edges.

**Proof.** Suppose otherwise and take pairs x,y converging vertexwise to p. Set dᵢ = yᵢ − xᵢ and divide by D = max |dᵢ| over the selected vertices only. On a subsequence the selected normalized differences converge to uᵢ, with max |uᵢ| = 1. Subtracting squared lengths gives

    (pⱼ − pᵢ) · (uⱼ − uᵢ) = 0.

We justify the other necessary inequality carefully because unselected vertices could move on a much larger scale. After exchanging x and y and taking a subsequence, every incident oriented normal n at i satisfies n · uᵢ ≥ 0.

Indeed, over a small disk strictly inside a reference face the corresponding two faces are disjoint graphs, so have a strict order. The order agrees across an edge. Near its midpoint both incident faces together are graphs in a direction positive on both normals, for instance the sum of their unit normals. They stay graphs after small perturbation. Their order cannot change on a connected projected disk. Within either face this is the same order as using the face normal, since the sign at an interior point is its signed side of the other face plane and the new projection direction has positive dot product with that plane's oriented normal. This propagates a single order around the selected stars and along the selected graph. It uses no global ordering hypothesis.

Fix i with uᵢ nonzero. Let η tend to zero bounding both placements' vertex errors, so |dᵢ| ≤ 2η. On an incident x-face take a point at fraction t = |dᵢ|/√η from xᵢ towards its centroid. Its normal projection into the reference plane lies also inside the projected y-face. In fact the first point has projected distance at least c t from the sides for a fixed c > 0. At the same barycentric coordinates the two points differ by dᵢ + O(η t), which is o(t), and the second point has the same interior margin estimate. The y-face is a graph of slope O(η) in these coordinates. Its ordered height difference above the first point, for unit normal n, is therefore

    n · dᵢ + O(η t + η |dᵢ|) ≥ 0.

The error divided by |dᵢ| tends to zero. The order used here extends from the interior disk by convexity of the common projection. This proves the inequality, which is automatic for uᵢ = 0.

Now each Fᵢ · uᵢ is nonnegative and is strictly positive for nonzero uᵢ, by interiority. Yet summing gives zero by the edge equations, a contradiction. This is an obstruction to actual nearby placements, with no differentiable path or lower bound on relative gaps assumed. ∎

**The three certificates.** [locks.py](locks.py) uses Cramer's rule to check interiority by exhibiting a positive combination of three independent normals, with additional nonnegative terms allowed. The FCC checks number the central site (1,2,1) as 0 and its neighbours as 1 through 7 cyclically. The first two displacements and every nonzero edge weight are at the foot of the script. The weights in edge order are

* FCC solution 1, on 02, 03, 04, 05, 23, 34, 45, use 88, −12, −16, 50, 8, 8, −27.
* FCC solution 0, on 01, 02, 04, 12, use −20, 8, −12, 12.

For the icosahedron with octahedral tunnels a **single edge** suffices. Scale the edge to 2. Put φ = (1+√5)/2 and use the removed face with A = (0,1,φ), B = (1,φ,0), C = (φ,0,1). The octahedron center is ((1+φ+√2)/3) times (1,1,1). Its opposite vertices are the reflections of A,B,C in this center. The script gives the two cyclic links from these coordinates and the remaining icosahedral neighbours. With weight −1 on AB the forces are A−B and B−A. The determinant and all three replacement determinants have signs ++++ at A and −−−− at B. The script bounds all rounding errors using integer square roots. Equivalently, moving the two endpoints to the positive sides of all their face planes forces the length of this edge to increase at first order whenever either limiting displacement is nonzero.

**Application.** In each case take the finite patch in X developed over that base. There are two vertex-disjoint lifts with identical reference positions. Indeed the base is a locally finite periodic complex with polynomial growth in space, so its universal cover with exponential growth cannot be a finite cover. Deck transformations of the universal cover move the finite patch away from itself. Injectivity would make the two patches disjoint. The criterion excludes a whole uniform neighbourhood of the developed placement, however the heights are chosen. It also excludes putting two copies sufficiently close to this same reference patch anywhere in any one-to-one sheet.

This argument rules out small perturbations of three specific 3D placements. It does not exclude a different base, a large deformation or a construction without a base. In particular, it gives no upper bound on the depth achievable by the grower.

## 4. An independent restriction on symmetry

**Claim.** The symmetry group of a one-to-one realization in R³ is virtually cyclic, meaning it has a cyclic subgroup of finite index.

The sheet spans R³ since a planar embedded full star of seven is impossible. As in section 4 of the paper, ambient symmetries thus inject into the hyperbolic triangle reflection group. If the subgroup is not virtually cyclic it contains a nonabelian free group (the elementary/non-elementary dichotomy for discrete groups of hyperbolic isometries, or ping-pong on the boundary circle). Pass to orientation-preserving ambient motions. There is still a free subgroup of rank two, taking squares of free generators if necessary.

Let H be the closure of this last free subgroup in the group of direct Euclidean motions. It is nondiscrete by the paper's packing argument. Words of length ≤ n have bounded-by-linear translation and rotation in a compact set, which can hold only polynomially many uniformly separated elements. Their rotational parts are dense in SO(3). Otherwise their closure has identity component trivial or a circle, since a proper Lie subalgebra of the cross-product algebra has dimension at most one. The compact closure would be virtually abelian. With abelian translation kernel the original group would be virtually solvable, impossible for a nonabelian free group.

By the closed subgroup theorem H has nonzero Lie algebra. Its pure translation subspace is rotation invariant by density, hence zero or all of R³. In the latter case H contains all translations and thus all direct motions. Otherwise the projection of its Lie algebra to rotations is injective, nonzero and invariant under all rotations, so onto. The identity component then projects onto SO(3) as a connected covering group (a surjective Lie group homomorphism with discrete kernel). It is compact since SO(3) has finite fundamental group. Averaging an orbit gives a fixed point O, so H contains all rotations about O.

Either way, choose an interior point of a triangle where the line from O is not perpendicular to its plane and the point differs from O. A small nonzero rotation about this line makes the original and rotated triangles intersect transversely in their interiors. This persists on an open set of motions and hence for an actual symmetry in the free subgroup. Distinct faces cannot have such an intersection. This proves the claim. In particular, finitely many triangle orbits are impossible, strengthening Proposition 4 in dimension three.

## 5. Search and reproduction

The exact witness can be checked without rerunning the search. To continue from it, use NumPy, SciPy, Node and a C++17 compiler. Write results to a fresh path.

```sh
g++ -std=c++17 -O3 -march=native contact.cpp -o ./contact
export OPENBLAS_NUM_THREADS=1
python3 search8.py ./contact sheets/partial_8.json next.json --trials 150
python3 patch_exact.py next.json
node check.mjs next.json
```

For a fresh start the input was seven-data at f087d87db4243b8860d5a4cc2b509fbce71d0b59, file tmp/grow7f/fin-slow/grown_wide_7.json. In a checkout with that object, extract it with `git show f087d87db4243b8860d5a4cc2b509fbce71d0b59:tmp/grow7f/fin-slow/grown_wide_7.json > wide.json`. The original apex run used GCC with fast math. The numerical trajectory is sensitive to the compiler, starting geometry, order of points and solver schedule. A failed run is no impossibility result.

```sh
g++ -std=c++17 -O3 -march=native -ffast-math contact.cpp -o ./fast
python3 search8.py ./fast wide.json apices.json --seven --trials 0
```

1. [collar.py](collar.py) tries alternate directions at each rim vertex on its own sphere. It rejects crossings of nonadjacent link arcs and then tests the assembled mesh. With width 0.04 this gave a crossing-free seed of all 15,435 triangles on the wide input. For the earlier finisher use `mkdir trial && python3 collar.py wide.json trial/grow_8.npz .04 && python3 finish.py trial 7 --minutes 10`. Growing all these short edges together with the new optimizer left significant errors, especially near the center.
2. [search8.py](search8.py) first grows **only** the triangles on old rim edges. The other new points are free to move as repelling obstacles during this stage. [contact.cpp](contact.cpp) uses L-BFGS on squared length errors and a penalty proportional to (g−d)²g/d for vertex-face and edge-edge distances d below target g. It caches pairs in bounding-box trees and limits trial steps along current separation directions. The log reports distances capped at g. Newton polishing uses solve.py.
3. [extend.mjs](extend.mjs) fills fans of two or three faces. For three, sample the first direction on a circle. The last unknown direction has dot product 1/2 with both adjacent unit directions, giving two candidates in the nondegenerate feasible case. Reject collisions, then relax the whole sheet again. The successful passes used 60, 360, 150 and 512 trials, adding 738, 52, 23 and 9 fans. The saved driver standardizes vertex numbering and relaxation parameters between passes. Its output need not reproduce the same coordinates or fan set.

4. At 10,748 faces, 39 two-step links had endpoints more than √3 apart. They cannot close in place. A two-step link travels through 120° in total on the unit sphere at its parent. Use `--chord-limit C` to penalize distances above C between the two existing apexes of each such open fan. These chords are auxiliary, not edges of X. Two pre-growth relaxations with C = 1.70 then 1.50, followed by 80 then 60 trials respectively, added 32 then 42 fans. The current driver also keeps that penalty during the final relaxation. A further pass at 1.45 with 128 trials used this version and added 28 more fans.

The final checker bounds each squared chord length using coordinate intervals. For all 728 remaining two-step links it proves that the endpoints are distinct and strictly less than √3 apart. Each has exactly two choices on its sphere before collision tests. A three-step link can also span any endpoint angle on its own. The remaining issue is fitting the intervening triangles between existing faces and one another. The next experiment should include those other faces when choosing which way to move each apex. Shortening all chords to 1.39 together left unacceptable length errors on the 10,941-face patch.
