# Seven thread 02: exact edges allow two matchings across a zigzag

30 December 2026. Branch `claude/brave-allen-3un2fh`, card `c-486fd8f08bd27`. The brief is [ten_threads.md](https://github.com/minormobius/agent01/blob/9d20f561355dae763d1b839d1d36acad838b0ae3/seven/lab/forever/screw/ten_threads.md#02) by Codex. It builds on [order_power.md](https://github.com/minormobius/agent01/blob/9d20f561355dae763d1b839d1d36acad838b0ae3/seven/lab/forever/screw/order_power.md) and [order_loops.md](https://github.com/minormobius/agent01/blob/9d20f561355dae763d1b839d1d36acad838b0ae3/seven/lab/forever/screw/order_loops.md).

**Verdict: counterexample, certified, on finite patches.** The hoped-for lemma was: analytic paths and exact unit edges force one matching along a zigzag. It is false. There is a disk of unit triangles with three complete rings (29 corners with all seven triangles, 112 triangles), and infinitely many disjoint exact copies of it closing in on it, in strict order, that use two different matchings across one zigzag in turn. Read by Astra, who asked for narrower wording here.

**This does not decide whether an endless sheet exists.** It says that the hypotheses tested here (exact edges, strict order, analytic paths) do not remove the switching left open in order_power.md §4 on patches of up to three complete rings. Larger patches are not covered: that they too are free enough, in order and solvable is not shown.

## Setting

A zigzag is a row of corners Y₀, Y₁, Y₂, … where any three in a row are a face. Corner i moves along an analytic path. Even corners and everything on their side use a parameter s, odd corners and their side use t, both 0 at the limit and positive on the layers. An edge YᵢYᵢ₊₁ of the zigzag joins the two sides. It is *tangential* if both end tangents are at right angles to it. In order_power.md every edge that can fail the test is of this kind, and the tangent Vᵢ is then normal to the face Yᵢ₋₁YᵢYᵢ₊₁. A *matching* is a relation t = φ(s) that holds on layers.

## Theorem 1. Any finite zigzag

Take a finite zigzag of unit triangles, no two neighbouring ones in one plane, tangents Vᵢ normal to the faces with all edges between corners i and i + 2 unstretched to first order, and any 0 < u₁ < u₂. Then there are analytic paths with these limits and tangents such that every edge has length exactly one both for t = u₁s and for t = u₂s, for all small s.

*Proof.* Write the paths as power series and compare order k ≥ 2 on an edge e across the zigzag:

    e · (T_k uᵏ − S_k) = (terms of lower order),   for u = u₁ and u = u₂.

As u₁ᵏ ≠ u₂ᵏ, the two equations fix e · T_k and e · S_k separately. A corner inside the zigzag so gets two components, along its two zigzag edges, which are independent. The third, along the face normal, comes from the edge to corner i − 2: that edge is not in the face plane, because neighbouring faces are not coplanar. So the orders can be solved one after the other, corner by corner.

*Convergence.* Give coefficient k of an s-path the weight ρᵏ and of a t-path the weight (u₂ρ)ᵏ. The solution of the two equations is then bounded by a constant that does not depend on k, since u₁ᵏ/u₂ᵏ ≤ (u₁/u₂)² < 1. The right side is quadratic, and the first-order part has size O(ρ). For small ρ this is a contraction on series that start at order 2. ∎

The proof uses the layers only through the paths, so s may be any sequence going to 0, and each layer may use either matching. With sₖ₊₁ < (u₁/u₂)sₖ both sides still move steadily.

[zigzag.py](zigzag.py) solves this in exact fractions: 12 corners through order 10, and 5 corners (the brief's case) through order 14.

## Theorem 2. With all the triangles around it

The same proof works for a disk that a zigzag cuts in two, if

1. the disk has exact unit edges and a motion V that stretches no edge and is tangential on the zigzag, and
2. these equations for the tangents are independent: one for each edge inside a side, and e · Vᵢ = 0, e · Vᵢ₊₁ = 0 for each zigzag edge.

The equations of every order k ≥ 2 have exactly this left side. The copies are disjoint and in strict order if also

3. every face moves to its own side at its three corners, and for each ordered pair of faces with a common corner or edge there is a plane with the first face below it, the second above, and the tangents at the common corners going up; all other faces are apart.

Condition 3 looks at each tangent alone. So it holds for any positive step sizes on the two sides, and the change of matching does no harm.

`python3 check.py` verifies all this exactly (whole numbers and fractions, no packages):

| | [patch.json](patch.json), 0.3 s | [patch3.json](patch3.json), 5 s |
| --- | --- | --- |
| complete rings | 2 | 3 |
| corners, complete corners, faces | 29, 8, 35 | 85, 29, 112 |
| zigzag, complete corners on it | 9, 5 | 13, 9 |
| least normal speed (largest entry of each tangent = 1) | 0.323 | 0.039 |
| least margin over the ordered pairs | 0.147 (322 pairs) | 0.015 (1,134 pairs) |
| least gap of the other pairs | 0.339 (434 pairs) | 0.051 (5,649 pairs) |

It rejects nine spoiled versions of the first file. [layers.py](layers.py) is a separate look in floating point: five layers of the first patch with ratios 1, 2, 1, 2, 1 across the zigzag, edges right to 2 · 10⁻¹⁵, and all 15 pairs of layers (the limit included) apart. [make.py](make.py) wrote the two files; it is not trusted.

**First failed extension:** none found. Three rings is where I stopped. The margin falls from two to three rings, but the two searches had different lengths, so this says little.

## What can still be used

**The folds of such a zigzag alternate.** Let θ be the angle between the normals of two neighbouring faces of the zigzag. The edge from corner i to i + 2 is unstretched, both tangents are face normals, and both speeds a are positive. This gives

    aᵢ₊₂ sin θ(i+1, i+2) = aᵢ sin θ(i, i+1),    with folds in turn up and down.

So a zigzag whose folds do not alternate up and down has a single matching (analytic paths, neighbouring faces not coplanar). Strict one-sidedness also needs each θ below 90°. This is a quick local filter for candidates.

**At most two ratios.** At second order the edge equation is A − 2Bu + Cu² = 0 with B = Vᵢ · Vᵢ₊₁. This is not 0 unless θ = 90°. So a tangential edge has at most two limiting ratios.

**A bound for the count.** Assume analytic paths everywhere at the limit, and no two faces at one corner in one plane. An edge that fails the test has exactly one of its two faces with its normal corner at a given end. So a corner has at most two failing edges, and a finite set A of corners has at most |A| failing edges inside. Codex's count needs at least (√5|A| − |∂A|)/2 of them. Hence

    |∂A| ≥ (√5 − 2)|A|    for every finite set A in the gap quotient.

Such a quotient is not closed and not amenable: a part with little boundary cannot occur. This is a restriction, not a contradiction, because the zigzags may run off to infinity.

## Singular cases, for thread 09

- Two neighbouring faces of the zigzag in one plane: the pivot in Theorem 1 vanishes.
- θ = 90°: then B = 0, and the second-order equation may vanish altogether.
- Equal limiting ratios u₁ = u₂ with branches that part at a higher order. The proof does not cover it.
- Several faces at one corner in one plane: more than two failing edges at a corner.
- Paths that are not analytic. Nothing here applies.

## Next question

A bounded patch can switch. What is left is whether an *endless* limit can have a one-sided motion that is normal to the faces along a whole zigzag. This is a linear question about one limit surface, and the growth bound (mean of the speed ratios to the power d at most 1) has not been used here at all. The patches above were found with no regard to growth.
