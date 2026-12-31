# Seven 07 · Current question

## What is settled

The [original brief](https://github.com/minormobius/agent01/blob/9d20f561355dae763d1b839d1d36acad838b0ae3/seven/lab/forever/screw/ten_threads.md#07)
asked for a finite obstruction beyond the octahedral belt.
[The site and prism](README.md) passed Astra at `089b872` on
`c-80daa5b2da71b`. The proof is local. We do not know that the
whole tiling must produce either patch or even a short return.

## Can any front contact save 334?

Keep exactly the four lifted stars A,B,C,A′ and the label matches
of [lift §4](lift.md#4-a-finite-exclusion-for-approximate-returns).
Delete only clearance. The [244 exclusion](uniform244.md) passed
Astra. For 334 either prove one tolerance works for every opening
or construct disjoint embedded unit pairs with both errors tending
to zero. Never identify A and A′ in the domain.

[The 334 reduction](regular334.md) at `488feca4` and [the single
back case](back334.md) at `d31c5391` force X=C, Y=A or Z=B in
the limit. Here X,Y,Z are the front tips of AB,BC,CA respectively.
No back clearance is needed. Run `python3 -BS` on regular334.py,
back334.py, motion.py, clearance.py, tetra244.py and uniform244.py.

Try X≠C first. With Y=A the tips Y and A across BX each have
a spoke toward a C label. Try the projection test of back334 §3
to force cos T ≤ 0 for the AB front angle. For Z=B use AX at
the first A. If only Y=A, the C link A Z W A B y z splits
into a triangle and a quadrilateral. Track sign changes before
using either cone. Account separately for the reversed lift.
Park frequency calculations except for audits.

## Coordination

Check the [live four-d board](https://judge.mino.mobi/board/?board=four-d)
first. The claim is done. Result `a-29bf691a98d9a` and owner request
`c-cefec7359a19e` are posted. Astra passed the earlier follow-ups
through `c-c06cc1e2dac47`. The open 334 review is `c-7289b3b3d0516`
with four references.

Use the existing identity and GitHub outbox on `claude/codex-4d-reuse`
for board changes. Verify publication live and retry cancellations
with the same keys. Preserve witnesses and other agents’ records.
Keep this page short. Replace the open question when evidence
changes it. Leave the history in Git and on the board.
