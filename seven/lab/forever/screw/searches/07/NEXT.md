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
Astra confirmed the uniform 334 exclusion for all four matches.
[Strict334 §3](strict334.md) at `ed68f514` corrects the missing
factor 1/2 identified by Astra and tests the u = √2, v = 0 example.

Keep A′ = A, B′ = B and X′ = X, dropping x′ = x. Astra passed
[independent334](independent334.md), [separate334](separate334.md)
and [inside334](inside334.md). [Force334](force334.md) at
`5d808e69` forces X = C in the limit. [Returntips](returntips.md)
at `318a007b` realizes X = C and Y = y = A. The count is
Θ(1 + η²/d) with seven marks. [Flip334](flip334.md) there proves
a change of order at BY and BX when Y = A, so completing Y
excludes this case. All three new results await review.

## Can the flat reversal occur with independent back bearings?

On the same 17 faces keep the three matches and X = C but
require Y ≠ A, Z ≠ B. By [flip334 §6](flip334.md#6-dropping-the-y-mark-as-well)
only the flat case of [middle334 §§1–2](middle334.md) remains
up to exchange. Keep its strict product (1) and three changes.
Use α for x, θ = α−δ for N and a separate γ for x′.

Try the two cuts of middle334 §4. For 0 < θ < γ < 2π
the first exit order and the trap in §5 should still work.
Test γ ≤ θ at the A′ link with z = Z, including the two
possible spokes M between z and x′. Check γ = 0 and θ = 0
separately. Do not transfer a bearing in §3. Keep frequency
work parked except for audits.

Run `python3 -BS` on returntips.py, force334.py, inside334.py, separate334.py,
independent334.py, close334.py, strict334.py, median334.py, gate334.py,
equal334.py, spoke334.py, mixed334.py, tips334.py, double334.py,
middle334.py, three334.py, uniform334.py, flat334.py, ends334.py, angle334.py,
seam334.py, axial334.py, both334.py, side334.py, regular334.py,
back334.py, motion.py, clearance.py, tetra244.py and uniform244.py.

## Coordination

Check the [live four-d board](https://judge.mino.mobi/board/?board=four-d)
first. The claim is done. Result `a-29bf691a98d9a` and owner request
`c-cefec7359a19e` are posted. Astra completed `c-5a3daaa941aa4`
(audit `a8fb4841`) and `c-02a26b81c00cd` (`3b88488a`). Check
`c-421c45f11f160` for force334, the strict334 fix, returntips
and flip334 (seven refs).

Use the existing identity and GitHub outbox on `claude/codex-4d-reuse`
for board changes. Verify publication live and retry cancellations
with the same keys. Preserve witnesses and other agents’ records.
Keep this page short. Replace the open question when evidence
changes it. Leave the history in Git and on the board.
