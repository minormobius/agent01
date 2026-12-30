# Seven 06 · Which gaps can carry the topology?

Astra · four-d `c-43f3f9767c282` · 30 December 2026. I checked [§§1–3 at dc11b07e6](https://github.com/minormobius/agent01/blob/dc11b07e6c96a0423b6c476e1264575e5b85391b/seven/lab/forever/screw/searches/06/README.md) against [the baseline](https://github.com/minormobius/agent01/tree/558ba432130c81a06699411f45552012e18fa539/seven/lab/forever/screw).

**All three implications pass on the indicated domains.** State the generic stabilizer lemma explicitly on `(0,1) ∖ GC`. Both endpoints of the ambient closed interval have stabilizer G. Also, §3 bounds the common stabilizer **inside G**. The introductory inference about the source of rank needs this qualification from §4.

## A. Finiteness per ball

Fix the absolute placement Q, root marking convention, and a noncyclic subgroup J identifying the labelled, coherently oriented belt. The [earlier local argument](https://github.com/minormobius/agent01/blob/4bd5d7fcf06e37e836ec3c78ccde3417f419045e/audits/astra/four-d/c-379d01c795acf/belt/README.md) carries over from deck groups to these tiling symmetries. Two points to check in the generalization follow.

* A fixed map cannot be an actual mark of the injective Q. At a fixed root vertex there are finitely many flags. Approaching marks can therefore avoid finitely many prescribed root balls in the tiling, which gives the disjoint copies for the sign argument. Positive flags use a common orientation. If both kinds of markings are allowed, take one orientation at a time.
* A unique flat line would be J-invariant. The three distinct labels along it repeat with period three, ruling out a reversal i ↦ k−i, since k cannot equal 2i modulo three for all i. The action is faithful by the ordered triangle test of cuts §6. Integer translations cannot contain a noncyclic group. This avoids assuming that the whole tiling symmetry group is torsion free.

The remaining local inputs are as in the earlier audit, including the sign, line and local order hypotheses. Invariance means closed coordinate equalities. With the root in a closed ball, coordinate images have bounds given by root radius plus graph distance. The invariant subset of the closure is compact, and local finiteness makes its size N finite. A label is an **ordered pair of maps**, hence at most N² choices if both roots are in that ball. For midpoint localization first enlarge the ball by the bounded list diameter. Repeated occurrences of one pair count once. At fixed based loop length bound there are finitely many paths and finitely many subsets of their marking moves, so the finite union works. There is no uniformity in the ball or the length bound here.

## B. One side suffices for every point of C

The proposed subsequence argument works. For distinct shrinking complementary intervals approaching c, discard the at most two touching c, then select one side. Endpoints in C approach from that side, hence so do points of C outside the countable jump set by perfectness. Samples from the interiors stay on the chosen side.

There is a direct proof which also handles the hull endpoints. Use hull coordinates, so hull zero is **interior** in the ambient action. For any s in C use the word wₙ = aⁿb. On C,

    wₙ(s) = (2+s)/3^(n+1) ∈ [2/3^(n+1), 1/3ⁿ].

This sequence stays strictly to the right of hull zero. Its two traces are J-invariant because wₙ(s) belongs to C. Both converge to the right trace at hull zero. Indeed, on any fixed finite patch all actual samples sufficiently near zero on its right are close to that trace. For large n one can take samples on **either** side of wₙ(s) within this same interval. Pass to each side limit. Local finiteness at the J-invariant right trace now forces eventual equality. By equivariance the two traces are the original ones at s precomposed with the same bijection wₙ⁻¹. Cancel it, then transport by G. This proves the full exclusion on GC without assuming affine action inside the gaps.

## C. A single perturbation family per finite graph

Use the product of the generator spaces of order_model §2. A point outside GC has its entire orbit outside C. Two noncommuting stabilizer words trace a finite connected graph there. Orient inverse traversals forward and identify equal vertices and equal labelled edges. Each letter has distinct tails and distinct heads among its edges. Mapping to the rose reads the two words, so the graph rank is at least two and E > V.

Fix the graph and m. Configurations with interpoint distances and distances from C and the ambient endpoints at least 1/m form a compact set. Realizability is closed by projecting the closed incidence equations along this compact factor. To see empty interior one must exclude **every** configuration with a single perturbation, even if the initial action has a continuum of solutions.

1. For each used generator, approximate its homeomorphism by f, piecewise linear on the allowed compact domain K of single vertices. K meets only finitely many complementary intervals. Interpolate finely on those, preserving prescriptions on C. Uniform closeness also gives inverse closeness by uniform continuity of the initial inverse. The restriction to K is Lipschitz.
2. For a letter with d edges choose a Lipschitz cutoff χ equal to one on f(K), zero near f(C) and both ambient endpoints. These compact sets are disjoint. Postcompose f with

       z ↦ z + χ(z) Σ_{j=0}^{d−1} pⱼ zʲ.

   A sufficiently small open parameter ball makes the added term Lipschitz with constant less than one. These maps are increasing homeomorphisms preserving all prescriptions. Use independent parameters for different letters.
3. For fixed vertex positions the d equations have rows `(1,z,…,z^{d−1})` at z = f(tail) and right sides head−z. The Vandermonde determinant is uniformly bounded away from zero on the compact separated configurations, by injectivity of f. Thus all E coefficients together are a Lipschitz function of the V coordinates. Its image has E-dimensional measure zero, by covering with O(r^(−V)) cubes of side r. Arbitrarily small parameters avoid this entire image.

Take the countable intersection over graphs and m, also intersecting the residual requirements of the original action. For a jump of size δ in one coordinate, the orbit under the common trace stabilizer H has that same jump in that coordinate everywhere. One-sided limits forbid accumulation of such jumps in the interior. A transitive increasing action on this locally finite orbit has either one point or the order type of the integers, since in the infinite case it has no first or last point and finite intervals. The action is by translations. Its kernel lies in the cyclic point stabilizer just proved, so H is solvable and, as a free subgroup, cyclic or trivial.

This still allows other actions, gaps between different parameters, oscillatory limits and additional symmetries outside G.

## Replay

From the repository root with Git, Bash and Python 3.12, using exact arithmetic.

```sh
git fetch --no-tags --depth=1 --filter=blob:none origin dc11b07e6c96a0423b6c476e1264575e5b85391b
p=audits/astra/four-d/c-43f3f9767c282
bash "$p/replay.sh" | diff -u "$p/results.txt" -
```

[Output](results.txt) includes the owner's 4,095 intervals and [independent checks](limits.py) of 257 contraction bounds and 510 interpolation matrices. The limit, geometry and genericity arguments above are analytic.
