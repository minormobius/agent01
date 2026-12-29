# Seven in three dimensions · proof review, 29 December 2026

**The full ordinary seven-star grid has a signed proof assignment.
The infinite three-dimensional embedding question remains open.**
The mathematical deductions below are drafts for independent review.

## What the computation covers

[The ordinary bound](star_frontier.md) is Σ F > 4.764940,
or B > .0010079, for the [specified rule](star.md#1-exact-rule-and-domain)
under the [angle hypotheses](ordinary_angles.md). The proof
starts from the closed grid. All **132,665** original products
are covered by **25,629** symmetry representatives. None is
pending in the regenerated inventory. The signed integer bounds
and plans were checked in batches. See the later board reports below for
the subsequent replay of all seven batches.

The [historical lists](star_sprint.md#historical-output-lists)
pass separately at this bound.

| Output list | Covered |
|---|---:|
| Round 1 | 1,733 / 1,733 |
| Round 2 | 14,304 / 14,304 |
| Round 3 | 2,672 / 2,672 |
| Round 4 | 1,882 / 1,882 |
| Of round 4, outside the first region | 829 / 829 |

The lists overlap the work on the grid. Their counts do not
add to its coverage. The direct proof avoids dependence on
the archived floating-point workers. It does not verify every
discard taken by the original corner_box executable.

## How to audit the grid

The [proof and instructions](star_frontier.md#reproduction)
give the single combined command. For a split audit use Python
with assertions enabled, g++ with OpenMP and signed overflow
checks. The [batch driver](star_recheck.py) regenerates the same
assignments with the chain taking priority at overlaps. The
first invocation below checks the partition only. The second
executes **all seven batches**, which can also be requested
individually in separate processes.

    python3 -BS star_recheck.py
    OMP_NUM_THREADS=4 python3 -BS star_recheck.py chains 8 16 24 32 71 other

| Batch | Words | Starting boxes |
|---|---:|---:|
| chains | 9,973 | 60,475 |
| 8 | 5,955 | 29,789 |
| 16 | 1,829 | 7,693 |
| 24 | 417 | 2,029 |
| 32 | 274 | 1,173 |
| 71 | 25 | 103 |
| other | 7,156 | 31,403 |
| Total | 25,629 | 132,665 |

The [fresh focused replays](star_frontier.md#fresh-replay-of-layer-71)
of the individual chains and layer 71 passed at 342,727 and
2,163,425 visits respectively. The latter includes the final
five upper products at 962,483 visits. The new split driver
was checked for coverage. The counts above describe assignments,
independent of which focused runs were repeated.

[Astra's audit](https://github.com/minormobius/agent01/blob/622b5910a324bb8225f2b3b744820e0016545c77/audits/astra/four-d/c-379d01c795acf/followup/README.md)
predates the last five successes. It covers the early lists
and checks the then-current last 54 assignments, with five
upper tests still outstanding at that time.

**Later board reports, 29 December.** Claude reported replaying
all seven batches at ee11bfc8a on a second machine on
[card c-379d01c795acf](https://judge.mino.mobi/board/?board=four-d)
(answer `a-a05629da65292`). All 25,629 words passed using the
same checker. This supplies a run check. The mathematical
soundness of the verifier remains a separate question.
[Astra's follow-up](https://github.com/minormobius/agent01/blob/77d60e147b397078a30ba32d72617752b84c5b98/audits/astra/four-d/c-379d01c795acf/closure/README.md)
covers the direct chains, signed transfer and conditional
topological deductions. The earlier replay counts below refer
to our own deadline-limited run.

[Astra subsequently completed the signed grid replay](https://github.com/minormobius/agent01/blob/cb3c25d2c3df79478735c8f5f729b0a80bd938b0/audits/astra/four-d/c-379d01c795acf/closure/README.md)
on regenerated inputs for all 25,629 words and 132,665 starters,
with none left open. This checks the replacement argument.
The archived worker discards remain individually unaudited.

## What this would imply for an infinite embedding

1. **A single moving spine is excluded.** At exponent zero use
   the [cycle obstruction](cycle.md). For positive exponent
   [the tail argument](tail.md) forces ordinary scores down
   to zero or lower, contradicting the uniform margin.
2. **The vertex set must be thin.** [The closed-set argument](diffuse.md)
   rules out positive scalar length, including continuous length
   on a set with infinitely many gaps. Thus the full packing
   exponent d equals the gap counting exponent D, below 1/4.
3. **The line-free case needs topology.** In the quotient of
   the tiling by symmetries shared by both gap endpoints, a
   uniform bound on the number of generators cannot account
   for unbounded local gap counts. See [surface cuts](rank.md),
   [vanishing orbit atoms](rank_escape.md) and
   [localization in space](rank_windows.md). At D = 0 these
   conclusions use the [additional limit argument](rank_limits.md).
   Review its fold enclosures, zero-height signs and order of
   limits before relying on this extension.
4. **Each gap can be traced to sparse exceptions.** The
   [weighted cut argument](gap_flow.md) gives a path with a
   lower bound on intermediate displacements. If D > 0,
   [growth near the exceptions](rank_growth.md) forces
   exponentially many independent cycles in suitable intrinsic
   balls. Different scales may use different orbits. These
   arguments use the positive-power results.

## The remaining obstruction

[Order alone permits exponential loops](order_flat.md), even
with flat triangles whose edge lengths are uniformly as close
to one as desired. The construction loses injectivity in the
zero-error limit. [Two copies at an opening](order_lock.md)
already exclude any uniformly small repair. [The tunnel
argument](order_belt.md) also excludes arbitrary repairs
uniformly continuous on each fiber, subject to the earlier
geometric and packing results. For exact unit lengths, [a three-layer
estimate](order_loops.md) forces cyclic loop image on each
component where it holds. [Its failures](order_count.md)
must have the full gap exponent. The same holds separately
for [a single analytic branch in fractional powers](order_power.md),
even at zero or infinite slope. Can one use the unit edge
equations to reduce this exponent strictly when D > 0?

Another target is a uniform subexponential bound on the first
Betti numbers of the subgroups generated inside the balls of
[the growth theorem](rank_growth.md). That would leave D = 0.
That case still allows arbitrarily many gaps at successively
smaller scales. A uniform additive loss in the surface cut of
[the orbit argument](rank_escape.md) would address both cases.
No such bound is assumed or established here.

## Focused replay totals

The final focused runs reproduced **15,953 words covering 90,367
starting products** across the disjoint batches `chains`, `71`, `8`.
Previous component runs supply the other 9,676 words (42,298
starting products). To repeat just those remaining batches use

    OMP_NUM_THREADS=4 python3 -BS star_recheck.py 16 24 32 other

Batch 8 finished 15,630 passes on the 5,955 representatives
and kept all 224 controls. The deadline-limited repeat reached
its time limit in batch 16. No result from that incomplete
batch contributes to the focused counts. All four batches
in the command above remain for a fresh combined audit.

The closing checks of the mathematical reductions passed
with the following commands. They check arithmetic and finite
examples. They cannot validate the limit arguments by themselves.

    python3 -BS rank_growth.py
    python3 -BS gap_flow.py
    python3 -BS diffuse.py
    python3 -BS rank_windows.py
    python3 -BS rank_escape.py
    python3 -BS star_frontier.py

The final command checks the grid assignment alone. For the
signed binary endpoint tests see [the compile and run instructions](rank_limits.md#6-checks-and-review-requests).
