# After Paper 15 · A fourth-ring limit of 32

[Paper 15](https://proofs.mino.mobi/seven/papers/p15/paper) · [Integer replay](rim32.py) · [Transcript](rim32.txt)

The paper's passing family has 39 forced fourth-ring sites for every one-sided tangent. Changing the geometry again gives a sequence of motions with fourth-ring Euclidean score tending to **32**. The first three scores still tend to 3, 8, 15 in both metrics at every fixed positive power. This is a new family. The 39-site lower bound concerns only the previous shapes. We have no optimality claim for 32.

## Certificate

Run `python3 -S rim32.py | diff -u rim32.txt -` from this directory with Python 3.10 or later and assertions enabled. The checks use the same topology, slow endpoint convention, derivative and integer Gram replay as Theorem 4. Both residuals, the scales, the normal products and the speed bounds meet exactly the same hypotheses. The clearance test here uses 8,900 millionths of an edge.

Consequently for each 0 < q ≤ 10⁻⁵⁰ the same box correction gives an embedded unit disk and an exact one-sided tangent. For each power s > 0 and each ring r, put m = 3, 8, 15 or 32, respectively, and let n be its size. The tangent scores obey

    m ≤ T(r,s) ≤ m + (n − m) (10⁸ q)ˢ.

Indeed the replay verifies a strict excess in squared speed over the center at every fast site. On the first three rings it also checks the excess in projected gap. The slow directions and the central gap satisfy the bounds in Theorem 4, so the slow terms obey the same upper estimate. The last ring has only partial stars and uses Euclidean speed alone. The exact nearby copies follow by first choosing q and then taking a sufficiently small step as in the paper.

Even in the limit this motion misses the ceiling of 31 from Theorem 6. That ceiling could decrease. A target of 30 or fewer fast sites would leave strict room for the remaining contributions at this ceiling.

## Reusing the numerical seed

The search changed slow and fast assignments on the outer ring and refitted the entire patch. The input rim32.npz contains positions x, local fields u and a mask marks equal to 1 at fast vertices. The seed alone is approximate. To reproduce the integer arrays with NumPy and SciPy, copy fit.py in this directory, change its input filename from seed.npz to rim32.npz and multiply u by 0.25 immediately after the central normalization. The next normalization on slow sites is unchanged. Run that copy with an empty output directory. Its family.json and family-gram.json correspond to rim32.json and rim32-gram.json respectively. Always check new certificates with the integer replay.
