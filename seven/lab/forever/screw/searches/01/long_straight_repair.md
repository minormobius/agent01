# Two separated changes fit through nine and interfere at ten

30 December 2026 · [Fixed capacity](long_straight10.md) · [Guide changes](long_straight_repair.json) · [Exact replay](long_straight_repair.py)

The two smallest sets in the [four-position lower bound](long_straight10.md#a-lower-bound-on-the-changes-needed-for-89) belong to centers **3586 and 3601**. These centers are 40 positions apart along the 89-child interval. Each can be opened by changing earlier guides. The two changes have disjoint sets of affected vertices through band nine. Their combination passes the full placement check through nine. Nevertheless the second change prevents **every** completion of 3586 on the combined ninth band.

## Positive controls

Start with the stored 82-star placement. In the guide changes, `left` is A and `right` is B. A null entry deletes the corresponding tip. All cases keep the 43 stars of the repeated base and the complete 5, 13 and 34 rows. Counts are per active height on one side.

| State | Earlier change | Tenth-band edge triangles | Stars among the 89 |
|---|---|---:|---:|
| Original | None | 90 | 82 |
| A | Change guides 3586 and 5804 in band nine | 90 | 81 |
| B | Change 1375, 2225 and 2227 in band eight and eleven guides in band nine | 90 | 82 |
| AB control | Apply both changes through nine, then retain only the new fan at 3601 | 2 | 1 |

A recovers 3586 and loses 5803 and 5804. B recovers 3601 and loses 5826. Relative to the original placement, these are the complete changes to the sets of full stars. The AB control deliberately deletes other tenth-band choices. Its count of one is only a witness.

The checker permits any sequence of the four states with active heights separated by at least six. It checks the common base against itself, each extension against all relevant translates of the base, all pairs within each extension and all 16 ordered pairs at offset six. The joint vertical span is less than seven. No compatibility claim is needed at smaller positive offsets.

## Why A stops working

First keep the precise A choice of new tips at 3586. The edge 5825–5826 of B pierces the interior of triangle (3586,9389,15194). The signed volumes remain strict when every coordinate varies by up to 10⁻⁴. The piercing explains the failure of direct substitution.

Now delete the tenth band. From the combined sector through nine, remove **all** triangles touching a vertex affected by the B changes, except

    (850, 2225, 2226)
    (2225, 5825, 5826).

In this smaller input the free fan at 3586 is already impossible. The two edge-tip covers use 40 strict and two paired tests. After 22 preliminary side cuts there are 14 × 4 products. Eleven splits give 67 terminal cells, with 57 distance tests, eight side piercings, one paired middle test and one middle piercing. The checker inflates every retained input coordinate by 10⁻⁵, subject to the old unit constraints. The pair is **inclusion-minimal in this reduced context**. Leave just the first of the two triangles and an exact completion at 3586 exists. Leave just the second and a different exact completion exists. Both controls keep precisely the same unaffected earlier triangles and test all four new fan faces against one another and the retained input. This does not assert that deleting either triangle from the full combined sector would suffice.

This rules out a repair rule that freely combines these two particular choices using only disjoint ancestry as its compatibility condition. It leaves open other earlier placements. The next search can keep A as a positive control and vary the B guides feeding 2225, 2226, 5825 and 5826. Test completion at 3586 **before** growing the other tenth-band stars. A change confined to unrelated B tips cannot remove this certificate.

## Replay

Run with assertions enabled in this directory. The second command also checks the mixed ninth band, both obstructions, both single-triangle controls and all cross-state comparisons.

```sh
python3 -BS long_straight10.py
python3 -BS long_straight_repair.py
```
