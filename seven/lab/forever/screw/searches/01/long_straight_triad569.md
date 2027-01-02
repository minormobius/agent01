# Keeping 426 forces a four-vertex run through 566

2 January 2027 · Computer-assisted reduction for independent audit

[Verifier](long_straight_triad569.py) · [Four-move minimum](long_straight_frame567.md) · [Unique triple](long_straight_solo569.md) · [Outside bound](long_straight_outside426.md)

Fix either [reference fifth disk](long_straight_gain322.md), any rigid
alignment and 0 < k ≤ 10⁻⁶. Require an injective facewise affine unit
placement of the fifth disk with stars **426,567,569** complete. Star
568 is optional. Count positions differing from the reference on the
183 labels consisting of the [155-label region](long_straight_frame567.md),
the [165-label region](long_straight_local426.md) and

    127 131 173 392 468 498 600.

All remaining old positions and all sixth-ring positions may vary.

At least four positions change. **If just four change, they form one
of three runs on the same boundary path.** The path in order is

    405 — 346 — 567 — 566 — 345 — 569 — 568.

| Possible run | Positions in boundary order |
|---|---|
| Left | 405, 346, 567, 566 |
| Middle | 567, 566, 345, 569 |
| Right | 566, 345, 569, 568 |

In particular 566 moves and the position of 426 stays fixed. None
of these three runs has been shown feasible. The existing four-change
construction for 567,569 loses 426. The [six-change theorem](long_straight_local426.md)
requires 568 in addition to 426 and 569.

## Counting

The [frame result](long_straight_frame567.md) forces all four changes
inside its 155 labels. The [569 result](long_straight_solo569.md) forces
at least three in G, with a unique triple in case of equality.
The [outside bound](long_straight_outside426.md) forces at least three
in the 165 labels outside 309,426,534,573. These are overlapping
requirements on the same four positions.

Start with the three free-fan requirements and two turn requirements
in the 569 result. Add the 569 exclusion omitting 178,343 from the
[first five-site screen](long_straight_front426.py). Use the 800
verified [pins](long_straight_six413.py) and the implication that a
changed 313 requires a change among 206,207,415,535. Branch on an unmet
requirement until every requirement is met, then exhaust the remaining
budget and check the extra triggers. The 32 early stops are partial
sets. The enumeration includes all eligible supersets of size four.

| Test | Remaining |
|---|---:|
| Requirements and two three-change counts | 15,106 |
| Four noncoplanar fixed neighbors | 4,504 |
| Forced reflection and strict contact | 133 |
| Unique triple when only three change in G | 131 |
| Seven old projections with other movers omitted | 36 |
| Earlier cases, reflections and the frame | 16 |
| Four chains | 12 |
| Nine products of pairs | 3 |

## Reusing exclusions

For the first 95 removals, take the union of all extra changes in
each group. Omit that union in the old projection. Check that the
previously covered angular ranges and sphere signs still suffice
and that no contact in the 569 fan reads the omitted positions.
Here and below the units for turns are 1/2048 unless otherwise stated.

* For 530,531 and 566,567 this removes 38 and 33 sets respectively.
  Use the [pair covers](long_straight_outside426.md) with the additional
  edge 175–567 against face 569,617,619 on the positive 567 branch.
* For the three [wing calculations](long_straight_solo569.py) at 311,
  312 and 345 this removes five each. Repeat the reversed axis check
  where both signs need to be fixed.
* The [wings at 313 and 344](long_straight_seven413.py) remove four
  and five. Both of these use 569.

Of the next 20 sets, indices 0 and 2 of the [27 earlier cases](long_straight_choices568.json)
are excluded using old faces alone. Indices 3,5,17,24 use only
[569](long_straight_keep426.py) and so does [index 12](long_straight_five426.md).
The proofs of those particular cases apply independently of the
requirements that led to the earlier list.

Eight more cases have 534,535, one of 313,314 and one of 405,537,544,603.
Ignore the last four positions. Reflect the moved neighbor across
its three fixed anchors. For 313 the 535,534 projection is empty
in 15 leaves. For 314 the 534 turn stays in [−77,170] with 247
surviving cells, within the earlier [569 cover](long_straight_seven413.py).

For the triple 346,405,567 omit 535,537,544,603 simultaneously. The
[turn proof](long_straight_relay569.md) still gives the same 61 cells
and the same positive chart at 346 in the reverse test. Its near
569 fan and the entire [567 exclusion](long_straight_frame567.md)
ignore all four labels. If the fourth change is 347 instead, reflect
it through 171,172,466. The entire two-wing projection at 346 is
then empty in 21 discarded leaves.

## Four chains

Use the [two-pair projection](long_straight_keep426.cpp) in units of
1/64 for the first two rows. In each tuple (o,j,a,b,k), turn a about
o–j from its reference, then solve b from o,a,k. The second pair uses
the new a from the first. Try both signs on both pairs.

| First tuple | Second tuple | Products | Retained |
|---|---|---:|---:|
| 203,204,310,426,309 | 204,311,531,530,310 | 885 | 39 |
| 205,204,311,532,533 | 204,310,530,531,311 | 848 | 38 |

The first row needs only the T+ turn of 531 on [−6,1]/64 with the
other three positions free. In the second row subdivide opposite
first-chart products down to 1/1024 if necessary. None of these
survive. The two T+ ranges for 311 and 530 are [−1,6]/64 and
[−1,7]/64. Rebuild 531 with negative sign, omitting 532.
The two fan costs are 5,118 and 187,460 product visits.

For 311,531,532,533 omit 532,533, project 311 about 204–205 and
solve 531 with 530 fixed. Only T+ [−147,3] and positive 531 survive.
The 569 cover costs 56,128 visits. For 312,415,532,533 omit all
four in a direct 569 cover of 2,976 visits.

## Independent pairs

Choose any two pairs from (530,531), (532,533), (534,535), (566,567)
and (568,569).
The 534,535 with 568,569 product is the previous index 24. For the
other nine products project each pair while omitting all eight other
positions. The 532,533 pair needs no projection. Whenever present
both its positions are ignored. The resulting ranges are on T+.

| Turn | Range | Other point and sign |
|---|---|---|
| 531 | [−13,27] | 530 positive |
| 534 | [−124,103] | 535 omitted |
| 566 | [−1464,−1059] or [−16,292] | 567 positive or negative respectively |
| 569 | [−52,2] | 568 positive |

For 566 with 569 the full Cartesian product would repeat similar
tests thousands of times. Enclose the 566 and 567 positions in bands
of width at most eight, split at zero, then take their coordinatewise
interval hull over each whole sign branch. On each unit band for 569
try the fan with this hull. If it fails, halve the list of bands
and repeat on both sublists. The 108 initial tests need just 118
successful boxes. Both angular variables still have their full range.
The nine products together take 2,341,026 visits in successful covers
on each grid. Including the four chains, the total is 2,592,708.
The 40-bit and 44-bit screens, projections and fan counts agree.

## Replay

    python3 -BSu long_straight_triad569.py
    python3 -BSu long_straight_triad569.py --fine

The verifier takes the linked results as inputs, including their
particular fan exclusions. It reruns all changed old projections
and new fan covers. The two reference disks are screened separately
and compared on the common region before reusing angular results.
The next test is to cover two turns on each of the three runs,
retaining the necessary old faces and testing 567 and 569 on the
same geometry. Even eliminating all three would give a local
five-change lower bound on these references.
