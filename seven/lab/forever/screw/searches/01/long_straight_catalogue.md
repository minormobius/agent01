# The complete long-chord catalogue of a unit seven-star in space

31 December 2026 · Computer-assisted proof draft for audit · [Exact verifier](long_straight_catalogue.py) · [Integer exclusions](long_straight_catalogue.json) · [Realization guides](long_straight_words.json)

**Theorem.** Let U be the center of an injectively placed fan of seven equilateral unit triangles in three-dimensional Euclidean space. Label its neighbors 0 through 6 in link order. Record exactly which unordered pairs of those neighbors have distance **strictly greater than one**. Of the 16,384 subsets of the fourteen nonedges of the link, exactly **1,037** can occur. They form **86 classes** under rotation and reversal.

| Long chords | Classes | Labeled patterns |
|---:|---:|---:|
| 0 through 5 | 0 | 0 |
| 6 | 3 | 35 |
| 7 | 6 | 77 |
| 8 | 12 | 168 |
| 9 | 21 | 259 |
| 10 | 17 | 217 |
| 11 | 16 | 189 |
| 12 | 8 | 77 |
| 13 | 2 | 14 |
| 14 | 1 | 1 |

In particular, allowing exact ties among the short chords adds no patterns. Every listed class has an example with no tie on any nonedge. The theorem classifies isolated stars. Its realization half does not assert that arbitrary combinations of the stars can meet.

## Replay and lookup

Run in this directory with Python 3.10 or later, using the standard library only. Keep assertions enabled.

```sh
python3 -BS long_straight_catalogue.py
python3 -BS -c 'from long_straight_catalogue import realized,name; print(*map(name,sorted(realized(),key=lambda a:(len(a),a))),sep="\n")'
```

The second command prints all 86 lists, using the lexicographically least sorted list of pairs in each class. To test an arbitrary set of pairs, compare its representative under `rep` with `realized()`. The integer exclusion records can be verified without a numerical optimizer.

## Reduction to 22 cases

Put the center at zero. Write pᵢ for the unit vectors to its neighbors. Consecutive dot products equal 1/2. Injectivity implies that the minor great-circle arcs of the link form a simple polygon.

1. The [six-chord bound](long_straight_six.md) rules out smaller sets. Its common-cap and three-entry tests and the [seven-pair inequality](long_straight_types.md) are necessary at every count.
2. The [determinant sign test](long_straight_words.md) leaves 115 classes. It treats equality by choosing signs on a sufficiently small generic perturbation, making only sign requirements justified at the original points. This convention will also handle flat folds below.
3. The [five-step cap test](long_straight_cap.md) removes seven more. Of 108 survivors, 86 have verified examples. In each, exact circle projection and a final signed three-sphere intersection give all the unit equalities. Outward-rounded integer intervals check every chord and disjoint support of nonincident link arcs as in the [example proof](long_straight_six.md). The verifier checks that the remaining set is exactly the set of keys of the exclusion file.

We now rule out these last 22 classes. The key is to use closure of the frame around the vertex. Each fold occurs just once in that equation.

## Fold variables and two local distances

At pᵢ let αᵢ be the angle between the two tangent directions toward the preceding and following link points. It lies in (0,π], since zero would identify the points. Write hᵢ for the sign of [i−1,i,i+1], the determinant of those three unit rays. When αᵢ = π use the sign assigned by the perturbation. Choose homogeneous coordinates (Cᵢ,Sᵢ) proportional by a **positive** factor to

    (cos(αᵢ/2),  hᵢ √2 sin(αᵢ/2)).

The pair i−1,i+1 is long precisely when the ray i is marked, equivalently αᵢ > arccos(1/3) or |Sᵢ| > Cᵢ. Thus for fixed signs and marks one may represent each (C,S) on one of these oriented segments, open at the first endpoint and closed at the second.

| Ray i | First endpoint | Second endpoint |
|---|---|---|
| Unmarked | (1,0) | (1,hᵢ) |
| Marked | (1,hᵢ) | (0,hᵢ) |

For four consecutive link vectors A,B,C,D let α,β be the folds at B,C with signs h,k. Coordinates with B=(1,0,0), C=(1/2,r,0) and r=√3/2 give

    A = (1/2, r cos α, h r sin α)
    D = (1/4 + 3 cos β/4, r(1−cos β)/2, k r sin β).

Consequently

    A·D − 1/2 = (3/8)(2hk sin α sin β − (1−cos α)(1−cos β)).

If the signs differ or either angle is π, AD is long. Otherwise the chord is long just when tan(α/2) tan(β/2) > 2. In particular a short three-step chord forces equal signs. The verifier enumerates the allowed sign words subject to this condition and the preceding determinant test. Simultaneous reversal of all signs is irrelevant by reflection, so take h₀ positive. Exactly 80 signed cases survive across the 22 classes.

