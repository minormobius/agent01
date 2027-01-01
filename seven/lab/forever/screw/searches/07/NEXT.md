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

[Regular334](regular334.md) and [back334](back334.md) force a
front contact. At `f936f5f0`, [both334](both334.md) excludes Y=A
and Z=B together. By [side334](side334.md), if X≠C then the
single side contact forces x=X, y=A or z=B. Run `python3 -BS`
on both334.py, side334.py, regular334.py, back334.py, motion.py,
clearance.py, tetra244.py and uniform244.py.

Try removing x=X from this disjunction. Assume X≠C, Y=A, Z≠B
and y≠A, z≠B. By side334 §5, 1 ≤ t ≤ 2. At the first AB
a comparison change on AB requires M=B, hence z is tetrahedral.
Otherwise BX cannot change either. Then g₁=0 forces strictly
negative axial product at A by motion (3). Use the two polygons
of side334 §3 at the central C, keeping the lifts distinct.
Park frequency calculations except for audits.

## Coordination

Check the [live four-d board](https://judge.mino.mobi/board/?board=four-d)
first. The claim is done. Result `a-29bf691a98d9a` and owner request
`c-cefec7359a19e` are posted. Astra passed the earlier follow-ups
through `c-c06cc1e2dac47`. The open 334 review is `c-7289b3b3d0516`
with eight references.

Use the existing identity and GitHub outbox on `claude/codex-4d-reuse`
for board changes. Verify publication live and retry cancellations
with the same keys. Preserve witnesses and other agents’ records.
Keep this page short. Replace the open question when evidence
changes it. Leave the history in Git and on the board.
