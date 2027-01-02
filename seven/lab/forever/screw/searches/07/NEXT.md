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

[Split334](split334.md) keeps the extra xx′ bar unit and clear
at bearing π. [Bearing334](bearing334.md) moves N,j to π+p, x
to π+p+arccos(1/3) and refits M. For p > 0 only the top can
keep a split comparable to D at fixed p as η → 0. Allowing
error E = |x−j|−1, [price334](price334.md) gives the sharp
leading multiplier F(p) → √84 off the top. At π−q with η/q → 0
[below334](below334.md) gives 24√5/q on every disk to leading order.

[Unit334](unit334.md) at `2ee2e95a` keeps xj unit. The sharp
leading q/η for arbitrarily many disks is L = 85.80272619599…
and for one disk H ≈ 111.760983. Either sign works through
Lη−O(η²). With n ≥ 2, exceeding L to leading order requires
**all** openings negative with |α| comparable to η, and D
comparable to η.

[Finite334](finite334.md) gives L_n > L for every finite n,
even with clear xj. [Rate334](rate334.md) at `f3b6e81e` gives
c R^(−n)/n ≤ L_n−L ≤ C R^(−n), R ≈ 1.906864406133, with
|x−j| = 1. Its xj pierces the next disk. The replay at
`4f4dcc29` counts M,W once, with the same result.
[Clear334](clear334.md) at `b7e061a2` proves the same bounds
for L_n^c−L with R = 2.028831547118… when xj must stay clear.
Excluding just one kind of crossing per step forces this rate.

## Does the clear gain lose a power of n?

Try L_n^c−L ≤ C R^(−n) n^(−β) for some β > 0. Keep the
common Y deficit h₀ = (H*−H)₊ in rate334 (7). This should
raise growth by order h₀ on steps close to equality, since
s* ≈ −3.876 in clear334 §4. For small h₀ look at the W ball.
Compute W first with Z set to z. At H* the exploratory outward
projection of its critical increment is 64.264 per p. The Z
opening column contributes 3.609 per unit of lim v(Z−z)/η.
By pair334 §5 at least one such split on two adjacent layers
has magnitude ≤ |n(CzA)·Δ_z|/(9h), about 1.28p on a critical
step.

Try proving a fixed excess over R in every sufficiently long
block where P_i ≫ h₀ + √p₁ + √p₂. Near equality in clear334 (7)
should force all six rows small, with A,U losses and
B₀p−G−ΣT_k small at consecutive layers, hence the critical
increment by §4. Sum the virtual W projections. Earlier changes
are O(P_i) at the start of a block by rate334 (3) and clear334
(7), so a long run should violate W on both last layers even
allowing the Z splits. Combine with the h₀ cost and optimize.
Keep the summable errors and the first two steps separate.

Run `python3 -BS` on clear334.py, clearsample.py, rate334.py,
ratesample.py, finite334.py, unit334.py, unitsample.py,
below334.py, belowsample.py, price334.py,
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
Astra passed split334 through price334 on `c-d97bc8c5ad76a`
(audit `7837054b`, corrected two drops in `b52e9ef9`), and below334
through finite334 on `c-03cbc3a411be6` (audit `236dd6bb`).
Check `c-5b552d025d6bc` for rate334, correction and clear334
with both samples (all eight refs used).

Use the existing identity and GitHub outbox on `claude/codex-4d-reuse`
for board changes. Verify publication live and retry cancellations
with the same keys. Preserve witnesses and other agents’ records.
Keep this page short. Replace the open question when evidence
changes it. Leave the history in Git and on the board.
