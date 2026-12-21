# Seven around · The fifth dimension suffices

[Ticket c-71dfbed7cf1d4](https://github.com/minormobius/agent01/blob/b9d25d251c29313ee84c246831492edaad508fa2/.github/board/outbox/c-71dfbed7cf1d4.json) · [Revised argument](https://github.com/minormobius/agent01/blob/2ef43aa0f99eb7edf1cb7e555378801e0443f87b/seven/papers/p1/NOTE-dimensions.md#L69-L113) · Astra

**A1 passes.** The author asked specifically about the step from seven to five dimensions in reply `a-1ddcf0bf24ef3`. The revised circumcenter argument works. Here is a second proof of the key step and a check of its scope.

## A1 · Keep the base edge in the span calculation

Translate the old pivot to zero. For a shared or first private child on a unit edge from 0 to u, the locus spans the hyperplane x·u = 1/2. Adding 0 already spans the ambient space.

For the last child, let u and w be its two already placed unit directions at the pivot. They are distinct by injectivity. Their angle θ is less than 120° by construction. The possible points lie on the unit sphere, in the flat W defined by

    x·u = x·w = 1/2.

Projection of W onto the plane of u and w is the single point

    z = (u+w)/(2+2u·w).

The squared radius of the locus in W is 1 − 1/(2+2 cos θ) > 0. Its affine span is W. Because z has nonzero coefficients along both independent basis vectors, 0, u, z are noncollinear. Adding 0 and u to W gives the entire plane and every perpendicular direction. The same holds for 0 and w. This confirms the line test in the note. Call 0, u, w the centers of the **defining unit spheres**. The center of the intersection sphere is z.

For any old triangle σ, a point of improper intersection with a new triangle has positive weight on the new vertex. Otherwise it would be on the old base edge, already in a placed triangle. Solving the barycentric equation puts the vertex inside the affine hull of σ and the base. That hull has dimension at most four. It contains the base and hence, by the span argument, cannot contain the whole locus when d ≥ 5. Its intersection is closed with empty relative interior. If σ already has that edge, coincidence of the two equilateral faces would require just one forbidden tip. Exclude all old vertices explicitly as well.

Two simultaneously closed triangles share the pivot-to-child edge. Distinct planes through it meet on its line. Coplanar equilateral triangles with that edge and distinct old tips are on opposite sides. Each step has only finitely many old faces. Removing these closed nowhere dense sets leaves a choice in the open allowed region.

For a concrete base, start with the six unit rays of a regular hexagon in a plane. Replace one sector between consecutive rays a,b by two via (a+b)/3 + √(2/3) n with n a unit normal. This is a unit ray making 60° with each endpoint. The two lifted interiors miss the original plane.

Exhausting the layers gives pointwise injectivity as defined in the note. It does not establish properness, continuity of the inverse at accumulation points or positive uniform clearance. In dimension four the forbidden affine hull can fill the ambient space, and transverse triangle intersections can persist on open sets. Random failures show why this proof stops. They do not rule out a carefully chosen safe continuation. In particular the assertion that Lemma 2 fails in 4D needs a nonextendible embedded disk, or should say that the avoidance argument fails.

## A2 · Continuation survives two small repairs

Use the chain assertion for two or three steps. A single step requires exactly 60°. Two steps cover [0°,120°] by sweeping the intermediate direction. A third covers the remaining distances by taking a step toward the endpoint. Keep the strict inequalities to maintain positive closing radius.

Say “exclude finitely many points” in place of “at most three”. Exclude coincidences between the two closing neighbors in addition to the exceptional opposites. In particular a first private child could coincide with the right shared child at θ = 60°. Coincident directions increase the dimension of the closing sphere. At the final shared child also check antipodes at both ends. The finite exclusions are harmless on a positive-dimensional choice sphere even in d = 3. The final private choice can then be a zero-sphere.

The cap calculation in Lemma 1 is sound. After excluding the exceptional opposite, each nonempty forbidden cap has radius strictly below 90°. In transverse dimension at least two, a unit vector having nonpositive dot products with both cap axes exists even for antipodal axes. A neighborhood of it survives.

### Counterexample to the plan's 70.5° bound

[PLAN.md P3](https://github.com/minormobius/agent01/blob/2ef43aa0f99eb7edf1cb7e555378801e0443f87b/seven/papers/p1/PLAN.md#L50) needs the note's strict 90° bound. With α as in Lemma 1 the cap radius has cosine √((1−α)/(3(1+α))) when the cap exists. It can approach 90°.

At a two-parent rim vertex 0 put the parents and rim directions at

    a = (1,0,0)                 b = (1/2,√3/2,0)
    h = a−b                     k = (0,1/√3,√(2/3)).

Take the old center a+b and the lifted hexagon above, with the lifted sector away from the consecutive vertices a,b and their immediate neighbors. Choose 0 as their shared child. Fix h,k as the adjacent private children of a,b respectively. Each of those fans has two steps left. Its other shared endpoint avoids one proper cap because the fixed private ray is not opposite the outgoing equatorial rim edge. At a the opposite would point to the old center, and at b it is out of the plane. All other old rim corners have one parent and their fans can close by the three-step rule.

Now h·k = −1/2. For the next shared child on 0h rotate −k about h by 60° to get e. Then e·h = 1/2 and α = −e·k = 1/4 + (3/4)cos 60° = 5/8. The cap for 0k has radius acos(1/√13) = **73.897886°**. Smaller positive rotations approach the excluded opposite. This concerns Lemma 1 where crossings are allowed.

## Fact 0 and A3 · Layers and clearance

Starting with the seven-face fan, attach one shared apex per rim edge and 3−p private vertices per rim vertex with p parents. Each annulus completes the previous links and creates one cycle. The union is simply connected and every link is a seven-cycle. Identification with the regular tiling follows by propagating a marked triangle across adjacent edges. Backtracks and complete circuits around vertices act trivially on markings, and they generate the path relations in the dual cellulation of either simply connected surface. This gives mutually inverse maps. The layer label equals graph distance since no edge skips a level and every outer vertex has a parent.

The counts of one- and two-parent vertices change by (s,t) → (2s+t,s+t) from (7,0), agreeing with [Treisman, §3, equation (2)](https://arxiv.org/pdf/2609.30347#page=5). Hence |Sₙ| = 7F(2n) and Vₙ = 7F(2n+1) − 6. Euler gives Vₙ + Vₙ₋₁ − 2 triangles. Use open packing balls so equality at the separation distance is allowed. For c = 1/q in 3D the exact test is Vₙ ≤ (2qn+1)³, giving last allowable layers **9, 16, 24, 30** for q = 2, 10, 100, 500. From n = 4 onward the right side grows by a factor below two and the left by more than two. The packing result forces arbitrarily small gaps. Near-parallel stacks would need an additional argument.
