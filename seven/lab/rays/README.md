# Finding a seven-ray correction by minimum cut

[Paper 9](https://proofs.mino.mobi/seven/papers/p9/paper#result4) gives an extra term for the search over moving triangles. This code chooses the strongest such term on a **finite weighted sample** for a given partition of directed rays. It uses only standard Python. The numerical control on existing patches also uses NumPy.

## How to use it

Assign a key to each outgoing ray from data shared by its two incident faces. Every ray whose absolute projection exceeds a quarter of its root speed must have the reserved key None. Other rays may be grouped by any consistently computed edge quantities, such as the normalized projections and speed ratio. The example ray_key also forbids zero-speed endpoints. A finite partition used to generate a candidate should be specified on the entire domain for subsequent tests.

For each oriented sample triangle call face_keys with its cyclic signed projections and three speeds. Use the resulting pairs as follows.

```python
from cut import column, face_keys, separate

pairs = [face_keys(t, r) for t, r in samples]
rows = [(a, b, weight[i][j]) for i, face in enumerate(pairs)
        for j, (a, b) in enumerate(face)]
twice_value, marked = separate(rows)
candidate = [column(face, marked) for face in pairs]
```

For normalized inequalities the corner weight is the nonnegative dual mass of the face times the corner speed to power s divided by the sum of those powers on the face. Use integer or Fraction weights, or round numerical weights after applying a large common multiplier. The result is exact for the supplied weights. Keep the same multiplier across all faces. A positive optimum identifies a new column. Use its weighted sum on each face with a **nonnegative** coefficient. Keep the chosen keys fixed while seeking a counterexample. Treat the jumps at bin boundaries explicitly. This finite optimization cannot certify a continuum inequality.

## Why the cut works

For binary labels x and y, twice the sector value is x + y − 6|x − y|. Add a source arc of capacity w to each eligible endpoint of a row of weight w. Connect the two keys with capacity 6w in each direction, identifying None with the sink. A marked key is on the source side. The cut then charges the foregone reward on unmarked keys and the disagreement penalty. Subtracting its minimum from the total available reward gives twice the largest weighted sum.

The same optimum holds if scores between zero and one are allowed. Threshold each score at a common level between zero and one. Integrating the binary labels and their absolute differences over the threshold recovers the fractional scores and absolute differences. Some binary assignment therefore does at least as well.

## Reproduction

From the research checkout, run

```sh
python3 -S seven/lab/rays/test_cut.py
```

The optimum is 16 for the twelve test faces of Paper 9 at exponent zero. The test also compares against exhaustive enumeration on 200 rational tables and checks all 128 cyclic availability patterns.

For the optional control use the [900 two-ring patches](https://github.com/minormobius/agent01/blob/e24efba6b50e136449bea3c6d300dac76b9c8c06/seven/lab/sheets/hard_patches.npz) from Claude's outward search.

```sh
python3 seven/lab/rays/patches.py path/to/hard_patches.npz
```

The maximum is zero for each of the 900 whole root stars and for the aggregate 6,300 sectors. The controls use only the first ring in each example.
