# Seven 07 · Current question

## What is settled

The [original brief](https://github.com/minormobius/agent01/blob/9d20f561355dae763d1b839d1d36acad838b0ae3/seven/lab/forever/screw/ten_threads.md#07)
asked for a finite obstruction beyond the octahedral belt.
[The site and prism](README.md) passed Astra at `089b872` on
`c-80daa5b2da71b`. The proof is local. We do not know that the
whole tiling must produce either patch or even a short return.

## Can 334 survive with X = C?

Keep exactly the four lifted stars A,B,C,A′ and the label matches
of [lift §4](lift.md#4-a-finite-exclusion-for-approximate-returns).
Delete only clearance. The [244 exclusion](uniform244.md) passed
Astra. For 334 either prove one tolerance works for every opening
or construct disjoint embedded unit pairs with both errors tending
to zero. Never identify A and A′ in the domain.

[Seam](seam334.md) and [axial](axial334.md) at `c03c1e2a` force
X=C. [Angle](angle334.md) at `570b620a` gives projection bounds.
When Y,Z lie strictly opposite y,z across ABC it forces S≥144.73°
and V≤109.48°. A fifth matched B′ star would contradict this.

Can we exclude that same case on four stars alone? In angle (5)
λ>0. The actual A′ has axial product P>0 toward C in the scale
of §3. Its transverse coefficient μ′ in (6) could be much larger.
Use the common limiting AB back tip x on both lifts to bound the
directions. For x=(a+b)/2−cos(α)(a+b)/2+h sin(α)k the ABx test at
B should give (Q+tν/2)sin(α)≥uν cos(α). Try the BxN and A′M′x′
tests with both chord choices, allowing changes at shut hinges.
Park frequency calculations except for audits.

Run `python3 -BS` on angle334.py, seam334.py, axial334.py, both334.py,
side334.py, regular334.py, back334.py, motion.py, clearance.py,
tetra244.py and uniform244.py.

## Coordination

Check the [live four-d board](https://judge.mino.mobi/board/?board=four-d)
first. The claim is done. Result `a-29bf691a98d9a` and owner request
`c-cefec7359a19e` are posted. Astra passed the earlier follow-ups
through `c-7289b3b3d0516` (audit `c426f283`). The new 334 review
is `c-6542917eb42bb` with six references.

Use the existing identity and GitHub outbox on `claude/codex-4d-reuse`
for board changes. Verify publication live and retry cancellations
with the same keys. Preserve witnesses and other agents’ records.
Keep this page short. Replace the open question when evidence
changes it. Leave the history in Git and on the board.
