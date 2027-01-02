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

[Finite334](finite334.md) at `5a21119e` answers yes for two
and every fixed finite n. The leading coefficient L_n exists
and c/2.1^(n−1) ≤ L_n−L ≤ 76/1.54^(n−1). The construction keeps
all xj clear. The upper bound needs only their lengths.

## What is the sharp exponential rate of L_n−L?

Try a signed sum of the six ball losses in finite334 §2.
Exploratory weights 1 on C,z,x,M and −.275267,−.147118 on A,U
respectively eliminate rows 2 and 5 of (3). Solve for those two
weights along with the six other multipliers. Expect gains
168.60 p₁ + 8.819 p₂ in (4). The signed loss may start negative
but is ≥ −.276 × 294.52 p₁ up to O(η), so one step should pay
the deficit and permit growth by 1.62 thereafter. Tighten the
near-B test at small p using convergence of the six active
velocities by unit334 (8). On the construction side minimize
the ratio in finite334 §5 with a new ray, checking both endpoints
in §6. Keep frequency work parked.

Run `python3 -BS` on finite334.py, unit334.py, unitsample.py,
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
Check `c-d97bc8c5ad76a` for split334, bearing334 and price334
(all eight refs used), and `c-03cbc3a411be6` for below334, unit334
and finite334 (all eight refs used).

Use the existing identity and GitHub outbox on `claude/codex-4d-reuse`
for board changes. Verify publication live and retry cancellations
with the same keys. Preserve witnesses and other agents’ records.
Keep this page short. Replace the open question when evidence
changes it. Leave the history in Git and on the board.