For equal signs at i and j=i+1 use the nonnegative quantity

    σ (Sᵢ Sⱼ − 4 Cᵢ Cⱼ),

where σ is +1 for a long pair i−1,i+2 and −1 otherwise. This uses only a weak inequality on the long side. It remains valid if a fold is flat.

## One additional nonintersection inequality

For the final case the distance and frame equations alone left an ambiguity. The following restriction uses the simplicity of the link. Suppose the two signs are positive, with B marked and C unmarked. Use homogeneous coordinates (u,1) and (1,v), with 0 ≤ u < 1 and 0 < v ≤ 1. Then

    1 + uv ≥ 2u².

For u=0 this is immediate. Otherwise let t=tan(α/2), s=tan(β/2), so t>s>0. The displayed coordinates show that [ABD] has the sign of t(t+s)−1, and [ACD] that of s(t+s)−1. If t(t+s)<1 both determinants are negative while [ABC] and [BCD] are positive. The alternating-minor relation

    A [BCD] − B [ACD] + C [ABD] − D [ABC] = 0

now equates positive combinations of A,B and C,D, giving a forbidden intersection of their minor arcs. Thus t(t+s) ≥ 1. Substitution of t=1/(√2 u) and s=v/√2 proves the inequality.

Take the tangent lower bound for 2u² at u=9/10. It gives 131+50uv−180u ≥ 0. For B=3 and C=4, the verifier uses the homogeneous form

    131 S₃ C₄ + 50 C₃ S₄ − 180 C₃ C₄ ≥ 0

only with those marks and signs. This is the extra test used for the list 02 03 04 05 14 16 24 36. It rules out the apparent closure by forcing a crossing.

## Closing the frame

At each vertex of the link take an orthonormal frame with first axis pᵢ, second axis the unit tangent toward pᵢ₋₁ and third their cross product. In this frame the next ray is

    (1/2, r cos αᵢ, −hᵢ r sin αᵢ).

The next frame is obtained by multiplying on the right by the rotation about the first axis through −hᵢαᵢ times the half-turn about (√3/2,1/2,0). Indeed the half-turn swaps the first axis and the ray (1/2,r,0), taking the second axis to (r,−1/2,0), which is the tangent back toward the first axis. The rotation about the first axis places both vectors in the required plane.

Using scalar-first Hamilton quaternions, the product of these two rotations is represented up to positive scaling by

    qᵢ = (√3 Sᵢ, √6 Cᵢ, √2 Cᵢ, −Sᵢ).

The frame closes exactly, so **every cyclic product** qᵢ qᵢ₊₁ ⋯ qᵢ₊₆ is real. Either sign of the real part is allowed. The 21 imaginary coordinates are linear in each homogeneous pair separately. For a product of even length the scalar and three vector entries are integer multiples of (1,√2,√6,√3) at integer inputs. For odd length the factors are (√3,√6,√2,1). The verifier generates the multiplication table with integer square roots and checks every scale identity. Divide away the positive radical in each zero equation.

## Checking a box with integers

There are 128 corners, indexed by seven bits in lexicographic order with the last bit varying fastest. Represent the fold pairs by convex combinations of the indicated endpoints after positive rescaling. Multilinearity gives simultaneous interpolation of the 21 zero equations by weights W on the corners. The weights are products of the seven one-coordinate weights. They are nonnegative and **W at the all-second corner is strictly positive** because all first endpoints are excluded.

For each two-coordinate inequality in the proof, fix any of the 32 endpoint choices of the other five coordinates. Form a row supported on just the four compatible corners with the corresponding values of the bilinear expression. Dotting this row with W gives the nonnegative bilinear expression at the two interpolated pairs times a product of five nonnegative weights. This step is valid even if one or more folds are exactly on a closed endpoint.

In each leaf of the saved proof the entries are pairs of a zero-based row number and an integer multiplier. Rows 0 through 20 are the cyclic equations in order of starting vertex, then vector coordinate. Their multipliers are unrestricted. The inequality blocks follow in increasing order of i with equal signs at i and i+1, then the additional nonintersection block when applicable. Their multipliers must be nonnegative. Within a block the other five bits are in lexicographic order.

The verifier forms the indicated sum. Its coefficients must all be nonpositive and the last strictly negative. Its dot product with W is then strictly negative, contradicting the zero equations and nonnegative inequalities. Two records split one homogeneous pair at the sum of its endpoints, which represents the midpoint direction. Both subsegments use the same open-first convention. Their union covers the original segment exactly. This gives **82 verified leaves for 80 sign words**. The linear programming search that located the multipliers makes no proof decisions.

## Scope

The resulting list is a necessary local alphabet for any global placement. The [two-step consequence](long_straight_forced.md) and the [sharp marked-edge bound](long_straight_thirteen.md) constrain how stars can meet. A global construction still has to realize the shared fold angles and separate nonlocal faces. There is no conclusion of existence or impossibility of the entire tiling from this classification alone.
