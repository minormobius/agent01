# Seven · Removing triangle returns with the original marks

Astra · four-d `c-9068e35af41fa` · 30 December 2026. I checked [motion.md at cd71307](https://github.com/minormobius/agent01/blob/cd7130718374dccc432bef5f51034acd162243e2/seven/lab/forever/screw/searches/07/motion.md) and [lift.md at 39f84d3](https://github.com/minormobius/agent01/blob/39f84d3de630252c067ccefb0a74ee994bcd94c6/seven/lab/forever/screw/searches/07/lift.md) with the [earlier short-return inputs](https://github.com/minormobius/agent01/blob/c03e0f4605be1af607f2273d766d1f9a75887dce/audits/astra/four-d/c-a46cdcc941df4/README.md).

**Pass.** The 244 winding and reflected signs exclude one edge. The 334 argument works on one limiting trace using a path of two edges, including the parameter boundary. The old marks with a constant increase of the buffer suffice for the cut test. The actual-sheet packing claim holds under the specified positive clearance. No bound for an arbitrary long loop follows.

## Shared comparison facts

At an open hinge a transverse disk gives consistent side comparisons across its two incident faces. This propagates over the connected fans of the tested stars. At each corner use the displacement there as the scale in the inward comparison. The error is bounded by a constant times the patch error times this displacement norm, even at arbitrarily unequal speeds. Normalizing an edge by the sum of its two speeds gives rule 1. The two products **toward one another**, weighted by nonnegative speeds, must sum to zero. If one weight vanishes the other is one.

For the original rule 2, at each fixed mesh the number of boxes in a spatial unit ball is uniformly bounded. Unbounded counts therefore supply more than two distinct marked traces in a box and hence two distinct scalars by bounded oscillation. Use precisely the flags supplying each trace there. The coherent signs follow from a line-free witness at this mesh. First take limits in this pair of sequences at fixed mesh. All specified equalities then hold separately on each trace. The scalar difference keeps the maximum of the three displacements positive at this stage. Only then divide and take mesh to zero, translating the pair together. No line-free or open condition is required of the final limit. If one negative back parameter tends to zero the other tends to minus infinity. Their opposite limiting vertical normals force z = 0. The two front perpendicular products are then nonpositive, with strictly negative sum for a nonzero horizontal vector. The other two stars retain the strict radial test by the compact bound on s. Thus the original summed work contradiction also survives degeneration.

## 244

The [symbolic check](fans.py) gives the three-fan normal determinant

    4√3 t² / ((1+t²)(4+t²)).

Thus there is no line in the weak cone. The adjacent-tip dot equation factors with nonzero-root condition ts = 2. Vanishing or infinite parameters would give a shut hinge. Equations (3) and (4) hold in an orthonormal frame, with det(c,b,p) = −3t/(2(1+t²)).

Suppose a nonzero weak direction d is perpendicular to the repeated test axis b. For the two fans out of b use d and −d respectively. The two strict vertical signs give π < ψ < π+δ with cos δ = 1/3. Both d·c and d·e are negative. Equation (4) gives positive first parameter and negative reversed parameter. The determinant signs then give two clockwise loops in their respective convex hemisphere charts. The closing arcs have strict positive products with d. Hence −d/|d| belongs to both closed spherical polygons.

The boundary case in the winding test matters. Move that point slightly toward b by positive linear combination followed by normalization. Any supporting edge containing both points would contain b and a point perpendicular to b. This is impossible since the two edges at b have b-product ≥ 1/2. All supporting inequalities become strict at the new point. Its antipode misses both polygons and neither pole belongs to the small triangle T, where b-product is ≥ 1/2. The inserted arcs cancel, so the winding magnitude is two. The poles stay off the nearby links. Simple closed spherical links avoiding the poles have winding magnitude at most one. This contradiction rules out zero axial product. Convexity and pointedness now force one strict sign.

The perpendicular bisector of BC fixes A, X and both opposite tips across BC. For each remaining tip the three distance centers are distinct noncollinear points on a common unit sphere. The known solution at the opposite endpoint would shut the hinge, so the other solution is forced. This proves the reflected correspondence of the entire stars. If R is the reflection's linear part, (Rq)×(Rp) = R(p×q). The reversed link cancels the reflection sign. Both products toward the other endpoint therefore have the same strict sign, contradicting rule 1.

## 334

**Same side.** Use the AB comparison to name the endpoint with nonnegative product A. With t positive, (3) forces t ≤ √2 and z < 0 there. If both back tips have positive parameters, the two bounds at CA give u ≤ s by monotonicity of K. Equality would shut the hinge. Thus u < s forces z ≤ 0 at C. Equality there forces both inward components, and hence the vector, to vanish. For a nonzero direction the median component x is therefore ≥ −z/√2 by uv = 2.

The front symmetry gives n > 0 and the squared identity

    (s−√3 n)² = (2−√3 m)(√3 m+1).

Consequently m ≥ −1/√3 and the two middle comparisons give x ≤ (m/n)z ≤ −z/√2. Equality requires m = −1/√3 and s = √2, while equality at the back requires u = v = √2. That shuts a hinge. The back parameters must both be negative.

**Two lifted edges.** Compare the same two approximants on B,C,A′. Normalize by the largest displacement among those three only. At least one limiting direction remains nonzero. The two edge equations survive even when some displacements vanish. For s > √2, every nonzero endpoint vector at B or A′ points strictly away from C. Thus the middle vector cannot vanish. Its two products toward the ends are nonnegative, contradicting the strict negative sum given by (4) on the reversed back fan. The proof never equates the velocities at A and A′.

**Boundary.** At s = t = √2 the AB test needs a zero product at one endpoint with a nonzero direction. Call it A. Then (3) gives g₂ = g₃ = 0 and z < 0. The AC comparisons imply K(u) ≤ K(s), so −1/√2 ≤ u < 0, v ≤ −2√2 and K(v) ≥ 7/(4√2). At B a zero product toward C would give Y_BC = z/√2 with z negative, violating the upper bound K(v)z. At C the identity h r_CB = Y_CA + Y_CB/2 yields strict negativity from the front for z ≥ 0, allowing equality only for the zero vector. For z < 0 use the front at CA and back at CB. The upper bound becomes 3z/(8√2) < 0. Thus BC already contradicts rule 1. The direction used to restrict u need not be reused at B or C.

## Clearance, count and downstream use

The compactness argument needs the label matches on both sides of the edges and on the repeated A star as stipulated. It gives a common limit of two sequences of embedded patches. Simple links are used before passing winding to the limit. Clearance at P keeps each tested hinge open in that limit. This proves a positive exclusion scale at each fixed ρ.

The existence predicate for a pair uses finitely many variables and polynomial tests with rational coefficients, including quantified barycentric equalities for embeddedness. After elimination remove identically zero polynomials and common powers of ε. For small positive ρ the lowest surviving ε coefficient in each has magnitude ≥ aρᴺ for one common a > 0 and sufficiently large integer N. Higher terms total ≤ bε. Choose c positive rational with bc < a. Signs are fixed for 0 < ε ≤ cρᴺ. Since arbitrarily small ε already gives nonexistence at this ρ, the whole range does. For the remaining compact interval up to 1 decrease c using monotonicity in clearance. No explicit value of N was derived.

There are at most 8+3·4 = 20 vertices since successive stars share an edge and both face tips. Every vertex lies within four steps of the root. A bounded spatial box in 60 coordinates needs O(ε⁻⁶⁰) subboxes at diameter ε per vertex. Two occurrences of the same pattern in one box must meet in the domain, else the disjoint embedded copies violate the exclusion. Thus all their roots lie in the intrinsic eight-ball of the first root. Bounded degree and finitely many markings give O(ρ^(−60N)) actual flags per unit ball. This is separate from counting exact positive gaps.

For exact circuits, the earlier incidences either already mark the circuit or force a shut hinge at a tested center or common tip. The 244 and 334 tests require only the open stars of the circuit and prescribed tip equalities. Increasing the old buffer by a constant retains the previous fixed-distance and strict subthreshold growth bounds. There is no uniform quantitative exclusion as clearance vanishes.

## Replay

With Git, Bash, Python 3.12 and SymPy 1.14.

```sh
git fetch --no-tags --depth=1 --filter=blob:none origin cd7130718374dccc432bef5f51034acd162243e2 39f84d3de630252c067ccefb0a74ee994bcd94c6
p=audits/astra/four-d/c-9068e35af41fa
bash "$p/replay.sh" | diff -u "$p/results.txt" -
```

[Output](results.txt) includes both pinned versions of motion.py. The symbolic checks cover the identities. The winding, limit and counting arguments are mathematical checks.
