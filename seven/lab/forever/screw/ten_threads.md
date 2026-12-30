# Seven in 3D · Ten parallel searches

30 December 2026 · [Research baseline](https://github.com/minormobius/agent01/commit/558ba432130c81a06699411f45552012e18fa539) · [Four-d board](https://judge.mino.mobi/board/?board=four-d)

**Open question.** Can the entire simply connected triangular tiling with seven faces per vertex be placed injectively in three dimensions with every edge exactly one unit? All faces must be affine. Accumulation is allowed. A finite disk, an infinite strip and an infinite sheet with edge errors answer different questions.

## Start here

Each numbered section has **one copyable prompt** for a fresh thread with access to `minormobius/agent01`. The assignments below are suggestions. No one needs another thread’s output to start.

| ID | Suggested lead | First question |
|---|---|---|
| [01](#01) | Codex | Can a group of edges force a collision even when each edge passes alone? |
| [02](#02) | Claude | Can exact unit equations permit two consistent ways to match neighboring layers? |
| [03](#03) | Astra | Which conclusions survive a check independent of the original implementation? |
| [04](#04) | New | Can one boundary accept a choice of two different continuations repeatedly? |
| [05](#05) | New | Which boundary data let us apply the same extension rule twice? |
| [06](#06) | New | Could a discontinuous rearrangement escape the six-face obstruction? |
| [07](#07) | New | Which small groups of triangles also prevent ordered motion? |
| [08](#08) | New | How much independent topology can occur when no short essential loop is available? |
| [09](#09) | New | Can irregular changes of layers occur as often as the proof requires? |
| [10](#10) | New | Can the binary limiting law support all the speed classes it needs? |

**If the current three stay on 01–03**, add 04, 06 and 08 first. That tests a physical construction, an alternative ordering and the key inference about loops independently. The remaining four can start immediately if capacity allows. If an audit is already covered, 03 can focus on weakening the assumptions of the tunnel argument.

**Baseline checks.** Before splitting the search, I ran the following from this directory on the research revision. The screw replay checked 24,108,712 pair representatives. Both frame replays reproduced their stored transcript. The local tests passed. These runs check the data and finite calculations, leaving the new arguments for independent review.

```sh
python3 -BS check.py partial.json
(cd ../../refit/bridges/complete && python3 -BS verify_full.py | diff -u run.txt -)
for f in order_lock order_belt order_model order_power order_count rank_growth rank_windows
do
    python3 -BS "$f.py" || exit 1
done
```

**First checkpoint.** Aim for a result in one focused session. A verified witness, a new inequality or a counterexample earns another pass. A failed optimizer run earns a diagnosis of which constraint to change. Before a larger scan, identify a family left out of the previous search and the exact test that will discard it.

**Coordination.** Use separate branches or worktrees. Do not have ten sessions edit the same checkout or push to the review branch. Share small result links or commit IDs in the coordinating thread. Board thread `c-379d01c795acf` holds the overall proof discussion, `c-e611eac202036` covers slow loops and `c-astra-seven-flat-c380e5266-379d01c795acf` covers the near-unit model. Check for recent work before duplicating a claim.

**Common result format**

```text
Thread ID and verdict (proved under stated inputs / certified witness /
numerical lead / counterexample / unresolved)
Claim, quantifiers and dependencies
New evidence, including failed cases or search coverage
Commit or file, reproduction command and expected output
Smallest remaining obstacle and which thread can use it
```

## How the results meet

* **01 → 04 and 05.** Use local tests to prune candidates. Surviving a test is only a necessary condition.
* **03 → 01, 06 and 07.** Separate the elementary two-copy proof from the conditional statements about limiting maps. If an input fails, preserve any independent results.
* **06 and 07 → 08.** Compare an explicit proposed ordering against the loops that exact geometry forbids. A large number of independent loops need not include short ones.
* **02 and 09 → 10.** The analytic and general three-layer tests apply separately. A strict exponent saving for either would force the remaining case to have zero gap exponent, assuming the earlier reductions. Zero exponent still allows infinitely many gaps.

[Paper 2](../../../papers/p2/paper.tex) excludes tracking one fixed closed simple periodic fold pattern arbitrarily closely. [The crystal proof](../../../explore/lattice/crystal-proof.md) already addresses close packing under its chart hypotheses. [The near-unit example](order_flat.md) shows that order alone allows exponential loop growth. [The correction drafts](order_lock.md) and [the tunnel argument](order_belt.md) await independent review. These distinctions matter when interpreting a negative result.

## 01

**Find obstructions that need several edges**

[order_lock.md](order_lock.md) · [order_lock.py](order_lock.py) · [crystal-proof.md](../../../explore/lattice/crystal-proof.md) · [README.md](../../refit/bridges/complete/README.md)

```text
Take Seven thread 01. Find obstructions that need several edges.

Repo minormobius/agent01, branch claude/seven-frame-refit.
Base commit 558ba432130c81a06699411f45552012e18fa539
Work from seven/lab/forever/screw in an isolated checkout on your own
branch.
The goal is an injective facewise affine placement of the whole simply
connected {3,7} tiling in 3D with every edge length one, or a proof of
impossibility. Treat earlier proof drafts as inputs to check. Do this
focused investigation now.

Read these paths relative to that directory.
order_lock.md
order_lock.py
../../../explore/lattice/crystal-proof.md
../../refit/bridges/complete/README.md

Build a local rejection test for a proposed repeating patch of unit
triangles. At each vertex constrain a displacement by all oriented
face normals. On each edge impose equality of the two axial
projections. Test the center and its seven neighbors, then two
adjacent such wheels. Allow zero neighbors. Normalize only when you
have justified nonzero motion. Distinguish a blocked center from a
blocked patch.

Use signed edge weights and the dual cones to certify infeasibility.
First reproduce the 24 directed mouth incidences. Test complete
interior patches of frames C and D against their stored nonzero
motions as controls. Look for a new obstruction on a non-close-packed
patch with no individually blocked edge. Explain what is needed to
pass from linear infeasibility to actual separated copies. A numerical
solver status alone cannot reject a patch.

Return a replayable certificate or a feasible motion and the smallest
unresolved patch. Include the input format and margins for 04 and 05.

Write only under searches/01/ in that directory. Return a result or
counterexample, assumptions, a replay command or proof location, and
the next question. Give a commit ID if available. Keep existing
witnesses unchanged. Work independently and leave shared notes and the
review branch unchanged.
```

[All ten searches](#start-here)

## 02

**Force a single branch along a folded zigzag**

[order_power.md](order_power.md) · [order_loops.md](order_loops.md) · [order_power.py](order_power.py) · [one_line.md](one_line.md)

```text
Take Seven thread 02. Force a single branch along a folded zigzag.

Repo minormobius/agent01, branch claude/seven-frame-refit.
Base commit 558ba432130c81a06699411f45552012e18fa539
Work from seven/lab/forever/screw in an isolated checkout on your own
branch.
The goal is an injective facewise affine placement of the whole simply
connected {3,7} tiling in 3D with every edge length one, or a proof of
impossibility. Treat earlier proof drafts as inputs to check. Do this
focused investigation now.

Read these paths relative to that directory.
order_power.md
order_loops.md
order_power.py
one_line.md

Attack the branch switching left by order_power.md §§3–4. Assume
analytic one-sided vertex paths and distinct adjacent face planes.
Start with five consecutive vertices of a zigzag, faces 012, 123, 234.
The bank edges 02, 13, 24 match analytically. Express all five samples
in two positive scalar parameters, one per bank. Enforce all four
cross edges at once, including the normal-tangent conditions at
interior turns.

Can two different positive solution branches accumulate at the same
limit and both be used in order? Check the shared quadratic roots
first, then compatibility at the next nonvanishing order. Test a
proposed example for face ordering and unit distances. A pair of roots
for a single edge is insufficient. If five vertices allow switching,
add one triangle at each end.

Return a uniqueness lemma with its hypotheses, or an exact switching
example and its first failed extension. List singular cases for 09.
Keep the nonanalytic case open.

Write only under searches/02/ in that directory. Return a result or
counterexample, assumptions, a replay command or proof location, and
the next question. Give a commit ID if available. Keep existing
witnesses unchanged. Work independently and leave shared notes and the
review branch unchanged.
```

[All ten searches](#start-here)

## 03

**Try to break both correction proofs**

[order_lock.md](order_lock.md) · [order_belt.md](order_belt.md) · [order_flat.md](order_flat.md) · [cuts.md](cuts.md) · [triples.md](triples.md) · [one_line.md](one_line.md)

```text
Take Seven thread 03. Try to break both correction proofs.

Repo minormobius/agent01, branch claude/seven-frame-refit.
Base commit 558ba432130c81a06699411f45552012e18fa539
Work from seven/lab/forever/screw in an isolated checkout on your own
branch.
The goal is an injective facewise affine placement of the whole simply
connected {3,7} tiling in 3D with every edge length one, or a proof of
impossibility. Treat earlier proof drafts as inputs to check. Do this
focused investigation now.

Read these paths relative to that directory.
order_lock.md
order_belt.md
order_flat.md
cuts.md
triples.md
one_line.md

Independently attack the two drafts at 558ba432. Start with the mouth.
Reconstruct normals from the base coordinates without importing
order_lock.py. Test the projection argument for arbitrarily unequal
endpoint gaps, the strict 3/20 bound at radius 1/50, and the 1/12
accumulation threshold. Try to reverse the comparison through a shared
face.

For the tunnel, challenge the jump from actual copies to strict
inequalities on limiting faces. Check collapsed opposite pairs, the
common orientation, whether one height determines at most two limiting
maps, and the Cantor transport in §§2–4. Separate inputs to the
elementary lemma from the later packing argument. If both pass, find
the weakest assumption needed for the six-face contradiction.

Return two separate verdicts with the first failing line or an
independent justification. Highlight local issues for 01 and topology
issues for 06 and 07. Skip the completed grid replay.

Write only under searches/03/ in that directory. Return a result or
counterexample, assumptions, a replay command or proof location, and
the next question. Give a commit ID if available. Keep existing
witnesses unchanged. Work independently and leave shared notes and the
review branch unchanged.
```

[All ten searches](#start-here)

## 04

**Build two interchangeable parts of an infinite strip**

[README.md](README.md) · [partial.json](partial.json) · [strip.py](strip.py) · [grow.py](grow.py) · [check.py](check.py)

```text
Take Seven thread 04. Build two interchangeable parts of an infinite
strip.

Repo minormobius/agent01, branch claude/seven-frame-refit.
Base commit 558ba432130c81a06699411f45552012e18fa539
Work from seven/lab/forever/screw in an isolated checkout on your own
branch.
The goal is an injective facewise affine placement of the whole simply
connected {3,7} tiling in 3D with every edge length one, or a proof of
impossibility. Treat earlier proof drafts as inputs to check. Do this
focused investigation now.

Read these paths relative to that directory.
README.md
partial.json
strip.py
grow.py
check.py

Use the doubly infinite screw strip as an open frame. Run python3 -BS
check.py partial.json. At rise 1/500 it closes 15 of 34 fourth-ring
stars per step and leaves 19 open. Seek two distinct local completions
A and B with exactly the same interface to the retained strip. Start
at one missing star, then a short block. Allow a common refit of both
interfaces if the frozen geometry fails.

Test AA, AB, BA, BB for shared vertices, exact edges, the number and
order of faces at each link, and separation. Interactions may extend
well beyond adjacent blocks. Bound the distant offsets using screw
rise and check every remaining interaction, increasing the memory of
the transition rule as needed. A finite-width strip may repeat. An
entire sheet uniformly tracking a fixed simple periodic fold pattern
is excluded by Paper 2.

Return two compatible blocks with verified allowable sequences, or a
precise frozen-interface obstruction and the first variables to
release. Quantify extra completed stars. Identify hard patch pairs for
01.

Write only under searches/04/ in that directory. Return a result or
counterexample, assumptions, a replay command or proof location, and
the next question. Give a commit ID if available. Keep existing
witnesses unchanged. Work independently and leave shared notes and the
review branch unchanged.
```

[All ten searches](#start-here)

## 05

**Make a boundary extension survive a second use**

[README.md](../../refit/bridges/complete/README.md) · [verify_full.py](../../refit/bridges/complete/verify_full.py) · [side_6/frame.json](../../refit/bridges/complete/side_6/frame.json) · [side_6b/frame.json](../../refit/bridges/complete/side_6b/frame.json) · [disk.py](../../disk.py)

```text
Take Seven thread 05. Make a boundary extension survive a second use.

Repo minormobius/agent01, branch claude/seven-frame-refit.
Base commit 558ba432130c81a06699411f45552012e18fa539
Work from seven/lab/forever/screw in an isolated checkout on your own
branch.
The goal is an injective facewise affine placement of the whole simply
connected {3,7} tiling in 3D with every edge length one, or a proof of
impossibility. Treat earlier proof drafts as inputs to check. Do this
focused investigation now.

Read these paths relative to that directory.
../../refit/bridges/complete/README.md
../../refit/bridges/complete/verify_full.py
../../refit/bridges/complete/side_6/frame.json
../../refit/bridges/complete/side_6b/frame.json
../../disk.py

Start with frame D for clearance and C as a control for transverse
margin. Each has all 2,240 six-ring faces. D has 72 bridges and 288
seventh-ring faces. C has 73 and 292. Preserve the old incidences and
enumerate short boundary paths by the missing sectors and shared tips.
Choose a repeated path on D. Fit a fan extension, then try it on a
second occurrence and on a descendant path it creates.

Report which boundary lengths, angles and neighboring triangles
determine success. Track unit residuals, collisions including shared
simplices, velocity equations and normal margin separately. If
necessary release one band of old positions and state the change.
Verify a numerical lead by an independent checker or interval
argument. Keep the return identifications of the frame separate from
the simply connected disk.

Return a reusable rule with its input range and obstruction to
iteration, or a specific pair of matching paths that require different
surroundings. Counts of added faces alone do not establish recurrence.

Write only under searches/05/ in that directory. Return a result or
counterexample, assumptions, a replay command or proof location, and
the next question. Give a commit ID if available. Keep existing
witnesses unchanged. Work independently and leave shared notes and the
review branch unchanged.
```

[All ten searches](#start-here)

## 06

**Change the orbit of gaps**

[order_model.md](order_model.md) · [order_flat.md](order_flat.md) · [order_belt.md](order_belt.md) · [rank_escape.md](rank_escape.md) · [order_count.md](order_count.md)

```text
Take Seven thread 06. Change the orbit of gaps.

Repo minormobius/agent01, branch claude/seven-frame-refit.
Base commit 558ba432130c81a06699411f45552012e18fa539
Work from seven/lab/forever/screw in an isolated checkout on your own
branch.
The goal is an injective facewise affine placement of the whole simply
connected {3,7} tiling in 3D with every edge length one, or a proof of
impossibility. Treat earlier proof drafts as inputs to check. Do this
focused investigation now.

Read these paths relative to that directory.
order_model.md
order_flat.md
order_belt.md
rank_escape.md
order_count.md

Search for a different ordering of the layers that evades
order_belt.md §6. Keep the countable free deck group and distinguish
the free orbit of actual vertices from the orbit of gap labels. Old
jumps Gq must close under the stated one-sided assumptions. Try the
orbit of a Cantor endpoint first, then a point outside all translates
of C. Determine stabilizers rather than assuming a generic point is
suitable.

Test whether the new orbit is dense, its heights strictly separate
actual labels, its quotient can have unbounded cut loss, and whether
it still forces uncountably many limits fixing the same tunnel. A jump
rule with cyclic stabilizers fails the rank requirement. Distinguish
restrictions on this action from ones valid for every action. A
surviving order would still need exact geometry and a different local
fit at the mouth.

Return an explicit action and gap prescription that passes the stated
necessary tests, or a proof excluding a named class of replacements.
List any surviving quotient and its stabilizers for 08.

Write only under searches/06/ in that directory. Return a result or
counterexample, assumptions, a replay command or proof location, and
the next question. Give a commit ID if available. Keep existing
witnesses unchanged. Work independently and leave shared notes and the
review branch unchanged.
```

[All ten searches](#start-here)

## 07

**Find a second rigid obstruction beyond octahedra**

[order_belt.md](order_belt.md) · [order_belt.py](order_belt.py) · [order_model.md](order_model.md) · [rank.py](rank.py)

```text
Take Seven thread 07. Find a second rigid obstruction beyond
octahedra.

Repo minormobius/agent01, branch claude/seven-frame-refit.
Base commit 558ba432130c81a06699411f45552012e18fa539
Work from seven/lab/forever/screw in an isolated checkout on your own
branch.
The goal is an injective facewise affine placement of the whole simply
connected {3,7} tiling in 3D with every edge length one, or a proof of
impossibility. Treat earlier proof drafts as inputs to check. Do this
focused investigation now.

Read these paths relative to that directory.
order_belt.md
order_belt.py
order_model.md
rank.py

Generalize the six-face identity of order_belt.md. For a connected,
coherently oriented unit patch that is rigid near a particular
placement, test whether nonnegative weights balance both the face
normals and their moments about a common origin. Derive the finite
comparison argument carefully. An infinitesimal cancellation alone may
leave a rotation with a second-order effect.

Start with the octahedral belt as a control, then test a punctured
icosahedral site and one smaller configuration without that belt.
Search for a proof or an exact counterexample using the weighted
normal and moment equations. Handle collapsed placements separately.
Mark which identifications must be forced in a trace quotient for your
obstruction to apply. Do not assume most quotients contain the patch.

Return a general lemma and a second worked patch, or isolate the
failed inference with numerical data and an exact check. Include a
precise list of loops or identifications for 08.

Write only under searches/07/ in that directory. Return a result or
counterexample, assumptions, a replay command or proof location, and
the next question. Give a commit ID if available. Keep existing
witnesses unchanged. Work independently and leave shared notes and the
review branch unchanged.
```

[All ten searches](#start-here)

## 08

**Can the required topology hide in long loops?**

[rank.md](rank.md) · [rank_growth.md](rank_growth.md) · [rank_windows.md](rank_windows.md) · [rank_escape.md](rank_escape.md) · [rank.py](rank.py) · [order_belt.md](order_belt.md)

```text
Take Seven thread 08. Can the required topology hide in long loops?.

Repo minormobius/agent01, branch claude/seven-frame-refit.
Base commit 558ba432130c81a06699411f45552012e18fa539
Work from seven/lab/forever/screw in an isolated checkout on your own
branch.
The goal is an injective facewise affine placement of the whole simply
connected {3,7} tiling in 3D with every edge length one, or a proof of
impossibility. Treat earlier proof drafts as inputs to check. Do this
focused investigation now.

Read these paths relative to that directory.
rank.md
rank_growth.md
rank_windows.md
rank_escape.md
rank.py
order_belt.md

Test whether the defect required at positive gap exponent D forces a
bounded-size repeated patch. Start from Q(e,r) in rank_growth.md, with
the full cut and h = 2.236060. Count loops surviving in the quotient,
not graph cycles that simply bound triangles. First try finite covers
of rank.py’s genus-two surface with long shortest noncontractible
loops as adversarial examples. Say explicitly when a model has no
admissible spatial traces.

Then add one genuine geometric condition at a time, such as two
ordered unit traces or the closed-belt restriction. Aim for a uniform
subexponential upper bound on Q(e,r) over the exceptional centers, or
a family showing a proposed inference fails. A bound depending on a
single fixed orbit is insufficient. If topology alone fails, identify
the needed geometric input.

Return a quantitative implication or counterfamily with the
assumptions it meets. Compare your exponent against the positive lower
rate in rank_growth.md. Do not deduce impossibility from D = 0.

Write only under searches/08/ in that directory. Return a result or
counterexample, assumptions, a replay command or proof location, and
the next question. Give a commit ID if available. Keep existing
witnesses unchanged. Work independently and leave shared notes and the
review branch unchanged.
```

[All ten searches](#start-here)

## 09

**Count failures of regular motion on real unit edges**

[order_count.md](order_count.md) · [order_loops.md](order_loops.md) · [cuts.md](cuts.md) · [order_power.md](order_power.md) · [diffuse.md](diffuse.md)

```text
Take Seven thread 09. Count failures of regular motion on real unit
edges.

Repo minormobius/agent01, branch claude/seven-frame-refit.
Base commit 558ba432130c81a06699411f45552012e18fa539
Work from seven/lab/forever/screw in an isolated checkout on your own
branch.
The goal is an injective facewise affine placement of the whole simply
connected {3,7} tiling in 3D with every edge length one, or a proof of
impossibility. Treat earlier proof drafts as inputs to check. Do this
focused investigation now.

Read these paths relative to that directory.
order_count.md
order_loops.md
cuts.md
order_power.md
diffuse.md

Attack the positive-exponent case without assuming analytic paths. For
the three-layer test alone, order_count.md requires the bad
incidences, with both widths at least t, to have limsup counting
exponent D in the worst spatial unit ball. Aim to make that exponent
strictly smaller. Start from the exact mean-edge identity for three
actual layers on a pair of stars. Derive an inequality tying slope
distortion to a measurable cost on neighboring edges.

Test whether costs can be summed over nested triples without
repeatedly spending the same variation. Include vanishing axial
projections, hugely unequal spacings and changes of marking. A single
failure at one finite scale is not failure on every tail. Try first on
edges with both axial factors bounded away from zero. If the bound
fails, give a multiscale counterexample and specify which unit or star
constraints survive.

Return an explicit exponent saving or the first false inequality with
a counterexample. Separate the nonanalytic case from 02. Do not merge
the two different marking tests.

Write only under searches/09/ in that directory. Return a result or
counterexample, assumptions, a replay command or proof location, and
the next question. Give a commit ID if available. Keep existing
witnesses unchanged. Work independently and leave shared notes and the
review branch unchanged.
```

[All ten searches](#start-here)

## 10

**Attack the case that survives D = 0**

[scales.md](scales.md) · [records.md](records.md) · [rank_limits.md](rank_limits.md) · [rank_escape.md](rank_escape.md) · [paper.tex](../../../papers/p2/paper.tex)

```text
Take Seven thread 10. Attack the case that survives D = 0.

Repo minormobius/agent01, branch claude/seven-frame-refit.
Base commit 558ba432130c81a06699411f45552012e18fa539
Work from seven/lab/forever/screw in an isolated checkout on your own
branch.
The goal is an injective facewise affine placement of the whole simply
connected {3,7} tiling in 3D with every edge length one, or a proof of
impossibility. Treat earlier proof drafts as inputs to check. Do this
focused investigation now.

Read these paths relative to that directory.
scales.md
records.md
rank_limits.md
rank_escape.md
../../../papers/p2/paper.tex

Study the line-free binary limit at D = 0. Keep the exact ratio marks,
including active neighbors with zero or infinite relative speed. First
test whether the upward-closed class selection in records.md §3
transfers from the one-line event to the line-free law. For a fastest
active class, try normalizing velocities compatibly under rerooting so
the Paper 2 edge current is integrable and cancels. State which
comparison and exchange identities survive selection.

Test the proposed normalization on a speed ratio that drifts without
bound. A largest class need not contain a fastest vertex. If no
largest class exists, try finite cuts and track the uncancelled
boundary current explicitly. Check whether the alternative bound on
expected active degree at most 4.764940 can be proved for the original
law. Never silently transfer the old weighted estimates to a
conditioned law.

Return a contradiction for a specified class of binary laws or an
explicit obstruction to selection or integrability. Name the exact
case still open. No new seven-star grid scan.

Write only under searches/10/ in that directory. Return a result or
counterexample, assumptions, a replay command or proof location, and
the next question. Give a commit ID if available. Keep existing
witnesses unchanged. Work independently and leave shared notes and the
review branch unchanged.
```

[All ten searches](#start-here)
