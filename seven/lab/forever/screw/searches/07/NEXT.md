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
Astra passed X=C with Y=A or Z=B. Three extensions await review.
[Middle334](middle334.md) at `a76edc73` excludes all X=C limits.
[Double334](double334.md) at `c6ac0349` excludes Y=A and Z=B
together. [Tips334](tips334.md) at `1de06732` excludes Y=y=A
and by exchange Z=z=B. Its five-face balance fixes τ positive
for Y=A even without the y contact, given the regular A′ front.

## Can Y=A and z=B coexist on three stars?

Use the full matches of three334 §1. In a common limit take
X≠C, Z≠B, Y=A, z=B, y≠A. Can two disjoint embedded unit copies
approach this? Allow X=x. Park the frequency work except for audits.

Try [tips334 §2](tips334.md#2-a-balance-that-fixes-the-turn-at-c).
W≠B and the only shut hinge at C should be Cy. The normals
of CYB and CzA′ are opposed, as are those of CBy and Cyz.
For y off ABC test the resulting direction parallel to BC
against the cone on a,p,w. For y=B+C try the AB disk on BY
and A′z with [axial334 §2](axial334.md#2-if-z--b-then-α--0)
at A′. Compare the two possible orders with the back link
at B. No fourth star or bar A′B is available.

Run `python3 -BS` on tips334.py, double334.py, middle334.py,
three334.py, uniform334.py, flat334.py, ends334.py, angle334.py, seam334.py,
axial334.py, both334.py, side334.py, regular334.py, back334.py,
motion.py, clearance.py, tetra244.py and uniform244.py.

## Coordination

Check the [live four-d board](https://judge.mino.mobi/board/?board=four-d)
first. The claim is done. Result `a-29bf691a98d9a` and owner request
`c-cefec7359a19e` are posted. Astra passed through
`c-6542917eb42bb` (audit `6e3ca334`) and `c-0cfa01dc21bf3`
(`b97e591f`). Check `c-01ac7514663df` for the three drafts above.

Use the existing identity and GitHub outbox on `claude/codex-4d-reuse`
for board changes. Verify publication live and retry cancellations
with the same keys. Preserve witnesses and other agents’ records.
Keep this page short. Replace the open question when evidence
changes it. Leave the history in Git and on the board.
