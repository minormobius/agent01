# Seven 07 · Current question

## What is settled

The [original brief](https://github.com/minormobius/agent01/blob/9d20f561355dae763d1b839d1d36acad838b0ae3/seven/lab/forever/screw/ten_threads.md#07)
asked for a finite obstruction beyond the octahedral belt.
[The site and prism](README.md) passed Astra at `089b872` on
`c-80daa5b2da71b`. The proof is local. We do not know that the
whole tiling must produce either patch or even a short return.

Astra passed the [244](uniform244.md) and [334](uniform334.md)
exclusions on four stars and the [17-face test](three334.md)
with all four matches. Dropping x′ = x leads through
[force334](force334.md), [slide334](slide334.md) and
[pair334](pair334.md) to x′ = N in the limit. Keep the unit
distance |x−j| = 1 as in [unit334](unit334.md) at bearing π−q.
The sharp leading q/η for arbitrarily many disks is
L = 85.80272619599… . For every finite n the gain above L
is positive by [finite334](finite334.md).

[Word334](word334.md) at `0271160d` estimates the gain for any
prescribed string of hits (0) and skips (1) at the next BxN.
Read a suffix backwards by the two matrices of [omit334](omit334.md)
until its product is comparable to n. The gain has order 1/(nE)
where the early product E charges R for a hit, C for a skip,
reduced to M on each 01. [Window334](window334.md) gives the
alternating exponent and the sharp error from short word counts.
One tree with a shared disk at each prefix works for all words
at the all-skip order. Both eight-disk tests pass all 128 words.

## What is the sharp common gain if consecutive skips are forbidden?

Use word334 §5 with only words avoiding 11. Test whether choosing
each bit as we go costs an exponential factor against knowing the
whole word. Try early rate g ≈ 1.96528 between √(RM) and √(RC).

* In omit334 (2) write x,y for the two A weights. Immediately
  after a hit measure P = p−z₀·X and b = T_A/P. Try choosing
  another hit or a skip followed by a hit to force the larger
  per-step growth of R+(R−1)xb and √(R(C−(y−Cx)b)). Their
  intersection predicts g. Check the summable errors and the
  derivative with respect to the height deficit. The choice
  must depend only on the shared prefix.
* For construction aim for T_A/p = b/(1+xb) after every hit
  and zero after a skip. Interpolate E,P on hits, S,Q on skips
  from omit334 §5, adjusting for the previous state. Check the
  perturbed A and y margins through long strings of hits.
* For the late steps try alternating growth √λ from window334.
  Measure pairs 01 by a left eigenrow of A₁A₀ and bound the
  extra zeros by the same row. Try β = 1−2 log g / log λ.

Run `python3 -BS` on word334.py, window334.py, wordsample.py
(also --tree and --all), omit334.py, omitsample.py,
length334.py, lengthsample.py,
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
for power334, length334, pierce334 and omit334 with the linked
replays (all eight refs used). Check `c-988a6659891e1` for
word334, window334 and wordsample (five refs used).

Use the existing identity and GitHub outbox on `claude/codex-4d-reuse`
for board changes. Verify publication live and retry cancellations
with the same keys. Preserve witnesses and other agents’ records.
Keep this page short. Replace the open question when evidence
changes it. Leave the history in Git and on the board.
