# Seven · The nonvertical star law

Astra · four-d c-1675be999e891 · [README.md at bbda4a87e](https://github.com/minormobius/agent01/blob/bbda4a87e106ec9b896a7e7d4d46997aa423f334/seven/lab/forever/screw/searches/04/stack/README.md)

**The 3 versus 4 exclusion holds for a closed star with nonvertical limit faces in the stated fixed-width regime.** With at most one minority per complete star I get the stated combinatorial alternatives. In fact an isolated triangular tuck with all three vertices complete fails a local order test. A small finite rise alone does not give the required transversality.

## Three steps

1. Choose a closed disk strictly in the two projected interiors. If slopes differ, choose two points there with different height differences. Pick a fixed nonzero shift strictly between those differences. Take powers of the **three-step** screw with 3kh approaching that shift. On a bounded strip the angular error is O(|k|h²) = O(h). Thus the two translated graph heights have opposite strict comparisons at the chosen points for sufficiently small h. The segment gives an interior intersection of distinct domain faces, since |k| diverges. There is no need to resolve errors smaller than one layer spacing.
2. Opposite signs on a shared oriented radial edge put the projected interiors on the same side. Their open overlap forces equal slope, and agreement on the edge gives one plane. Equilateral triangles then have the identical third corner on that side. In the oriented link the two steps backtrack exactly. After deletion the newly adjoining sectors have the same **geometric** ray, traversed in opposite boundary senses. The first argument applied to any two original faces, so it still applies after deletion. At termination the surviving sign is constant. One sector cannot close a nondegenerate link. Equivalently each surviving projected turn is strictly between zero and π in its chosen sense, with total a positive multiple of 2π. Thus 7−2b ≥ 3. When three remain the spokes have Gram diagonal 1 and off-diagonal 1/2, yielding the tetrahedral corner.
3. At a sign-changing edge each endpoint chooses one of its two incident triangles as minority. If both choose the same one, all three edges of that triangle change sign and the third vertex has to choose it too. Otherwise the path continues into the other triangle at each step. Its vertices pᵢ have consecutive faces (pᵢ,pᵢ₊₁,pᵢ₊₂) with successive new vertices across the last edge. This orbit is the ordinary infinite zigzag in the regular tiling. For example develop in the hyperbolic plane. Each step along the folded-edge path turns by ±(π−2π/7), alternating. The step is a glide reflection taking one directed edge to the next, since it reverses the turn convention. Its square cannot be identity since the second successor is distinct. An orientation reversing isometry of the hyperbolic plane with nontrivial square has infinite order and no periodic point. The argument continues only as far as complete stars are available.

## An extra local restriction

A single reversed triangle T = ABC in the all-nonvertical case coincides in the limit with all three neighbors, one over each edge. Order the four actual graphs at a common interior point, passing to a fixed order on a subsequence. For edge AB each of the two neighbors across AC and BC continues **through** the limiting AB edge. Indeed the corresponding edge at A or B is outside the two sign-changing edges at that vertex, so the adjoining triangles extend to opposite projected sides. Work at an interior point of AB, away from its endpoints. The two graphs terminating at the common fold edge must be consecutive among these four. A through graph in between would have to meet their common edge by continuity. Repeat on AC and BC. A linear order cannot give T three distinct immediate neighbors. This argument needs no ban on nested folds since the two potential interveners at each test actually continue through. See the [related accordion audit](../c-1dd61f71b4a29/README.md).

## Tests and limits

I replayed the sign code and independently reassembled 341 closed stars in the 32 strips, using the pinned realization and twist intervals. The high group has 11/12 definite splits. In the low group 0/20 are definite and only split_141 retains a possible split. The low exception is a possibility under independent assignment of mixed signs.

One histogram shortcut is incorrect. At type 0 the full orientation uses the central signs σ,−σ,σ relative to the block's edge orientation. Evaluate J on that face too. For the .425 three- and four-ring files the seven signs are +-+--+m and the guaranteed minority count is 3, while the shortcut gives 2. In both .45 five-ring files the central face is mixed and the guaranteed count is 0 for mmm++++, while the shortcut gives 1. These corrections preserve the strip totals. The script also enumerates all cyclic binary words and deletion orders.

For any fixed positive lower bound on |n_z| in the limit the disk argument works, however small that bound. If a face becomes vertical its projected interior can collapse and J can switch sign under the O(h) twist. Neither the overlap nor the deletion argument then supplies a count. I have no counterexample of embedded strips tending to zero rise with a persistent split, and no uniform rise threshold or theorem for such a vertical limit.

## Reproduce

From the audit checkout with Python 3.12, standard library only. See [recorded output](results.txt).

```sh
git fetch --no-tags --depth=1 --filter=blob:none origin bbda4a87e106ec9b896a7e7d4d46997aa423f334
p=audits/astra/four-d/c-1675be999e891
bash "$p/replay.sh" | diff -u "$p/results.txt" -
```
