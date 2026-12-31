# Seventeen stars force at least nineteen fifth-disk changes

31 December 2026 · Computer-assisted proof draft · [Angular proof](long_straight_locks6.py) · [Circles and witnesses](long_straight_locks6.json) · [Counting proof](long_straight_cost6.py) · [Reflection witnesses](long_straight_cost6.json)

Take the labeled fifth disk **after** the [30-site refit that permits all 385 bridges](long_straight_385.md). It cannot extend to the full sixth ring. The conclusion holds throughout the shrinking family. Removing every sixth-ring triangle and starting again still leaves the following obstruction.

* At each of 17 specified centers the seven-star completion fails, even allowing the entire two circles of bridge choices at that center, independently of every other sixth-ring choice.
* Any injective unit placement completing these 17 stars must differ from the starting placement at **at least 19 of its first 617 vertices**, even allowing changes arbitrarily deep inside the disk. The comparison is by labeled positions in a common frame. There is no assumption about the sizes or continuity of the changes.

In particular the [193 simultaneous closures](long_straight_193.md) do not imply that the fifth disk underneath them can be preserved. The earlier [86-tip bound](long_straight_retain6.md) assumes an unchanged fifth disk. Those counts cannot be added. This result does not preclude other fifth disks, including other realizations of the same central star.

## Exhausting the two circles

The old link at a tested center t is i,a,b,j. With t as origin, write u,v for i,a on the left or j,b on the right. Every possible new bridge ray is

    u/2 + d ((1−x²)(v−u/2) + 2s x (u × v))/(1+x²),
    d,s in {−1,1},    0 ≤ x ≤ 1.

The [one-circle test](long_straight_gates.md#covering-the-circle) removes intervals on each side by certified intersections with the old disk. For example, at 252 the left ray across 252–571 must have (d,s) = (+1,+1), x in [0,0.052]. On 252–396 it must have (d,s) = (−1,−1), x in [0.629,0.752]. These are outer bounds. The exclusion intervals at all 17 centers use 362 terminal intervals, including 56 paired tests.

For the remaining product rectangles let A and B be the two new rays and q = A·B. If q < −1/2 no unit ray X can satisfy X·A = X·B = 1/2. For −1/2 ≤ q < 1 every solution has the form

    X = (A+B ± (A × B) √((2+4q)/(1−q))) / (2(1+q)).

The [two-angle verifier](long_straight_paths.py) uses enclosing intervals and bisects the longer side as needed. It handles a rectangle straddling q = −1/2 by bounding the radical on the feasible part, including zero. Every accepted rectangle either has q < −1/2 throughout or has q < 1 throughout with both signs excluded. Labels 617 and 618 are the trial bridge tips and 619 the last point. The first filters each reuse label 617 alone.

There are 28 empty terminal rectangles and 3,341 terminal rectangles certified by collisions. For a strict test the two segment-end volumes and the three side volumes respectively have consistent strict signs. In a paired test, the two certificates allow opposite weak signs for one shared determinant and have strict signs elsewhere. Equality still gives contact between disjoint simplices. The verifier checks incidence in the old disk plus only the trial faces at t.

The sites appearing in one proof comprise its *scope*. If a new placement agrees there with the starting one, the exclusion still holds. Thus each scope must contain a changed position. This step places no condition on sites outside the scope. The numerical search for these centers was selective. No classification of the other 130 centers with both angles free is claimed.

## How the scopes interact

Mark every changed fifth-disk position. In addition to the 17 requirements above, the replay verifies 8,242 implications from four noncoplanar neighbors, and 429 from reflections. Each has the form “a mark at i requires a mark among these labels.”

Four fixed noncoplanar neighbors uniquely determine i by the unit equations. For a reflection implication, fixing three selected noncollinear neighbors leaves only the reflected point as an alternative. If the other labels of the certified piercing also stay fixed, that alternative causes a forbidden intersection. The code checks noncollinearity, edge membership, the reflected point and all strict signs on the interval data.

The finite search tracks sites required marked and sites required unchanged. Activate all scope requirements and the implications of marked sites. Among unmet requirements remove the known unchanged sites. An empty requirement rejects the branch. A greedily chosen collection of pairwise disjoint unmet requirements costs at least one further mark per member and prunes branches over budget. Otherwise branch on the first marked label of a shortest unmet requirement, excluding earlier labels of that requirement in later branches. This covers every possible set of marks. If no unmet requirement remains within budget, the verifier fails.

### If a change reaches through radius three

Assume at most 18 marks. Pick a nearest marked site to 5 and declare only the strictly smaller rings fixed. In particular other sites of the same layer remain free. Exhaustion gives the following rejected cases.

| Nearest changed ring | Choices for the marked site | Search nodes |
|---|---:|---:|
| 0 | 1 | 1,979 |
| 1 | 7 | 4,590 |
| 2 | 21 | 6,971 |
| 3 | 56 | 226,111 |

### If all 85 inner sites are unchanged

Remove the fixed sites from the 17 scopes. The data give disjoint regions for the remaining labels of each group. Keep only implications using that region and fixed sites. Each row rejects a budget one below its stated lower bound, even with all other nonfixed sites free.

| Centers | Region size | Nodes | Required changes |
|---|---:|---:|---:|
| 233, 236 | 42 | 25 | 2 |
| 245, 292, 345 | 46 | 17 | 3 |
| 251, 252, 268, 278, 279 | 69 | 93 | 5 |
| 287, 315, 319, 321, 325, 334 | 122 | 587 | 7 |
| 375 | 24 | 13 | 2 |

The sum is 19, completing the proof. Optimality is unknown.

## Replay and next question

After the [radius-five completion checks](long_straight_disk5.md), run `python3 -BS long_straight_cost6.py` from this directory. It reconstructs the bridge patch, reruns the angle exclusions and verifies the size lower bound. For just the angular exclusions run `python3 -BS long_straight_locks6.py`. Both need assertions enabled.

These tests suggest an earlier search filter. Before accepting a new disk with all bridges attached, check whether the next single-vertex gaps permit *any* pair of bridge directions. Seek a repair that permits completion at one of the obstructed centers while its neighboring stars still have room to grow.
