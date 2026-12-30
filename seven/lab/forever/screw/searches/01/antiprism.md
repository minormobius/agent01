# An infinite exact strip with six or seven faces at every old vertex

30 December 2026 · Proof draft for independent review · [Exact checker](antiprism.py) · [The earlier projection obstruction](wedge.md)

**Construction.** There is an injective facewise affine unit placement in three-space of a one-sided infinite strip in the simply connected {3,7} tiling with these properties.

* After the initial cut the old strip centers have **7,7,6,6** incident faces, repeated indefinitely.
* The eight old positions per turn approach the vertices of a regular square antiprism. The strip winds infinitely often in a bounded set. The leading displacement scale falls by 1/10 per old vertex and **1/100,000,000 per turn**.
* The whole infinite strip admits uncountably many mutually disjoint such placements.

**Obstruction.** In this construction the last gap at each six-face center cannot close. Even discarding its sixth face and allowing both missing triangles and all motions to refit, one cannot have disjoint completed layers accumulating at these five old sectors and the next complete star on that rim. Both possible closures force the ends of their common edge apart.

The old triangles have no common direction of local projection. Indeed the eight outward oriented normals sum to zero by rotational symmetry and alternating vertical components, and span three-space. Thus the construction escapes the viewing hypothesis of [the band exclusion](wedge.md). This is an infinite strip of fixed width. Growing a whole plane would require much more, including a different way to fill the gaps.

## 1. Combinatorics

Index the old points by integers i. The old faces are the triples i,i+1,i+2 with the order reversed for odd i. At i the three old sectors run through the spokes to i−2,i−1,i+1,i+2. Complete the old stars at i congruent to 0 or 1 modulo 4 by adding the four successive sectors

    i+2, Qᵢ, Mᵢ, Zᵢ, i−2.

The common center is i. At i+2 also add the triangle with spokes Wᵢ,Qᵢ in that order. For odd i reverse the orientations of all five added faces. For the forward strip take old indices ≥0, keeping the old triangles there and the five additions for each selected i≥2. The opening at the start is immaterial.

This occurs as a subcomplex in the actual tiling. To see this, first use all integer indices and include also the omitted triangles with vertices i+2, Zᵢ₊₄, Wᵢ in the appropriate order. This builds the two complete rows along the old strip. Topologically it is a strip with no identifications, with seven sectors at each old vertex and two or three at each new boundary vertex. Give its faces the regular hyperbolic triangle metric with angles 2π/7. Development into the regular tiling is consistent by simple connectivity and the vertex angle sum. It is locally isometric onto convex neighborhoods, including at the boundary. The intrinsic space is complete and proper by the locally finite periodic construction with compact quotient by the index shift. Equivalently the index extended linearly over triangles in fixed charts is uniformly Lipschitz and bounded index ranges meet only finitely many faces. A minimizing path therefore develops to a local geodesic in the hyperbolic plane, hence to a geodesic. This proves injectivity of the development. Now remove the omitted triangles and cut at the start.

## 2. The old strip moves by an exact functional equation

Use s=1/√2, h=√s/2, b=(s,0,h). Let G rotate by π/4 around the vertical axis and reverse the vertical coordinate. The eight old base points are Gⁱb. Chords of steps one and two are unit since 4h²=s. Write r=1/10.

We seek an analytic F with F(0)=b and

    |Gʲ F(rʲx) − F(x)|² = 1,         j=1,2.

Set eⱼ=Gʲb−b. Use the leading vector

    v = (e₁−rG⁻¹e₁) × (e₂−r²G⁻²e₂).

Prescribe the first coordinate of F(x) to be s+xv₁. The checker verifies v₁>0. These three conditions give an analytic solution on some open interval about zero, as follows.

Take the Banach space of real power series in t with zero constant term and absolutely summable coefficients, using the maximum of the three component norms. Write F(x)=b+U(t) with x=δt. The two squared residuals divided by −2 and the first-coordinate residual U₁−δtv₁ are polynomial maps to this space. At δ=0 and U=0 their derivative on degree k≥1 has rows

    e₁ − rᵏ G⁻¹e₁,     e₂ − r²ᵏ G⁻²e₂,     (1,0,0).

The matrix with rows e₁,e₂,(1,0,0) has inverse of maximum absolute row sum below 3. Its rows before inversion are (1/2−s,1/2,−2h), (−s,s,0), (1,0,0). The perturbation has maximum absolute row sum ≤√3/10. Thus the coefficient inverses are uniformly bounded by the geometric series, giving a bounded inverse on the power series space as well. The implicit function theorem supplies U for sufficiently small positive δ. The degree-one equations give F′(0)=v exactly.

