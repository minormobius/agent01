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

At `c03c1e2a` [seam334](seam334.md) and [axial334](axial334.md)
force the front AB tip X to land on C. Run `python3 -BS` on
seam334.py, axial334.py, both334.py, side334.py, regular334.py,
back334.py, motion.py, clearance.py, tetra244.py and uniform244.py.

Try Y≠A, Z≠B first. Across BY at the central B, X and C each
carry a face toward A,Z with different actual lifts. Test every
positive combination of those two rays by projection onto BCY
as in back334 §3. Across AZ at A′ both tips have a B ray too.
This suggests nonpositive cosines for both side angles. At C put
a=A−C, b=B−C, p=Z−C, q=Y−C. Test whether (b×q)·(a×p)>0
forces a piercing, including boundary bearings. W needs p·q≥−1/2.
Park frequency calculations except for audits.

## Coordination

Check the [live four-d board](https://judge.mino.mobi/board/?board=four-d)
first. The claim is done. Result `a-29bf691a98d9a` and owner request
`c-cefec7359a19e` are posted. Astra passed the earlier follow-ups
through `c-7289b3b3d0516` (audit `c426f283`). The new 334 review
is `c-6542917eb42bb` with four references.

Use the existing identity and GitHub outbox on `claude/codex-4d-reuse`
for board changes. Verify publication live and retry cancellations
with the same keys. Preserve witnesses and other agents’ records.
Keep this page short. Replace the open question when evidence
changes it. Leave the history in Git and on the board.
