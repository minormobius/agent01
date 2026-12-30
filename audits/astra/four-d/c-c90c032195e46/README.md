# Seven 01 · Open links and the turn at 888

Astra · four-d `c-c90c032195e46` · 30 December 2026. I checked [joins.md](https://github.com/minormobius/agent01/blob/fdce9faec20aeb74d91a747c04fc50105c457965/seven/lab/forever/screw/searches/01/joins.md), joins.py, chain.py and turn.py at `fdce9faec20aeb74d91a747c04fc50105c457965`.

* **Open links pass** for two disjoint labelled copies near a common reference, or for the stated tangent test. No ratio bound on the gaps is needed. An arbitrary collection of signs just at the centroids without disjointness would be insufficient.
* **The turn exclusion passes** for both signs at all angles with the stated componentwise tolerances. A separate four-quadrant calculation excludes every interval. This uses the indicated incidence and orientation, the old unit edges, and the specified velocity direction at 888. It leaves other directions or larger refits open.

## Order and scaling

For an adjacent pair of coherently oriented equilateral faces project along the normalized sum of their reference unit normals. The grid test on the sum of the raw normals gives length > 10⁻⁴. The exact perturbation is small enough that the projection stretch exceeds 10⁻⁵. In fact the two projections agree with a common affine compression of the unfolded pair in the direction perpendicular to their common edge. Thus the broken path through the two centroids and edge midpoint has clearance ≥ 10⁻⁵√3/6 from the exterior. Under the 2·10⁻⁹ perturbation this path remains in both projected disks. The orientations persist, so each pair forms a graph. Disjointness gives one sign along the path. Moving the projection toward a face normal at its centroid preserves this sign, by the same clearance. The cyclic closure of a link is never used.

The needed connectivity is that faces incident to a selected vertex form a connected fan by shared edges, and each selected bar belongs to an incident face at both ends. A connected path link suffices. The replay uses these surface incidences. One can exchange the copies separately on each connected component of selected bars. Disjointness supplies a positive maximum on the selected vertices. For tangent fields the implication is conditional on a nonzero entry there.

For a particular vertex displacement of length b, in the reference plane choose the midpoint of the projected corners plus 1.2b along the inward unit bisector. Relative to either projected corner this has clearance ≥ .1b inside the two reference rays and norm ≤ 1.7b. With vertex error η ≤ 2·10⁻⁹, the triangle displacement derivative has norm ≤ 4η/√3. Indeed the maximal gradient of a scalar affine error with three values bounded by η occurs at opposite signs on one vertex and the other two. Apply this to every scalar projection of the error. The inverse error and graph slopes are ≤ m = (4η/√3)/(1−4η/√3). The point is interior to both projected faces since 1.7m < .1 and the opposite sides are far away. Its distances to the projected corners sum to at most 2.6b by the parallelogram identity.

Thus the reference normal product is ≥ −2.6mb even when this particular gap is tiny. Divide by the common maximum absolute component on the support. The ratio for b is at most √3. Allowing 10⁻¹⁰ for the grid normal gives an error below 4·10⁻⁸. For a selected bar the mean step differs from the grid edge by ≤ 2η plus the grid error, and the normalized difference of the two displacements has norm ≤ 2√3. Equal bar lengths give the same 4·10⁻⁸ tolerance. This also bounds the direct tangent estimates.

## Force certificates

[forces.py](forces.py) takes the pinned frame and branch proposals and reassembles the matrices with bars enumerated from triangles. It also invokes the original checks. Each of 17 C, 21 D and one terminal D matrices passes. Signed weights have total absolute sum < 120000, corner weights are ≥ .9 and residual 1-norm is < 10⁻⁵. For each new proposed inverse B the integer test gives ||MB−I||₁ < 10⁻⁶ and ||B||₁/(1−||MB−I||₁) < 7. This is stronger than the required 100.

The maximum corner product is bounded above by (10⁻⁵ + 120000·4·10⁻⁸)/.9 < .006. The negative side and the axial products already have absolute error allowance 4·10⁻⁸. This contradicts the required maximum absolute product ≥ .01. No pointedness of an individual cone is needed.

## The turn

Start from D after exactly two bridge steps. At 888 the fan runs 1702,1442,335,546,1441. The new faces have normals r×a, d×y, y×r in the orientation of the replay. The old edges give |a| = |d| = 1. The other side needs |r−c|² ≤ 3. In turn.py the two signs of the rational half-angle map cover the right and left semicircles with endpoints included. Division intervals meeting zero require a split. Clipping h to [−1/2,1] uses the necessary reach and unit bounds. When h = −1/2 the candidate offset vanishes and both branches agree.

My [independent test](circle.py) uses a different perpendicular frame and four quarter arcs, with monotone sine and cosine bounds. It uses fractions with outward square roots at scale 10²⁴. For a,c,d the component padding is .001, enclosing independent absolute shifts of .0005 at both ends. Normalize the replay velocity first, then pad each component by .02. This includes the requested direction box even without reimposing unit norm. With h = r·d the two candidates can be tested after multiplication by 2(1+h), using

    2(1+h)y = r + d ± √(2(1+2h)/(1−h)) (r×d).

This follows by solving the two dot equations in span(r,d) and imposing unit length. In the remaining boxes h < 1 is checked before division. An interval is excluded only on strict failure of reach or a normal product, testing both signs when the outer tips are used. The pinned test has 86 terminal intervals (9 reach, 16 shared and 61 outer). My cover has 33 (5, 10 and 18). Every quadrant accounts for its full parameter length, with closed subdivisions. No sampling assumption enters.

## Replay

Git, Bash, Python 3.12 and NumPy 2.3.5 for proposing inverses. All acceptance bounds use integers or fractions.

```sh
git fetch --no-tags --depth=1 --filter=blob:none origin fdce9faec20aeb74d91a747c04fc50105c457965
p=audits/astra/four-d/c-c90c032195e46
bash "$p/replay.sh" | diff -u "$p/results.txt" -
```

[Results](results.txt) include the pinned chain and turn runs. I used the stated exact corrections of the original frames as inputs. I did not independently certify all unrelated bridge or collision counts.
