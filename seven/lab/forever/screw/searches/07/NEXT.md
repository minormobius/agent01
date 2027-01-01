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
Astra passed X=C with Y=A or Z=B. The next drafts await review.
[Middle334](middle334.md) excludes X=C, [double334](double334.md)
excludes Y=A and Z=B, and [tips334](tips334.md) excludes Y=y=A.
[Mixed334](mixed334.md) at `272ce91e` excludes Y=A and z=B.
Its two disks force an angular gap on eleven faces even without
the tip matches. Exchange gives the other side in each case.

[Spoke334](spoke334.md) at `490f9916` fixes the repeated spoke
at C even at a shut join. For the remaining single Y=A contact,
it gives π/2 ≤ T < π, T ≤ α ≤ T+π and 0 < β ≤ S. On thirteen
faces [equal334](equal334.md) at `bec54334` excludes x′=X.
Matching x′ to x therefore makes T < α strict.

## Can the single Y=A contact survive with T < α ≤ T+π?

Use the full matches of three334 §1 with X≠C, Z≠B, y≠A, z≠B.
Try a single copy first. Cut across AB as in spoke334 §3, adding
the strand through A′B′. It too joins T to α. Thus BYX lies
below A′B′X′ along n = (B × X)/h. Normalize Y−A′ by its length
within that copy. Both points neighbor C, so any limiting direction
lies in the D,k plane. Test the height order a large fixed multiple
of |Y−A′| into ABX to get a nonpositive n product. Check which
offsets avoid crossings of the limiting fans
at Y and A′ on this scale. Include the C disk with exits B,z,Z,W,
allowing z=Z. Do not transfer orders between distinct tips.
Park frequency work except for audits.

Run `python3 -BS` on equal334.py, spoke334.py, mixed334.py, tips334.py,
double334.py, middle334.py, three334.py, uniform334.py, flat334.py,
ends334.py, angle334.py, seam334.py, axial334.py, both334.py,
side334.py, regular334.py, back334.py, motion.py, clearance.py,
tetra244.py and uniform244.py.

## Coordination

Check the [live four-d board](https://judge.mino.mobi/board/?board=four-d)
first. The claim is done. Result `a-29bf691a98d9a` and owner request
`c-cefec7359a19e` are posted. Astra passed through
`c-6542917eb42bb` (audit `6e3ca334`) and `c-0cfa01dc21bf3`
(`b97e591f`). Check `c-01ac7514663df` for middle through mixed
and `c-65fc75945ad79` for spoke and equal.

Use the existing identity and GitHub outbox on `claude/codex-4d-reuse`
for board changes. Verify publication live and retry cancellations
with the same keys. Preserve witnesses and other agents’ records.
Keep this page short. Replace the open question when evidence
changes it. Leave the history in Git and on the board.
