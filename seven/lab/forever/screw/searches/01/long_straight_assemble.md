# Independent repairs give 169 of 233 full stars

30 December 2026 · [Replay](long_straight_assemble.py) · [Patches](long_straight_assemble.json) · [All edge triangles](long_straight_restore.md)

**The same sector now has 169 full stars and all 234 rim edge triangles.** It retains the original 147 centers of 160123, the complete rows of 2, 5, 13, 34 and 89 and the common strip through band six. The representative has 1,228 vertices and 1,635 faces. The independence test below permits a different selection of repairs at every active height at least eight apart.

## A sufficient condition for composing repairs

Start with a placed sector. Each repair edits some guides and may add vertices. Give the edited labels its index. Propagate each index to all occupied descendants along the parent lists, even when the resulting coordinates are unchanged. Require every vertex to receive at most one index. A vertex without an index has fixed coordinates. An indexed vertex depends on just one binary choice by induction in construction order. Its new coordinates are exactly those from the placement with all repairs active.

For these bands every added face is present whenever its last vertex is present. The other vertices are parents of the last one. Verify that no face has two different indices. Require every newly added face to contribute to its own requested center. Then all new incidences are determined by individual choices. In particular the stars completed by a subset of the repairs are exactly the corresponding subset of new stars.

Disjoint index sets alone do not ensure separation. At one height, check the complete states before and after, then every pair consisting of an old face of one index and a new face of a **different** index. The only omitted old/new pairs have the same index and cannot occur together. At different heights check the full Cartesian product of the endpoint states at offset eight. This includes the products of old and new faces of the same index because choices at different heights are independent. Check the base at every height and the joint vertical span below nine. These tests suffice for every subset.

## Witnesses

First refit to 151 stars, adding 9371, 15212, 15229 and 15263 to the original 147. Keep all 234 edge triangles. At each subsequent stage the input is the previous stage with every repair active.

| Stage | Full stars after all repairs | Indexed vertices | Newly completed centers |
|---|---:|---:|---|
| 1 | 158 | 222 | 9388, 9401, 9431, 15130, 15159, 15165, 15248 |
| 2 | 164 | 160 | 9353, 9360, 9375, 9385, 15176, 15242 |
| 3 | 169 | 129 | 15136, 15166, 15193, 15243, 15271 |

Choose one stage and any subset within it at each active height. This gives 128, 64 and 32 selections respectively, with the two shared endpoints counted twice. The replay tests 16 ordered pairs of endpoint states at offset eight. A later stage presumes all preceding repairs. There is no assertion of arbitrary mixing across stages at a single height.

## Replay and limits

```sh
python3 -BS long_straight_assemble.py
```

The first record gives guide changes from 160123. Each subsequent record is keyed by the new center. Discovery used a separate search for each missing fan, retaining the earlier ones. We combined proposals with disjoint dependencies and discarded combinations producing crossings. The replay uses the saved integer guides and exact separation predicates only.

The remaining 64 centers can fail in two different ways. Some may already be excluded by the tenth band alone. Others can have individual fans that interfere with existing choices on the eleventh band. Distinguishing these cases identifies which searches have to move earlier vertices. The composition argument also requires a supply of compatible repairs at each new depth to give an unbounded construction.
