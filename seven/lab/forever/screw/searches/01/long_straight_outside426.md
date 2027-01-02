# Three changes outside the original four are unavoidable

2 January 2027 · Computer-assisted obstruction for independent audit

[Verifier](long_straight_outside426.py) · [Case where 534 changes](long_straight_link426.md) · [165 labels](long_straight_local426.md) · [Attained four-site fit](long_straight_gate426.md)

Fix either [reference fifth disk](long_straight_gain322.md), any rigid
alignment and any 0 < k ≤ 10⁻⁶. Write R for the 165-label region,
M = {309,426,534,573}, and X for the set of old positions differing
from the reference. For an injective facewise affine unit placement
of the fifth disk with complete stars at **426 and 569**,

    |X ∩ (R minus M)| ≥ 3.

All four positions in M may be reset independently subject to the
geometry. So may the 452 positions outside R. No other sixth-ring
centers or bridge positions are prescribed.

The [order argument](long_straight_link426.md) proves this if 534
changes. In fact if 534 stays fixed, **569 alone** requires these
three changes. Thus any completion of 569 at cost at most two
outside M in R must move 534 and lose 426. This alternative occurs
at cost zero outside M in the four-site construction with every bridge.

## Fixed 534

Allow arbitrary 309,426,573, leaving these out of all the following
tests. The 569 fan with 532,533 also omitted closes in 4114 product
visits. Hence some site in its 35-label support must change. With
534 fixed this gives 34 choices for a single change and 4879
unordered pairs among the 161 labels. Run the four-neighbor and
mirror tests on R, never using the three free sites as anchors or
as changed-site triggers.

| Changes | Candidates | After four neighbors | After mirrors |
|---:|---:|---:|---:|
| 1 | 34 | 8 | 0 |
| 2 | 4879 | 545 | 4 |

The four pairs are as follows. All turn intervals are on T+ in
units of 1/2048. The old projections allow both sphere signs. Only
the indicated sign survives in each interval. For every retained
band the entire 569 fan is tested anew with its tips free.

| Pair | Turn about axis | Sign of other site | Interval | Fan visits |
|---|---|---:|---|---:|
| 310,530 | omit both | | | 2468 |
| 568,569 | 569 about 176–345 | + | [−52,2] | 232948 |
| 530,531 | 531 about 204–311 | + | [−13,27] | 14780 |
| 566,567 | 566 about 175–345 | + | [−1464,−1100] | 58116 |
| 566,567 | 566 about 175–345 | − | [−16,262] | 59190 |

Use unit steps for 569 and steps at most eight for 531 and 566,
splitting at zero. The latter two use the [earlier refinement and
fan rows](long_straight_six426.py) with the free labels omitted.
The screen runs separately on the two disks. The old positions
used in the covers have identical input enclosures. Both precision
grids give the displayed counts.

    python3 -BSu long_straight_outside426.py
    python3 -BSu long_straight_outside426.py --fine

For the combined bound include the linked moved-534 argument and
its dependencies. These count overlapping sets of positions. The
bound cannot simply be added to the six-change result for three
stars. An economical next test is to minimize the cost of 569
alone, then test whether a minimum-cost placement can also keep 426.
