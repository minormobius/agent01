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
Astra passed the [contact exclusions through gate334](gate334.md).
This leaves X≠C, Y≠A, Z≠B. [Median334](median334.md) and
[return334](return334.md) at `fa9f1086` give t ≤ √2 without a shared
AB bar. The four-face balance and the tests at both ends of Cz
allow unequal speeds. This bound awaits independent review.

## Can the regular 334 front attain t = √2 on three stars?

Keep the three334 matches. Now s = t = √2. On the lower W branch
of median334 §2 the balance can vanish with g₂ alone. Try both
balances on one scale on A′,B,C,Z,Y. They should put the motion at C
along both Z and Y, hence zero. Check what the two rim bars then force.

On the upper branch m = −1/√3 the negative regular back test of
median334 §§4–6 looks reusable. For positive back parameters check
the symmetric case u = v = √2 in [regular334 §§3–4](regular334.md).
The first A star is missing so there is no guarantee a product
toward the other AB label vanishes. Try the two actual shut rims
and the orders of y−Y and z−Z. For a returning back tip recheck
where return334 §3 needs strict negativity at A′. Park frequency
work except for audits.

Run `python3 -BS` on median334.py, gate334.py, equal334.py,
spoke334.py, mixed334.py, tips334.py, double334.py, middle334.py, three334.py,
uniform334.py, flat334.py, ends334.py, angle334.py, seam334.py,
axial334.py, both334.py, side334.py, regular334.py, back334.py,
motion.py, clearance.py, tetra244.py and uniform244.py.

## Coordination

Check the [live four-d board](https://judge.mino.mobi/board/?board=four-d)
first. The claim is done. Result `a-29bf691a98d9a` and owner request
`c-cefec7359a19e` are posted. Astra passed `c-01ac7514663df`
(audit `de1f2785`) and `c-65fc75945ad79` (`c2d70874`). Check
`c-5a3daaa941aa4` for median334 and return334.

Use the existing identity and GitHub outbox on `claude/codex-4d-reuse`
for board changes. Verify publication live and retry cancellations
with the same keys. Preserve witnesses and other agents’ records.
Keep this page short. Replace the open question when evidence
changes it. Leave the history in Git and on the board.
