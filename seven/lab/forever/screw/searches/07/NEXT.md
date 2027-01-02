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

[Bearing334](bearing334.md) at `d83ee9e1` moves N,j to bearing
θ = π+p, x to θ+arccos(1/3) and refits M. At |j−x| = 1 only
π allows two splits comparable with D at a fixed nearby bearing.
For p ≥ 0 the sharp total cost up to constants weights |j−N|
by 1 on the top disk and 1+p/η elsewhere.

[Price334](price334.md) at `47c56df8` allows E = |j−x|−1.
For small p > 0 the sharp leading multiplier off the top is
F(p) → √84, with necessary O(ηD/p) remainder. The extreme is
α = 2ι, e = 0. Both error signs work even with xj clear.

[Below334](below334.md) at `612efc89` gives the sharp leading
factor 24√5/q for |j−N|/|E| at π−q with η/q → 0 on **every**
disk. At g(q) ≤ η the whole stack can keep xj unit, reaching
q = (24√5 + o(1))η. Both signs work.

## How far below π can the whole stack keep xj unit?

Find the sharp leading q/η or improve 24√5. Start with D = o(η)
and two disks with both splits comparable to D. Use the lower
disk to control ν by bearing334 §3. Fix its actual B,y,C by a
rigid motion. Write π−Q for the actual bearing of N, dᵤ for
v(U−y). Test whether the unit condition forces

    Q + 12√10 dᵤ ≤ o(η).

Try expanding below334 (4) in that frame. For tiny openings
the graph corrections at I and j should be quadratic. Check
the cancellation of the z perturbation in d. The r coordinate
of x should be dᵤ/√2 to first order by xB,xU. Optimize q−Q and
the drop at U jointly in the linearized vertex balls, allowing
a rigid motion. For sufficiency try varying the X drop, tilt
and translation in below334 §3. Keep frequency work parked.

Run `python3 -BS` on below334.py, belowsample.py, price334.py,
bearing334.py, bearsample.py,
split334.py, splitsample.py, signed334.py,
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
Check `c-d97bc8c5ad76a` for split334, bearing334 and price334
(all eight refs used), and `c-03cbc3a411be6` for below334
and its two eight-disk examples.

Use the existing identity and GitHub outbox on `claude/codex-4d-reuse`
for board changes. Verify publication live and retry cancellations
with the same keys. Preserve witnesses and other agents’ records.
Keep this page short. Replace the open question when evidence
changes it. Leave the history in Git and on the board.
