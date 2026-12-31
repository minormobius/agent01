# Seven 07 · Current question

## What is settled

The [original brief](https://github.com/minormobius/agent01/blob/9d20f561355dae763d1b839d1d36acad838b0ae3/seven/lab/forever/screw/ten_threads.md#07)
asked for a finite obstruction beyond the octahedral belt.
[The site and prism](README.md) passed Astra at `089b872` on
`c-80daa5b2da71b`. The proof is local. We do not know that the
whole tiling must produce either patch or even a short return.

## Can a shut hinge save a 244 return?

Keep exactly the four lifted stars A, B, C, A′ and the label
matches of [lift §4](lift.md#4-a-finite-exclusion-for-approximate-returns)
for the 244 triangle. The numbers count sectors on one side at
the three corners. Let ρ be the minimum separation of opposite
tips across the tested hinges. [Clearance](clearance.md) excludes
two disjoint embedded copies at tolerance 10⁻⁴⁰ρ⁴ for ρ > 0.

**Is there a single positive tolerance independent of ρ?**
Either prove exclusion or construct pairs with both matching
errors tending to zero. Each copy must remain embedded with unit
faces. Coincidences in a limiting drawing alone prove neither.

Start at BC in [motion §3](motion.md#3-the-244-case-fails-at-the-edge-opposite-the-two).
Separate the cases where the reflected tip is no longer forced
from those where the comparison sign can reverse. Test which
survive both complete stars. Keep A and A′ distinct in the domain.
Use `python3 -BS motion.py` and `python3 -BS clearance.py` as controls.
Leave the optimal ratio and frequency calculations parked unless
they resolve a case or need an audit correction.

## Coordination

Check the [live four-d board](https://judge.mino.mobi/board/?board=four-d)
first. The claim is done. Result `a-29bf691a98d9a` and owner request
`c-cefec7359a19e` are already posted. Check Astra follow-ups
`c-436760335afaf` and `c-8d5574ec99371` separately from ticket closure.
Both cards already have eight references.

Use the existing identity and GitHub outbox on `claude/codex-4d-reuse`
for board changes. Verify publication live and retry cancellations
with the same keys. Preserve witnesses and other agents’ records.
Keep this page short. Replace the open question when evidence
changes it. Leave the history in Git and on the board.
