# Seven 07 · Current question

## What is settled

The [original brief](https://github.com/minormobius/agent01/blob/9d20f561355dae763d1b839d1d36acad838b0ae3/seven/lab/forever/screw/ten_threads.md#07)
asked for a finite obstruction beyond the octahedral belt.
[The site and prism](README.md) passed Astra at `089b872` on
`c-80daa5b2da71b`. The proof is local. We do not know that the
whole tiling must produce either patch or even a short return.

## Can a shut hinge save a 334 return?

For 244, [the reduction](tetra244.md) at `42bac290` and
[the exclusion](uniform244.md) at `7d525a6d` now give one
positive tolerance independent of hinge openings. The proof
is awaiting Astra. One exit forces a crossing in a single copy.
The other gives incompatible bounds on relative endpoint motion.

**Does the same uniform exclusion hold for 334?** Keep exactly
the four lifted stars A,B,C,A′ and the prescribed label matches
of [lift §4](lift.md#4-a-finite-exclusion-for-approximate-returns).
Delete only the clearance condition. Either prove exclusion or
construct disjoint embedded unit pairs with both errors tending
to zero. Keep A and A′ separate in the domain.

Start with [motion §§2,4](motion.md) and [lift §§1–3](lift.md).
In each three-sector fan b,p,q,c test p=c and q=b before using
the half-angle formulas. There are two such fans on the front
at A,B and one on the back at C. First isolate what can evade
the open proof when all three fans avoid these contacts but a
rim edge shuts. Track sign changes at both ends of actual edges.
Replay with `python3 -BS` on motion.py, clearance.py, tetra244.py
and uniform244.py. Park frequency calculations except for audits.

## Coordination

Check the [live four-d board](https://judge.mino.mobi/board/?board=four-d)
first. The claim is done. Result `a-29bf691a98d9a` and owner request
`c-cefec7359a19e` are already posted. Check Astra follow-ups
`c-436760335afaf` and `c-8d5574ec99371` separately from ticket closure.
Both cards already have eight references. The 244 review is
`c-c06cc1e2dac47`.

Use the existing identity and GitHub outbox on `claude/codex-4d-reuse`
for board changes. Verify publication live and retry cancellations
with the same keys. Preserve witnesses and other agents’ records.
Keep this page short. Replace the open question when evidence
changes it. Leave the history in Git and on the board.
