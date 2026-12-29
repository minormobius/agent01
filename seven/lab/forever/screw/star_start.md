# A fresh cover of the ordinary star

29 December 2026 · [Exact rule](star.md#1-exact-rule-and-domain) ·
[General checker](star_chain.md) · [Progress and audit](star_sprint.md)

There are two ways in. Start at the original grid and verify entire
cells. Alternatively, work back through the successive lists left
by the historical search. The first route has **no dependency on
the numerical workers**. A result on a later list only certifies
the listed subset. The stages overlap, so their counts must not be
added.

One consequence of the direct cover is the [central cube bound](star_roof.md).
Together with the independent [pole proof](star_apex.md)
and the [twenty marked tests](star_range.md#at-the-high-end), this
forces **.875 < maxᵢ |tᵢ| < .999** for any counterexample at B ≤ .0010079.
If two or more heights reach 3/4 in magnitude, the maximum must
exceed 29/32.

[All 20,212 representatives](star_signs.md#both-signs-at-one-quarter)
reaching both signs at quarter height pass. Orienting the largest
absolute height positively puts all heights strictly above −1/4.
The [second largest absolute height](star_roof.md#the-second-largest-absolute-height)
must exceed 1/4.

The [neighbour test](star_signs.md#signs-of-the-two-neighbours)
also passes all 8,842 products with a far quarter next to an
opposite sign. It applies even at a zero neighbour.

[The classification](star_patterns.md) of the last fifty patterns determines the
spacing of all heights reaching 3/4. A single such height is
strictly below (1+√45)/8. When there are three or four, all seven
heights are positive. The [next eight exclusions](star_patterns.md#one-steep-ray-forces-a-negative-fold)
leave 42 patterns and force a negative fold at any sole steep ray.
The complementary [obtuse fold bound](star_range.md) applies to
every pattern with more than one steep ray. The full proof on
7675754 (index 22196) in layer 6 takes 28,640 visits at depth
39 and leaves 41 patterns. Closing 752abc4 removes eight more.
The remaining 33 comprise eight singles, sixteen doubles, seven
triples and two quadruples. The [height test](star_range.md#three-steep-rays-force-m-above-1516)
also forces the maximum above 15/16 in every triple.

## Quotient of the initial grid

Start with the [rational grid](star.md#5-how-far-back-does-the-check-go)
of 132,665 quarter-height boxes. Encode each coordinate by an
integer j from −4 to 3, representing the **closed** interval
[j/4,(j+1)/4]. The following group acts on the full set of height
boxes.

* A cyclic shift relabels the seven rays.
* Reversal swaps the two projections at each ray and reverses the
  list of faces. Reflect the positions and velocities together to
  preserve the normal convention.
* Negating all heights replaces j by −1−j. Reflect the positions
  and use the negative reflected velocities, as in the grid proof.
  This negates the folds and exchanges the two pole signs.
  Speeds and D=−sign(t)θ are unchanged.

These maps preserve the ordinary score and the angle conditions,
including assigned polar jumps. Choose the lexicographically largest
of the 28 images, allowing repetition. It suffices to try rotations
starting at a largest digit of either sign, in both orders. The
[driver](star_orbits.py) verifies the original grid digest and checks
that all the representatives are in the grid. It finds **25,629**
distinct representatives. The original grid already has ordering
restrictions, so the number of its boxes with a given representative
can be smaller than the full orbit size.

Run from this directory

    python3 -BS star_orbits.py

The [plan](star_orbits.plan) assigns budgets to zero-based indices
in lexicographic order of the representatives. The checker proves
the **entire** representative, including points where the first
height is smaller than another in absolute value. This matters for
the symmetry argument. It never uses the original worker's order
tests inside these boxes. Layer 5 includes [the last 15
whole products](star_middle.md#a-restriction-up-to-three-quarters)
in the cube of radius 3/4. The [budget list](star_orbits.py)
includes an unused layer 4. Layer 6 runs the [signed sector
method](star_cone.md) directly on whole products. Its settings
are mode 10, 30,000 visits, 64 cells, 16 passes and switch 500.

<!-- roots -->
| Layer | Representatives | Original boxes | Successful visits | Max depth |
|---|---:|---:|---:|---:|
| 1 | 5,632 | 32,250 | 3,684 | 0 |
| 2 | 2,671 | 14,744 | 21,019 | 14 |
| 3 | 1,601 | 13,305 | 109,661 | 70 |
| 5 | 66 | 161 | 171,187 | 30 |
| 6 | 3 | 15 | 37,176 | 39 |

The direct proof covers **9,973 of 25,629** representatives and
**60,475 of 132,665** starting boxes.
<!-- end roots -->

[The shared table](star_strip.md) proves further whole representatives
by pricing all height triples on a fixed grid and carrying projection
states around the ring. Run `python3 -BS star_strip.py` for that proof.
The two methods can overlap. Deduct their intersection just once.

<!-- shared -->
| Proof | Representatives | Starting boxes |
|---|---:|---:|
| Individual chain | 9,973 | 60,475 |
| Shared table, 8 slices | 7,183 | 39,834 |
| Shared table, 16 slices | 1,840 | 7,770 |
| 16 slices then chain, 35 nodes | 1,417 | 6,111 |
| 16 slices then chain, 350 nodes | 272 | 1,187 |
| 16 slices then weighted chain, 350 nodes | 513 | 1,831 |
| 16 slices then 512-cell chain, 3,600 nodes | 333 | 1,296 |
| 16 slices then 512-cell chain, 45,000 nodes | 89 | 481 |
| Sector table | 417 | 2,029 |
| Two tables then chain if needed, 35 nodes | 347 | 1,512 |
| Two tables then chain if needed, 350 nodes | 1,071 | 5,383 |
| Two tables then weighted chain if needed, 350 nodes | 521 | 2,399 |
| Two tables then 512-cell chain if needed, 3,600 nodes | 100 | 623 |
| Two tables then 512-cell chain if needed, 45,000 nodes | 9 | 44 |
| Weighted sector table | 274 | 1,173 |
| Three tables then weighted chain if needed, 35 nodes | 3 | 12 |
| Three tables then weighted chain if needed, 350 nodes | 1,302 | 5,139 |
| Three tables then 512-cell chain if needed, 3,600 nodes | 324 | 1,591 |
| Three tables then 512-cell chain if needed, 45,000 nodes | 37 | 180 |
| 16 slices then chain with fold cuts, 350 nodes | 5 | 33 |
| 16 slices then chain with fold cuts, 3,600 nodes | 21 | 155 |
| 16 slices then chain with pole cases, 3,600 nodes | 415 | 1,947 |
| 16 slices then chain with sector speeds, 185,000 nodes | 4 | 30 |
| 16 slices then chain at charge 3/2, 50,000 nodes | 4 | 24 |
| Two tables then chain with fold cuts if needed, 3,600 nodes | 10 | 70 |
| Two tables then chain with pole cases if needed, 3,600 nodes | 75 | 313 |
| Three tables then chain with fold cuts if needed, 350 nodes | 3 | 21 |
| Three tables then chain with fold cuts if needed, 3,600 nodes | 10 | 66 |
| Three tables then chain with pole cases if needed, 3,600 nodes | 146 | 664 |
| Opposite sign cut and weighted table then chain, 500 nodes | 25 | 44 |
| 111/128 cut with outer branches | 114 | 318 |
| Shared band above 27/32 | 24 | 37 |
| One steep ray, shared bands | 8 | 16 |
| Proved by both methods | 1,293 | 10,262 |
| Union | 25,596 | 132,546 |

The union covers **25,596 of 25,629** representatives and
**132,546 of 132,665** starting boxes.
<!-- end shared -->

A box that fails initial geometric feasibility takes zero chain
visits. An omitted representative may still succeed with a larger
budget. This calculation does not assume a uniform distribution
or a proportion of covered volume.

## Outputs of rounds one and two

The original files are in the
[pinned archive](https://github.com/minormobius/agent01/tree/1d1fe134b1ff57398e62e771b1557667f46bb75e/tmp/corner12).
The [driver](star_early.py) checks the hash of the concatenated
48 files for each round, their counts and the integer enclosures.
To compare every byte as well, add `--archive PATH` using the
[archive layout](star.md#5-how-far-back-does-the-check-go).

    python3 -BS star_early.py

**All 1,733 reported outputs of round one pass.** This is the
earliest nontrivial output list. No numerical exclusion after
the first round is required. To check just this claim, run

    python3 -BS star_early.py --round-one

| Layer | Groups needed | Round-one rows | Chain visits | Maximum depth |
|---|---:|---:|---:|---:|
| Continuous region | | 35 | | |
| 1 | 700 | 1,102 | 5,730 | 17 |
| 2 | 253 | 470 | 103,142 | 42 |
| 3 | 3 | 4 | 9,694 | 27 |
| 4 | 1 | 1 | 15,677 | 39 |
| 6 | 34 | 54 | 288,287 | 64 |
| 7 | 36 | 67 | 917,730 | 53 |
| Total | 1,027 | 1,733 | 1,340,260 | 64 |

The first-round replay reads both files. Four of the 1,027
groups use a round-two hull containing a first-round row after
symmetry. The chain tests the entire hull, independently of
the origin of its endpoints. Of the four hulls, one is in
layer 1, two in layer 3 and one in layer 4. The two sets of
group counts can overlap and should be kept separate.

**All 14,304 reported outputs of round two pass.** For a focused
replay, check just the groups that contain a round-two output,
including any added by symmetry, and the continuous region.

    python3 -BS star_early.py --round-two

The first complete plan gives this breakdown. It uses the same
closed products on the focused run as on the combined run.

| Layer | Groups needed | Round-two rows | Chain visits | Maximum depth |
|---|---:|---:|---:|---:|
| Continuous region | | 360 | | |
| 1 | 1,646 | 7,794 | 10,760 | 16 |
| 2 | 366 | 6,014 | 141,291 | 42 |
| 3 | 62 | 62 | 391,727 | 48 |
| 4 | 7 | 9 | 182,848 | 45 |
| 5 | 7 | 7 | 119,158 | 28 |
| 6 | 6 | 15 | 118,301 | 64 |
| 7 | 6 | 43 | 708,753 | 51 |
| Total | 2,100 | 14,304 | 1,672,838 | 64 |

The last five rows follow from two round-one products. Index
20701 contains round-two rows 11540, 11541, 11543 and 11544.
Index 21345 contains row 13467. No symmetry is needed on these
five. Mode 9 proves the two products in 27,897 and 13,624 visits
respectively, both reaching depth 48.

One proof can cover many thin rectangles together. Group promising
rows using the widening heuristic in [the queue checker](star_history.py).
Only the resulting index lists are retained in the [plan](star_early.plan).
Each line begins with a budget number. The remaining indices are
zero-based in round two, or zero-based plus 20,000 in round one.
Reconstruct the smallest coordinate box containing all the recorded
integer enclosures in a group. Check each containment, then certify
that whole box. No correctness assumption about the grouping
heuristic or any decimal proximity cutoff is necessary. Each input is credited once.

Layer 4 uses the [weighted polar relation](star_tilt.md).
Layers 5 and 6 use [general weighted faces](star_charge.md), with
budgets of 60,000 and 90,000 visits respectively, 56 cells, 15
passes, switch 500 and mode 4. The larger budget is for groups
of round-one boxes that may also cover round-two outputs.

Layer 7 uses [the polar split](star_chain.md#78-a-closed-bound-on-the-nonpolar-part-of-a-box)
with 1,200,000 visits, 64 cells, 16 passes, switch 500 and mode 9.
For example, the group at index 21213 stopped after exhausting
800,000 visits in mode 6. The polar split proves the same group
in 169,299 visits at depth 50. The group at 20974 stopped after
1,100,000 visits in mode 4. Mode 9 proves it in 352,550 visits
at depth 51.

A line
`0 target source sign start step` adds one input to a previously
listed source group. The source is the first index of that group's
original plan line. For each j, multiply the target interval at
(start + step·j) mod 7 by sign, then check containment in source
interval j. Both sign and step are ±1. These are the symmetries
above. The source hull stays fixed and an added row cannot serve
as a source. The table counts these extra rows separately.

For example, the group headed by round-two index 0 covers **4,003**
reported outputs in 107 chain visits. The union has a very thin
second high ray. Its enclosure extends from .999999999883 to 1
at index 2 and includes the pole itself.

<!-- early -->
| Layer | Groups | Round one | Round two | Successful visits | Max depth |
|---|---:|---:|---:|---:|---:|
| Continuous region | | 35 | 360 | | |
| 1 | 2,345 | 1,102 | 7,794 | 16,441 | 17 |
| 2 | 619 | 470 | 6,014 | 244,433 | 42 |
| 3 | 63 | 2 | 62 | 393,680 | 48 |
| 4 | 7 | 0 | 7 | 182,848 | 45 |
| 5 | 7 | 0 | 7 | 119,158 | 28 |
| 6 | 34 | 34 | 0 | 288,287 | 64 |
| 7 | 36 | 36 | 0 | 917,730 | 53 |
| Containment after symmetry | | 54 | 60 | 0 | |

The proof covers **1,733 of 1,733** round-one outputs and
**14,304 of 14,304** round-two outputs.
<!-- end early -->

The individual chain and early drivers accept `--layer N` for an individual replay and
`--open-input FILE` to export the unclaimed inputs without a proof
run. The early driver exports individual rows, before grouping.
Only successful tests at ΣF > 4.764940 or the separately proved
continuous region count toward B > .0010079. All other cases
remain open for these direct checks.

## How much of the numerical search remains necessary?

The [route checker](star_route.py) follows a hypothetical B ≤ .0009
witness through the grid and the [archived queues](star_pad.md#checking-the-actual-queues).
It accounts for the exact proofs at each stage. Run

    python3 -BS star_route.py PATH

By default this checks the archive and reads the plans. Add
`--replay` to recompute their proofs too. Neither command checks
the machine arithmetic of the old runs. The history check still
compares the later archives for consistency. No numerical discard
after round one enters the implication. The integer replay
requires only the grid drivers and the first-round proof.

**Choose one box even on grid boundaries.** Orient the true star
with t₀ nonnegative and maximal in magnitude, and t₁≥t₆. Assign
k=min(3,⌊4|t|⌋) and digit k for t≥0 or −1−k otherwise. This choice
is monotone in t and the magnitude rank k is monotone in |t|.
It puts the star in a closed starting box with the first digit
at least every magnitude rank, and the second digit at least
the seventh. Exactly 53,502 grid jobs meet these two tests.
Eliminate any with a proved full representative. This use of
the exact orientation restriction is confined to the historical
route. The direct count above still credits whole closed boxes.

**Follow the owners.** The queue check identifies the unique
input of every reported output in a part. A reachable input
passes on only outputs still outside the integer proof. The
checker requires complete first-round coverage and an empty
set of active inputs thereafter. A reached output is a candidate
for the witness, without asserting that it is feasible.

**Bound the visits.** A part with no reachable input costs zero.
In a mixed part, deduct a lower bound on the work belonging to
each unused input. Let h be that root's depth, nⱼ the number of
saved leaves at depth j, L their total and O the number parked.
Starting below all leaves with c=0, for j from the greatest saved
depth down to h+1 replace c by ⌈(c+nⱼ)/2⌉. At least this many
distinct parents split at depth j−1. The parents required for
deeper leaves are disjoint from the leaves saved at their level.
Thus the sum S of these successive c values is a lower bound on
splits. The root needs at least D=1+S−L discards and S+O+D visits,
also when L=0. The checker tests both estimates against all 21,612
ordered binary trees through height three with pending, parked
or discarded leaves.

<!-- route -->
| Round | Inputs to check | Parts | Visits at most | Discards at most | Reached outputs | Carry on |
|---|---:|---:|---:|---:|---:|---:|
| 1 | 76 | 39 | 104,973,103 | 52,486,228 | 723 | 0 |
| 2 | 0 | 0 | 0 | 0 | 0 | 0 |
| 3 | 0 | 0 | 0 | 0 | 0 | 0 |
| 4 | 0 | 0 | 0 | 0 | 0 | 0 |

The conditional route still requires at most **104,973,103** visits
including at most **52,486,228** numerical discards.
<!-- end route -->

The count is an upper bound on the remaining dependence. Even
a single unresolved discard could matter. The [arithmetic argument](star_pad.md)
and the assumptions on worker execution still require audit.
