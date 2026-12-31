# At least 86 of the 385 bridge tips must move

31 December 2026 · [Interval and counting proof](long_straight_retain6.py) · [Witnesses](long_straight_retain6.json) · [The fixed bridge patch](long_straight_385.md)

Keep all **617 fifth-disk positions** of any realization selected by the bridge construction. Allow all later positions to vary. To close all 147 one-vertex gaps, at least **86** of the 385 bridge tips must change position. In particular the same bound applies to any complete sixth disk extending this fifth disk. No existence of such an extension is assumed.

Two exact statements explain this bound. Delete any subset of the bridges, retaining the others at their original positions. A one-vertex gap is available if both its incident bridges survive.

1. At most **66** one-vertex gaps can be filled after arbitrary deletions. With no deletion the [maximum was 57](long_straight_gaps6.md).
2. If **every available** one-vertex gap is filled, at most **299** bridges can be retained.

A single construction attains both limits. It deletes 86 tips, retains 299 and fills 66 stars. This is a partial patch. Whether one can replace the deleted bridges elsewhere is a further question.

## Reduction

The 147 centers use disjoint pairs of bridge tips. This follows from the ring subdivision and is also checked directly. Call the remaining 91 tips unpaired. When comparing with any full extension, delete all its moved bridges and all its new fans except those at the centers with two unchanged bridges. The surviving patch is an instance of statement 2, proving the lower bound on changes. Replacing a tip in its original position counts as keeping it.

For a center with both tips present, [the same sphere formula](long_straight_gaps6.md#the-two-signs-at-a-center) gives at most two choices. Fourteen centers fail the distance test. A further 148 signed choices fail by a strict collision with the fifth disk or their own bridges. This leaves 118 candidate choices at 77 centers. These are **outer bounds**. A candidate need not actually fit.

For a candidate i let Hᵢ be the set of other original bridge tips that must be dropped by the supplied piercing certificates. Mark two candidates incompatible if they belong to the same center, have a certified mutual collision, or either requires deletion of a tip belonging to the other. Each geometric exclusion is checked on the entire input box. Omitting an exclusion only weakens the upper bounds.

## Two small finite optimizations

Let S be the chosen candidates, an independent set for these incompatibilities. Write H for the union of their Hᵢ, U for the unpaired tips and Aₜ for the pair belonging to center t. Under the requirement to fill every available gap, deletions number at least

    147 − |S| + |H ∩ U| + #{t : Aₜ ⊆ H}.

Each unselected center needs one deletion. If both tips are forced out it needs a second. No selected pair meets H. The last two terms are called the penalty below.

For counting, connect incompatible candidates. Also connect any two that force deletion of the same unpaired tip or force deletions in the same pair. These extra edges only determine components. Inside each component enumerate all subsets avoiding the original incompatibilities. Both |S| and the penalty add across components, since all contributions to each penalty term lie in one component.

| Component size | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---:|---:|---:|---:|---:|---:|---:|
| Number | 16 | 21 | 4 | 5 | 3 | 1 | 1 |

Summing the separate maxima gives |S| ≤ 66 and |S| minus penalty ≤ 61. Thus at least 147 − 61 = 86 deletions are needed in statement 2.

## Attainment

In the data, candidate indices start at 1002 and advance on each surviving sign in site order, positive before negative. Rejection certificates use 1002 as a temporary label. The selected 66 choices leave 81 other pairs with at least one deletion each. Exactly one pair loses both tips, and four unpaired tips are dropped. The verifier independently tests all 159,918 pairs involving an added triangle by strict partition separation. The resulting patch has 1,278 triangles. The fixed fifth disk and surviving bridges inherit their separation.

Run `python3 -BS long_straight_retain6.py` from here with assertions enabled after the [fifth-disk proof](long_straight_disk5.md). This also reconstructs and checks the original 385 bridges. The next test is whether some centers fail even with both bridge angles completely free and every unrelated bridge removed.
