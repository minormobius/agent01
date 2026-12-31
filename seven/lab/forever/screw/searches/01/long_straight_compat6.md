# Which of the 147 single gaps can close together?

31 December 2026 · Computer-assisted proof draft for independent audit

[Joint placement](long_straight_compat6.py) · [Guides](long_straight_compat6.json) · [Fixed-tip bounds](long_straight_roots6.py) · [Crossing certificates](long_straight_roots6.json)

On the [common fifth disk](long_straight_all147.md) for each `0 < k ≤ 10⁻⁶`, **136 of 147 single gaps close simultaneously with all 385 bridges**. This maximizes singles among the constructions exhibited here. The separate [514-star construction](long_straight_282.py) remains larger overall, with 109 singles and 173 doubles. These counts cannot be added.

## Why 147 individual solutions do not settle the question

Each of the 147 centers has two boundary edges and requires two bridge tips and one last vertex. The 294 edges are distinct. The remaining 91 edges have no single center at either end. Thus the single-fan problem on the fixed disk can be expressed in terms of independent choices of two angles and a sphere root per center, with one angle per remaining bridge if all bridges are required. Test each choice against itself and the old disk, then test pairs of choices. This suffices because each new triangle belongs to exactly one choice and injectivity is checked on pairs of triangles. A solution still needs another 238 double fans, which must use the same shared tips.

Freeze the bridge-tip pairs from the individual proofs. For a selected subset include only the indicated faces and the fifth disk. The following maxima are exact for those choices.

| Faces retained per selected center | Maximum | Pairs checked for an attaining placement |
|---|---:|---:|
| Both bridge triangles alone | 110 | 210,430 |
| Both bridges and the original last vertex | 93 | 384,090 |
| Both bridges and either sphere root | 97 | 403,714 |

Consequently any simultaneous placement of all 147 on this disk must change at least one of the two original tips at **at least 50 distinct centers**, even allowing either root. The figure 50 is a necessary condition. No extension of the maximizing subset is inferred.

The [checker](long_straight_roots6.py) assembles the 23 seed stars and the 124 individual recipes, and constructs each alternate root. The sign of the oriented volume determines which root was used in the seed. The signed labels are choices, with positive meaning original. Each rejection proves that an edge pierces a triangle with disjoint labels, using strict signs of five oriented volumes. This rules out 114 of the alternate roots. The graph includes certified conflicts between choices and the mutual exclusion of the roots at the same site. It need only be a subgraph of the full incompatibility graph.

The upper bound splits the graph into connected components. In each component either retain a vertex and delete its neighbors or drop it. At degree one an optimum can always retain the leaf by exchanging it for its neighbor. For the lower bound we check an actual set of the same size independently by face separation. The 97-set uses 14 opposite roots. In selecting the lower witnesses only, we avoid using 279 with 282 and bypass three difficult flipped positions. No crossing at those undecided pairs is presumed.

## Replacing the tips

For discovery, sample both circles and both roots at each center. Reject crossings with the old disk and search for mutually compatible placements, permitting exchanges of already placed fans. Two initially hard-to-recover bridges were 566–567 and 436–437. Keeping both in the search gave 135 compatible choices. The original 304 seed star fits alongside them.

The [joint checker](long_straight_compat6.py) starts from the certified fifth disk and its bridge triangles. It turns 270 tips at the 135 centers plus 43 other tips, using integer guides projected onto the exact unit circles. It constructs the 135 final vertices from the indicated roots and keeps the original two tips and final vertex at 304. All faces are identified in the rooted sixth disk. All 708,435 affected face pairs pass, including 10,577 with overlapping boxes. Unchanged pairs inherit their checks from the common seed. The result has 1,138 vertices, 2,641 unit edges, 1,504 faces and 368 complete stars.

Run `python3 -BS long_straight_roots6.py` and `python3 -BS long_straight_compat6.py` here after the [fifth-disk prerequisites](long_straight_disk5.md). Both reconstruct the exact family from stored certificates without the discovery search.
