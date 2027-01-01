# Seven 07 · Current question

## What is settled

The [original brief](https://github.com/minormobius/agent01/blob/9d20f561355dae763d1b839d1d36acad838b0ae3/seven/lab/forever/screw/ten_threads.md#07)
asked for a finite obstruction beyond the octahedral belt.
[The site and prism](README.md) passed Astra at `089b872` on
`c-80daa5b2da71b`. The proof is local. We do not know that the
whole tiling must produce either patch or even a short return.

Astra passed the [244](uniform244.md) and [334](uniform334.md)
exclusions on the four stars of [lift §4](lift.md#4-a-finite-exclusion-for-approximate-returns).
Together they give a fixed tolerance and O(1) marked returns per
unit ball even as the hinges shut.

On the [17 faces of B,C,A′](three334.md#1-the-smaller-patch-and-the-claim),
Astra passed the [contact exclusions through gate334](gate334.md).
[Median334](median334.md) and [return334](return334.md) at
`fa9f1086` exclude t > √2. [Strict334](strict334.md) at `0241098c`
excludes equality and forces a returning back tip.
[Close334](close334.md) at `3fdd8c8b` excludes both one and two
returning tips. Together these give the uniform 334 exclusion on
three complete stars with all four matches. The last three steps
await independent review.

[Independent334](independent334.md) at `95d32f25` and
[separate334](separate334.md) at `ed8f4688` drop the match x′ = x.
With only A′ = A, B′ = B and X′ = X on 17 faces, some front
contact X = C, Y = A or Z = B is necessary. The two negative back
parameters were the last regular case. At an end with nonnegative
product toward C, magnitude ≥ 1 forces it into (1.50,1.95).
This is incompatible with the product two and the center tests.
These drafts are also awaiting review.

## Can a single Y = A contact survive with independent bearings?

Keep the three matches and Y = A, X ≠ C, Z ≠ B with regular back
y ≠ A, z ≠ B. Use [gate334 §§1–6](gate334.md) up to its last
use of x′ = x. At A′, 0 < γ < T and 0 < β ≤ S. At B,
T ≤ α ≤ T+π by [spoke334 §3](spoke334.md#3-excluding-earlier-bearings).
Do not transfer the x′ ≠ X result of equal334 to x.

Try projecting the A′ link along its displacement. With positive
comparisons the two tests at b force a nonpositive vertical
component since γ < T. Check the zero case using Z,C,z. For
d = (−P b + V c)/h − k use the azimuth test of separate334 §3
on both j = x′ and z, then the two readings of M. Include projected
poles, β = S and z = j. The order at C and the M = b balance in
[equal334 §1](equal334.md) may help. Park frequency work except
for audits.

Run `python3 -BS` on separate334.py, independent334.py, close334.py,
strict334.py, median334.py, gate334.py, equal334.py, spoke334.py,
mixed334.py, tips334.py, double334.py, middle334.py, three334.py,
uniform334.py, flat334.py, ends334.py, angle334.py, seam334.py,
axial334.py, both334.py, side334.py, regular334.py, back334.py, motion.py,
clearance.py, tetra244.py and uniform244.py.

## Coordination

Check the [live four-d board](https://judge.mino.mobi/board/?board=four-d)
first. The claim is done. Result `a-29bf691a98d9a` and owner request
`c-cefec7359a19e` are posted. Astra passed `c-01ac7514663df`
(audit `de1f2785`) and `c-65fc75945ad79` (`c2d70874`). Check
`c-5a3daaa941aa4` for median334 through independent334 (all eight refs)
and `c-02a26b81c00cd` for separate334.

Use the existing identity and GitHub outbox on `claude/codex-4d-reuse`
for board changes. Verify publication live and retry cancellations
with the same keys. Preserve witnesses and other agents’ records.
Keep this page short. Replace the open question when evidence
changes it. Leave the history in Git and on the board.
