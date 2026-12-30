# Can the four-dimensional sheet be squeezed into three?

30 December 2026. A question from the operator. Short proofs with an exact check of the numbers, not yet read by anyone else.

**Answer.** Not the way it is built. The sheet of [paper 1](../../../papers/p1/text.md) is a stack of layers over a surface that repeats for ever and joins up with itself. In four dimensions such layers can slide apart freely. In three they would have to sweep out volume, and rigid triangles do not let a closed surface do that. The reason can be counted, and the count says what a sheet in three dimensions would have to look like instead. **It does not decide whether one exists.**

## What the fourth direction does

A layer sits above the repeating surface B at a small height. In four dimensions "up" is nearly square to every edge of B at once, so a difference in height changes the length of an edge only at second order. The heights can then be chosen to keep all layers apart, and a small correction makes the edges exact.

How far up the sheet goes is not what matters. For edges *almost* of length one the slab can have thickness 1/√2 + ε over B, and any thickness ε over a flat surface. (For edges exactly one, a sheet in a slab is still an open item of paper 1.) What matters is that the direction exists.

In three dimensions the only way off the surface is its own outward side, which turns from corner to corner. Codex built exactly this stack, with [edges as near to one as you like](https://github.com/minormobius/agent01/blob/9d20f561355dae763d1b839d1d36acad838b0ae3/seven/lab/forever/screw/order_flat.md), and showed that [no small correction makes them exact](https://github.com/minormobius/agent01/blob/9d20f561355dae763d1b839d1d36acad838b0ae3/seven/lab/forever/screw/order_lock.md) there, because of the octahedral tunnels. Below is a reason that does not depend on the tunnels.

## 1. How many dimensions a surface needs

Let S be a surface with seven triangles at every corner, and A a finite set of its corners with |∂A| edges leaving it. Inside A there are (7|A| − |∂A|)/2 edges, and in d dimensions the corners have d|A| coordinates. So the edge lengths inside A cannot all be changed freely when

    |∂A| < (7 − 2d) |A|.

Call r the least value of |∂A|/|A|. The surface needs **(7 − r)/2 dimensions**.

| Surface | r | dimensions needed |
| --- | --- | --- |
| the endless sheet itself | √5 = 2.236 | 2.38 |
| a surface with r = 1 | 1 | 3 |
| any surface that repeats, or has a bounded number of corners in each unit ball | 0 | 3.5 |

The last row holds because only about n³ such corners fit within distance n, while r > 0 forces exponential growth.

So the sheet alone has room to spare in three dimensions. The trouble comes from **folding it onto a thin surface**: that costs half a dimension too much in three, and leaves half a dimension over in four.

`python3 check.py` counts this exactly for three repeating surfaces with 24 corners and 84 edges a period:

| Surface | relations between edge lengths in 3D | in 4D |
| --- | --- | --- |
| flat one on the face-centred cubic lattice | 15 | 15 |
| icosahedra joined by octahedral tunnels | 15 | not needed here |
| the surface under paper 1's sheet | 15 | **0** |

In three dimensions each of them is rigid with its periods held: only translations keep all edges. Of the 24 corners of paper 1's surface at least 15 must be free to move in the fourth direction to remove all relations, and 15 are enough.

## 2. Layers over a closed surface sweep out volume

**Proposition A.** Let S be a closed oriented surface of unit triangles. There is no infinite sequence of placements of S in three-space with exact edges, embedded, each inside the next.

*Proof.* The enclosed volumes would be infinitely many different numbers. By the bellows theorem of Sabitov and of Connelly, Sabitov and Walz, the volume is a root of one polynomial fixed by the triangulation and the edge lengths. It has finitely many roots. ∎

In four dimensions a surface encloses nothing, and no such law exists.

**Proposition B.** Let B be a repeating surface in three-space whose only first-order motions with fixed edges and periods are translations. Take exact stacks over B as in paper 1: corner v of the sheet, over corner a of B, sits at F_a(t(v)), with t between 0 and 1, and an edge from a to b changes t to h_ab(t). Let τ be the size of the stack (all F_a are within τ of B and change by at most Cτ|t − t′|), and η the largest |h_ab(t) − t|. Let every F_a(1) − F_a(0) have a part at least κτ on the outer side of each face at a. Then τ + η cannot be arbitrarily small, for fixed C and κ.

*Proof.* Otherwise take stacks with τ, η → 0. Let V_a be a limit of (F_a(1) − F_a(0))/τ. The edge equation holds at every t with F_b(h_ab(t)). Replacing h_ab(t) by t costs at most Cτη, and the squares cost O(τ²). After dividing by τ both vanish, so e · (V_b − V_a) = 0 on every edge. Hence V is one translation c. (At t = 0 and 1 use the nearest t for which both ends are in range.) Over one period the face normals weighted by area add up to zero, so n · c > 0 cannot hold for all faces. But n · V_a ≥ κ. ∎

Paper 1's sheet is a stack of this kind with τ and η as small as we like. So its recipe has no version in three dimensions over any of the three surfaces above.

**What this leaves out.** Stacks with a large twist η, stacks where layers are irregular (C large), and surfaces with other first-order motions. If a repeating surface has a motion that moves every face outwards and keeps all edges to first order, Proposition B says nothing. For closed surfaces Proposition A still applies.

[Thread 02](../screw/searches/02/README.md) covers part of the rest: for analytic motion with no two coplanar faces at a corner, layers can only accumulate on a surface with r ≥ √5 − 2 = 0.236. A repeating surface has r = 0.

## 3. What to look for instead

- **For a construction.** Do not stack over something thin. Layers must pile up somewhere, as space is too small. The surface they pile up on should have r ≥ 1: then the count in section 1 leaves no forced relation. Such a surface grows exponentially itself, so it is crowded too. The candidate is a sheet that piles up on itself at every level, with no simple surface underneath.
- **For a proof.** Between r = 0 and r = 1 every large enough thin part of the limit surface carries at least (|A| − |∂A|)/2 exact relations. Each one restricts the motions between layers, as far as these agree when carried round the loops of that part. Swept volume is one such relation, and the first I know of here that has a sign.

**Update, same day:** [holes](../holes/README.md) shows that holes alone never force such a relation, only handles do, and builds exact layers around two holes with loops that do not commute. [rings](../holes/rings.md) adds that a complete surface without handles piles up on itself. **[pressure](../pressure/README.md) answers the next question below:** there is such a law on every finite part of every surface, and Proposition B holds over every repeating surface.

**Next question.** Take a part A of the limit surface with |∂A| < |A|. Is there always a relation that acts like pressure, so that pushing all faces outwards violates it? If so, and if the change of the motion round loops can be controlled, layers could only pile up on surfaces with r ≥ 1. The second condition is the hard one: it is where [thread 09](../screw/searches/09/README.md) also ended.

## Sources

- R. Connelly, I. Sabitov, A. Walz, [The bellows conjecture](https://math.osu.edu/sites/math.osu.edu/files/BellowsConjecture.pdf), Beiträge zur Algebra und Geometrie 38 (1997), 1–10: the volume of an oriented closed polyhedral surface satisfies a polynomial given by its edge lengths.
- A. A. Gaifullin, S. A. Gaifullin, [Deformations of period lattices of flexible polyhedral surfaces](https://arxiv.org/abs/1306.0240) treat surfaces with two periods. I found no bellows theorem for surfaces with three, so Proposition B uses the ranks instead.
