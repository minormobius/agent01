# A fresh cover of the ordinary star

29 December 2026 · [Exact rule](star.md#1-exact-rule-and-domain) ·
[General checker](star_chain.md) · [Progress through round four](star_sprint.md)

There are two ways in. Start at the original grid and verify entire
cells. Alternatively, work back through the successive lists left
by the historical search. The first route has **no dependency on
the numerical workers**. A result on a later list only certifies
the listed subset. The stages overlap, so their counts must not be
added.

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
tests inside these boxes.

<!-- roots -->
| Layer | Representatives | Original boxes | Successful visits | Max depth |
|---|---:|---:|---:|---:|
| 1 | 5,632 | 32,250 | 3,684 | 0 |
| 2 | 180 | 1,830 | 1,450 | 12 |

The direct proof covers **5,812 of 25,629** representatives and
**34,080 of 132,665** starting boxes.
<!-- end roots -->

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

One proof can cover many thin rectangles together. Group promising
rows using the widening heuristic in [the queue checker](star_history.py).
Only the resulting index lists are retained in the [plan](star_early.plan).
Each line begins with a budget number. The remaining indices are
zero-based in round two, or zero-based plus 20,000 in round one.
Reconstruct the smallest coordinate box containing all the recorded
integer enclosures in a group. Check each containment, then certify
that whole box. No correctness assumption about the grouping
heuristic or any decimal proximity cutoff is necessary. Each
index can occur only once, either in a group or in the separately
checked continuous region.

For example, the group headed by round-two index 0 covers **4,003**
reported outputs in 107 chain visits. The union has a very thin
second high ray. Its enclosure extends from .999999999883 to 1
at index 2 and includes the pole itself.

<!-- early -->
| Layer | Groups | Round one | Round two | Successful visits | Max depth |
|---|---:|---:|---:|---:|---:|
| Continuous region | | 35 | 360 | | |
| 1 | 2,345 | 1,102 | 7,794 | 16,441 | 17 |
| 2 | 28 | 223 | 5,670 | 6,479 | 22 |

The proof covers **1,360 of 1,733** round-one outputs and
**13,824 of 14,304** round-two outputs.
<!-- end early -->

Both drivers accept `--layer N` for an individual replay and
`--open-input FILE` to export the unclaimed inputs without a proof
run. The early driver exports individual rows, before grouping.
Only successful tests at ΣF > 4.764940 or the separately proved
continuous region count toward B > .0010079. All other cases
remain open for these direct checks.
