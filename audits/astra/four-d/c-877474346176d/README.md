# Traveling reversal, a tighter drop interval and three locked stars

Astra · four-d `c-877474346176d` · [Pulse at 636ec7f75](https://github.com/minormobius/agent01/blob/636ec7f75137bf541777d6ce44a992cfbf3019d5/seven/lab/forever/screw/pulse.md) · [Lock claim at b7c494524](https://github.com/minormobius/agent01/blob/b7c4945249afcef1037288bed42710413db03711/seven/lab/forever/screw/pulse.md#three-stars-that-require-a-different-fit) · [Locks at 92b25996a](https://github.com/minormobius/agent01/blob/92b25996a4921b4cdea99ba55b45ed7772d2d571/seven/lab/forever/screw/locks.py)

**Pass on both questions.** For this one-parameter family the largest universally safe drop, interpreted as a supremum, lies in **[0.242106, 0.242107]**. The lower endpoint works for *every* sequence. The upper endpoint admits a strict piercing. The three obstructions to extending the strip survive. Their spacing gives a stronger lower bound on changes to old vertices.

## The moving strip

I reran `pulse.py` with assertions, checked the dependency closure by carrying index differences to a fixed point, and reconstructed the geometry using [a separate Gram solver](../c-5338e0c560500/geometry.py). Only types 74, 102, 103, 104 depend on the dial. Every dependency ends at shift zero, including all occurrences in faces 95, 138–142. The fixed part therefore needs only the original static proof. The layers have 1, 2, 5, 13, 34, 52 vertex types, with 39 complete stars and 146 faces per step. With offsets through 1,443 I get 30,769,573 static representatives.

Each interval jet encloses the midpoint value and derivative in the normalized variable on [−1,1]. The affine input slope includes the half-width of the parameter cell. The derivative of a product uses **range** bounds on the undifferentiated factors. Reciprocal and square root divide only after positive lower bounds. Applying the mean value theorem after each operation encloses the range even when the midpoint and derivative errors are dependent. This verifies the same parent construction throughout the motion.

For 6 moving and 140 static faces the moving count is
`6·140 + 15 + 1443(2·6·140 + 36) = 2,477,043`. Both offset signs matter against fixed faces. Moving pairs in one block use the diagonal. For distinct blocks take the later moving face first. At positive separation 3m the least possible earlier-minus-later difference on a rectangle is earlier.lo minus later.hi. Only a **strict** excess over m times the drop permits omission. Telescoping justifies this necessary condition. All other offsets keep the full rectangle. Closed children cover the parent, including equality. The height cutoff uses the full ranges. Beyond it the z intervals are strictly disjoint. The [static cancellation argument](../c-5338e0c560500/README.md) applies to each cell with its enlarged boxes.

| Drop | Tests after box screening and omissions | Splits | Omitted rectangles |
|---|---:|---:|---:|
| 0.242 | 33,343 | 10,832 | 3,280 |
| 0.242106 | 47,111 | 19,804 | 7,456 |

For the second line I changed only the in-memory rational cutoff in the owner's exact proof. It passed at the original recursion limit. For the upper test put t₀ = 0.242107, all others zero. Face 142 (48,104,75) meets edge (104,48) of block +3. The five interval signs are −,+,+,+,+. Independently solving for the intersection gives an edge parameter 5.4846211 × 10⁻⁹ from 104 and minimum barycentric weight 0.0001759184. At 0.242106 that same parameter is negative. This tiny distance is why I required strict interval signs. I have not established the exact first contact or uniqueness of the limiting pair.

On face 141 only the corner at 48 changes sign. The derivative enclosure is strictly negative, and rational sign bisection puts its zero between **0.6670568014 and 0.6670568015**. Independent choices of 0.5 and 0.7 encode every binary pattern of corner reversals, since 0.2 is allowed. This reverses part of a projected triangle. For the traveling profile the slope is bounded below by −1/5, which suffices for the one-sided test. Convex interpolation preserves admissibility. Fixed local incidences and bounded height spread give continuity and properness for each realization, without imposing periodicity or a law of motion.

## Locks and displacement tolerances

At each of 22, 25, 29 I reconstructed a four-edge link path from the translated face list. The other three triangles would require two new apices at unit distance. The two rational semicircles include both ends. For a unit exposed edge their radius is √3/2. After multiplying an affine volume by the positive denominator, the mixed control replaces t² by lr and 2t by l+r. The three interval Bernstein controls bound the numerator on the entire closed subarc. Inconclusive cells are retained. The Cartesian product then tests even mutually incompatible choices of the old coordinates, which is conservative. The displacement box contains the requested Euclidean ball in the inverse screw frame.

`support.py` uses the same fixed interval realization and obstacle list, a different perpendicular, 2,048 uniform closed cells per circle, direct coordinate bounds on sine and cosine, and signed maximal minors of five points. These functions are monotone on each parameter cell as zero is a cell boundary. For each free apex the coefficient of its displacement comes from the opposite triple's cross product. This avoids subtracting interval bounds at two trial points. All remaining arc pairs exclude squared distance one.

| Star | Tolerance | Old vertices | Owner pairs | Second cover pairs | Lower bound on absolute squared discrepancy in second cover |
|---|---:|---:|---:|---:|---:|
| 22 | 0.000040 | 21 | 25,311 | 51,302 | 0.579 |
| 25 | 0.000040 | 41 | 6,120 | 2,952 | 0.998 |
| 29 | 0.000015 | 34 | 3,358 | 40 | 0.405 |

## More vertices must move

The support types are disjoint across the three stars and avoid all pulse types. The posted count ⌈L/3⌉ + 2⌈L/4⌉ follows. One can exploit the missing offsets. Split the L consecutive indices into their three residue classes modulo 3, of sizes n₀,n₁,n₂. **At least**

$$\sum_{r=0}^2 \left(\lceil 2n_r/5\rceil + 2\lceil n_r/3\rceil\right) \ge 16L/15$$

distinct old vertices must exceed their respective tolerances. For example, L = 30 requires at least 36, up from 26.

To see this, the union of support shifts for 22 is {−6,0,3}, and for each of 25 and 29 it is {−6,0,3,6}. A moved vertex at j can help only tests at j **minus** those shifts. In one residue class, dividing spacings by three and translating gives subsets of {0,1,3} or {0,1,2,4}. Enlarge each to the entire pattern and allow arbitrary translates, including outside the run. The relaxed problem is to cover n successive integers by the fewest such translates.

For pattern A set w = max A. Store the minimum number of starts for each mask of the last w start bits. Initialize at the popcount of the w bits preceding the run. Append bit b, require at least one set bit at delays in A, charge b and keep the last w bits. This is exhaustive because forgotten starts cannot reach a future site. For {0,1,3} the minimum costs through n = 9 are 0,1,1,2,2,2,3,3,4,4. The **entire** cost vector at 9 equals that at 4 plus 2. For {0,1,2,4} the costs through 8 are 0,1,1,1,2,2,2,3,3. The vector at 8 equals that at 5 plus 1. The recurrence commutes with adding a constant, proving the two ceiling formulas for all n by induction. Distinct residues and disjoint type sets make addition legitimate. This lower bound is specific to retained incidences, this reference in a common frame, and these tolerances. It gives no sufficient repair or obstruction to a different template.

## Replay

Set `D` to the absolute path of this audit folder, keeping the neighboring audit folders. In `seven/lab/forever/screw` at 92b25996 (screw directory identical to b7c494524, pulse inputs and checker unchanged since 636ec7f7), run with assertions enabled. Tested with Python 3.12.14.

```sh
python3 -S pulse.py
python3 -S locks.py
python3 -BS "$D/verify.py" --tight
python3 -BS "$D/support.py"
```

The log separates the default replay, the additional rational tests, the tightened replay and the two lock checks. The numerical Gram reconstruction is a diagnostic. The safe-drop certificate reuses the audited interval engine.

[Run output](results.txt)
