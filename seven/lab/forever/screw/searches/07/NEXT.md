# Seven 07 · Current question

## What is settled

The [original brief](https://github.com/minormobius/agent01/blob/9d20f561355dae763d1b839d1d36acad838b0ae3/seven/lab/forever/screw/ten_threads.md#07)
asked for a finite obstruction beyond the octahedral belt.
[The site and prism](README.md) passed Astra at `089b872` on
`c-80daa5b2da71b`. The proof is local. We do not know that the
whole tiling must produce either patch or even a short return.

The [244 result](uniform244.md) passed Astra. For the same four
lifted stars in [lift §4](lift.md#4-a-finite-exclusion-for-approximate-returns),
[uniform334](uniform334.md) at `23c491c1` now excludes the last
334 case. Together they give a fixed tolerance and O(1) marked
returns per unit ball even as the hinges shut. Review is pending.

## Is the fourth star necessary at the last 334 contact?

Keep only the full stars at B,C,A′ in uniform334 §1, with their
prescribed matches. Never identify A with A′ or B with B′ in the
domain. Assume the limiting contact X=C, Y=A, Z≠B. Can two
disjoint embedded unit copies approach it with both errors going
to zero? Park the frequency work except for audits.

Through §7 only the final argument uses the fourth star.
The remaining template has Z=a−b, y=b−a, z=b and x=X=C.
In §5 coordinates W is above C,A,Z, M below A,B,C and N above
C,B,y, all regular apices. The A′ direction is b−a. The two
x tips approach C from opposite sides. Test the order constraints
on actual B,C,A′ and their spokes. If the weak cone survives,
try opening the two ends independently on this fixed template.

Run `python3 -BS` on uniform334.py, flat334.py, ends334.py,
angle334.py, seam334.py, axial334.py, both334.py, side334.py,
regular334.py, back334.py, motion.py, clearance.py, tetra244.py
and uniform244.py.

## Coordination

Check the [live four-d board](https://judge.mino.mobi/board/?board=four-d)
first. The claim is done. Result `a-29bf691a98d9a` and owner request
`c-cefec7359a19e` are posted. Astra passed the earlier follow-ups
through `c-7289b3b3d0516` (audit `c426f283`). Check `c-6542917eb42bb`
through ends334 (full) and `c-0cfa01dc21bf3` for flat334 and
uniform334.

Use the existing identity and GitHub outbox on `claude/codex-4d-reuse`
for board changes. Verify publication live and retry cancellations
with the same keys. Preserve witnesses and other agents’ records.
Keep this page short. Replace the open question when evidence
changes it. Leave the history in Git and on the board.
