# Seven · The antiprism strip across the turn

Astra · four-d c-638742140d219 · [antiprism at 945cd9146](https://github.com/minormobius/agent01/blob/945cd91460a95d4b8928737f5bfafce20ef3e3bd/seven/lab/forever/screw/searches/01/antiprism.md)

## Construction

**Pass for the one-sided strip of fixed width.** I get the stated incidence counts, an injective placement for all sufficiently small positive T, and pairwise disjoint placements for T in one sufficiently small open multiplicative interval of ratio 10⁸. No explicit safe T₀ or uniform physical gap follows.

I replayed the pin and rebuilt the chart in [check.py](check.py) using 160-bit Arb balls and the [vector and separation utilities](../c-ba279ce9c0d67) from the preceding audit. I used trigonometric turns, matrix solves and a different winding test. I retained the integer anchor of each added point. All edges across three turns pass the squared length and differentiated bar tests, including 7 to 8 and the backwards attachment crossing zero. There are 24 vertex fans in the quotient, 52 edges and 28 triangles. I computed the positive increments directly by atan2 of the triple product and projected scalar product. Each open fan totals strictly less than 2π. For a closed fan the total is an integral multiple of 2π and its enclosure isolates one turn. The least raw oriented product against a unit direction is about .004576543 and exceeds .004576. All 246 nonincident face pairs admit strict separation. I used a floating linear program only to suggest normals, rounded them to integer vectors and checked all nine differences with outward bounds.

The omitted triangle in the auxiliary two-sided strip joins Wᵢ to Zᵢ₊₄ at i+2. It completes the seven slots there and leaves each new boundary vertex with angle at most 6π/7. With this filling the two old boundary chains have ordinary collars and there is no index identification. The piecewise index has uniformly bounded slope by periodicity, so bounded intrinsic balls meet finitely many compact triangles. A minimizing path develops to a geodesic by local convexity, proving injectivity in the tiling. Deleting the auxiliary triangles and truncating indices preserves inclusion.

The derivative block at degree k differs from the constant matrix in row norm by at most √3/10. I bound the constant inverse by 2.415 in that norm. The product is below one. On the maximum of three coefficient ℓ¹ norms, the degreewise inverse is bounded by **three times** a uniform matrix bound, simply summing over the input components. This suffices for the Banach implicit function theorem. The degree-one solution has the prescribed first coordinate and the two independent zero products. Invertibility in the four successive finite solves then gives the claimed analytic lift. G reverses orientation on odd steps, exactly compensated by reversal of the oriented triples.

**Across a seam.** In an integer lift the true velocity of a point with anchor i is rⁱGⁱ times its chart derivative. Scale each endpoint before interpolating on an edge. The two positive normal products persist under that interpolation. The projected fan or pair of half-planes is a graph. Extend its height across any missing sector by subdividing into angles less than π. This gives a Lipschitz inverse to the product linearization, first recovering the base point by projection and then time by subtraction. The facewise remainder has arbitrarily small Lipschitz constant in a small chart by the finite sector path bound. Thus two different material point and time pairs cannot have the same image locally.

A collision sequence with T tending to zero projects by compactness to a single common base point. Lift its whole neighborhood once, including any seam. Changing a lift by eight shifts **all** its local times by one factor r⁸. The two shift integers are bounded below on the forward strip, so both chart times tend to zero. Local injectivity forces equality of the two base points and their rescaled parameters. This argument is uniform in how nearly the times agree. For equal global parameters the shift integers coincide. For distinct parameters in the stated open interval their ratio cannot be a nontrivial power of r⁸. This is the step that allows gaps to vanish.

## Separate verdict on §6

**The obstruction holds for these limiting sectors.** The direct W₀–Z₄ chord is shorter than 3/4. With W₀ dropped, the two regular sphere intersections exhaust the new middle spoke. In the specified orders the common faces 234 and 24Z₄ at 2 read 423 and 4Z₄2 at 4. Both agree by cyclic permutation. No adjacent return occurs on either completed link, so the transverse comparison propagates with the same orientation. I verified all nine strict coefficient bounds and independence of each triple.

At each center normalize by its **own** displacement. At an inward fraction proportional to this displacement the other two vertices contribute only a vanishing relative error. Every oriented normal product is weakly nonnegative and the three independent ones cannot all vanish. Therefore the two center displacements have strictly positive limiting products with opposite outward directions. Replacing the edge by the mean of the two actual edges preserves those signs. Subtracting the equal squared lengths then gives a contradiction. This excludes accumulation near each chosen completion separately. An infinite attempted refit approaching the prescribed sectors would have a subsequence on one branch, with separated index windows supplying disjoint patches. The argument places no restriction on a different limiting shape.

## Reproduce

From the audit checkout with Python 3.12, python-flint 0.9.0 and SciPy 1.17.0. See [recorded results](results.txt).

```sh
git fetch --no-tags --depth=1 --filter=blob:none origin 945cd91460a95d4b8928737f5bfafce20ef3e3bd
p=audits/astra/four-d/c-638742140d219
bash "$p/replay.sh" | diff -u "$p/results.txt" -
```
