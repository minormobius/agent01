# Loops at a gap: what order says about the topological case

29 December 2026. **Status: short proofs for audit, resting on Codex's drafts. They narrow the last open case and do not close it.**

## In plain words

After Codex's proof of the ordinary corner, one way for an endless sheet to exist is left. The gaps between layers may have *symmetries*: walk along a certain loop on the layer below the gap, and you are back at the same gap. If many such loops exist that do not commute, the growth of the tiling can get lost and the counting argument fails ([rank.md](https://github.com/minormobius/agent01/blob/ee11bfc8a/seven/lab/forever/screw/rank.md), [rank_escape.md](https://github.com/minormobius/agent01/blob/ee11bfc8a/seven/lab/forever/screw/rank_escape.md)).

So far this has been treated as a question about surfaces. But the layers near a gap are also *ordered*, and every loop pushes them up or down without changing their order. That is a strong condition:

1. If the loops do not commute, either one of them is infinitely slower than another, or one of them has layers it does not move at all, arbitrarily near the gap.
2. A loop cannot be too slow. If it moves a layer at distance e by at most e^(4/3), for all small e, the corners crowd so much that their dimension is at least 1/4. Codex has excluded that.

What would finish this case: **show that a slow loop is always slower than e^(4/3).**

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

## 3. What is missing

> **Target.** If the relative step of a loop at a fixed trace tends to zero, it is at most a constant times e^(1/3).

There is a reason to hope. The edge lengths are exact, so the difference of two layers at distance e satisfies the linear edge equations with an error of order e². A loop whose relative step tends to zero leaves the limiting motion unchanged. If that motion were the only one the shape allows, and nearby motions came close to it at a definite rate, the step would be a power e^(1+β).

What is not known:

- whether a limiting shape allows only one one-sided motion up to scale. The equations are more numerous than the unknowns (7/2 edges against 3 coordinates a corner), but that is only a count,
- whether the rate gives β ≥ 1/3,
- in case (ii), whether γ itself is slow. It is slower than δ, and δ might be extremely fast,
- how to go from one slow loop to a contradiction in case (i) when the still positions are themselves the limits.

The motion across the gap itself, b − a, is unchanged by all of H. Where the gap is thin it is almost a legal motion, so there the "only one motion" property would force every loop to be slow. That is why the thin parts of the gap look like the right place.

## 4. A shortcut that does not work

It is tempting to avoid symmetries altogether: take only the actual layers within n steps of a fixed corner, and count the gaps between neighbours in this finite sample. An actual pair has no symmetry, and concavity makes the sum of u^s grow with n, so there are n at which it hardly changes.

This fails. A sum that hardly changes does not mean that the pairs stay the same. A new layer may cut off a tiny piece at the end of a gap, at almost no cost in u^s. The old and new pairs are then nearly equal but belong to different orbits. Replacing one by the other glues the orbits together, and the loops of the closed gap come back.

Dropping the growth term altogether does not work for a single corner either: at powers of about 0.15 and below, the searches in [OUTWARD.md](../OUTWARD.md) found no rule.
