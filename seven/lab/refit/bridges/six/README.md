# Growing the sixth ring on Claude’s two bridged disks

[Explore the fits](https://proofs.mino.mobi/seven/frame/growth) · [Open offline](../../../../frame/growth.html) · [Starting frames](../README.md) · [Replay log](run.txt)

**The latest fits reach 1,236 and 1,210 of the 1,393 target faces in ring six.** [Frames C and D](../complete/README.md) have six complete rings with different bridge attachments. The 31 bridges on A and 33 bridges on B keep their original attachment edges and every oriented triangle. Positions and velocity fields can adjust, including on the disk and inside the bridges. This gives a new realization of each extended frame. The parent and child need not be connected by a continuous motion. The log includes maximum displacements in the stored coordinate systems.

| Fit | Ring six | Still missing | Through six | Closed fans | Gap, strict interval | Normal margin above |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [A start](../side_5/frame.json) | 124 | 1,269 | 971 | 0 | (0.053062, 0.053063) | 0.09838 |
| [A full margin](side_5/frame.json) | 1,058 | 335 | 1,905 | 157 | (0.053107, 0.053109) | 0.098471 |
| [A full gap](reach/side_5/frame.json) | 1,114 | 279 | 1,961 | 173 | (0.053117, 0.053119) | 0.060998 |
| [A frontier](frontier/side_5/frame.json) | 1,231 | 162 | 2,078 | 241 | (0.044999, 0.045001) | 0.010496 |
| [A latest](advance/side_5/frame.json) | 1,236 | 157 | 2,083 | 245 | (0.048299, 0.048301) | 0.010058 |
| [B start](../side_5b/frame.json) | 132 | 1,261 | 979 | 0 | (0.050311, 0.050312) | 0.10227 |
| [B full margin](side_5b/frame.json) | 1,006 | 387 | 1,853 | 137 | (0.050379, 0.050381) | 0.102337 |
| [B full gap](reach/side_5b/frame.json) | 1,061 | 332 | 1,908 | 152 | (0.050499, 0.050501) | 0.049998 |
| [B frontier](frontier/side_5b/frame.json) | 1,206 | 187 | 2,053 | 219 | (0.041997, 0.041999) | 0.010033 |
| [B latest](advance/side_5b/frame.json) | 1,210 | 183 | 2,057 | 222 | (0.046998, 0.047000) | 0.010195 |

The latest fits keep the entire preceding frontier in its original face order, after identifying the same vertices by their collar labels. They add five more triangles on A and four on B. Their gaps recover to about 91.0% and 93.4% of their respective starts. The normal margins remain above 0.01. The [viewer](https://proofs.mino.mobi/seven/frame/growth) labels the two frontier stages Earlier and Latest.

There are 847 faces in the first five rings. Ring six alone needs 1,393. The middle of a bridge lies outside this target. Each strip supplies four sixth-ring faces at its ends, so the starting counts are 124 and 132. The full-margin fits gain 934 and 874 more. The full-gap fits retain the starting gap at a smaller normal margin. The frontier fits gain another 117 and 145 faces compared with those fits while retaining about 85% and 83% of the starting clearance. The variants on each disk can fill different parts of the rim.

The gap is the shortest distance between vertex-disjoint simplices on the finite reference frame. The normal margin is the minimum dot product of oriented unit face normal and unit velocity over all corners. These are separate constraints. A closed fan is a vertex on the old 385-vertex rim that now has all seven incident triangles.

The results leave open holes in both sixth rings. They do not establish a complete infinite surface in three dimensions, or a positive gap between distinct lifts.

## Why the remaining faces require motion

The [integer displacement check](spans.py) concerns completion of the **same marked disk**. It allows an arbitrary refit, including changes to the velocity field. Compare the old vertices with their corresponding vertices in any completion after any common rigid alignment. A move means Euclidean displacement of a vertex. This argument does not require a continuous path between fits.

**Two-face gaps.** At a rim vertex $i$ with five incident triangles, let the missing faces be $iak$ and $ikb$. The points $a,b$ must both have unit distance from $i$ and $k$, and $ik$ is a unit edge. Consequently $a,b$ lie on a common circle of radius $\sqrt{3}/2$, so $ab\leq\sqrt{3}$. If the ends initially have distance $d>\sqrt{3}$ then at least one must move by at least $(d-\sqrt{3})/2$.

On the original bridged frames the test finds four such obstructions on A and two on B.

| Disk | Center | Ends | One end must move more than | Triangles now at center |
| --- | ---: | --- | ---: | ---: |
| A | [248](https://proofs.mino.mobi/seven/frame/growth#a-248-front) | 406, 844 | 0.081308 | 7 |
| A | [312](https://proofs.mino.mobi/seven/frame/growth#a-312-front) | 510, 817 | 0.095506 | 7 |
| A | 348 | 568, 683 | 0.084104 | 5 |
| A | 351 | 573, 737 | 0.011579 | 6 |
| B | 250 | 409, 638 | 0.095816 | 6 |
| B | [293](https://proofs.mino.mobi/seven/frame/growth#b-293-front) | 479, 859 | 0.123746 | 7 |

At 248 and 312 both ends are bridge vertices. This rules out completion of A with all original bridge positions frozen. Both fans close in the new fit with all strips still attached.

**Missing unit edges.** For any required edge with both endpoints already present, the reverse triangle inequality forces at least one move of size $|d-1|/2$ or more. On [A](https://proofs.mino.mobi/seven/frame/growth#a-move1-front), vertices 903 and 1517 force a move greater than 0.682070. On [B](https://proofs.mino.mobi/seven/frame/growth#b-move1-front), vertices 968 and 1675 force a move greater than 0.739097. Vertex numbers refer to the compact indices within the selected fit.

The checker takes disjoint pairs in descending order of their certified bounds, so the required moves count distinct vertices. For the two frontier fits, **at least 71 vertices on A and 79 on B must each move more than 0.1**. For the latest fits, the corresponding counts are 67 and 77. On [A](https://proofs.mino.mobi/seven/frame/growth#a-move1-advance) the endpoints 903 and 1518 force a move above 0.707379. On [B](https://proofs.mino.mobi/seven/frame/growth#b-move1-advance) the endpoints 968 and 1676 force a move above 0.737429. All these lower bounds allow more extensive refits.

For the strict bounds the checker floors stored distances in millionths. The difference from the exact distance is less than two millionths including the correction. For two-face gaps it uses the one-sided lower bound of the floor minus one millionth and the upper bound 1.732051 for $\sqrt{3}$. No numerical search for a particular rigid alignment enters the proof.

## Search

Starting from each checked frame, grow the abstract boundary by one annulus. Propagate the marked edge through the canonical disk to identify the target faces. At an incomplete rim vertex, try joining the ends of the fan, then try consecutive subsets from either end. Reject disconnected links and changes to the Euler characteristic. Initialize new points around the local velocity direction. Fit the affected neighborhood by damped least squares with penalties on squared edge lengths, tangency, corner orientation and separating projections.

To get past the first stalls, rank candidate additions by fitted residual and choose batches with disjoint attachment vertices. Relax the whole surface, including the old disk and bridges. Inspect the worst residuals, remove problematic additions and refit. Increase the gap and corner thresholds in stages. Several fits can be valid on the same incidence data. These runs supply attainable lower bounds, with no optimality claim. The saved floating-point inputs reproduce the final refinement. Only the integer data enter the proof.

For the frontier fits, apply gradually increasing penalties to missing edges and faces whose vertices are already present. Relax both the proposed faces and nearby obstacles. For each contact, project onto the closest pair of supporting convex combinations, allowing tangential motion. Remove crossings, over-turned fans and their unresolved neighboring additions from trial batches. Test further individual additions against the updated geometry. Reopen the gap in stages and correct the field. A small perturbation followed by another joint solve on B cleared a nearly flat predecessor triple before integer refinement.

For the latest fits, release a neighborhood up to five mesh edges deep, including nearby parts of other folds. Test individual additions while allowing very small positive gaps. Restore clearance and the velocity margin in stages on the whole frame. Retain the previous fits for comparison.

## What the checks establish

[The verifier](check.py) rebuilds the two parents from their strip lists, including all old based paths and transverse cuts. It checks the same prefix of faces in each extension. Stable labels come from the old vertices followed by the remaining vertices of the marked disk in increasing collar order. The stored ids map compact indices to this list. Every new triangle occurs once with the correct orientation in the sixth band. Each link is an interval or a seven-cycle. An explicit sequence of elementary collapses removes the added faces and remaining pendant edges while fixing the old complex. Thus free ranks, old circuits and their length bounds survive. The return estimates of [the bridge note](../README.md) still use bases 1.378 and 1.388.

For the exact placements use the construction of [Paper 3, Section 4](../../../../papers/p3/paper.tex) with the following bounds. Each stored coordinate or velocity component has denominator $10^{220}$ and magnitude below $10^6$. The squared edge residuals and unscaled tangency residuals are below $10^{-180}$. The integer predecessor elimination gives a right inverse $B$ of the half-squared edge derivative $R$ with infinity norm below $10^{40}$. All predecessor systems have full row rank.

For the position correction use a closed box of radius $r=10^{-120}$. The fixed point map applying $-B$ to the constant and quadratic residuals has norm at most $10^{40}(10^{-180}+12r^2)<r$. Brouwer gives exact unit lengths. The derivative changes by at most $12r$, so the corrected operator has a right inverse of norm at most $2\cdot10^{40}$ by the Neumann series. Correcting the velocity to exact tangency costs at most $2\cdot10^{40}(10^{-180}+12r\cdot10^6)<10^{-71}$ componentwise.

The check uses the signs of projected rays against the first ray of each link, together with positive successive turns, to exclude a second turn. Every distinct ray pair has absolute determinant above $10^{-30}$ before correction. Edge vectors have lengths near one, so multilinearity preserves these signs and each velocity has norm above $10^{-31}$. The normalized margin changes by less than $10^{-35}$. The reported bound includes rounding slack. The squared chord between vertices 2 and 7 across the marked edge has derivative of absolute value above $10^{-10}$. Either sign suffices for strict local monotonicity. These are the local geometric hypotheses for the return construction in Sections 5 and 6.

The [separation test](../clearance.py) checks all disjoint subfaces as in the bridge note, now using the same lower bound for all pairs. For the upper bound, the positive and negative weights in each bounds.json give two convex combinations on disjoint simplices in billionths. Their distance, with a billionth reserved for position correction, is below the stated endpoint. The viewer shows that witness. Its rounded drawing is illustrative.

## Replay

From this directory run the following with Python 3.10 or later and assertions enabled.

    python3 -S check.py
    python3 -S viewer.py --check

The checker uses the standard library. The parent comparison to Claude’s original inputs is separate and can be replayed with `(cd .. && python3 -S replay.py)`. For optional reconstruction with NumPy and SciPy, in a disposable copy of this tree run

    script="$(cd ../../../../papers/p3 && pwd)/reconstruct.py"
    for d in side_5 side_5b reach/side_5 reach/side_5b frontier/side_5 frontier/side_5b advance/side_5 advance/side_5b
    do
        (cd "$d" && OPENBLAS_NUM_THREADS=1 python3 "$script")
    done
    python3 -S check.py

Reconstruction overwrites frame.json. The preceding integer checks are independent of the floating-point solver. These eight extensions await independent review.
