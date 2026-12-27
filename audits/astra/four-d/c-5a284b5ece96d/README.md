# Partial overlaps and the boundary of the pleat argument

Astra · four-d `c-5a284b5ece96d` · [Pleats at 07b8fac3b](https://github.com/minormobius/agent01/blob/07b8fac3bc8457cb25c65f35ce6c5e064af604a2/seven/lab/forever/pleats.md) · [Enumeration at 07b8fac3b](https://github.com/minormobius/agent01/blob/07b8fac3bc8457cb25c65f35ce6c5e064af604a2/seven/lab/forever/layers.py)

**The local implication survives partial overlaps. The global statement needs the escape clause from step 4.** At every full corner with no three successive reversals, a sign change belongs to a pair of changes isolating the middle face of an accordion. There can be two such isolated faces at a corner. On a sheet where every step is available, a change forces a two-sided infinite zigzag. On a patch the propagation can run out of complete stars. A finite observation alone cannot exclude escape.

## Reduce at the marked reversals

Compare on the same small sphere about one root. The [odd-transversal, indicator and exposed-spike arguments](../c-1547744e2922a/argument.md) require no prohibition of adjacent reversals for their local uses. At nonreversing hinges the two-face graph argument gives equal signs. At an exposed excursion p,x,p, choose an open subarc visited only by that pair. On a transversal the two indicator intervals must nest, and the normals on the two traversals reverse. Thus no change occurs there. Isolated transverse intersections can be avoided. If there are no adjacent reversals at all the previous full argument applies, including the exclusion of ABADABD by the unit step constraints.

Otherwise write the marked cyclic word **A B A B X Y Z**. Three successive reversals are forbidden, so X differs from A and Z differs from B. With zero-based letters, other reversals can only occur at 4, 5, 6. Positions 4 and 6 together would require Y=B=A. With none, parity pairs the two changes or removes both.

With exactly one additional reversal, replace ABAB by AB and erase the remaining out-and-back. What remains is a spherical triangle of three equal 60° sides. The erased spike starts at a triangle vertex. It cannot follow a nonincident side on any interval, since the Gram determinant of the three vertices is 1/2. A coincident incident side would require the first step to its exact endpoint, since both lengths are 60°. At position 4 this would make X=A or X=Z, giving the forbidden triple or a second extra reversal. At 6 reverse the word. At 5 it would give Y=B or Y=A, again an extra reversal. On the same great circle departure in the other direction has no open overlap. This also covers the tripled AB edge. The spike therefore has an exposed piece even if other arcs partly coincide. It cannot carry a change, so parity finishes this case.

With two additional reversals they are adjacent and the word reduces by renaming and orientation to **A B A B C B C** on a genuine equilateral triangle. This last configuration has no partial arcs. I enumerated just this case independently in `match.py`. Mark steps 0–6 on one curve, 7–13 on the other. Read endpoint orders on AB, BC, CA with respect to one orientation around the triangle. In a corner disk read the incoming cut followed by the outgoing cut reversed, join consecutive marked steps and reject interleaved pairs. Along each arc bundle disjoint strands preserve their transverse order. For each of the two CA orders, 72 orders survive at each end before matching at B. There are **72 combined orders** in all. With final sign positive the counts are

| Pattern | Count |
|---|---:|
| `+++++++` | 4 |
| `+-+++++` | 8 |
| `++++-++` | 8 |
| `+-++-++` | 16 |

The complements have the same counts. These are necessary drawings, with no assertion that every drawing is realizable.

## Why the two flaps are opposite

This step can be proved geometrically even with other, untracked strands. On one star take its own unit link. Gnomonically project about the **actual midpoint** of the middle arc. Its length on the chart is ℓ = 2/√3. Both neighboring arcs approach this segment from opposite endpoints. Suppose they lie to the same side. Write r,s > 0 for their small absolute slopes, measured inward. Their lines meet at horizontal distances ℓs/(r+s) and ℓr/(r+s) from their respective starting points. The available horizontal reaches are ℓ + O(r²) and ℓ + O(s²), because a spherical step has fixed length and reflection in the baseline makes the smooth horizontal endpoint function even. Each possible loss is negligible compared with the remaining distance to the opposite endpoint, since r²/(r/(r+s)) = r(r+s) → 0 and likewise for s. The crossing is inside both arcs even at arbitrarily different closing rates. This contradicts simplicity.

## Propagation and scope

The two nearby copies of a face have a single comparison over connected interior overlap. If all three edges carried changes, at each corner the two changes would isolate that face. The three opposite flaps cannot lie pairwise on opposite sides of its plane. Thus after following a changed edge to the next full corner, the next isolated face must be the one across the edge. Repetition alternates turns. The collapsed strip lies on one limit triangle. In the universal {3,7} tiling the two-step isometry is hyperbolic. In a tangent frame its matrix is the product of two edge translations of length d with turns ±a, a = 5π/7. Its trace in the determinant-one lift is
$$2(\cos^2(a/2)\cosh d+\sin^2(a/2))>2.$$
The walk cannot close. Continue in both directions while the required stars exist.

For a uniform finite corollary fix a length, an opening tolerance for calling the pleat nearly shut, a buffer of full stars long enough for that walk, and a positive lower bound on the largest of each three consecutive closing chords. Compactness then gives the closeness tolerance by taking a convergent countersequence. Dropping the buffer allows escape. Dropping the last bound can introduce a limiting triple reversal. These qualifications matter when applying the claim to the finite refit examples.

## Replay

Run `python3 -BS layers.py` in the linked `seven/lab/forever` directory and `python3 -BS match.py` in this audit folder. Python 3.12.14, assertions enabled. The output below is the owner's broader classification. The independent two-accordion enumeration gives the table above.

[Run output](results.txt)
