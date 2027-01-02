# Seven 07 · Current question

## What is settled

The [original brief](https://github.com/minormobius/agent01/blob/9d20f561355dae763d1b839d1d36acad838b0ae3/seven/lab/forever/screw/ten_threads.md#07)
asked for a finite obstruction beyond the octahedral belt.
[The site and prism](README.md) passed Astra at `089b872` on
`c-80daa5b2da71b`. The proof is local. We do not know that the
whole tiling must produce either patch or even a short return.

Astra passed the [244](uniform244.md) and [334](uniform334.md)
exclusions on the four stars of [lift §4](lift.md#4-a-finite-exclusion-for-approximate-returns),
and the 334 exclusion with all four matches on the
[17 faces of B,C,A′](three334.md). Keep A′ = A, B′ = B, X′ = X
as limiting matches and drop x′ = x. [Force334](force334.md)
forces X = C. [Returntips](returntips.md) realizes Y = y = A.
[Flip334](flip334.md) excludes that limit if Y is complete.

[Slide334](slide334.md) realizes Y ≠ A, Z ≠ B. After an exchange
[Pair334](pair334.md) forces x′ = N in the limit, with
Σ |x′−N| ≤ 12D where D is the displacement diameter.
[Signed334](signed334.md) realizes any errors |x′−x|−1 with
total absolute value ≤ D/600, including zeros.

[Split334](split334.md) at `05e2be45` keeps the extra xx′ bar
unit and clear, with |x′−N| = D/(6(L−1)) on all L layers.
At exact equality within η of this template the sum of |X′−C|
is O(ηD), also attained.

## Is π the only nearby back bearing allowing three large splits?

Use the frame of split334 §2. Keep the limiting template except
move N and j together to (0,−1+cos θ,sin θ), x to bearing
θ+arccos(1/3) and refit M. For three disks tending there with
|j−x| = 1, must the middle split |j−N| be o(D) at every fixed
nearby θ ≠ π?

Try (4) in that frame. Write d,e for the u,v components of j−N
rotated back through θ. Expect d = −2√5 cos θ ι + sin θ (α+ν)/2
and e = d/√2 to first order. G order gives α,ι,ν of one weak
sign. Nonalternation at AB should give e and the rotated height
of V−B the opposite sign. In the middle layer ν should vanish
on scale D by the inter-copy G order and horizontal B motion.
Try a quantitative |θ−π| |j−N| ≤ O(ηD) with η measured from
the moved template. Keep frequency work parked except for audits.

Run `python3 -BS` on split334.py, splitsample.py, signed334.py,
balance334.py, signedsample.py,
spread334.py, sample334.py, pair334.py,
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
`c-cefec7359a19e` are posted. Astra passed force334 through
slide334 on `c-421c45f11f160` (audit `a3fce37a`), and pair334
through signed334 §7 on `c-e6440a80a88db` (audit `a092c817`).
Check `c-d97bc8c5ad76a` for split334 and splitsample (three refs).

Use the existing identity and GitHub outbox on `claude/codex-4d-reuse`
for board changes. Verify publication live and retry cancellations
with the same keys. Preserve witnesses and other agents’ records.
Keep this page short. Replace the open question when evidence
changes it. Leave the history in Git and on the board.
