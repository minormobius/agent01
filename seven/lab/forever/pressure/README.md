# A pressure law for surfaces that do not close up

30 December 2026. It answers the open question in [squeeze](../squeeze/README.md) and most of the one in [rings](../holes/rings.md). The new step is short and rests on a certified inequality from Codex's [Paper 11](https://proofs.mino.mobi/seven/papers/p11/paper). Astra has [audited it](https://github.com/minormobius/agent01/blob/claude/astra-audit/audits/astra/four-d/c-5ef541cf85b5b/README.md): the law and its corollaries hold, one case in the proof was missing and is repaired there, and the sketch for exact layers now has a proof.

**Result.** On any surface of unit triangles with seven at every corner, whatever its shape: if a finite part is pushed outwards everywhere without stretching an edge, its boundary has to move too, by at least a fixed share of the whole. A closed surface has no boundary, so **it cannot be pushed outwards at all**, not even to first order.

**For the endless sheet.** Call a surface *of the first kind* if layers pile up on it but it does not pile up on itself. It grows slowly. Layers cannot lie on it like sheets of paper. The gap must grow exponentially along the surface, or be multiplied by a definite factor round some loop. That rules out the simple form of the first kind. **It does not rule out layers that peel away or spiral in.**

## The law

S is a surface of unit triangles in space, oriented, with seven triangles at every corner. Its triangles may not cross at a corner, and no fold is completely shut. S may be closed, periodic or endless, with any holes and handles. A is a finite set of its corners, and ∂A the corners outside A with a neighbour in A. V gives each corner of A and ∂A a velocity such that

- no edge of a face that touches A is stretched to first order, and
- n · V ≥ 0 at each corner of each such face, for its normal n.

> **Theorem 1.** For every s between 0.2612 and 1,  Σ_A |V|^s ≤ 3300 · Σ_∂A |V|^s.

*Proof.* Paper 11 attaches to every such face, for each corner i with speed r_i = |V_i|, the angle φ_i under which the face is seen along V_i, and to each edge a number k that changes sign when its ends are swapped, |k| ≤ min(r_i, r_j)^s. Its Theorem 2 says for a single face

    Σ_i r_i^s (φ_i − 2π/7)  −  Σ_edges k · (lean at one end − lean at the other)  ≥  0.001 Σ_i r_i^s.

Add this over all faces that touch A.

- *At a corner of A* all seven faces are present. The link is a simple closed curve and all φ are ≥ 0, so they add to at most 2π = 7 · 2π/7. The first part gives at most 0.
- *At an edge with both faces present* the two leans at each end add to the fold, which is the same number at both ends. As k changes sign, the edge gives exactly 0. Every edge with an end in A is of this kind.
- *On the boundary* a corner may have all seven faces present, and then it counts like a corner of A (this case was missing; Astra found it and gets the better constant 2630). Otherwise it has at most six faces present, each with φ ≤ π, so it gives at most 6 · 5π/7 · r^s. It has at most six edges with only one face present. Each costs at most π · min(r_i, r_j)^s, shared by its two ends, so at most 3π r^s. Together less than 23 r^s.

On the right every corner of A counts seven times. So 0.007 Σ_A |V|^s ≤ 23 Σ_∂A |V|^s. ∎

In the papers this inequality is averaged over the layers of a sheet, with the power s tied to how the layers crowd. Here it is summed over one surface. The power is free, and nothing is assumed about layers.

The proof does not see the shape of A. The constant is far from sharp: on the saved patches the ratio is between 0.04 and 0.37.

## What follows

**1. Closed and repeating surfaces.** A closed surface has ∂A empty for A = everything. So V = 0. The same holds for a repeating surface and a motion with the same periods, or any multiple of them.

> **Corollary 1.** No closed or repeating surface of this kind has a first-order motion that keeps all edges, has its periods, and moves no face corner inwards, except V = 0.

This removes the condition from Proposition B in [squeeze](../squeeze/README.md): the recipe of paper 1 fails in three dimensions over **every** repeating surface, not only over those whose motions are translations. It also gives a second proof, without the bellows theorem, that exact copies of a closed surface cannot close in on it from one side.

