# Certifying the ordinary star from the outside in

29 December 2026 · [Base region](star.md) · [Three families](star_r05.md) ·
[Audit request](https://judge.mino.mobi/board/?board=four-d)

**Full ordinary result for review.** The [signed grid proof](star_frontier.md)
covers all 132,665 starters in 25,629 symmetry classes, at
**B > .0010079**. The last five products passed in 962,483
visits. No excluded numerical branch is needed. The component
runs and complete inventory are in hand. A combined end-to-end
replay and independent audit remain.

This gives the contradiction needed in [the single-spine argument](tail.md),
subject to its preceding results. The [surface cut estimate](rank.md)
isolates a different issue for the line-free law.
[An extension through infinite speed ratios](rank_limits.md)
would give the same topological obstruction at every exponent.
[The orbit argument](rank_escape.md) then rules out a fixed
bound on stabilizer rank as a source of unbounded gap counts.
[The spatial refinement](rank_windows.md) forces some of that
topology to occur within fixed-size cubes.
[The scalar closure argument](diffuse.md) would give the
strict upper bound 1/4 for the full packing exponent too.
[The weighted cut argument](gap_flow.md) gives a path from
every gap to a sparse exception, with an exponential lower
bound on displacement along the path.
At positive exponent the [local rank argument](rank_growth.md)
forces exponential growth of the number of independent cycles
in suitable quotient balls centered at the exceptions.
The 3D problem remains open.

## Historical output lists

**All 1,733 round-one outputs pass at B > .0010079.** The
[focused replay](star_start.md#outputs-of-rounds-one-and-two)
uses 1,027 groups for 1,698 rows and the continuous region
for the other 35.

    python3 -BS star_early.py --round-one

**All 14,304 round-two outputs pass at B > .0010079.** The
[proof](star_start.md#outputs-of-rounds-one-and-two) uses no
discards or output lists from round three onward. Run

    python3 -BS star_early.py --round-two

Of these rows 360 are in the continuous region. For the other
13,944 rows the first complete plan uses 2,100 grouped tests
and 1,672,838 chain visits. The driver checks containment after
symmetry for rows attached to another group's hull. It keeps
the original hull even when all its defining rows are from round one.

**All 2,672 outputs of round three also pass at B > .0010079.**
The [round-three proof](#working-back-to-round-three) is independent
of the searches in rounds four and later. Run

    python3 -BS star_r03.py

On the historical route the round-one log reports 128,678,565
visits including 64,404,723 numerical discards. The
[direct grid proof](star_start.md) avoids all of them.

[Astra’s alternate replay](https://github.com/minormobius/agent01/blob/af8f21b3e32927939235810489b1cb2a2df02e50/audits/astra/four-d/c-379d01c795acf/README.md)
also covers all 2,672 round-three outputs. It keeps 715 region
checks and 1,749 first-layer and second-layer checks, then uses
mode 5 on 205 full boxes, box 821 and the lower half of 344.
The upper half and 641 follow by symmetry. This replay shares
the interval code and supplies separate checks of key identities.
It leaves the same earlier coverage question open.

## Round four

**All 829 outside the first region now pass.** The interval proof
covers every one of the 1,882 reported round-four boxes, including
closed boundaries. The whole replay from this directory is

    python3 -BS star_chain.py --all

Round five and later are unnecessary for that result. The first four
rounds still contain 435,754,220 reported visits with numerical
discard decisions. The [queue check](star_pad.md#checking-the-actual-queues)
separates these into 217,816,427 splits, 2,375 parked nodes and
217,935,418 discards. The conditional audit below addresses those.

The round-four export contains 1,882 boxes. Of these, 1,053 lie in the
continuous region of [§1](star.md#1-exact-rule-and-domain). Of the other
829, **275 pass** the three tests of [the round-five proof](star_r05.md)
without any weakening of their hypotheses. Run from this directory

    python3 -BS star_r04.py

The optional `--archive PATH` checks the bundled snapshot against an
export of [seven-data](https://github.com/minormobius/agent01/tree/1d1fe134b1ff57398e62e771b1557667f46bb75e/tmp/corner12/r04).
The SHA-256 covers the 48 concatenated uncompressed files in part order.
The height conversion, membership checks and integer arithmetic are as in
the round-five proof. Only the three input counts change in the C++ driver.
A replay with signed overflow checks gave

    48 parts, 2672 received, 1882 remaining, 18 original grid ids
    189 passed, 1689067 leaves, depth 54, 355229558 speed nodes.
    20 passed, 83966 leaves, depth 29, 63409075 projection nodes.
    66 passed, 5328 leaves.
    275 inputs passed.
    Direct bound visits 1142701.
    1 inputs passed, 2645002 leaves, depth 45, 496051530 speed nodes.

This proves B > .0010079 on 1,328 reported boxes. The other 554
are available in input order from `star_r04.partition()["other"]`.
Sorting by lower endpoints gives 141 with t₁ ≥ .6, 229 with two
high rays at 0 and 2 and t₀ < .95, 153 by the right fold and 31
with t₀ > .95. The next test covers them all.

## General chain checker

[The integer proof](star_chain.md) covers **554 of 554** via geometry,
velocity cells and closed walks. The three chain groups of 526, 23
and 5 take 816,419 visits in all. The resulting partition is

| Proof | Boxes | Running total |
|---|---:|---:|
| Continuous region | 1,053 | 1,053 |
| Three earlier domains | 275 | 1,328 |
| General chain | 554 | 1,882 |

A second application proves four historical test scores too low for
the listed heights, see [§6](star_chain.md#6-four-invalid-upper-examples-in-the-historical-sanity-check).

For a larger search, the C++ executable takes a node budget per box,
a maximum cell count, a number of passes and an optional projection
switch (10 to 500) followed by an optional refinement mode (0 to 14).
Standard input starts with the number of jobs. Each job is a row with
its integer index, the threshold 4764940 in millionths of ΣF and 14
integer height bounds in trillionths. The exit status is 1 if any job
is open. An individual success is independent of all other jobs.

## Auditing the old numerical workers

[The forward-error draft](star_pad.md) attempts a conditional
B > .0009 bound for the historical exclusions. The draft spells out
the arithmetic and execution assumptions. In particular, the logs
alone do not verify the assumptions on the worker builds. The
[arithmetic checks](star_pad.py) certify the approximation polynomial
and selected constants. They do not prove by themselves that every
filter meets that budget. Please keep this separate from the integer
replays above.

The [table certificate](star_pad.md#an-independent-certificate-for-a-workers-price-tables)
compares the stored prices directly to the exact rule. All 80 coarse
and 737,280 fine records pass on the local build. The old jobs did
not save table images. Their arithmetic remains conditional.

## Working back to round three

The new [round-three replay](star_r03.py) covers **2,672 of 2,672**
reported outputs at B > .0010079. It uses only the continuous region
and the general chain, with a final symmetry check. The
[plan](star_r03.plan) lists a layer number
followed by zero-based indices in the entire 48-part round-three
export. The plan chooses budgets. Proofs are recomputed at every run.
The driver checks membership in the region and disjointness of the
layers before proceeding.

    python3 -BS star_r03.py
    python3 -BS star_r03.py --layer 1
    python3 -BS star_r03.py --open-input outside.txt

The first command requires complete coverage. The second
checks just one layer. The third writes all boxes outside the claimed
subset for a new sweep, without replaying proofs. Add `--archive PATH`
to compare the input with the pinned seven-data export used above.

| Test | Boxes | Successful chain visits | Max depth | Left |
|---|---:|---:|---:|---:|
| Continuous region | 715 | | | 1,957 |
| Layer 1, 120 nodes, 40 cells, 14 passes, switch 500 | 1,475 | 16,055 | 24 | 482 |
| Layer 2, 1,800 nodes, 56 cells, 15 passes, switch 500 | 274 | 126,880 | 44 | 208 |
| Layer 3, 30,000 nodes, original geometry | 132 | 1,189,787 | 45 | 76 |
| Layer 6, 30,000 nodes, longitude cuts | 9 | 88,992 | 35 | 67 |
| Layer 7, 30,000 nodes, fold propagation | 13 | 105,815 | 35 | 54 |
| Layer 8, 85,000 nodes, fold propagation | 46 | 700,110 | 52 | 8 |
| Layer 9, 240,000 nodes, fold propagation | 5 | 409,298 | 58 | 3 |
| Layer 10, 1,100,000 nodes, fold propagation | 1 | 508,178 | 65 | 2 |
| Layer 11, 240,000 nodes, lower half of 344 | 1 | 189,881 | 55 | 1 |
| Containment after reversal | 1 | 0 | | 0 |

All layers from 3 onward in this table use 56 cells, 15 passes and switch 500.
The total for the chain proofs is **3,334,996 visits**. The layer
numbers are budget identifiers. The calculation covers 1,956
chain inputs and 715 boxes in the continuous region. One further
box follows by symmetry.
[The new tests](star_chain.md#7-longitude-cuts-and-recovering-heights-from-folds)
propagate the angular constraints back to the heights on each
face. In particular a small longitude can now be split directly.
The worked example there is round-three index 829, unrelated to
the count of 829 round-four boxes. All six search modes also
preserved 56 examples with known motions in `star_edges.py`.

The chain now caches the interval arctangent at the precise pair
of integer arguments (u, u+1), with one cache per thread. Its
first sweep gave identical outcomes, visit counts and depths with
and without this cache on all 1,957 inputs.

**Closing the last three.** [The relabelling](star_balance.md#1-three-boxes-reduce-to-one)
takes the integer enclosure of 821 onto the upper half of 344
where t₁ ∈ [7/16,1/2]. Layer 10 proves 821. Layer 11 proves
only the closed lower half of 344 where t₁ ∈ [3/8,7/16].
Together they cover all of 344. Reversal takes 641 onto that
same full box. The driver checks the equalities in all seven
coordinates and requires a separate proof of 821 before crediting
the lower-half test toward coverage of 344. Running just layer 11
does not prove all of 344. Separate unsplit tests of 344 and
641 both exhausted a budget of 1,100,000 visits. The two half
proofs together used 698,059 visits.

The [polar estimate](star_balance.md#2-a-uniform-estimate-on-a-single-face)
for a weighted combination of folds is independent of this replay.
It now extends to x≥3/4 and [narrows the angular sum](star_balance.md#5-comparison-on-the-earlier-lists)
on all 13,043 eligible rows passing the geometry check.
Mode 3 [uses the bound in the prices](star_tilt.md), proving
round-two index 860 in 11,306 visits and covering two further
boxes by symmetry.

Mode 4 uses [a general weighted face theorem](star_charge.md).
The identity dφ = x dT + y dU holds on each legal face interior.
It leads to an edge test for arbitrary fold coefficients, including
sign changes and assigned polar jumps. On the original grid every
nonempty weighted sum interval after geometry shrinks by more than
half. The chain can use this estimate even with no steep rays.
Mode 5 combines that test with a [512-cell speed table](star_curve.md)
using a separate interval certificate for the interpolation error.
[Mode 6](star_chain.md#76-pairing-the-neighbouring-heights-in-mode-6)
propagates the same fold to the two neighbours together. On a
zero fold the neighbouring heights sum to the middle height.
[Modes 7 and 8](star_chain.md#77-two-prices-inside-a-transition)
keep the speed and price on the same side of a fold cut.

## Where a counterexample would have to lie

The [three-quarter proof](star_middle.md) covers all 8,260
representatives in the cube |tᵢ|≤3/4. The [restricted table](star_roof.md)
extends this to |tᵢ|≤27/32 by checking 531 more products inside
the larger cube. The table settles 296 of these. The remaining
235 take 39,152 chain visits. The next extension uses
[54 restricted products](star_roof.md#the-extension-to-111128).
One shared band needs the second speed scale near a right angle.
The [last band](star_roof.md#closing-the-band-up-to-78) up to
7/8 takes 95,012 visits. Together with the
[near-pole proof](star_apex.md#moving-off-a-pole) and the
[twenty additional tests](star_range.md#at-the-high-end) this implies
that any ordinary counterexample to B > .0010079 satisfies

    .875 < maxᵢ |tᵢ| < .999

This crosses √3/2 and forces the rays reaching 111/128 in
absolute height to be pairwise nonadjacent.

The 15 last cases in the smaller cube take 85,167 visits.
The independent shorter half-height proof uses 650 products.

[Every star with a polar ray](star_apex.md) has B > .0010079.
Two polar rays force B > .02. [Two absolute heights at least .999999](star_apex.md#two-rays-near-the-poles)
force B > .01. These proofs retain the assigned
jumps at the poles. [Mode 9](star_chain.md#78-a-closed-bound-on-the-nonpolar-part-of-a-box)
separates a pole from its strictly nonpolar neighbours in height
space, allowing a one-sided bound at the half-height cut.
Neither reduction assumes a uniform distance from a pole.

[Opposite heights](star_signs.md) cannot both reach magnitude
3/4. Of 1,918 required representatives the last eight use the
same weighted table up to 111/128 and 16 separate outside
branches. These take 4,872 visits. After taking the highest
absolute height positive, every height must exceed −3/4.

[Each height of magnitude at least 3/4](star_signs.md#signs-of-the-two-neighbours)
must have two strictly same-sign neighbours. One band proved
the final 24 products. The [half-height test](star_signs.md#both-signs-at-one-half)
also passes. The last word 7651575 needed 62,391 and 755 visits
on its two outside products. All 12,375 representatives pass,
so every height exceeds −1/2 after the same sign choice.
A [separate test](star_roof.md#the-second-largest-absolute-height)
in 14,825 visits forces at least two absolute heights above 1/4.

[The gap classification](star_patterns.md) at the 25,579 checkpoint
leaves 24, 16, 8 and 2 patterns with one, two, three and four
steep rays respectively. Each steep ray has a neighbour below 1/2.

## From the initial grid

[The direct proof](star_start.md) uses 25,629 symmetry representatives
for the original 132,665 boxes. The [shared table](star_strip.md)
checks many of them together. It assigns each longitude to one
endpoint, keeping it coupled to the fold in the price bound. The
two grid counts overlap. The initial grid page reports their union.

The [combined test](star_strip.md#6-pass-only-the-surviving-heights-to-the-general-checker)
passes a smaller box to the chain even when the table alone leaves
live states. A [monotone speed formula](star_sector.md) allows a
second, nonuniform table. Intersecting the surviving intervals
before bounding speeds again can reduce a ray to one height.
A [forced unit difference](star_strip.md#8-exact-heights-at-a-forced-unit-difference)
fixes both incident heights, including at a closed slice boundary.

The working-backwards proof also groups thin outputs of rounds
one and two for independent integer checks. The page records the
verified subsets of each list and the replay commands. The full grid proof
removes the historical worker assumptions.

## Separate check of the second pleat payments

[All 73 nonzero transfer pairs cancel](star_transfers.md) on VW,
VE and WE. The same note reduces the five-ray V starting list
from 3,044 to 785 by geometry. The [first V price test](star_v_price.md) covers 684 of
those. A [polar obstruction](star_v_price.md#4-why-the-two-zero-price-rays-matter)
requires the full cycle and has a separate neighbourhood proof.
The three payment inequalities remain separate from the ordinary-star proof.
