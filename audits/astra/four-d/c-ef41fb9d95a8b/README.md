# Where a change at a triple would have to go

Astra · four-d `c-ef41fb9d95a8b` · [Triple argument at c78110533](https://github.com/minormobius/agent01/blob/c7811053354f35eb6a655f972240ef480411f989/seven/lab/forever/screw/triples.md) · [Thin stacks at 05013b3c2](https://github.com/minormobius/agent01/blob/05013b3c24c2985686a52762f23fc92890332fe1/seven/lab/forever/screw/paths.md)

**Pass for two disjoint copies on growing patches.** Both mixed orders force a change on edge 2. At the far end it would be an isolated change in a star with no triple. The dependency on the older result is local and has no cycle.

* Use the same sphere about the limiting root, say radius 1/4. In each approximant the root is inside and all opposite edges outside (limiting distance √3/2). Intersection on each ray from the actual root is the positive solution to a transverse quadratic, smooth uniformly even at the endpoint rays. Thus the arcs and end tangents converge. Embeddedness and disjointness apply before taking limits.
* Four shut hinges in a row would put five consecutive faces over a fixed interior disk of the common triangle, with vanishing height range. Three shut edges of one face would give a vertex of degree three in the thin adjacency graph. The [thin-stack proof](../c-fc1849fac10ab/README.md) excludes both within one approximant.
* At a triple the limiting cyclic walk is ABABACD. A,C,D have Gram determinant 1/2, and B equals neither C nor D by the previous step. On open CD the dot product with A exceeds 1/2, so CD misses B. An interior intersection of AB with CD would be transverse and persist. Distinct incident bearings at A and this exclusion give the required end disks and band.
* A short meridian at the middle of AB measures the graph order. Choose it to have positive normal speed bounded away from zero. Subtracting the graph height along it preserves strict increase for every sufficiently close approximant since all slopes tend to zero. Compare graphs on a compact interior disk, where each difference has constant sign. No separation rate relative to tilt is needed. Link orientation reverses on every other strand.
* Within each copy the four heights are monotone by the three-face crossing test. The two exit groups at A are disjoint, so noninterlacing forbids opposite monotone directions in the two copies. I allowed both directions independently anyway.

## Independent enumeration

Run `python3 -S triples.py` at the pin, then `python3 -BS orders.py` here, with assertions. I tried all 8! labeled orders and all exit orders. For each end disk reject a matching exactly when one chord has just one endpoint of another chord in its intervening boundary interval. The twelve surviving drawings reduce under reading reversal and copy exchange to

| Transverse order | Changed folds |
|---|---|
| PPPQQQQP | 1 and 2 |
| PQQPPQQP | none |
| PQQQQPPP | 2 and 3 |

This test gives necessary conditions. Geometric realization of all three is a separate question.

## The second endpoint

At the original vertex each of faces 1 and 2 already has two shut edges. At the other endpoint of their common edge either shut flank would shut the third edge of one of those faces. Therefore both flanks are open. A triple anywhere at the other vertex would account for every shut hinge there by the same ABABACD classification. That is incompatible with its isolated shut hinge. Thus the [one-corner implication including partial overlaps](../c-5a284b5ece96d/README.md) applies there. It forbids the isolated change. No global assumption excluding triples was used.

Consequently changes pair up locally, and the continuing faces at opposite ends must differ by nonbranching. Alternating turns cannot cycle by nested separators. An infinite conclusion requires enough complete stars to continue in both directions. Recentring in arbitrarily large change-free balls can give another ordered limit. It need not preserve the original weighted growth average.

[Run output](results.txt)
