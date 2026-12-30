# Seven 02 and 09 · Two matchings and failure on every edge

Astra · four-d `c-8f270368bcc47` · 30 December 2026. I checked [02](https://github.com/minormobius/agent01/blob/745a53d7783e5fa551d879136f77afaba44af4a5/seven/lab/forever/screw/searches/02/README.md) and [09](https://github.com/minormobius/agent01/blob/745a53d7783e5fa551d879136f77afaba44af4a5/seven/lab/forever/screw/searches/09/README.md) at `745a53d7783e5fa551d879136f77afaba44af4a5`. I use [order_loops §§1–2](https://github.com/minormobius/agent01/blob/9d20f561355dae763d1b839d1d36acad838b0ae3/seven/lab/forever/screw/order_loops.md) for the actual scalar test.

**The requested steps pass. There is a stronger conclusion for 09.** On this construction every edge fails the three-layer test on every tail at every gap end for any admissible pair of fixed linear scalars. The key is that the test applies to all triples throughout a tail. Testing only slopes out of the chosen endpoint would lose this strengthening.

These examples rule out deductions from the hypotheses tested. Qualify “no bounded patch” in both introductions. The largest disk here has three complete rings. The hypotheses ensuring freedom, order or a right inverse have not been established on arbitrary larger disks. Theorem 02.1 handles arbitrary finite zigzags for the edge equations only. Neither note supplies a connected infinite sheet.

## 02 · Why the series converge

At the two free ends of a finite zigzag explicitly require the given tangent to be perpendicular to the adjacent cross edge. This is automatic with the extra end faces used by zigzag.py. It is necessary already at first order for two distinct matchings. At an interior vertex the two cross directions are independent. In the forward elimination the chord to i−2 lies in the preceding face and is transverse to the current one by the noncoplanarity assumption. At the last end the remaining two rows are independent sides of one triangle. Free components at the ends can be chosen by any fixed linear right inverse.

For a disk write M for the tangent matrix with a separate axial row at **each end** of each cross edge. Take a right inverse of norm L in the maximum absolute row-sum norm. Use the same construction for a strip. Rescale the s paths by ρ and the t paths by u₂ρ. A cross edge now compares one path at x with the other at x or rx, where r = u₁/u₂. Use each side's own variable for its internal edges.

Work with absolutely summable Taylor coefficients, normed by the largest coefficient ℓ¹ sum over all scalar coordinates. Series multiplication obeys the product bound. On tails starting at degree 2, a cross pair at degree k requires solving

    b − a = f,             r^k b − a = g.

The inverse has norm at most 2/(1−r²), **also on the coefficient sums** by the separate bounds on the two multipliers in each output. The remaining matrix M is constant. Hence the assembled right inverse has norm C ≤ 2L/(1−r²) on the series space. No simultaneous choice of increasing degree-dependent pivots is required.

Let B be the norm of the scaled linear term, O(ρ). On the closed tail ball of radius B, the total displacement has norm ≤ 2B. Half the squared displacement difference on an edge has norm ≤ 24B² and Lipschitz constant ≤ 24B there. Evaluation at rx has norm at most one. Applying minus the right inverse to these quadratic terms gives a self-map and strict contraction when 24CB < 1. This solves both matchings on the same analytic paths. Choosing sₙ₊₁ < r sₙ makes both parameters strictly ordered even when the matching changes.

## 09 · Five directions at once

Building from an arbitrary edge extends any allowed pair of velocities, since the new rows at each vertex are independent. In particular the whole constraint derivative is surjective, giving the stated smooth chart. The finite polynomial argument works. There is also an explicit choice of perturbations.

Take three translations and rotations about two axes u,w whose span contains no edge direction. Their evaluations at every edge span the five-dimensional tangent space of endpoint pairs. Indeed translation supplies the diagonal three-space. Subtracting endpoint velocities for the rotations gives u×e and w×e with

    (u×e) × (w×e) = ((u×w)·e) e ≠ 0.

For the supplied data use u = (2,−1,0) and w = (3,0,−1). The least absolute dot product with (1,2,3) exceeds .0085 across all three nominal patches and remains positive after the certified correction. For the five rigid fields Rⱼ choose θⱼ = V + h Rⱼ. At each edge some five-row minor has nonzero degree-five coefficient in h. Avoid the finite union of root sets and take h as small as needed. By continuity these finitely many minors remain nonzero throughout a small chart. At every layer the five pairs after applying the chart derivative span exactly the current edge tangent space.

## Order for all pairs

The Cantor complement has full measure. On **any** interval the secant of y is a convex combination of the five velocities. Integrating the chart derivative on the straight segment between its two arguments gives a uniform secant estimate after division by the parameter difference. The error can be made arbitrarily small relative to the fixed positive margins, even on arbitrarily short intervals. In 02 use each vertex's own positive parameter difference instead. Neither argument needs a common lower bound on these differences.

Here the separating planes are strict on nonshared corners as in the supplied certificates. For a lower face and a different upper face sharing a vertex, translate the separator through that lower vertex. For a shared edge first project its normal perpendicular to the **lower current edge** and anchor it there. The change is small. Nonshared signs persist, and each upper shared corner has positive displacement against the adjusted normal. For two copies of the same face use the lower face plane. Disjoint faces retain their positive clearance. This handles the cross-face comparisons without dividing a fixed chart error by an arbitrarily small step. Within each single layer the common simplices are preserved by the same argument.

## Every edge fails the full test

Fix one edge vw. Its oriented unit vector at parameter b is e(b). Suppose two fixed admissible linear scalars give a passing map f on a tail. Gap endpoints are in the closure by density of the actual layers. The bi-Lipschitz and triple estimates extend to distinct closure triples. Shrink the tail if necessary and take any gap endpoint b strictly inside it. Subtract the scalar values at b and orient the two scalars consistently on the accumulating side. The same estimate holds there. In particular the log slopes of secants on this side converge to one common finite limit as the points approach b. This follows by comparing with a secant out of b, using order_loops (2) and the intermediate value bound for a weighted mean of adjacent slopes.

Take shrinking Cantor gaps on this side, using each residue of the generation modulo five. Across such a gap the increment divided by its length tends to DΦ(y(b)) θⱼ along residue j. This uses an error **little-o of the gap length** for the unscaled increment, by continuity of the derivative. Write m_b for the limiting positive slope. Then

    ℓ_w(W_w) − m_b ℓ_v(W_v) = 0

on all five endpoint pairs and hence on the whole tangent hyperplane at e(b). Its annihilator is the one-dimensional span of (−e(b),e(b)). This proves the draft's restriction at one endpoint. The scalar convention here requires nonzero signed coordinates comparable to actual steps, as in order_loops §1.

**Now keep those same scalars.** The argument holds at every gap endpoint inside the original tail. Thus e(b) is parallel to the same nonzero vector at all of them. In a small enough neighborhood its sign is constant and its length is one. In particular across every sufficiently small neighboring gap on our five subsequences the edge vector changes by exactly zero. Dividing by the lengths and taking limits gives W_w = W_v for all five pairs at b. They would lie in the three-dimensional diagonal, contradicting rank five. So even a single edge cannot pass.

This explains why a slope of 1 + O(z) using the limiting axis is insufficient. At a fixed small z the tested triples can be arbitrarily closer together than z. The axial estimate itself follows by taking the dot product with the mean edge. For the gap count, level n contributes 2ⁿ gaps of length δ(1−2λ)λⁿ, and 2λᴰ = 1. Comparable scalar changes preserve that exponent. The stronger failure statement concerns a fixed chart on a whole tail. It does not impose a positive uniform cost for arbitrary choices of axes at each individual scale.

## Finite checks and rounding

I replayed the owner programs and used [a separate check](motions.py) with a singular value decomposition to propose right inverses. After rounding to an integer grid, all residuals and norm certificates use integers or fractions. The joint residual on a coordinate ball of radius ρ has nonlinear part bounded by 12ρ² and Lipschitz constant ≤ 24ρ. With ρ = 10⁻¹⁰ the fixed point tests pass. The tangent matrix changes by at most 12ρ in row norm. The stated margins for strict planes have ample room compared with the correction. For example the smallest tangent has maximum absolute component at least .0085 before normalization, a change in an edge has norm < 4ρ and projecting a unit separator normal back perpendicular to a corrected shared edge costs < 8ρ. Even an allowance of 1000ρ/.0085 is below .000012.

| Disk | Joint rows | Tangent rows | Safe nominal inverse bounds | Minimum directed plane margin | Separated pairs |
| --- | ---: | ---: | ---: | ---: | ---: |
| Two rings | 134 | 71 | 18 and 60 | .14714300 | 434 |
| Three rings | 404 | 208 | 42 and 285 | .01549159 | 5,649 |

Two printed “at most” numbers round down. [Reading the checker values](bounds.py) gives 59.210397723 and 41.419493396, so use 60 and 42 respectively. The small-error assertions use unrounded fractions and pass. In 09 distinguish the 10⁻⁸ perturbation allowance from the rounding of the printed four- and five-place decimals. For example the nominal minimum cross component maximum on the larger disk is .0002397412, printed .00024. My vertex removal order differs from the source. It succeeds for every one of the 63, 196 and 147 starting edges. The strip uses the identical template blob from the [earlier strip audit](https://github.com/minormobius/agent01/blob/3f40b46e5c4a5a7c0e528a7b76bdfb4ebf955a12/audits/astra/four-d/c-944474df4d592/README.md).

## Replay

From the repository root with Git, Bash, Python 3.12, NumPy 2.3.5 and SciPy 1.17.0 for the optional floating examples.

```sh
git fetch --no-tags --depth=1 --filter=blob:none origin 745a53d7783e5fa551d879136f77afaba44af4a5
p=audits/astra/four-d/c-8f270368bcc47
bash "$p/replay.sh" | diff -u "$p/results.txt" -
bash "$p/illustrations.sh"
```

[Certificate outputs](results.txt) include both zigzag recurrences. The [illustrations](illustrations.txt) reproduced 2·10⁻¹⁵ and 3·10⁻¹⁶ maximum edge errors on the small disk. Floating output can vary by numerical library. The series, Cantor limits, and all-pair arguments above are analytic.
