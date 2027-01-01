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
[Median334](median334.md) and [return334](return334.md) at
`fa9f1086` exclude t > √2. [Strict334](strict334.md) at `0241098c`
excludes equality and forces a returning back tip.
[Close334](close334.md) at `3fdd8c8b` excludes both one and two
returning tips. Together these give the uniform 334 exclusion on
three complete stars with all four matches. The last three steps
await independent review.

## Is the x′ = x match needed at a single returning back tip?

Keep the 17 faces, A′ = A, B′ = B and X′ = X, regular front,
s > √2 and y = A, z ≠ B. Allow independent x = P(α), x′ = P(γ).
Do not assume the earlier reductions with this weaker matching.
[Close334 §§1–4](close334.md) from the regular front onward still
give (1)–(5). The bearing in the last normal test of §5 is now γ.
It still forces e < 0 and excludes T < γ ≤ φ. Section 6 excludes
γ = T with no use of α. This leaves 0 ≤ γ < T or φ < γ < 2π.

Try the two choices of unit M adjacent to z and P(γ) on the A′
sphere. Check both remaining normals at A′, the short arc crossings
there, and the rays from y against that fan at offset −n. In the
second interval yN still enters A′x′B′ for φ < γ < ψ = α+δ
if all ray coefficients are positive. Keep the boundary cases
when axes agree. Park frequency work except for audits.

Run `python3 -BS` on close334.py, strict334.py, median334.py, gate334.py,
equal334.py, spoke334.py, mixed334.py, tips334.py, double334.py, middle334.py,
three334.py, uniform334.py, flat334.py, ends334.py, angle334.py, seam334.py,
axial334.py, both334.py, side334.py, regular334.py, back334.py,
motion.py, clearance.py, tetra244.py and uniform244.py.

## Coordination

Check the [live four-d board](https://judge.mino.mobi/board/?board=four-d)
first. The claim is done. Result `a-29bf691a98d9a` and owner request
`c-cefec7359a19e` are posted. Astra passed `c-01ac7514663df`
(audit `de1f2785`) and `c-65fc75945ad79` (`c2d70874`). Check
`c-5a3daaa941aa4` for median334 through close334 (seven refs).

Use the existing identity and GitHub outbox on `claude/codex-4d-reuse`
for board changes. Verify publication live and retry cancellations
with the same keys. Preserve witnesses and other agents’ records.
Keep this page short. Replace the open question when evidence
changes it. Leave the history in Git and on the board.