For T>0 small set

    pᵢ(T) = Gⁱ F(rⁱT).

This solves all old unit equations at once. In particular translating the index by eight multiplies the parameter by r⁸.

## 3. The five added triangles per selected center

First work in the chart at a selected index i with the rotation Gⁱ removed and parameter x=rⁱT. The three relevant old positions in that chart are

    B(x)=F(x),    A(x)=G²F(r²x),    C(x)=G⁻²F(r⁻²x).

All are analytic near zero. Denote their values at zero by b,a,c. The following formulas give exact initial, or base, positions. For a unit baseline d and perpendicular unit axes u,w normal to it and to each other, put

    L(d,u,w,t) = d/2 + (√3/2) ((1−t²)u + 2t w)/(1+t²).

Use e=(0,0,1) and set

    q = b + L(a−b,(s,s,0),e,179/100),
    z = b + L(c−b,(s,−s,0),e,133/100).

For unit x,y let H=(x+y)/(2+2x·y). Define

    J₊(x,y) = H + √(1−|H|²) (x×y)/|x×y|,

and J₋ by subtraction. These are the two unit spokes at unit distance from both x and y when the root and denominator are positive. Put

    m = b + J₊(q−b,z−b),
    u = ((q−a)×e)/|(q−a)×e|,
    w = a + L(q−a,u,(q−a)×u,−201/500).

These points give Qᵢ, Zᵢ, Mᵢ, Wᵢ at zero in this chart. Each has an analytic continuation near zero, in the following order. Require each new point to stay at distance one from the indicated moving points. A scalar condition with fixed row d and speed k means d·(new point − base point)=kx.

| New point | Moving neighbors | Extra row | Speed |
|---|---|---|---:|
| Q | B,A | (1,0,0) | 20 |
| Z | B,C | (1,0,0) | 990 |
| M | B,Q,Z | none | |
| W | A,Q | (w−a)×(q−a) | 1 |

The three rows at each step form an invertible matrix by the interval tests. Each distance row for point y and neighbor p is y−p, using half the squared distance. The right side for the derivative is (y−p)·p′. Thus the ordinary implicit function theorem applies successively and the same solves give the derivatives. Restore Gⁱ on all four points. The same analytic chart works at every selected index and for the finitely many negative indices needed near a seam.

## 4. What the finite checks certify

Quotient only the base combinatorics by eight steps. This gives 24 vertices, 52 edges and 28 faces. The base is embedded. Moreover at every vertex the incident fan projects injectively along its own velocity, with the oriented normal products positive. The velocity used in each projection can be multiplied by any positive factor. The checker uses Gⁱv at an old vertex and Gⁱ times the relevant derivative at an added vertex, omitting the positive factors rⁱ.

Here are details of the checks.

* The formulas in §§2–3 give the unit lengths analytically. The checker encloses them and verifies all divisions, roots and linear solves with strict margins.
* At each vertex the oriented face order is a single path or cycle of spokes. Every raw face normal has product greater than .004576 against the **unit** direction of that vertex. Thus projected steps advance in angles strictly between zero and π.
* To check total turn, close an open fan by a dummy positive step. Use the projected (2,3,5) as reference ray. No spoke is on its line. Every short positive step crosses this ray precisely when the signs of the determinants against that reference change from negative to positive. A dummy step longer than π crosses once unless the signs go from positive to negative. The total crossing count is one at every vertex, giving a full turn for closed links and strictly less than one turn for open links. Thus incident triangles meet exactly as required.
* For all 246 pairs of faces without a common vertex there is a strict separating plane. The checker tries the two face normals and crosses of edges, accepting only disjoint projection intervals on a tested direction.

## 5. Why this checks infinitely many turns

At a point of the base patch choose a local lift through the strip, retaining integer indices. In this lift evaluate the formulas at a common parameter t near zero and extend affinely over every face. We claim this map of **surface point and parameter jointly** is locally injective near that point at t=0.

At a vertex p the first-order map on the product of the base fan with the time line is

    (y,t) ↦ y + t vₚ,

where y is the tangent displacement in the base triangles and vₚ is the actual derivative in the lift. This is injective by the projection check. At an interior edge point vₚ is the interpolation of the two endpoint velocities in that lift. It has strictly positive products with both incident oriented normals, so the projected half-planes are opposite with only their common line shared. At a boundary edge or face interior the corresponding one-sided or single-plane assertion follows in the same way.

