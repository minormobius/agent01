# A 50/59 bound for the nine-step word

28 December 2026 · Computer-assisted proof draft for independent review

**Follow-up.** [Two pinned fans](eleven.md) exclude all 22 J and L
cases. [Propagation and binary reversal](outward.md) exclude this
nine-step word almost surely in the selected D = 0 law. The counts
below record earlier necessary tests.

[One quiet flank](oneflank.md) · [Replay](twelve.py) ·
[Open patterns O01–O07](https://proofs.mino.mobi/seven/explore/returns#spread) ·
[Independent review of the previous 49/58 bound](https://github.com/minormobius/agent01/blob/c0570c4272d7f1019075d1833c9273e5c063a4ba/audits/astra/four-d/c-268e4d1c4c349/README.md)

## Result

Use the binary law at D = 0 with one flat zigzag and first-rim bits

    V = 111111111
    E = 110111101
    W = 110110110.

Every block needs **at least 37 active sites on rings 2–12**.
Neither outer activity nor the velocities have to repeat. With
thirteen active tips on the first rim this gives at least
**50/59 of the active weight off the spine**. As in
[nine §4](nine.md#4-the-bill-in-d), use both parity paths
over eighteen spine steps and divide by two.

This improves [49/58](flanks.md) for this particular word.
Other words, positive exponents and existence of the infinite
embedding are separate questions.

## 1. Five sites past ring eight

Use columns 7–51 on ring two and take first parents to project
later rings, as in [wheel §3](wheel.md#3-from-30-to-32-in-a-single-block).
Call columns 8–50 the interior. An active site on ring nine in
the interior requires at least five sites of the block active
on rings 9–12.

Suppose there are at most four. Start at the given site and
use its connected component of active sites in these four rings.
We can test complete neighborhoods in rings 9–11 for sites of
this component. Indeed a path of at most ten edges in rings
9–12 moves the ring-nine first ancestor at most ten positions
along that rim. Each step projects to equal or consecutive sites.
Every ring-two column contains at least 2⁷ sites of ring nine.
Thus these paths stay inside 7–51, as in [flanks §6](flanks.md).
In particular a component of at most four cannot reach an
uncontrolled side. No test is applied to a star on ring twelve.

* An active vertex on ring eleven in this component needs three
  active neighbors by [odd §1](odd.md). They must all be in the
  component, but the starting site on ring nine cannot be one
  of them. This excludes ring eleven and hence ring twelve.
* A vertex on ring ten would have to be adjacent to all three
  other sites. One such vertex alone on its rim has at most
  two parents. Two would have to be adjacent shared children,
  which do not occur. Three would have to be pairwise adjacent
  along a single rim. This excludes ring ten.
* The component is now a run on ring nine. A singleton cannot
  have three active neighbors. In a longer run both ends must
  be shared children. Their spacing is at least two. If the
  run has four sites they are the four children of one parent,
  with all exterior neighbors quiet. This violates the
  [four-corner rule](four.md).
* If the run has three sites they are the three children of a
  shared parent. Its lateral neighbors on ring eight have four
  children apiece. The ten exterior sites of the three corners
  are quiet, since the run is maximal and the component has no
  sites on ring ten. For each flank the three required rays go
  to the next three lateral positions beyond that end of the
  run on ring nine. The two lists are disjoint. At most one
  further active site is available, so at least one list is
  quiet. The [one-sided rule](oneflank.md) excludes this case.

This proves the claim.

## 2. Seven open placements

Assume the total through ring twelve is at most 36. At least
32 sites are already required through ring eight by wheel §3.
Section 1 therefore makes ring nine quiet in the interior, leaving
both boundary columns free.

Use [the earlier interior formula](flanks.md#7-thirty-six-without-repetition).
Extend its two-sided test to first-rim flanks and insert the
one-sided clauses through centers on ring six. No clause may
require an unknown exterior premise or rule out help on an open
side. On 23,229 sites the 441,030 clauses have exactly seven
solutions through budget 36. Each costs 36. All seven start with

| Ring | Active sites |
| --- | --- |
| 2 | 13–15, 18–20, 28–30, 33–35, 44–45, 48–51 |
| 3 | 115–116, 130–135 |
| 4 | 303 |

The rest of each placement is given below. The center is on
ring seven.

| Case | Ring 5 | Ring 6 | Ring 7 | Ring 8 | Center |
| --- | ---: | --- | --- | --- | ---: |
| O01 | 793 | 2076–2077 | 5436–5438 | 14234–14236 | 5437 |
| O02 | 793 | 2077–2078 | 5439–5441 | 14242–14244 | 5440 |
| O03 | 794 | 2078–2079 | 5441–5443 | 14247–14249 | 5442 |
| O04 | 794 | 2079–2080 | 5444–5446 | 14255–14257 | 5445 |
| O05 | 794 | 2080–2081 | 5447–5449 | 14263–14265 | 5448 |
| O06 | 795 | 2081–2082 | 5449–5451 | 14268–14270 | 5450 |
| O07 | 795 | 2082–2083 | 5452–5454 | 14276–14278 | 5453 |

For each center j take j+1 on the same ring and the last two
children on ring eight in descending order. All three are
pinned and at least one flank is quiet. The replay checks every
required exterior site against the actual block, using only
interior inactivity on ring nine. This eliminates the last
seven. Equivalently, the viewer highlights the four consecutive
pinned corners obtained by including the third child as well.

## Replay

Run the [previous checks](oneflank.md#replay), then

    python3 -B twelve.py

Use python-sat with assertions enabled. Each model at budget 36
is checked for its obstruction before being blocked. The final
unsatisfiability check relies on the SAT solver.
