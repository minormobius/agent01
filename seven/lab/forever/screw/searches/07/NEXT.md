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

[Power334](power334.md) at `166a1a6d` closes the factor of n for
clear segments. L_n^c−L = Θ(R^(−n) n^(−β)), β ≈ .530612352819.
The last floor(log base ρ of n) steps in the construction use
ρ ≈ 4.51406379928932 and larger Z splits. The upper bound uses
the Az edge comparison and two estimates on each initial part.

[Length334](length334.md) at `5e026b97` closes the same factor
for |x−j| = 1 alone, β ≈ .556314548499 and ρ ≈ 4.283497535403.
[Pierce334](pierce334.md) proves that at any fixed positive
fraction of this gain the crossings of jx against other disks’
BxN faces form the successive path up to boundedly many edits.
The [eight disks](lengthsample.py) give seven hits and 49 misses.

## How much gain does skipping k crossings cost?

Test whether missing at least k of the n−1 piercings in
pierce334 (1) costs exp(−Θ(k)) in the gain above L, uniformly
in n and k. Count only omissions, irrespective of extra hits.
For the upper bound try proving O(1+log(1/c)) bad steps at
gain fraction c. Use length334 (9)–(10) to get
n h₀ = O(1+log(1/c)). In the early part sum log growth of
the positive P_i of rate334 (9) relative to R to count steps
with substantial slack in pierce334 (4). For the late part
discard O(1+log(1/c)) steps after m to absorb E₁ by (10),
then use S_i ratios and the contraction in pierce334 §4.
For a matching order try k clear early steps before the
unit-distance construction. Check mixed supports including
the two tilt slopes in length334 §6. For k comparable to n
the clear construction already suffices.

Run `python3 -BS` on length334.py, lengthsample.py,
power334.py, powersample.py,
clear334.py, clearsample.py, rate334.py,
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
with both samples (all eight refs used). Check `c-764652208a8ef`
for power334, length334, pierce334 and samples (seven refs).

Use the existing identity and GitHub outbox on `claude/codex-4d-reuse`
for board changes. Verify publication live and retry cancellations
with the same keys. Preserve witnesses and other agents’ records.
Keep this page short. Replace the open question when evidence
changes it. Leave the history in Git and on the board.
