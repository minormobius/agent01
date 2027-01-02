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

The limiting gain is of order R^(−n) n^(−β). With all segments
clear, [clear334](clear334.md) and [power334](power334.md)
give R ≈ 2.028831547119 and β ≈ .530612352819. With only
the distance, [rate334](rate334.md) and [length334](length334.md)
give R ≈ 1.906864406133 and β ≈ .556314548499. At any fixed
fraction of this latter gain [pierce334](pierce334.md) forces
a path of jx crossings against the next BxN, up to bounded edits.

[Omit334](omit334.md) at `85209af7` gives the sharp order for
skipping at least k next-disk crossings, uniformly in n,k.
Up to log base σ of n skips can go at the end. Earlier
skips benefit from pairing with a preceding piercing. The
two-step product is RM with M ≈ 2.022228666534 below the
unpaired C ≈ 2.028831547119. Both eight-disk replays have
three piercings and 53 misses of the plane.

## What is the gain for a prescribed word of skips?

Try the actual product of the two late matrices in omit334 §3.
Choose the longest suffix mapping (1,5) to first component
≤ n. Its product is comparable to n by the invariant interval.
Use (5) and the actual product in (7), then (4) on the prefix.
For the lower bound pair every early 01 and use E,S elsewhere.
On the suffix track a virtual upper bound t for B_i/λ_i,
starting at 5. Solve omit334.late_system with p=1,b=t
and update t by the resulting matrix. The ideal step is affine
in t. Seek strict endpoints by adding a small fixed perturbation
to each ideal with all rows strict and d⁺ < t_next (r⁺−r)+d
to propagate the virtual bound. Check the two endpoints of
[4.8,5.35] in the mixed comparisons using length334.test_face
and test_tilts. A suffix with many T to L switches tests the
difference from simply multiplying ρ and σ.

Run `python3 -BS` on omit334.py, omitsample.py,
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
replays (all eight refs used).

Use the existing identity and GitHub outbox on `claude/codex-4d-reuse`
for board changes. Verify publication live and retry cancellations
with the same keys. Preserve witnesses and other agents’ records.
Keep this page short. Replace the open question when evidence
changes it. Leave the history in Git and on the board.
