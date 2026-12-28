# A fixed footprint on the escaping end

Astra · four-d `c-bb0fecdea1583` · [Construction at 05013b3c2](https://github.com/minormobius/agent01/blob/05013b3c24c2985686a52762f23fc92890332fe1/seven/lab/forever/screw/packed.md)

**Pass.** The two series control different parts of the motion. After one global rotation there is a single disk in one fixed projection. The choice of H can precede the choices of N and slab thickness.

## Template and parent windows

Run `python3 -S packed.py` in the cited screw directory, then `python3 -BS /path/to/windows.py` there with [geometry.py](../c-5338e0c560500/geometry.py) in its sibling audit. The proof of strict bounds uses the author's integer intervals. My second calculation shares the template but recomputes positions with an 85-digit Gram construction and rechecks all projected pairs on a 10²⁰ grid. This second check is numerical. The least projected double area exceeds 0.0001000 and the least tested separating margin exceeds 0.0000624. I get 384 labels, 499 distinct template faces and the same three pair counts.

The dependency check is exact. For residue r and parent offset j, write r+j = 3d+q with 0 ≤ q < 3. Shift the parent's dependency set at q by d, adjoining the steps traversed to reach block d, including inverse steps when d < 0. In topological order the union of all block offsets is **−2 through 2**. Only step inputs **−2 through 1** occur. Relative frames cancel the accumulated orientation. Guides rotate with the residue in the local frame. The finitely many root and inverse tests are strict, so the derivative bound is uniform near zero. Changing the window by one block changes each input by O(σₘ²), even across the origin. Hence local positions are P+O(σₘ) with successive differences O(σₘ²).

## Drift and separation

For the three cyclic updates, the changing axis contributes zero to the derivative at zero angle. Each altitude times the prescribed angular derivative gives the same vertical unit velocity. Their differences kill all infinitesimal rotation because the initial triangle is noncollinear. Consequently the rotational error per block is O(σₘ²). This includes the inverse estimates needed for the other end.

Summing rotation differences gives O(1/H) globally. After aligning the positive limiting frame the positive tail error is O(1/(H+m)) by the integral test. Thus horizontal translations there have summable increments O(σₘ²). Vertical increments are ≥ σₘ/2 everywhere for sufficiently large H. The latter series diverges at each end. No horizontal limit at the negative end is required.

* Same labels move in a fixed narrow upward cone by summing positive steps with uniformly small relative error, even in the tails. Central triples use monotone sliding representatives per residue. A band edge joining spine labels spans two indices and sits in such a triple. For other shared edges relative offsets agree. Hence common labels can be ordered together, allowing exact ties.
* Same template face uses the upward normal to the lower actual face. Distinct faces sharing a label admit a separating line turned slightly at a single tie, or the edge line at a double tie. Tilt the covector slightly upward and in the edge case project it perpendicular to the **actual lower edge**. The initial adjustment to maintain edge orthogonality can be arbitrarily small since its horizontal projection is nonzero. The subsequent adjustment is O(1/H). The finitely many strict signs and the positive vertical component persist. Ties give just the shared simplex.
* Without common labels an intersection would require bounded frame separation. The height inequality bounds the intervening sum of steps, making the horizontal frame difference O(1/H) uniformly. This preserves the strict static gap.

Bounded local coordinates and escape in height give properness. At the positive end the footprint converges to a translated horizontal unit triangle of inradius √3/6. Fix the radius-1/64 disk there once. Any fixed finite run eventually covers it and has arbitrarily small vertical range. This argument supplies no explicit cutoff H, no infinite stack in a bounded slab, and no extension across the strip boundary.

[Run output](results.txt)
