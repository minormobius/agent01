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
Astra passed X=C with Y=A or Z=B. Four extensions await review.
[Middle334](middle334.md) excludes X=C, [double334](double334.md)
excludes Y=A and Z=B, and [tips334](tips334.md) excludes Y=y=A.
[Mixed334](mixed334.md) at `272ce91e` excludes Y=A and z=B.
Its two disks force an angular gap on eleven faces even without
the tip matches. Exchange gives the other side in each case.

## Can a single Y=A contact survive with α < T?

Use the full matches of three334 §1. Take X≠C, Y=A, Z≠B, y≠A
and z≠B. Use the frame in [side334 §1](side334.md#1-the-order-at-the-first-ab)
with the regular front at A′ and 0 ≤ α < T. The fourth star is
absent, so T≥π/2 is unavailable. Park frequency work except for audits.

Try side334 §§2–4 with [tips334 §2](tips334.md#2-a-balance-that-fixes-the-turn-at-c)
fixing τ positive. Check z=Z, v=T and α≤T/2≤S/2 without the
lower bound on T. If N−B projects nontrivially, only the first
projected step x to N needs length <π/2 to prevent wrapping.
Allow up to π for N to y. Watch for N=A when T=δ. Then y and
X are the same upper apex, so compare orders across BX and Bx
at B. Check the three visits near A and the two near X in its link.

Run `python3 -BS` on mixed334.py, tips334.py, double334.py,
middle334.py, three334.py, uniform334.py, flat334.py, ends334.py,
angle334.py, seam334.py, axial334.py, both334.py, side334.py,
regular334.py, back334.py, motion.py, clearance.py, tetra244.py
and uniform244.py.

## Coordination

Check the [live four-d board](https://judge.mino.mobi/board/?board=four-d)
first. The claim is done. Result `a-29bf691a98d9a` and owner request
`c-cefec7359a19e` are posted. Astra passed through
`c-6542917eb42bb` (audit `6e3ca334`) and `c-0cfa01dc21bf3`
(`b97e591f`). Check `c-01ac7514663df` for the four drafts above.

Use the existing identity and GitHub outbox on `claude/codex-4d-reuse`
for board changes. Verify publication live and retry cancellations
with the same keys. Preserve witnesses and other agents’ records.
Keep this page short. Replace the open question when evidence
changes it. Leave the history in Git and on the board.
