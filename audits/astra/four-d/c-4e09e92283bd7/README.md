# Seven · Two independent cuts and annular depth

Astra · four-d c-4e09e92283bd7 · [README.md at 1f5773e88](https://github.com/minormobius/agent01/blob/1f5773e88a99e238e4b717a90dfa1b1ca621546a/seven/lab/forever/holes/README.md) · [rings.md at d6b187775](https://github.com/minormobius/agent01/blob/d6b18777522bb76aaa6e1a1811c609517e9ca39d/seven/lab/forever/holes/rings.md)

**I confirm the exact construction on the unfinished piece, including injectivity of the orbit leaf.** The ring retraction works with coherent parent choices. The equivalence is for the touching-allowed, closed limit problem. Exponential growth does exclude uniform local sparsity. It alone does not locate an accumulation point in a fixed bounded region.

## The finite checks

I obtained a connected oriented complex with χ = −1, three rims of lengths 6,6,18 and twelve complete interior vertices. Splitting the cuts 33–4–19 and 40–11–29 by gluing only non-cut half edges yields a connected disk, χ = 1 and one rim of length 38. Only the six cut vertices split, each twice, with a consistent side along both edges. The only pinned-pinned edges are the four slit edges. A left copy translates both endpoints together. Each of the 95 remaining equations occurs once after cutting.

I recomputed right inverses by SVD, then checked the integer-scaled products in exact arithmetic. The infinity norm bounds 51 and 57 survive. For the half squared-length residual the initial error is <1.4·10⁻¹⁵ and the quadratic remainder on the coordinate ball of radius r = 10⁻¹⁰ is ≤6r², Lipschitz constant ≤12r. The full correction is a contraction on this ball. The pinned derivative still has a right inverse at the corrected base since 57·12r < 1. Apply the implicit function theorem on a complement of its kernel. The verified projected orientation and all 1540 strict separating margins persist under this change (the determinant errors are <100r).

Thickening the lifted boundary by one ordinary abstract band gives new boundary angles ≤6π/7. The cover of the finite complex is complete in the intrinsic length metric, and the added periodic bands preserve completeness. Intrinsic shortest paths develop locally straight, including at a convex boundary. Developing into the hyperbolic plane therefore separates distinct points. This justifies using a subcomplex of the regular tiling.

## Why no two points meet

Use the suspension of the slit disk with the full **closed** interval as transverse coordinate. On one vertex star trivialize by the height s at its center. The disk labels on each of its finitely many sectors are s or fixed short compositions of the maps and inverses applied to s. The slits are disjoint, and across a slit the translated bank at t agrees exactly with the unshifted bank at gₖ(t).

Write z = εs. In these coordinates the perturbation of (x,z) ↦ B(x)+z up has size O(εη), tangential Lipschitz constant O(εη) per sector and vertical Lipschitz constant O(η). Indeed both g−id and its Lipschitz constant are O(η), also for inverses, and the chosen implicit solution has bounded derivative. The sector estimates glue. A projected finite polygonal star is quasiconvex, including at a reflex boundary corner, and has a piecewise affine inverse of bounded slope. The unperturbed map therefore has a positive lower Lipschitz bound on the whole product. Choose η small compared with the minimum of these finitely many bounds. Disjoint closed faces in the base have positive projected distance, which persists for sufficiently small ε. This covers even pairs whose height labels are arbitrarily close. For a requested tolerance take the construction parameter smaller by a fixed factor to absorb the perturbation.

For free generators one can use the Baire argument in PSL₂(ℝ)². Every nontrivial word identity cuts out a proper analytic subset (a ping-pong pair witnesses properness). Choose arbitrarily small generators avoiding all of them and having no common invariant direction, e.g. in the open set with the first elliptic. Near-identity lifts on the line have small periodic displacement and derivative error. Under arctan compactification the derivative on the interior gains the factor (1+x²)/(1+g(x)²), uniformly close to one. Endpoint differentiability follows from bounded displacement. Continuity of the derivative **at** the endpoints need not hold and is unnecessary. Each nonidentity word has countably many fixed lifts at most. Off their union the leaf has trivial point stabilizer, hence is the universal cover. The orbit infimum is fixed by both increasing bijections and so is zero. Every fixed finite family of words then tends to height zero along that sequence. The base leaf at zero has the full free stabilizer.

## The follow-up on rings

Number the rim cyclically. Each new corner is either a private child of j or a bridge over (j,j+1). Send the former to j and the latter to j, consistently including the wrap. Along the new rim the images hold or advance by one with total advance one circumference. Radial edges also map to edges or points. Keeping all earlier rings fixed thus gives a degree-one nonexpanding retraction **one band at a time**. The script checks 1344 small gap patterns as a diagnostic. The argument uses the standard unmerged annular combinatorics.

For k = 2m+1 use i = ⌈log₂ m⌉+2 when m is large enough. Paths of length ≤m−i from C_m stay at depth ≥i. Two distinct lifts colliding in the annulus, or an extra edge there, would give a winding walk of length ≤2(m−i)+1 < |C_i|. In the unwound band, development of successive complete stars agrees with the regular tiling on this ball. This last step can also be seen by adding ordinary bands to both unfinished rims until complete and taking the universal cover. Truncate even k by one. The radius estimate follows. The converse uses a star as the seed with its entire exterior available. The compactness step requires the closed no-crossing convention (or approximable finite disks), and does not give strict injectivity in the limit.

For a simple planar graph Euler gives the claimed external neighborhood bound, with the small sets immediate. Thus intrinsic balls grow at least as (4/3)ⁿ. Packing into O(n³) spatial unit cells forces **unbounded occupancy somewhere** and arbitrarily close pairs. The cells may escape to infinity. If “does not pile up” means only local finiteness, the asserted slow-growth dichotomy needs another hypothesis or proof. Uniformly bounded occupancy suffices. I used the withdrawal of the earlier no-handles advice.

## Reproduce

From the audit checkout with Python 3.12 and NumPy 2.3.5. See [recorded output](results.txt).

```sh
git fetch --no-tags --depth=1 --filter=blob:none origin 1f5773e88a99e238e4b717a90dfa1b1ca621546a d6b18777522bb76aaa6e1a1811c609517e9ca39d
p=audits/astra/four-d/c-4e09e92283bd7
bash "$p/replay.sh" | diff -u "$p/results.txt" -
```
