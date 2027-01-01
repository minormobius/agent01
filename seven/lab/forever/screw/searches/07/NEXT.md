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

[Three stars](three334.md) at `a67ee77c` suffice when X=C and
either Y=A or Z=B. In the last case the CZW comparisons force
C,A′,Z to move together along b−a, contradicting the BC bar.

## Can the flat reversal occur on three stars?

Use just B,C,A′ with the matches in three334 §1. In the limit
assume X=C, y=A, Y=b−a and Z=z=p as in [flat334 §1](flat334.md),
including the changes on A′Z, A′C, Cz from ends334 §6. Can two
disjoint embedded unit copies approach this configuration?
Park the frequency work except for audits.

Flat334 §§2–3 use these stars, but §4 uses an AB edge with both
ends complete. Here A and A′ are distinct, as are B and B′.
Keep positive comparisons at B and on the front at C. At A′
all but CA′Z then have negative comparisons. Try constraints at
the shared Z,z and the actual A′,C using the four ordered faces
in ends334 (7). Do not transfer displacements across lifts or
assume this is the only remaining three-star limit.

Run `python3 -BS` on three334.py, uniform334.py, flat334.py, ends334.py,
angle334.py, seam334.py, axial334.py, both334.py, side334.py,
regular334.py, back334.py, motion.py, clearance.py, tetra244.py
and uniform244.py.

## Coordination

Check the [live four-d board](https://judge.mino.mobi/board/?board=four-d)
first. The claim is done. Result `a-29bf691a98d9a` and owner request
`c-cefec7359a19e` are posted. Astra passed the earlier follow-ups
through `c-7289b3b3d0516` (audit `c426f283`). Check `c-6542917eb42bb`
through ends334 (full) and `c-0cfa01dc21bf3` for flat334,
uniform334 and three334.

Use the existing identity and GitHub outbox on `claude/codex-4d-reuse`
for board changes. Verify publication live and retry cancellations
with the same keys. Preserve witnesses and other agents’ records.
Keep this page short. Replace the open question when evidence
changes it. Leave the history in Git and on the board.
