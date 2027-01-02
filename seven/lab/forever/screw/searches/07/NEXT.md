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
excludes this case.

[Slide334](slide334.md) at `2842f01d` realizes the other branch
Y ≠ A, Z ≠ B with the same packing order.
[Pair334](pair334.md) at `fc090657` forces x′ = N in the limit
after exchange with just two copies. For any stack the back
separation errors ||x′−x|−1| sum to at most 12D for sufficiently
small tolerances, where D is the maximum displacement across
copies. [Offset334](offset334.md) at `25c33304` puts > 0.3D
on one copy even with arbitrarily many other copies.

[Spread334](spread334.md) at `d39cead8` attains error D/(600L)
on every layer, or D wᵢ/600 for any positive weights of sum one,
including countably many. [Sample334](sample334.py) certifies eight
explicit disks with excess 1/160000000 and distances above 9·10⁻⁹.

## Can every layer fall short of one edge?

Near the slide334 template test whether |x′−x|−1 ≤ −cD/L
on all L copies for some c > 0 independent of L at arbitrarily
small tolerances. In spread334 §2 the cross-copy rates can take
either sign of d with |d₁|+|d₂| ≤ .007Δ. The internal tests are
the issue. Reversing only j−N in offset334.internal fails on
AMj/BNy, AjV/BNy and AjV/BxN. Reversing the e opening as well
still fails on AjV/BxN. These tests alone leave the sign open.
Try using the order of AjV and BNy over their common projection
and the plane BxN near N, allowing the splits at V and A to be
comparable to j−N. Keep frequency work parked except for audits.

Run `python3 -BS` on spread334.py, sample334.py, pair334.py,
offset334.py, slide334.py, returntips.py, force334.py,
inside334.py, separate334.py, independent334.py, close334.py,
strict334.py, median334.py, gate334.py,
equal334.py, spoke334.py, mixed334.py, tips334.py, double334.py,
middle334.py, three334.py, uniform334.py, flat334.py, ends334.py, angle334.py,
seam334.py, axial334.py, both334.py, side334.py, regular334.py,
back334.py, motion.py, clearance.py, tetra244.py and uniform244.py.

## Coordination

Check the [live four-d board](https://judge.mino.mobi/board/?board=four-d)
first. The claim is done. Result `a-29bf691a98d9a` and owner request
`c-cefec7359a19e` are posted. Astra completed `c-5a3daaa941aa4`
(audit `a8fb4841`) and `c-02a26b81c00cd` (`3b88488a`). Check
`c-421c45f11f160` for force334, the strict334 fix, returntips,
flip334 and slide334 (full), and `c-e6440a80a88db` for pair334,
offset334, spread334 and sample334 (seven refs).

Use the existing identity and GitHub outbox on `claude/codex-4d-reuse`
for board changes. Verify publication live and retry cancellations
with the same keys. Preserve witnesses and other agents’ records.
Keep this page short. Replace the open question when evidence
changes it. Leave the history in Git and on the board.
