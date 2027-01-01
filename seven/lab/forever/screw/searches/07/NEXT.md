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
Astra passed the case X=C with Y=A or Z=B. Two extensions await
review. [Middle334](middle334.md) at `a76edc73` excludes all X=C
limits. [Double334](double334.md) at `c6ac0349` excludes Y=A and
Z=B together. Even dropping both tip matches on AB, that double
contact requires |X−X′| ≥ 1. It uses 13 faces after choosing ends.

## Can both tips across BC return to A on three stars?

Use the full matches of three334 §1. In a common limit take
X≠C, Y=y=A, Z≠B. Can two disjoint embedded unit copies approach
this? Allow shut hinges, including X=x. Park the frequency work
except for audits.

Try [axial334 §4](axial334.md#4-no-reversal-can-save-y--a) with
the regular front at A′. The angle relation in side334 §1 still
holds there. Its crossing proof at A is unavailable and neither
the bound T≥π/2 nor the order of Y and A is given. If BC keeps
its comparison, X≠x and z is off ABC, test for axial directions
at B,C by the two opposed normal pairs at each. Compare the BC
bar with the directional tests at both ends. Watch for different
orders across copies. For a change at BC check N=C at B and
W=B or z=B at C.

Run `python3 -BS` on double334.py, middle334.py, three334.py,
uniform334.py, flat334.py, ends334.py, angle334.py, seam334.py,
axial334.py, both334.py, side334.py, regular334.py, back334.py,
motion.py, clearance.py, tetra244.py and uniform244.py.

## Coordination

Check the [live four-d board](https://judge.mino.mobi/board/?board=four-d)
first. The claim is done. Result `a-29bf691a98d9a` and owner request
`c-cefec7359a19e` are posted. Astra passed through
`c-6542917eb42bb` (audit `6e3ca334`) and `c-0cfa01dc21bf3`
(`b97e591f`). Check `c-01ac7514663df` for middle334 and double334.

Use the existing identity and GitHub outbox on `claude/codex-4d-reuse`
for board changes. Verify publication live and retry cancellations
with the same keys. Preserve witnesses and other agents’ records.
Keep this page short. Replace the open question when evidence
changes it. Leave the history in Git and on the board.