For precision, these linear maps have a uniform lower Lipschitz bound locally in the ambient product distance. On projection along vₚ the base fan is the graph of a continuous piecewise linear height on a planar sector or disk. The height is Lipschitz there, for example by extending over any missing angular interval with finitely many linear pieces of aperture below π. Recover y by this graph, then t from the component along vₚ. The difference from the linear map has arbitrarily small Lipschitz constant on a small neighborhood. Indeed on each face its first derivatives tend to zero after subtracting the linear part, and in the projected sector the path length between points is bounded by a fixed multiple of their distance, even across a reflex corner. This proves the claim, including the seams.

If two points in the forward construction can collide for arbitrarily small positive T, take a sequence with T tending to zero. Their images in the compact base converge on a subsequence to the same point by base injectivity and uniform convergence. Use one local lift there. The two formulas in this chart use parameters r⁸ᵏT and r⁸ˡT, where k,l are the respective deck shifts, bounded below because this is the forward strip. Both parameters tend to zero. Local injectivity forces identical base points and identical parameters, so k=l and the points agree.

The same argument applies to any two sufficiently small positive parameters T,T′ as long as T′/T is not an integral power of r⁸. A hypothetical sequence of collisions as both tend to zero would give r⁸ᵏT=r⁸ˡT′. Thus for a small enough T₀ the interval (r⁸T₀,T₀) gives uncountably many pairwise disjoint embedded strips. This is an existence proof and gives no practical value of T₀.

## 6. Both ways of closing the last gap fail

At the incomplete center 2 the existing edges to W₀ and Z₄ would have to be joined by a unit edge. The base distance is less than 3/4, so this fails even in a neighborhood. Now delete W₀ and its incident face. Keep only the five sectors whose bounding rays run from Q₀ through 0,1,3,4 to Z₄, together with the complete star at 4. In this paragraph positions refer to the base at parameter zero.

The remaining middle spoke at 2 must be one of J₊,J₋ applied to Q₀−p₂, Z₄−p₂. Denote its endpoint by Y. Take the cyclic links at the two centers in these orders.

    2     0,1,3,4,Z₄,Y,Q₀
    4     2,3,5,6,Q₄,M₄,Z₄

The following obstruction holds for the local data alone. In some neighborhood of the retained positions there cannot be two disjoint embedded **completed** pairs of stars approaching the same labeled completion. More explicitly, there is a uniform positive separation between distinct disjoint completed patches sufficiently near either one of the two completions. No velocity formula or common motion scale is assumed.

Suppose otherwise and take a common labeled limit. No fold shuts at either star by the strict chord tests. Thus [centroid order and the individual corner estimate](local.md#2-why-disjoint-copies-give-weak-angular-order) apply with one coherent sign. These local comparisons need only the open adjacent pairs of faces, even if there is other limiting contact. Exchange the copies to take the positive sign. Number raw oriented normals from 0, starting with the first pair in each displayed link. The checker expresses the indicated vector as a positive combination of three independent normals.

| Center and choice | Vector | Normal indices | Coefficient lower bounds |
|---|---|---|---|
| 2 with J₊ | p₂−p₄ | 1,4,6 | .824, .584, .577 |
| 2 with J₋ | p₂−p₄ | 0,2,5 | .855, .963, 1.081 |
| 4 | p₄−p₂ | 0,2,4 | .963, .855, 1.081 |

The scalar product with the individually normalized limiting displacement is strictly positive at each endpoint. Indeed each of the three products is nonnegative, and all three cannot vanish on a unit vector. Thus for late pairs both endpoints move outward along the **mean** edge, by strictness and convergence. Subtracting the squared lengths of that edge in the two copies gives zero instead. This contradiction proves the assertion. In an infinite proposed completion with these old and retained positions accumulating, a subsequence would approach one of the two choices. Hence even throwing away every sixth triangle at the incomplete sites and refitting the motions cannot complete this strip. By the index and rotation symmetry the same argument works at the other gaps.

## 7. Replay

    python3 -BS antiprism.py

The script uses Python integers with outward rounding on a grid of spacing 10⁻²⁴. All square roots use integer square root, all inverses require the denominator to avoid zero, and all angular and separation decisions use strict signs. No floating-point samples enter the proof.

Independent review should check the lift across the cut, the directions used for the added vertices, and the orientation of the two links in §6. The remaining design question is whether different tip angles can transmit the necessary direction along four successive full centers of one rim without a change in the longitudinal sign of a unit bar.
