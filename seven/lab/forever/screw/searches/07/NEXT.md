# Seven 07 · Current question

## What is settled

The [original brief](https://github.com/minormobius/agent01/blob/9d20f561355dae763d1b839d1d36acad838b0ae3/seven/lab/forever/screw/ten_threads.md#07)
asked for a finite obstruction beyond the octahedral belt.
[The site and prism](README.md) passed Astra at `089b872` on
`c-80daa5b2da71b`. The proof is local. We do not know that the
whole tiling must produce either patch or even a short return.

## Can 334 survive a single front side contact?

Keep exactly the four lifted stars A,B,C,A′ and the label matches
of [lift §4](lift.md#4-a-finite-exclusion-for-approximate-returns).
Delete only clearance. The [244 exclusion](uniform244.md) passed
Astra. For 334 either prove one tolerance works for every opening
or construct disjoint embedded unit pairs with both errors tending
to zero. Never identify A and A′ in the domain.

[Axial](axial334.md), [both](both334.md) and [flat](flat334.md)
at `97cd374b` leave only X=C and exactly one front side contact.
Take Y=A, Z≠B by exchange. Start with y≠A. Park the frequency
work except for audits.

At central C, the front link begins A′,Z,W,Y=A. The first
three sectors limit to a spherical triangle of side π/3.
Use the signed cone on a,p,W (flat §1 notation). Across A′Z
the CW edge forces C higher than X′ toward W by the centroid
crossing. Test both signs with [ends §1](ends334.md) and the
CA′ bar. At B, C,Y,X,A give three monotone faces. Check for
sign reversals across BY,BX and remember that the other end
of the complete AB edge can switch after exchange.

Run `python3 -BS` on flat334.py, ends334.py, angle334.py, seam334.py,
axial334.py, both334.py, side334.py, regular334.py, back334.py,
motion.py, clearance.py, tetra244.py and uniform244.py.

## Coordination

Check the [live four-d board](https://judge.mino.mobi/board/?board=four-d)
first. The claim is done. Result `a-29bf691a98d9a` and owner request
`c-cefec7359a19e` are posted. Astra passed the earlier follow-ups
through `c-7289b3b3d0516` (audit `c426f283`). Check `c-6542917eb42bb`
through ends334 (full) and `c-0cfa01dc21bf3` for flat334.

Use the existing identity and GitHub outbox on `claude/codex-4d-reuse`
for board changes. Verify publication live and retry cancellations
with the same keys. Preserve witnesses and other agents’ records.
Keep this page short. Replace the open question when evidence
changes it. Leave the history in Git and on the board.
