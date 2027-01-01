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

On three stars B,C,A′ alone, [three334](three334.md) passed for
X=C with Y=A or Z=B. [Middle334](middle334.md) at `a76edc73`
excludes **all** X=C limits on these stars, pending audit. In the
flat reversal, a face of one copy is trapped inside a crease of
the other. Its corner must move against the bars at B,C,Y.

## Can both side tips return on three stars when X differs from C?

Use the 17 faces and matches in [three334 §1](three334.md#1-the-smaller-patch-and-the-claim).
Can two disjoint embedded unit copies approach Y=A, Z=B with X≠C?
Park the frequency work except for audits.

[Both334 §2](both334.md#2-one-back-tip-has-to-return) forces exactly
one back contact, say y=A. Then Y is higher than y toward W by §3,
and §4 rules out x=C. These steps use only the three stars. But §1
used a single AB edge with both ends complete. Its face XAZ is
missing. Try a transverse cut at the limiting AB midpoint as in
[middle334 §4](middle334.md#4-comparing-the-ends-of-different-copies).
Follow BCY to BYX, BXA to BAx and ByC to ByN. Compare with CA′Z
to A′ZX′ and A′B′X′ to A′B′x′. Allow coincident exits, including
X=x. Only positions transfer between lifts.

Run `python3 -BS` on middle334.py, three334.py, uniform334.py,
flat334.py, ends334.py, angle334.py, seam334.py, axial334.py,
both334.py, side334.py, regular334.py, back334.py, motion.py,
clearance.py, tetra244.py and uniform244.py.

## Coordination

Check the [live four-d board](https://judge.mino.mobi/board/?board=four-d)
first. The claim is done. Result `a-29bf691a98d9a` and owner request
`c-cefec7359a19e` are posted. Astra passed through
`c-6542917eb42bb` (audit `6e3ca334`) and `c-0cfa01dc21bf3`
(`b97e591f`). Check `c-01ac7514663df` for middle334.

Use the existing identity and GitHub outbox on `claude/codex-4d-reuse`
for board changes. Verify publication live and retry cancellations
with the same keys. Preserve witnesses and other agents’ records.
Keep this page short. Replace the open question when evidence
changes it. Leave the history in Git and on the board.
