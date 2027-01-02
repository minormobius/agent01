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
|x−j| = 1. Its xj pierces the next disk. With clear segments
the bounds have bases 2.1 and R.

## What is the sharp rate with clear xj segments?

Try forcing the Bxj against BxN row in rate334 §8. Divide normal
products by √(2/3). Write −D₁,E for the products at j→N,x→x
and A,C for the corresponding r components. For D₁,E positive
clearance needs AE+CD₁ ≤ 0. Exploratory reduction with
u = −s+t/2, v = U/(2√2), m = −N/(2√2) all nonnegative gives
A+D₁ = u+m, E−C = v+m−u. BUx at x gives 2u ≥ v+3m and BxN
at N gives D₁ ≤ 6√5 p. Try deducing D₁ ≥ E ≥ max(r,3.5u)
if D₁ > 0, contradicting rate334 (6) up to the summable error.
Handle E = 0 and degeneracies. In rate334 §4 replace the CWY
corner C by −D₁. Expect R ≈ 2.028831547119, d_A ≈ −.806,
a ≈ 162.31 and b′ ≈ 69.35. Try paying the starting deficit
in two steps since (3) forces p₂ ≥ .48 p₁. For the construction
try the same interpolation including Bxj, testing its pairs
with all faces and itself.

Run `python3 -BS` on rate334.py, ratesample.py, finite334.py, unit334.py, unitsample.py,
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
Check `c-5b552d025d6bc` for rate334 and ratesample (3 of 8 refs).

Use the existing identity and GitHub outbox on `claude/codex-4d-reuse`
for board changes. Verify publication live and retry cancellations
with the same keys. Preserve witnesses and other agents’ records.
Keep this page short. Replace the open question when evidence
changes it. Leave the history in Git and on the board.
