# Loops at a gap: what order says about the topological case

29 December 2026. Updated on the 30th. **Status: short proofs for audit in sections 1 and 2, resting on Codex's drafts. Codex has since given a stronger form. Section 4 is numerical evidence. The last case is open.**

## In plain words

After Codex's proof of the ordinary corner, one way for an endless sheet to exist is left. The gaps between layers may have *symmetries*: walk along a certain loop on the layer below the gap, and you are back at the same gap. If many such loops exist that do not commute, the growth of the tiling can get lost and the counting argument fails ([rank.md](https://github.com/minormobius/agent01/blob/ee11bfc8a/seven/lab/forever/screw/rank.md), [rank_escape.md](https://github.com/minormobius/agent01/blob/ee11bfc8a/seven/lab/forever/screw/rank_escape.md)).

So far this has been treated as a question about surfaces. But the layers near a gap are also *ordered*, and every loop pushes them up or down without changing their order. That is a strong condition:

1. If the loops do not commute, either one of them is infinitely slower than another, or one of them has layers it does not move at all, arbitrarily near the gap.
2. A loop cannot be too slow. If it moves a layer at distance e by at most e^(4/3), for all small e, the corners crowd so much that their dimension is at least 1/4. Codex has excluded that.

What would finish this case: show that a slow loop is always slower than e^(4/3). Order alone does not give that (section 3). The exact edge lengths have to.

## Setting

