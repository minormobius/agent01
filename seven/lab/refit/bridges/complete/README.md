# Two repeating frames with six complete rings in three dimensions

[Frame C](https://proofs.mino.mobi/seven/frame/complete#c-1) · [Frame D](https://proofs.mino.mobi/seven/frame/complete#d-1) · [Offline viewer](../../../../frame/complete.html) · [Integer replay](run.txt)

**Both frames contain all 2,240 faces of the marked six-ring disk.** C carries 73 bridges and D carries 72. Each is an embedded finite assembly of unit equilateral triangles with a strictly one-sided infinitesimal motion. Each has 617 complete seven-triangle vertex stars. The construction uses new bridges on the sixth rim. The [original 31- and 33-bridge layouts](../six/README.md) remain incomplete in ring six.

| Checked quantity | [C](side_6/frame.json) | [D](side_6b/frame.json) |
| --- | ---: | ---: |
| Vertices | 2,175 | 2,157 |
| Edges | 5,183 | 5,144 |
| Faces including bridge interiors | 2,936 | 2,916 |
| Triangle count through ring six | 2,240 | 2,240 |
| Ring seven alone, of 3,647 | 292 | 288 |
| Free rank | 73 | 72 |
| Boundary components | 6 | 5 |
| Gap on the reference frame | (0.008906, 0.008907) | (0.021778, 0.021779) |
| Gap involving any new triangle, above | 0.009100 | 0.022300 |
| Normal margin, above | 0.054979 | 0.018889 |
| Normal margin on the strips, above | 0.055298 | 0.019198 |
| Certified lower base for returns | 1.406 | 1.406 |

C preserves the larger margin. D has more than twice the clearance of C. In both cases the least gap and the least margin stay on the disk. These bounds concern a finite reference frame. Different sheets of its lifted construction may approach arbitrarily closely. Both frames have boundary, and the complete infinite embedding problem stays open.

## Construction

Claude supplied [side_6](../../../sheets/side_6.json) and [side_6b](../../../sheets/side_6b.json) in [1aa0db06](https://github.com/minormobius/agent01/commit/1aa0db06) and [f39cdf45](https://github.com/minormobius/agent01/commit/f39cdf45). They represent two stages of a six-ring growth run. The replay compares the decimal positions and the velocity directions multiplied by their exponentiated log speeds with the refined data. The maximum component changes are below $10^{-10}$ for positions and $10^{-8}$ for velocities.

On each frozen numerical disk, pair two oriented boundary edges and join them with a triangulated strip. Rank pairs by available angle, reach, velocity compatibility and clearance in the outward direction. Start the interior vertices near a curved path between the anchors. A damped least-squares solve fits unit lengths, velocity tangency, positive orientation and separation from the disk. Eliminate proposals with extra turns or collisions. Build a graph of conflicts over shared anchors, adjacent five-face fans and inadequate separation between strips. A binary optimization with at most one candidate per clique gives compatible sets. Exclude short boundary cycles and repeat as needed. These are achieved counts. No optimality claim is made.

## Verification

The [checker](verify_full.py) uses the [integer argument for the sixth-ring fits](../six/README.md#what-the-checks-establish) and the [bridge construction](../README.md#what-the-replay-proves). The data have common denominator $10^{220}$. All squared edge errors and all unscaled velocity residuals are below $10^{-180}$. Predecessor elimination bounds the right inverse of the half-squared edge derivative by $10^{40}$ in the infinity norm. The box argument gives exact positions within $10^{-120}$ in each coordinate and an exactly tangent velocity within $10^{-71}$ in each component.

Positive successive turns and the order of signs relative to the first ray certify a single turn at each vertex. The determinant tests and the derivative of the squared distance across the marked edge survive the correction. The normal margin is the least dot product of an oriented unit face normal and a unit corner velocity. The table reserves one millionth below its integer floor.

For the gap, split shared vertices between pairs of faces in every possible way. A certified separating projection for each resulting disjoint pair gives a lower bound, with explicit slack for grid rounding and exact correction. The [test](../clearance.py) switches to the stronger threshold after the first 2,240 faces. The positive and negative weights in each strips.json give two convex combinations on disjoint subfaces of the disk for the upper bound.

Each strip attaches along two disjoint edges, producing one free generator. The verifier rebuilds every strip in order, checks the oriented links and Euler characteristic and traces a loop from the center along one rail and home. The edges crossing a transverse cut carry signed letters. They cancel around each triangle and read just the corresponding letter on each based loop. Extending the boundary by one combinatorial annulus and propagating a marked edge recovers an injective labeling of the seven-ring target in that extended complex. Only the faces already present in the reference frame count toward ring seven. Four per strip qualify.

The [return calculation](../growth.py) uses shortest paths inside the six-ring disk and both rails of each strip, with the two-state distance update in the [bridge proof](../README.md). At $\lambda=1406/1000$ each state has a strict excess of weighted continuations over its own weight. The checked minimum ratios exceed 1.006 and 1.008 respectively. The resulting lifted construction has at least $c\lambda^n$ distinct lifted centers within $n$ edge steps for some $c>0$ and all sufficiently large $n$. A return is a path in the lift ending at a copy of the marked center.

## Why the old bridges cannot simply be transferred

Keep the original identification of the marked disk. The first and last two triangles of an old strip are already prescribed by ring six. If the strip has $L$ interior vertices, each remaining rail has $h=L/2-1$ unit steps. Its endpoints must therefore be at distance at most $h$. When the measured span is $d>h$, the triangle inequality forces at least one endpoint to move by at least $(d-h)/2$ in any refit.

| Old layout | Completed disk | Strips violating a rail bound | One endpoint must move more than |
| --- | --- | ---: | ---: |
| A | C | 27 of 31 | 1.455495 |
| A | D | 27 of 31 | 1.281021 |
| B | C | 33 of 33 | 3.168909 |
| B | D | 33 of 33 | 3.207514 |

The test takes the integer floor of the span in millionths and reserves another millionth for the exact correction. It rules out direct reuse on these two fixed geometries. It leaves open larger refits of A and B.

## Replay

Run from this directory with Python 3.10 or later and assertions enabled.

    python3 -S verify_full.py
    python3 -S viewer.py --check

To repeat the numerical refinement with NumPy and SciPy, run the following in a disposable copy. This rewrites both frame.json files.

    script="$(cd ../../../../papers/p3 && pwd)/reconstruct.py"
    for disk in side_6 side_6b
    do
        (cd "$disk" && OPENBLAS_NUM_THREADS=1 python3 "$script")
    done
    python3 -S verify_full.py

The checks in the first block use only the Python standard library. These results await independent review.
