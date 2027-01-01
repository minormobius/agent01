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

Drop x′ = x, keeping A′ = A, B′ = B and X′ = X.
Astra confirmed [independent334](independent334.md),
[separate334](separate334.md) and [inside334](inside334.md).
[Force334](force334.md) at `5d808e69` now forces X = C in the
limit, pending review. It closes the Y = y = A′ case with
X ≠ C, Z ≠ B on 13 faces using the Cz order and an explicit
crossing of A′Mx′ with CBy.

## Can both BC tips return to A when X = C?

Keep the three matches, X = C, Y = y = A and Z ≠ B on 17 faces.
Use [uniform334 §§1–5](uniform334.md) with every x local to A′
read as x′. Check z = B and S = π, and the order in §5.
The two disks in §6 use different back tips. Do not transfer
the bearing. At B, x = C would shut four consecutive hinges,
and N = C would shut all three sides of CBy.

Try reading the five strands By, BY, BA, A′z, A′B′ in the
AB disk. Look for the bearings of x,N,M,x′ in that order
from the C ray, including ties and x′ = C. Test allowed sign
changes at BC, BY, Cy and Cz. On a common scale the bars from
A′ and y to C,z and the bar By should give equal products
of the A′ and B velocities with b−a. Compare this with the two
triangle cones. Keep frequency work parked except for audits.

Run `python3 -BS` on force334.py, inside334.py, separate334.py,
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
`c-421c45f11f160` for force334 and the strict334 fix (four refs).

Use the existing identity and GitHub outbox on `claude/codex-4d-reuse`
for board changes. Verify publication live and retry cancellations
with the same keys. Preserve witnesses and other agents’ records.
Keep this page short. Replace the open question when evidence
changes it. Leave the history in Git and on the board.
