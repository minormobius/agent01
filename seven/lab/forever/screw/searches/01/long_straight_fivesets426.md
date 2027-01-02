# Five moves would have to leave 309 fixed

2 January 2027 · Necessary conditions for independent audit

[Verifier](long_straight_fivesets426.py) · [Old chain](long_straight_fivesets426.cpp) · [289 candidates](long_straight_fivesets426.json) · [One extra release](long_straight_next426.md) · [Five required](long_straight_five426.md)

Fix either fifth disk from the [322 and 317 families](long_straight_gain322.md)
for any 0 < k ≤ 10⁻⁶. Use any rigid alignment and allow a completely new
sixth ring. Require complete 426,568,569 and an injective facewise affine
unit placement. Let M = {309,426,534,573}, the four changes that already
[attain both new stars](long_straight_gate426.md) with every bridge.

* If exactly five positions change among the 142 labels of G in the
  preceding result, **at most two** can be in M. All other positions
  outside G may move too.
* If exactly five positions change **in the whole fifth disk**, there
  are at most **289** possible changed sets. All leave 309 and 207 fixed.
  Whenever 534 moves, at least one of 313 and 535 has to move with it.
  The plain reflection of 534 through three fixed neighbors is excluded.

Neither statement asserts that a five-move solution exists. This is
a screen for two labelled families. The bounds do not apply directly
to arbitrary inputs.

## Count in G

The five-change theorem puts all five in the 137-label region. The
[earlier pair theorem](long_straight_seven413.md) puts at least four in
the 103-label J. Use the five required sets for 568 and 569 from
[choices568](long_straight_choices568.py) and the verified implications
from [next426](long_straight_next426.py), including those for 200,313,542.

For a partial choice form the list of requirements with no chosen
label, including implications triggered by a chosen source. Take one
with fewest available labels. Split by the first available label of
that requirement in increasing order, excluding earlier alternatives
in later branches. If there are currently no requirements left, keep
adding arbitrary available sites up to five. A further change can
invalidate an exclusion, so stopping at a smaller set would miss cases.
Reject choices with two labels outside J. There are 1734 survivors.
When 534 moves require at least two labels outside M by the preceding
result. This leaves 1700.

| Counted region and test | 0 in M | 1 in M | 2 in M | 3 or more in M |
|---|---:|---:|---:|---:|
| G, after the 534 implication | 914 | 638 | 148 | 0 |
| Entire fifth disk, after the reflection tests | 167 | 121 | 30 | 0 |
| Entire fifth disk, after the old chain | 167 | 114 | 8 | 0 |

## Count in the whole disk

Every label outside the five is now fixed. At each moved site inspect
all four-subsets of fixed neighbors. A nonzero scalar triple product
forces the original position, leaving 735 possibilities. Three fixed
noncollinear neighbors force the other sphere solution, the reflection.
Eliminate a choice when a strictly piercing edge and face use only that
reflected site and fixed points. The box test only skips possible tests.
Each actual exclusion requires the determinant signs. This leaves 318.

In 29 of these sets 534 moves while 207,313,535 remain fixed. Reflect
534. In each line of the next table omit the union of all changed sites
in the group from the fixed core in G. Restore the reflected 534 and the
reconstructed sites as they become available. Use no other omitted site.

| Group | Cases | Nodes | Excluded leaves |
|---|---:|---:|---:|
| 308 fixed | 21 | 58 | 31 |
| 308 changes and 573 fixed | 7 | 48 | 26 |
| Both change | 1 | 1352 | 684 |

When 573 is free, turn it from 203 about 202–309. Zero on T+ is
forbidden by injectivity, so the scaled determinant is available.
When 308 is free, turn it about 202–201 from its original position,
including zero. Try both signs for 572 from 202,573,308. Test the two
old triangles at 572 against the fixed core and the two turn triangles.
In the last group also require at least one surviving root at 414 from
201,308,307. Those tests are independent of 572. Split the wider of the
two active angle intervals, counting a fixed interval as width zero.
A failed enclosure always retains the branch for subdivision. There
are no unresolved leaves. Both grids and both disks give the same list.

## Where to start

The eight choices retaining two of the four old changes have zero-based
indices 30,73,88,120,246,278,281,284 in the JSON. Index 30 is the only
one retaining 426 and 534. It moves 310,426,530,534,535. The other seven
retain 534 and 573, each with 572. These are candidates for the next
coupled test. Their numerical or geometric feasibility is open.

    python3 -BSu long_straight_fivesets426.py --fine

Omit the flag for 40 fractional bits. The preceding bounds and the
534 implication are inputs. Their linked checks are separate.