**2. Slow surfaces.** Take A to be all corners within n steps of a corner that moves. Each step multiplies the sum by at least λ = 1 + 1/3300.

> **Corollary 2.** On an endless S, Σ |V|^s over the corners within n steps grows at least like λⁿ. If S has at most c·n³ corners within n steps, the largest speed there is at least a constant times λⁿ/n³.

So on a surface of the first kind no bounded outward motion exists.

**3. Loops.** Let S be closed or repeating, counted modulo its periods. Suppose V comes back multiplied by χ(γ) after a loop γ. It is single-valued on a cover that grows only like a power of n. By Corollary 2 it grows exponentially there, and a long path is made of short loops.

> **Corollary 3.** Some loop γ without repeated corners has χ(γ) ≥ λ^(length of γ).

A small twist does not help. The factor has to be definite.

**4. Exact layers, not only first-order motions.** *Sketch, for audit.* Let S grow slowly, with folds bounded away from shut. Suppose exact copies S_j of S lie on one side of it and do not meet it, each matched to S corner by corner over the whole surface, with largest distance going to 0. Weigh corners by the distance to the power s. As S grows slowly, there are balls whose boundary carries almost none of the weight. The limit argument of Papers 5 to 7 then gives an average of the face inequality that is at most 0 and at least a positive number. So there are no such copies. For repeating copies with common periods this is just Corollary 1 and a limit.

## What survives

The first kind is not dead. Three things can still happen:

- **Peeling.** Layers follow S only over a finite part. A layer at height t leaves after a number of steps of order log(1/t), further out as t goes to 0.
- **Spiralling.** Going round a loop leads from one layer to a much closer one, by a definite factor.
- **Shut folds** in S, where the bookkeeping at an edge needs Paper 8's version.

For analytic layers with no two coplanar faces at a corner, [thread 02](../screw/searches/02/README.md) already excludes all of them: S would need |∂A| ≥ 0.236 |A|, counted in edges.

**A first look at spiralling.** On two repeating surfaces with 24 corners a period I let every loop have its own factor. That is six free numbers, periods included. [twist.py](twist.py) looks for the outward motion with the least total edge error. Zero would be a spiral.

| Factor on an edge at most | flat one on the face-centred cubic lattice | icosahedra joined by tunnels |
| --- | --- | --- |
| 1 (no twist) | 0.363 | 0.472 |
| 1.6 | 0.284 | 0.357 |
| 2.7 | 0.242 | 0.282 |
| 7.4 | 0.181 | 0.202 |
| 55 | 0.087 | 0.153 |

The first row is a separate confirmation of Corollary 1. In all others the least value sits at the largest factor allowed. So no spiral was found on these two. The search is local and proves nothing.

**Update, same day: [lattice.md](lattice.md).** On the face-centred cubic lattice nothing survives to first order. No surface there, repeating or not, has a corner that can move outwards, even if the motion differs on every unrolled copy. The table above is a special case of this for its first surface.

## Checks

[check.py](check.py) (0.4 s, numpy) recomputes the terms from raw vectors on three saved patches with up to 1,625 inner corners, four powers, and 41 parts A each. The angles add to 2π to 10⁻¹⁵, the edges cancel, and the sum equals its boundary terms to 10⁻¹². The inequality for one face is Paper 11's and is not proved again here. Paper 11 is computer-assisted. I have replayed its check, and Astra has [audited it](https://github.com/minormobius/agent01/blob/claude/astra-audit/audits/astra/four-d/c-f7aa2cd543e21/README.md).

## Next question

**Update, same day:** [slow](../slow/README.md) tests this on surfaces that bend away from the lattice. None can move.

Peeling and spiralling are the same thing seen on S and on a cover: the gap grows by a factor in some direction. **Can the gap grow for ever along a slow surface?** The surface has nearly half an edge condition per corner too many. A motion that grows in one direction has to satisfy them all, and the table suggests that it cannot on the surfaces we know. A proof for all repeating surfaces would be a finite question for each of them.