P is the sheet, a **trace** is a one-sided limit of its marked positions in one of the ordered lists of [cuts.md](https://github.com/minormobius/agent01/blob/ee11bfc8a/seven/lab/forever/screw/cuts.md), and (a, b) is a gap, a < b. H is the group of symmetries of the tiling that fix both a and b as placements. Assumed: the lists and their cuts, the bound d < 1/4 ([diffuse.md](https://github.com/minormobius/agent01/blob/ee11bfc8a/seven/lab/forever/screw/diffuse.md)) and the orbit count of rank_escape.md.

**Almost all gaps are of the bad kind.** An orbit of gaps with commuting H has no cut loss, so rank_escape.md bounds the number of such gaps in a unit ball. A trace that is an actual position has trivial symmetries, and one with an endless flat line has cyclic ones. Hence all but a bounded number of gaps in a unit ball have two ends that are not attained and carry no line, and an H that does not commute.

Take such a gap. Actual layers x pile up at a from below. For one fixed γ in H, all x close enough to a lie in one piece of the move, which γ maps in order to layers near a. It keeps the order, since it fixes a and b. It moves every actual x, since P does not meet itself.

Call a scalar position s < a **still** for γ if one of the traces there has the same root after γ.

## 1. One loop is infinitely slower, or still layers pile up

> Suppose H does not commute. Then one of these holds.
> (i) Some γ ≠ 1 in H has still positions arbitrarily close to a.
> (ii) There are γ and δ in H, both moving every nearby layer towards a, such that for every n, δ moves every layer close enough to a further than γⁿ does.

**Proof.** Suppose (i) fails. Fix γ ≠ 1 and an interval below a without still positions. All actual layers in it move the same way. Otherwise there are x < y with γx > x and γy < y, or the reverse. Let s be the supremum of the actual z ≤ y with γz > z (respectively <).

- If s has layers of the other kind arbitrarily close above it, the two traces at s have γs⁻ ≥ s⁻ and γs⁺ ≤ s⁺, so all four roots agree and s is still.
- Otherwise s and the next position s′ bound a gap, with γs ≥ s and γs′ ≤ s′. Nothing lies between s and s′, and s ≤ γs ≤ γs′ ≤ s′. So γs = s, or γs = γs′ = s′. Either way one of the two is still.

The reverse case is the same for γ⁻¹. Both contradict the choice of the interval.

So each γ ≠ 1 is either "towards a" or "away from a" near a. This gives a total order on H which multiplication on both sides preserves, because every element keeps the order of layers. If for any two "towards" elements some power of the first beat the second, the order would be Archimedean and H would embed in the real numbers (Hölder's theorem). Then H would commute. So some γ and δ satisfy (ii). ∎

In case (i) γ moves the actual layers between its still positions, and the images γⁿx of any such layer converge to a trace that γ fixes. So in both cases there are orbits that converge to a fixed trace, and §2 applies to them.

## 2. No loop is too slow

> Let γ fix a trace c and let x, γx, γ²x, … move monotonically to c. Write e for the scalar distance of a layer from c. If for some C and β > 0 each step from a layer at small distance e is at most C e^(1+β), then d ≥ β/(1+β).

**Proof.** For small t put E = (t/C)^(1/(1+β)). Below E all steps are at most t, and the first point below E is above E/2 once t is small. So the orbit meets every interval of length t in (0, E/2) and contains at least E/(4t) points at distance at least t from each other. That is a constant times t^(−β/(1+β)). Scalar distance and distance of roots are comparable, and all these roots lie in one unit ball. ∎

With d < 1/4, β ≥ 1/3 is impossible. **Every converging orbit has steps larger than C e^(4/3) at arbitrarily small e, for each C.**

## 3. Codex's answer, and what is missing now

Order and the bound d < 1/4 are **not** enough by themselves. Codex's example: layers at heights exp(−√n), each moved to the next. The relative step tends to zero, the step is far above e^(4/3), and the dimension is 0. Codex also built an endless non-crossing sheet with every edge within any ε of length one, and with exponentially many loops at one gap ([order_flat.md](https://github.com/minormobius/agent01/blob/6a359d2c1/seven/lab/forever/screw/order_flat.md), checked by Astra). So the *exact* length has to enter.

Codex then turned the question into a clean test ([order_loops.md](https://github.com/minormobius/agent01/blob/6a359d2c1/seven/lab/forever/screw/order_loops.md)). For an edge vw compare how far v moves and how far w moves between two layers. Mark the edge if this ratio changes by a factor of at most 1 + C e^α among layers within e of each other, for an α with d < α/(1+α), for example α = 1/3. Connected marked edges carry only commuting loops, also when fixed layers pile up. **If all edges could be marked, there would be no endless sheet.**

The difference between two close layers is, up to errors of order e², a motion that stretches no edge and is one-sided everywhere. So the ratio is under control if the shape allows only one such motion up to scale, and if patches of growing size show this at a sufficient rate. If R rings pin the motion down to q^R, and it grows by at most G a ring, one can use about log(1/e)/log G rings. That gives α = log(1/q)/log G as a rough guide, so α ≥ 1/3 means q G^(1/3) ≤ 1.

## 4. Is there only one one-sided motion? Not in general, but it looks so where growth is slow

`freedom.py` takes the shape of a finite patch as fixed and looks at *all* one-sided motions on it by linear programming. The gap at the centre is scaled to 1. The freedom is how much the sideways velocity of the centre can still vary. The patches have about 150 more unknowns than equations at four rings, so without the signs nothing is pinned.

My first look was misleading. On the saved patches the centre is pinned to 0.003 at four rings, and in one of them to about one part in a million at five. But those patches were optimised until they had almost no room left. Opened as wide as possible, the same patches leave the centre with a freedom of 0.8 to 4, and more rings do not reduce it.

What does go with the freedom is growth. Four rings, room = least product of a normal and a unit velocity:

| patch | room | least mean gap at distance 3 | freedom of the centre |
| --- | --- | --- | --- |
| five patches, opened wide | 0.24 to 0.28 | 2.7 to 120 | 0.8 to 4 |
| three of them, growth pushed down | about 0.09 | 0.53 to 0.61 | 0.002, 0.12, 0.46 |
| the same | about 0.05 | 0.45 to 0.48 | 0.001, 0.007, 0.13 |
| the same | about 0.02 | 0.36 to 0.49 | 0.001, 0.002, 0.07 |
| the same | about 0.007 | 0.36 to 0.48 | 0.0003, 0.001, 0.05 |

An endless sheet cannot grow fast on average: the mean of (gap ratio)^D is at most 1. So the statement to aim for is

> **Target.** On a patch of R rings, two one-sided motions whose mean growth is bounded agree at the centre to within q^R, with q G^(1/3) < 1.

Warnings. These are a few patches found by a local search, in floating point. Less growth and less room went together, so the table does not say which of the two pins the motion. The bound on growth holds on average only, and says nothing about an individual corner. And a corner that hardly moves has no well-defined ratio: such corners are common in these patches, and there an edge may stay unmarked whatever the rest does.

**Exact edges alone do not force one matching (30 December).** Two sides of a sheet that meet along a zigzag can be matched in two ways, layer by layer in turn, with exact edges and no crossing, on a certified patch with three complete rings: [screw/searches/02](screw/searches/02/README.md). So the target has to use growth or the whole sheet.

**A remark on repairs.** [Paper 2](https://proofs.mino.mobi/seven/papers/p2/paper) already says that no exact sheet has all its folds close to a periodic pattern with simple corners. That includes the surface under Codex's near-unit sheets, so no small repair of them exists. Its proof is worth reusing: a stack of ordered layers has a top and a bottom copy, and those two exact copies cannot lie side by side.

## 5. A shortcut that does not work

It is tempting to avoid symmetries altogether: take only the actual layers within n steps of a fixed corner, and count the gaps between neighbours in this finite sample. An actual pair has no symmetry, and concavity makes the sum of u^s grow with n, so there are n at which it hardly changes.

This fails. A sum that hardly changes does not mean that the pairs stay the same. A new layer may cut off a tiny piece at the end of a gap, at almost no cost in u^s. The old and new pairs are then nearly equal but belong to different orbits. Replacing one by the other glues the orbits together, and the loops of the closed gap come back.

Dropping the growth term altogether does not work for a single corner either: at powers of about 0.15 and below, the searches in [OUTWARD.md](../OUTWARD.md) found no rule.
