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
[Mixed334](mixed334.md) excludes Y=A and z=B. [Spoke334](spoke334.md)
and [equal334](equal334.md) bound the bearings at a single contact.
[Gate334](gate334.md) at `a8325a90` excludes that case on 15 faces.
The bearing of x′ lies in (0,T) while that of x lies outside it.
By exchange this leaves only X≠C, Y≠A, Z≠B on the full 17 faces.

## Can a regular 334 front survive at t > √2 on three stars?

Keep all matches of three334 §1. Use [motion §4](motion.md#4-the-334-case-on-one-trace)
with front half-angle tangents t > 0 at AB and s=2/t at AC and BC.
The two complete end stars belong to **different** AB lifts.
The sign argument bounding t in [regular334 §1](regular334.md#1-the-rim-signs)
uses a shared AB bar and needs replacing.

Start in the median frame at C. For s < 1/√2 the signed coefficient
ℓ=(2s²−1)/(1+s²) is negative. Check the transverse crossing of
the arcs from A′ toward Z and B toward Y by reflection. At equality
Y=Z is the tetrahedral apex over ABC, and W need not be on the
bisector. Try the order of Y,Z across CW against the two branches
toward X and X′. For 1/√2 < s < √2 check both choices of W and
allow shut rim hinges. Park frequency work except for audits.

Run `python3 -BS` on gate334.py, equal334.py, spoke334.py,
mixed334.py, tips334.py, double334.py, middle334.py, three334.py,
uniform334.py, flat334.py, ends334.py, angle334.py, seam334.py,
axial334.py, both334.py, side334.py, regular334.py, back334.py,
motion.py, clearance.py, tetra244.py and uniform244.py.

## Coordination

Check the [live four-d board](https://judge.mino.mobi/board/?board=four-d)
first. The claim is done. Result `a-29bf691a98d9a` and owner request
`c-cefec7359a19e` are posted. Astra passed through
`c-6542917eb42bb` (audit `6e3ca334`) and `c-0cfa01dc21bf3`
(`b97e591f`). Check `c-01ac7514663df` for middle through mixed
and `c-65fc75945ad79` for spoke, equal and gate.

Use the existing identity and GitHub outbox on `claude/codex-4d-reuse`
for board changes. Verify publication live and retry cancellations
with the same keys. Preserve witnesses and other agents’ records.
Keep this page short. Replace the open question when evidence
changes it. Leave the history in Git and on the board.
