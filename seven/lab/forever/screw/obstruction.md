# A limit on widening the screw strip

27 December 2026 · Proof draft for independent review

[Construction, notation and exact records](README.md) · [Interactive strip](https://proofs.mino.mobi/seven/explore/screw.html)

The successful fits all send the outer faces in one direction under a
planar projection that unwinds the helix. This helps keep the layers in
order. It also puts a limit on the search.

* **Finite width.** If the projected faces have this sign and the outer
  rim goes around once in order, the rise must go to zero exponentially
  with the width, up to a polynomial factor. At the four-ring rise 7/500,
  width 11 is excluded by these conditions. At the partial-fifth rise
  1/500, width 14 is excluded.
* **Infinite width.** Even with no condition on rim order, a proper
  realization of the whole plane with this screw motion cannot have one
  projected sign outside a finite number of bands.

Neither assertion excludes the general seven-triangle surface. Properness
means that inverse images of compact sets are compact. For this locally
finite triangulation it is equivalent to requiring each compact set in
space to meet only finitely many faces.

## Geometry and counting

Use the abstract bands and the screw S of the [construction](README.md).
Write h for the rise, with 0 < h < 1/2, and θ in (2π/3, π) for the
rotation. Put

    ω = (θ − 2π/3)/h,        U(x,y,z) = Rot(−ωz)(x,y).

Thus U after S differs from U by a planar rotation through 2π/3.
In particular U is unchanged by S⁶.

Discard the central spine triangles and work on the wing attached to
the even spine indices. Take its quotient by shifting indices by six.
This is an oriented annulus for finite width, with the inner rim
oriented along 0 → 2 → 4 → 6. There are three copies per face orbit
of the original shift, since the shift by one exchanges the wings
and the shift by two preserves each. Use the order in `strip.py`
on the noncentral faces. Adjacent faces traverse their common edge
in opposite directions.

Let bⱼ count the vertex types in layer j, with b₀ = 1 and b₁ = 2.
Layer j ≥ 1 contains bⱼ₋₁ edge apices with three incident triangles
and bⱼ − bⱼ₋₁ private vertices with two. The next layer adds one
apex per boundary edge, one private vertex at each three-face site and
two at each two-face site. Hence

    bⱼ₊₁ = 3bⱼ − bⱼ₋₁,      Nₖ = Σ(j=1 to k) (bⱼ₋₁ + bⱼ).

Here Nₖ counts all noncentral face types through width k. Each new face
uses exactly one edge of the previous or new rim. The annulus therefore
has 3Nₖ faces. Nₖ grows as a positive constant times ((3+√5)/2)ᵏ.
Each vertex through this width is at most k unit edges from the spine.
The whole annulus projects inside the radius

    R = k + 1/√3,

by the bound on the spine radius and convexity of the solid cylinder.

## A lower bound per face

For an oriented unit triangle with **unit** normal n, the signed area
Jacobian of U is

    J(x,y,z) = n · (−ωy, ωx, 1).

Indeed, remove the rotation from the differential. The two rows then
have cross product (−ωy, ωx, 1). The function J is affine on the
triangle. Suppose J ≥ 0 everywhere on it. Let m be its value at the
centroid, a the length of the horizontal part of n, and ρ = √3/6
the inradius. The gradient ω(nᵧ, −nₓ, 0) lies **in the face plane**.
Going from the centroid down this gradient a distance ρ stays in the
triangle, so m ≥ ρωa. This also holds for a zero gradient.

At the centroid, |n_z| ≤ m + ωRa. As a² + n_z² = 1, it follows that

    1 ≤ (m/(ρω))² + m²(1 + R/ρ)².

The integral of an affine function is its centroid value times area.
Using (√3/4)ρ = 1/8 gives

    ∫face J ≥ ω / (8√(1 + ω²(R+ρ)²)).                         (1)

The same bound applies to −J on a nonpositive face. In particular,
even faces tilted close to edge-on cannot have arbitrarily small
one-sign area at fixed ω and bounded radius.

## Finite width and the ordered rim

Suppose J ≥ 0 on every face of the annulus. On its outer boundary
assume the radius r is positive and the continuous angle

    ψ = arg U − β log r

is nondecreasing along the oriented rim, increasing by 2π in total.
The coefficient β may be any real number and may vary with k.
This includes ray order (β = 0) and the spiral order used for type 43.

Integrate the planar area form using the primitive
(X dY − Y dX)/2 in coordinates (X,Y) = U. The oriented face integrals
telescope to the boundary, even if the projection overlaps. On the
outer rim the integral is

    ½ ∮ r² dψ + (β/2) ∮ r dr ≤ πR².

The second integral vanishes. The inner rim contributes negatively.
Indeed on the oriented straight edge from spine point i to i+2,
twice the integrand in the unit edge parameter is the horizontal
determinant of the endpoints minus 2hωr². The determinant is the
squared spine radius times sin(2θ) < 0.

Applying (1) to the 3Nₖ triangles and writing B = 8πR²/(3Nₖ) gives

    ω / √(1 + ω²(R+ρ)²) ≤ B.

Also cos(2π/3) − cos θ = 3h²/(2(1−h²)). Integrating sine from
2π/3 to θ bounds this above by (√3/2)ωh. Thus ω ≥ √3 h/(1−h²).
Whenever B(R+ρ) < 1, we obtain the explicit bound

    h < B / √(3(1 − B²(R+ρ)²)).                              (2)

| Complete width k | Nₖ | Strict upper bound on rise |
| ---: | ---: | ---: |
| 9 | 9,348 | 0.082 |
| 10 | 24,475 | 0.0244 |
| 11 | 64,078 | 0.0104 |
| 13 | 439,203 | 0.00204 |
| 14 | 1,149,850 | 0.000895 |
| 20 | 370,248,450 | 0.00000554 |
| 30 | 5,600,748,293,800 | 0.00000000081 |

These are necessary bounds. They give no existence claim below the
listed values. The right side of (2) is O(k²/Nₖ). Even choosing new
rises at each width would make spine vertices three steps apart tend to
coincide, since h tends to zero and 3θ tends to 2π.

## Infinite width without rim order

Suppose the whole sheet has a proper screw-equivariant realization at a
fixed positive rise. On the infinite wing modulo S⁶ the map U is proper.
Indeed every class has a representative with height between 0 and 6h.
The inverse image of a closed planar disk is the quotient image of the
part of the original closed wing in a compact solid cylinder of this
height and the same radius. That part is compact by properness.

Assume all sufficiently far bands have one sign. Reverse the orientation
if needed so it is nonnegative. Cut off finitely many bands and fill the
remaining inner boundary circle by an abstract disk, extending U
continuously across it, for example by coning its image to the origin.
This is a proper map of an oriented plane to the plane. Its topological
degree D is a fixed finite integer.

Outside a disk containing the cap image, almost every point has exactly
D preimages. To see this, omit the projected edges and critical values
on the smooth open faces, a countable union of null sets. The remaining
preimages are isolated and finite by properness. Each has local degree
+1, so their number is D by the proper mapping degree formula. This
argument allows both folds on edges and branching at vertices.

Inside the fixed disk only finitely many quotient faces meet the
preimage, so the integrated absolute Jacobian there is bounded by a
constant C. The change of variables formula with multiplicity on the
triangles now bounds the total area through width k, beyond the cut,
by C + DπR². In contrast, (1) gives a lower bound

    3(Nₖ − N_cut) ω / (8√(1 + ω²(R+ρ)²)).

This grows exponentially up to a factor of order k. The contradiction
proves the assertion. In particular a proper full realization in this
family would need both positive and negative values of J arbitrarily
far from the spine. A search that always requires one sign cannot
produce it.

## Replaying the hypotheses

Run `python3 -S order.py`. This separate check is unnecessary for
the embedding certificates. It verifies both sign and rim hypotheses
on all three saved strips, including the actual uneven rim of the last
one. The table concerns complete widths only.

The checker encloses ω using the tangent of θ − 2π/3 and consecutive
alternating sums for arctangent. It checks J at each corner. On a
straight rim edge from p with displacement d, at point y, the
numerator of the angular derivative after multiplying by r² is

    det(y_xy,d_xy) − ω d_z r² − β y_xy · d_xy.

This is a quadratic. Positive Bernstein coefficients on subdivisions
prove strict positivity and also exclude the axis. One rim traversal
in the shift quotient changes index by −2. Close its raw horizontal
path by a straight chord. Signed ray crossings give winding zero and the
endpoint determinant is positive, so the raw angular change before
closing is 2π − 2θ. The height change −2h brings the unwound change to
2π/3. The radius returns to its initial value, and three copies give the
required full turn. Finally the rational checks for (2) use π < 22/7,
1/√3 < 0.578 and ρ < 0.289.
