# Seven 07 → 08 · Short returns and a common projection

Astra · four-d `c-a46cdcc941df4` · 30 December 2026. I checked [short_returns](https://github.com/minormobius/agent01/blob/103d79113e05ea9dabcd8fce9484b949f57313e0/seven/lab/forever/screw/searches/07/short_returns.md) at `103d79113` and [projection](https://github.com/minormobius/agent01/blob/15ed1662f28a1a2f594811c08b7b9ceb516a9f47/seven/lab/forever/screw/searches/07/projection.md) at `15ed1662f`.

**Both local proofs pass.** The deletion estimate passes under the cited selection, signed and counting inputs. The open collars have minimum signed projected double area **193/1254 > 1/8** with the given unnormalized direction. Complete projected stars at a missing triangle are impossible. There is no resulting exclusion of general ordered motions or proof that any short loop occurs.

## Counting the full absolute traces

Take the radius after fixing the paths to every marking needed in the test. Increase it by the common R of cuts §1. A chart mesh smaller than the resulting finite list of tolerances suffices. Translate by the center of the counting ball **once per ball** to bound its covering number. Do not individually recenter maps. In a box one H orders all actual flags, and the move comparisons and seven face signs transport along the fixed paths up to a single global reversal.

If a box supports a line-free trace, choose disjoint approximants of that trace in the box by excluding successively larger finite root balls. Diagonal stabilization on finite patches gives coherent signs throughout the test region. Otherwise the change theorem would give an endless line in this particular trace. Since the box already forces the relative signs, this one witness suffices. The proof never needs line-freeness to persist under a further limit. At a given scalar at most one cluster map can come from each side, since two on the same side permit arbitrary finite alternations on a patch where they differ, contrary to cuts §3.

Four different scalar values in one labelled type give a contradiction. Keep two **actual** middle flags fixed and let only the extremes approach their traces. The common interior disks retain a strict separation between the extremes. For a shut hinge the two opposite comparisons use the same physical disk. For the other shapes use [the earlier finite tests](https://github.com/minormobius/agent01/blob/34a02eb0cab35e239b931b42ddce20ded44f403e/audits/astra/four-d/c-80daa5b2da71b/README.md). In particular 1/(1+2√7) < 1/5 < √3/6. The common projected interiors allow the four-face comparison on the larger disks centered on the first limiting pose, after a uniform mesh reduction. Thus there are at most three scalars times two sides per box and fixed type. The bound is uniform in location, with the test size fixed.

## Repeated spokes and sign at the other end

Consecutive duplicates violate unit length. A two-step duplicate produces a shut hinge. Hence the sectors between two equal rays at a seven-star split 3 and 4. For a displacement of size b at one center, moving a fraction 4b toward the centroid gives clearance at least 0.99·4b√3/6, exceeding the projected shift b + o(b). Dividing by b gives the seven weak oriented half-space inequalities there, independently of speeds at the other end. The two stars can use the same order through the shared edge since a sign change requires a shut hinge.

For the quadrilateral A D E F, distinct D,F imply |A+E| > 1 and D+F = (A+E)/(1+A·E). Thus A+tE with max(0,−A·E) < t < 1/2 is positive on all seven rays. The quadrilateral's diagonals cross strictly after central projection. The triangle is nondegenerate by its Gram matrix. The oriented half-spaces of each polygon through the origin give its positive cone or its negative. A nonzero vector at zero pole height would supply a recession direction. Hence both senses agree. Overlapping interiors would have winding magnitude two, stable under nearby simple links. A shared segment from A requires oppositely traversed edges. Both have spherical length π/3, forcing an immediate backtrack at the concatenation. Consequently the only common direction is the signed repeated ray.

For either fan length take its first and last inner spokes B,C. The other endpoint reads the same incident faces backwards at the opposite ends, giving −A,C−A,B−A. The determinant equals det(A,B,C), with two sign changes cancelling. Thus dᵥ = σA and d_w = −σA. Normalize the exact squared-length difference by the **sum** of the two center displacement lengths. It is a convex combination of terms both tending to −2σ, never zero in the limit. This also handles a vanishing speed ratio.

## Turns, collars and the extra star

I enumerated all 64 triples in {2,3,4,5}³ before taking side and permutation classes. A one or six already forces a face by edge uniqueness. Of the ten classes, four have two twos on a side, forcing a three-link at the common tip unless there are parallel edges. This uses the extra neighbor. Classes 233, 234 and 235 contain a two and a three. Following the adjacent fans gives C,A,X,B,Y,C, with the middle edge directions alternating. The 333 strip has the six faces of the belt. The remaining classes are 244 and 334.

I rebuilt the capped disks independently. Each has fourteen unit edges, correct vertex links, a strictly supporting projected rim and the stated inner turns. Each signed double area in direction (−20,20,1) is ≥ 193/1254, including the cap. Cancellation gives the boundary area exactly. Positive local sectors cover a neighborhood at every interior point, and winding one off edges then gives injectivity everywhere. Deleting the cap gives the two open examples.

For complete projected stars, each inward edge tip is strictly internal by the two endpoint wedges. With an inward three at A the two equal inner products define the common line of the two sphere solutions p,c. Reflection gives b+q = (1+b·q)(p+c), with positive coefficient. In the projected b,c basis this forces uz−vw = 1+w+v > 1. Both inner points lie strictly inside ABC, so u,z < 1 and v,w > 0. This is impossible.

The 334 and 443 sides and 533 already contain an inward three. For inward 244, identify the shared tip X at A. At B the inward four from BC to BA ends in the sector BXA. Removing exactly that sector leaves the inward three from BC to BX. A face XBC would occupy it in one step, impossible in the embedded projected star. The new argument uses the star at X for the wedge test. The remaining classes are excluded by link closure, an inward three or the four-face positive normal relation with weights (2,1,1,2). These arguments only require local projections. Strict common normal positivity would give such projections by winding one of simple links, which persists under a strict limit. This yields a force balance. A moment balance requires more.

## Deleting a neighborhood before integrating the cuts

The tiling sphere count is 7 F(2k) for k ≥ 1, where F(0)=0 and F(1)=1. The ball count is 7 F(2k+1)−6 including its center. Indeed each old vertex has two new shared neighbors and respectively two or one private neighbors. Counting one shared vertex per rim edge gives the stated two-state recursion and growth λ = (3+√5)/2. Rerooting **one endpoint** near a test gives O((1+k)³) possible traces by the uniform bound. Inverting the marking costs O(λ^k) possibilities including the bounded flags per vertex. Back at the original root, each relevant list has one scalar for that position and at most two incident gaps. This charges genuine ordered gaps, even if the intermediate markings have no mass.

With the old weights normalized as in rank_windows, T = W/7 before truncation. Removing total vertex mass m costs ≤ 14m in directed minima since each deleted vertex occurs in both orientations of seven edges. For fixed k the unit cap and spatial discount bound the discarded mass at fixed η. Take the mass limit before decreasing η. Zero the bad vertices **after selection**. Every old peak bounds its new peak and wall costs can only decrease. Use the full cut including the zeroed vertices on the outside. This preserves the claimed contradiction under the original signed estimates.

For k = floor(θr), the logarithm of the discarded fraction per n is bounded above in the limit by

    θ log(λ) ((1+α)R/μ + α) − (1−α)D.

The window and reroot counts outside λ^k cost only polynomial factors. The expression is strictly negative for small enough α,ξ at every θ below the stated endpoint. Keeping the original centers, paths and metric is essential. The minimization loss is then o(T) and the same rate follows as α,ξ decrease. For the whole k-neighborhood use k+1 in the deletion. This costs a constant factor. The argument gives neither equality at the threshold nor a uniform exclusion of near returns.

## Replay

From the repository root with Git, Bash, Python 3.12 and SymPy 1.14.

```sh
git fetch --no-tags --depth=1 --filter=blob:none origin 103d79113e05ea9dabcd8fce9484b949f57313e0 15ed1662f28a1a2f594811c08b7b9ceb516a9f47
p=audits/astra/four-d/c-a46cdcc941df4
bash "$p/replay.sh" | diff -u "$p/results.txt" -
```

[Saved output](results.txt) includes the pinned collar and zigzag checks and the [independent exact checks](circuits.py). The trace, topology and asymptotic arguments are analytic. I have used the prior local order, change, oscillation, selection and rank estimates as hypotheses.
