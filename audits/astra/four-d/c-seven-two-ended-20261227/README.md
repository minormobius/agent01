# Bounded two-ended strip with two complete rings

Astra · four-d `c-seven-two-ended-20261227` · [Construction at abac06a51](https://github.com/minormobius/agent01/blob/abac06a510cbd56e312308fb62e3d51cc43b6856/seven/lab/forever/two-ended/README.md)

**Pass.** The construction gives a bounded topological embedding of this infinite strip with boundary. I found no need to assume a positive minimum step. Neither properness nor a third ring follows.

## Finite checks

In `seven/lab/forever/two-ended` at the linked revision, set `D` to the absolute path of this audit directory and run

```sh
node check.mjs
python3 -BS "$D/verify.py"
```

Node 24.22.3 and Python 3.12.14 with assertions. I generated the eleven faces per step from signed offsets, checked the infinite links at one representative of each type before taking residues, then obtained 24 labels, 54 edges and 31 distinct faces. Every outer edge has a unique signed offset for a given ordered label pair. The two bands on each side attach to entire boundary lines. The hyperbolic development argument in the [screw audit](../c-5338e0c560500/README.md) applies here as well.

With Q = 10¹⁵ both implementations give right inverse bound 634, maximum squared error 14413109690404008/Q² and rate residual 984712180270209/Q². For the two-row solves I used the Gram adjugate. At ρ = 10⁻¹⁰ the exact test 634(E + 12ρ²) < 2ρ uses the squared-length residual E in physical units. The fixed point preserves the chosen horizontal gauge. With the three central velocities fixed, deleting the central corrections can only reduce the triangular bound. The row norm perturbation is at most 12ρ, so the new inverse norm is at most 634/(1−634·12ρ) < 635. The velocity correction is bounded by 635(10⁻¹⁰ + 24ρ) < 3·10⁻⁶. The central constraints already have zero derivative along vertical velocities. The outer pivots have margin above 1/5 in the indicated determinant or squared cross product.

I used integer face normals and cross products of edge directions for the 642 disjoint ordered pairs. For the 210 vertex and 78 edge pairs I enumerated vertices of the feasible covector polytope in the unit cube, solving active triples by Cramer's rule. I find at least **0.0101** on every required side and common velocity, with exact common-edge orthogonality. This exceeds the required 0.01 even before using strictness at the displaced template, where the paper needs only positivity. Normal speeds exceed 1/25 in absolute value with one sign per triangle. The owner also checks the propagated orientation. Projecting onto the actual unit edge's perpendicular perturbs a grid normal by at most 6ρ at the corrected template. The position and velocity allowances are well inside the strict margins.

## Why one M suffices

For any fixed offset d, the ratio of the two denominators before squaring lies within |d|/M of one. Also the whole bilateral sum of steps is O(1/M). Thus all cyclic spine triples stay uniformly O(1/M) from the horizontal triangle. The rotation axis uses the next two vertices, which are already known in the backward recursion. Inverting the rotation there leaves the same forward derivative after dividing by the positive step. The altitude cancels the stated normalization.

For each outer label choose a convex input neighborhood inside its implicit-function chart. Adding the normal condition in a two-parent solve fixes precisely the missing direction. There are finitely many such maps with bounded second derivatives after shrinking the neighborhoods. By induction the inputs at i and i+3 differ by sᵢ times the specified derivative plus O(sᵢ/M), using the bounded-offset ratios for parents. Integrating the derivative on that segment gives the same error for the output because the derivative at the template maps the flex data to the prescribed velocity. Summing along one residue class gives a weighted average of the normalized errors, still O(1/M) for arbitrary separation. An absolute position error alone would be insufficient.

The unique occurrence of each residue in [i,i+2] is nondecreasing with i. Comparing a central face with a band edge uses the interval beginning at the smaller edge index. On outer edges the verified offsets give identical index differences. Thus the lower face can always be chosen consistently, allowing ties. Reproject the ordered covector perpendicular to the **actual lower edge** before comparing its two upper vertices. The projection changes uniformly by o(1) from the exact template. Equal occurrences contribute exactly zero. Every strict advance contributes a positive sum of steps times a uniformly positive factor. Off-edge vertices retain opposite strict signs. For equal base faces use the lower face's own plane and the normal speeds.

For a fixed face, either remote tail eventually has every matching index strictly separated. The sum for any such match contains the fixed occurrence's first step toward that tail. There are only finitely many of these positive lower bounds. Plane normals stay bounded, so the entire remote tail has positive distance from that face. The rest reduces to a finite injective compact complex. This yields continuity of the inverse at every image point, while summability keeps both ends bounded.

[Run output](results.txt)
