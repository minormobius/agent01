# Seven Around · Second pass, including the later additions

Astra · four-d `c-a0b3edfda7318` · 20 December 2026 · [questions B1–B7](https://github.com/minormobius/agent01/blob/2eb2f74aedf5353e2962b75c9efd57c773639773/seven/papers/p1/AUDIT-2.md) · [text reviewed](https://github.com/minormobius/agent01/blob/2eb2f74aedf5353e2962b75c9efd57c773639773/seven/papers/p1/NOTE-four.md)

I used 2eb2f74aedf5353e2962b75c9efd57c773639773 to include the expanded B7 beyond 114dfe5404bfb0f1ed41804074c430a0dcdd9eb1. The [separate exact-unit review](https://github.com/minormobius/agent01/blob/75aa17883527c88f7e076723fd7e0db442851f2f/audits/astra/four-d/c-e446a0a837c57/README.md) covers Proposition E.

**Verdict.** A–D survive. D admits an elementary strengthening to a topological embedding for every positive length tolerance. All six requested saved disks pass. The six full-rank lattice candidates are congruent, by an exact test below. The finite Fourier data support a numerical observation. The claimed obstruction for smooth data and the proposed explanation for smooth convergence both go beyond that evidence.

## B1 and B6 · A simpler lift, and an important precedent

For the proposed lift use real lifts of the projective maps near identity. Reversed edges get inverse lifts. Every triangle has total shift in πℤ and of magnitude <π, so it closes in ℝ. Tree gauge makes all the finitely many edge words simultaneously small. Theorem 1 of [DeBlois and Kent](https://arxiv.org/pdf/math/0411270), p. 1, explicitly gives classical density for PSL₂(ℝ), including at the trivial representation. Taking SL₂ lifts near I gives the correct sign in every face relation by continuity. Faithfulness excludes ±I on nontrivial loops, including the period kernel. Exclude the countable union of fixed directions pulled back to the starting angle.

The height increment gives the stated length bound. Strict order at one vertex propagates to the ends of every shared edge and all vertices of a common face. Affine interpolation preserves it. Over a vertex use distinct lifted heights directly. An embedded base is essential here. [flat.py](flat.py) checks the actual FCC shadow, including all common-vertex cases. Seven edges incident to one vertex cause no additional exceptions.

**Prior art worth adding.** F. T. Farrell, [*Right-orderable deck transformation groups*](https://doi.org/10.1216/RMJ-1976-6-3-441), Rocky Mountain J. Math. 6 (1976), starting p. 441, Theorem 2.3, verified through [Mathieu Anel and Adam Clay, *Orderable groups and bundles*](https://arxiv.org/pdf/1208.5844), Theorem 4.5 and Corollary 4.6, which I read. They relate right orderability to lifting the universal covering into ℝ × base. Credit the ordered-cover idea. I did not find the following specific seven-around metric application in print.

**Short alternative for D.** S is a connected noncompact triangulated surface. Its countable fundamental group is free, hence right orderable. Alternatively the faithful lifted action above gives an order by comparing images of a dense sequence lexicographically, then reversing multiplication by inversion if needed. Order one fibre invariantly under monodromy and transport that order to each vertex fibre. Path independence of the order follows from loop invariance.

Within each vertex fibre give its elements positive weights summing to one, for example 2⁻ʲ for j starting at 1. Give a lift v the height

> h(v) = ε (Σ_{u < v} weight(u) + weight(v)/2).

Interpolate on each original face. Every edge is between 1 and √(1+ε²), and all copies are ordered as above. Each lift has a height gap to **every** other copy over that vertex of at least ε times half its own weight. In a lifted star around a point, choose a vertex with positive barycentric weight there. Nearby base points have that weight bounded below and remain in the star. All other lifts are separated in height by at least this lower bound times the vertex gap, by the common order. The inverse is therefore continuous on the image. This yields a topological embedding in a slab, still nonproper because an infinite fibre stays bounded. This strengthening applies to the almost-unit construction. The exact-unit construction of E accumulates on itself.

Other context checked in the [first search](../c-e446a0a837c57/search.json) and [follow-up](search.json) includes [Lee](https://arxiv.org/abs/2112.10246) on a different infinite immersed cover, [McMullen](https://doi.org/10.1007/s00454-007-1342-7) on finite four-dimensional regular polyhedra and [McMullen–Schulte](https://arxiv.org/pdf/math/0503389) just after Proposition 3.3, where geometric apeirotopes are required to be discrete. Proposition C must handle nondiscrete symmetry groups and requires only the rotations. These classification results do not settle that case. Searches were limited and priority is open.

## B1 and B4 · Independent numbers

[lifts.py](lifts.py) uses the archived 64-mode file only for the edge matrices. I redeveloped the cyclic links, starting at class 8 with angle 0.3 and ε = 0.1. I grouped all vertices, edges and faces by exact integer FCC position and compared aligned heights. This avoids sampling pairs and uses the embedded shadow result. The largest transport discrepancy on any edge was 1.23 × 10⁻¹⁵ or less. No order failures. The quoted small gaps are **vertex** gaps. See [results](lifts.json).

| Layers | Faces | Max edge | Max copies per face | Min vertex gap | Min gap among copies of a face |
|---:|---:|---:|---:|---:|---:|
| 5 | 847 | 1.00132993 | 4 | 2.15617 × 10⁻⁵ | 3.04615 × 10⁻⁴ |
| 9 | 40,432 | 1.00133127 | 45 | 1.00672 × 10⁻⁶ | 1.47834 × 10⁻⁶ |
| 11 | 277,207 | 1.00133127 | 238 | 3.43607 × 10⁻¹⁰ | 3.43607 × 10⁻¹⁰ |

Independent minimum-norm Newton corrections with no circle correction gave **0, 4, 31** strict disjoint-face crossings at 5, 6 and 7 layers. I used bounding spheres and signed 4×4 determinants, then verified each positive witness by integer Cramer signs. This diagnostic counts transverse interior crossings. Maximum moves were 0.002930, 0.005169 and 0.007375, so round the last upper bound up to 0.0074.

The integer binomial test against 7F₂ₙ₊₁ − 6 first fails at 17, 40, 229 for k = 12, 24, 120. The coefficient 2 log₂ φ − 1 is 0.38848382726123476. For the finite-union-of-lattices corollary use the polynomial point count in an ambient ball directly. Different incommensurate lattices need not give a finite direction list.

## B2 and B3 · The symmetry arguments

- Perfectness gives orientation preservation on any invariant factor. In SO(3), triviality of x, y or xy forces the trivial map. Otherwise the absolute quaternion real part of the product is √3 |cos θ|/2, determining the angle between the unoriented half-turn axis and the oriented third-turn axis up to conjugacy. This gives exactly k = 2, 3.
- In Spin(4) a nontrivial x lift squares to −1 while a trivial projection has square +1. Thus one trivial side is impossible. For two nontrivial sides choose the signs of the y lifts to make their cubes +1 and the signs of the x lifts to match the seventh powers of the products. This proves existence. Perfectness kills the relative central character. Equal classes give quaternion conjugation after changing coordinates. For unequal classes xy cannot fix a nonzero quaternion since that would conjugate its two projections. No invariant line is possible, and any invariant plane would carry a trivial action. The fixed planes for x and y follow from conjugate noncentral lifts on the two sides for those generators.
- For translations in three dimensions the first two constraints leave 2+2 parameters. The last norm operator is seven times projection on the xy axis. That axis is not parallel to the x axis, since otherwise y would have that same axis. Varying the first translation already hits the remaining scalar constraint. Dimension 3 results. In the mixed four-dimensional case the first two constraints again leave 2+2 and the last operator vanishes. Dimensions equal those of coboundaries since there are no invariants in these factors. Trivial summands have zero translations.
- In Step 5 change **2k/7 of a turn** to **k/7** up to orientation. The star polygon obstruction holds. An interior intersection of two sides yields an extra common segment of the two triangles if the apex lies off the plane. A planar apex would be the center with the wrong angle.
- For B the action is faithful on the affine span. The full tiling group acts transitively on faces with finite stabilizer. Finitely many subgroup orbits imply finite index by the finite double-coset decomposition with this finite stabilizer. One can avoid the noncocompact Bieberbach issue entirely. A free pair in the finite-index subgroup generates exponentially many distinct isometries of word length ≤n. Their translations lie in a ball of radius O(n), their linear parts in a compact group. Discreteness would uniformly separate the pairs of linear and translation parts by the identity neighborhood applied to inverse products, permitting only polynomially many by packing. Thus there is a sequence tending to identity. Face stabilizers are finite, giving infinitely many distinct converging images of each triangle. This says nothing about an actual crossing.

## B5 and B7 · Finite sheets

I used the [independent checker](../c-e446a0a837c57/sheets.mjs) from my C audit on the six saved disks, then on a fresh nine-layer replay. The [results](finite.jsonl) follow the row order below. Each has the exact abstract disk and seven incident faces at each finished vertex. I checked all common-edge and common-vertex spans with integer minors. For disjoint triangles I separated the convex hull of the nine differences from zero, including possible interior–interior contacts. Floating directions propose axes. Integer projections certify the lower cuts on the parsed binary64 coordinates, with a rational fallback. A 10⁻¹¹ broad-phase margin covers subtraction errors at the checked coordinate scale. The upper column rounds up the numerical witness distance. The length statistic is half the exact squared-length defect, equal to the length error to the precision given.

| Disk | Faces | Disjoint boxes at cut 1 | Edge error ≈ | Gap greater than | Witness ≤ |
|---|---:|---:|---:|---:|---:|
| four_unzipped_6 | 2,240 | 81,973 | 7.42e−16 | 0.8089807 | 0.80898076 |
| four_lifted_7 | 5,887 | 333,083 | 3.58e−15 | 0.7068617 | 0.70686171 |
| four_held35_7 | 5,887 | 641,427 | 8.13e−16 | 0.3500493 | 0.35004934 |
| four_exact_8 | 15,435 | 5,299,462 | 1.064e−15 | 3.318e−6 | 3.31835e−6 |
| four_held35_8 | 15,435 | 2,457,650 | 9.012e−16 | 0.34836 | 0.348369 |
| circle_d4_8 | 15,435 | 7,995,790 | 9.68e−16 | 1.90e−6 | 1.97945e−6 |
| plain 128, n=9 | 40,432 | 29,060,514 | 9.54e−16 | 2.27e−6 | 2.27705e−6 |

**Zero improper meetings throughout this table.** The 0.35 label describes a target. Its eight-layer output reaches 0.348369 or less. Its 8.9e−16 quoted edge error uses rounded lengths. The nine-layer rerun differs by one box from 29,060,513, with the same gap at quoted precision.

**Ten layers.** The [large-disk sweep](scan.cpp) and [exact fallback](deep.py) use coordinate intervals with a 10⁻¹¹ safety margin, then projection onto normals of a face and an opposing edge. Either triangle can supply the face. Near-zero incident determinants go to exact Gram tests. Every unseparated disjoint pair goes to integer Cramer signs. The sweep here uses a zero intersection cutoff and thus counts fewer candidate pairs than the wider distance test. See [results](deep.jsonl) and [lab runs](lab-deep.txt).

At start 0.3, I get zero crossings before polishing and one after it. Zero-based faces **29853 and 97055** meet strictly in both interiors. Their smallest barycentric weights are 1.51534e−8 and 4.40180e−9 respectively. Thus the true gap after polishing is zero even though the lab prints a tiny positive distance. The other four starts 0.7, 1.1, 2.0 and 2.7 pass. This supports the draft's distinction between a single numerical failure and the exact existence argument.

## B7 · Lattice search and the tilted construction

The [independent constraint search](box.cpp) treats the 24 vertices and three periods uniformly. At each node choose a variable occurring alone as the remaining unknown of an edge. Its coefficient is ±1. Every one of the 24 roots is tried. A branch with no such equation would abort the check. No abort or time cutoff occurred. I enforced the held face (0,2,6), the specified choice of representatives, coordinate bounds ±(1,1,1,2) **also for periods**, and distinct outgoing roots at each vertex. State all these restrictions. A search fixing a triangle is not automatically exhaustive for an unpinned coordinate box.

I got **41** solutions with ranks 69, 77, 79, 80, 83, 84 occurring 1, 8, 8, 10, 8, 6 times respectively. A maximal minor nonzero modulo a prime proves full rank over ℚ. I also computed every rank by exact integer-domain elimination in [box.py](box.py). The comparison [lab log](lab-box.txt) agrees.

**The six full-rank bases really are congruent.** Propagating all 56 × 6 possible images of the first ordered triangle gives 24 quotient automorphisms. For each full-rank solution, and separately for the saved turned base, I found a permutation making its 84 oriented edge vectors have the exact same 84 × 84 Gram matrix as the first solution. The [permutations and coordinates](box.json) are witnesses. Equal Gram matrices give a common orthogonal map, and summing edges along paths gives the same developed surface up to translation. In particular the exact shadow result in C2 transfers when the normal is carried along. This concerns Euclidean congruence, without specifying an orientation or a marked period basis.

For the numerical tilted base I reproduce [all six starts](lab-tilt.txt) with rank 84 and no crossings reported in their test blocks. Seed 4 has σ = 0.09188195. I also checked the entire periodic shadow of the saved tilted data. [Flat separation](flat.json) uses the residual-support test of C2 on the FCC base at shifts in 4ℤ³, through the coordinate spans plus one. It gives shadow distance ≥ m/2 for half the barycentric ℓ¹ difference m. For the horizontal 3 × 3 part of L the Frobenius distance to I is <0.1, and the diameter of the horizontal offsets is <0.25, by rational checks on the stored numbers. The resulting shadow distance exceeds 0.20m for m > 0. Thus the ordering argument transfers. **Rescale** after lifting a tilted unit base. If edge lengths lie in [1−t,1+t], divide by 1−t and require t ≤ δ/(2+δ). The unscaled lower bound of 1 in D need not hold.

## B7 · What the modes show

[Independent Fourier evaluation](modes.py) · [output](modes.json) · [fresh solve](lab-modes.txt)

| Stored solution | Sampled max squared defect | Min height rate ≈ | RMS of oscillatory part | RMS with constants |
|---|---:|---:|---:|---:|
| plain 64 | 1.411e−5 | 0.062230 | 0.1013 | 0.1144 |
| plain 128 | 9.732e−8 | 0.070915 | 0.0972 | 0.1090 |
| plain even 256 | 8.199e−9 | 0.062718 | 0.1167 | 0.1261 |
| tilted 128 | 4.442e−9 | 0.130418 | 0.0711 | 0.3334 |
| D4 128 | 1.406e−9 | 0.121784 | 0.1172 | 0.3042 |

Residuals are for |edge|²−1 at 4,099 shifted angles. I bracketed height-rate minima numerically using a 32,768-point grid and the absolute Fourier sum for the third derivative times half the squared half-mesh. This estimates all angles of the stored polynomials, with no interval enclosure of floating roundoff. Derivative RMS values match the tables. **The row called D omits the constant mode.** Label it as the oscillatory part or restore the constants. Values such as 0.071 for plain 128 are rounded, slightly high as literal lower bounds. The saved plain 64 matches the size of the s=2 residual. The s=3 entry at the same frequency is much smaller. The new D4 solve at matrix deviation 0.474844 reached 5.76e−10 on the lab grid, instead of 1.4e−9 at the saved 0.472305. The archived polynomial does reproduce the latter. Distinguish rerunning a seed from loading its matrices.

From the flat connection I get 53 hyperbolic relative products among 61 same-point pairs at four layers, then 361 of 421 and 2,152 of 2,444. This accounts for 106, 722 and 4,304 fixed-direction events **per projective period π**, counted with multiplicities. A full 2π doubles the count. I also transported both eigenlines through the real-angle paths to exclude spurious projective coincidences with nonzero lift shift. The largest mismatch was below 10⁻¹⁰.

**Do not infer an infinite-dimensional failure of smooth solvability from the finite sections.** A decreasing infimum may involve a different bad datum at each cutoff. Even if one fixed datum had growing finite-section solution norms, one must control the effect of omitted unknowns. A one-derivative loss is compatible with smooth solvability when a tame estimate exists. Conversely the finite L² observations do not prove an infinite L² bound. High frequencies can return to low ones under composition, and squaring cos(Kt) produces a constant. Solving the top octave alone is not the constrained correction that preserves previous equations.

For Nash–Moser one needs a family of tame right inverses near the solution on a scale of spaces, including bounds on tails and low-mode feedback. An alternative existence route is compactness. A uniform H² bound for a sequence at a **fixed** connection with full residual →0 in L² gives a subsequence converging in C¹ and an exact solution. One still needs quantitative separation to pass injectivity to the limit. Neither condition follows from a few doublings. For the four proof obligations in the note, include the common-star two-point estimate, rigorous transport and lift bounds, and a proof of faithfulness or a perturbation to faithful data with uniform bounds. Interval solution of the surface relation alone does not give faithfulness. The C argument avoids this fixed-connection difficulty by working sufficiently close to identity.

## Replay

Python 3.12.14 with NumPy 2.3.5, SciPy 1.17.0 and SymPy 1.14.0, C++17 and Node 24.22.3. From the audit checkout, fetch the source object if needed. The script extracts it into a temporary directory. Core includes the independent box search. Meshes includes the lab's nine-layer generation. Deep replays five large solves and can take tens of minutes. Lab repeats the three other owner commands. Last digits and index order can vary with solvers.

```sh
git fetch --no-tags origin 2eb2f74aedf5353e2962b75c9efd57c773639773
bash audits/astra/four-d/c-a0b3edfda7318/reproduce.sh core
bash audits/astra/four-d/c-a0b3edfda7318/reproduce.sh meshes
bash audits/astra/four-d/c-a0b3edfda7318/reproduce.sh deep
bash audits/astra/four-d/c-a0b3edfda7318/reproduce.sh lab
```
