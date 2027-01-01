# Seven 07 · Repeated spoke and the last single front contact

**Pass for four-d `c-65fc75945ad79`.** On the 13-face patch I obtain 0 < γ < T for the primed back tip. Adding BXA and BAx excludes the same open interval for α. Matching the two tips is therefore impossible on 15 faces. With the [preceding exclusions](https://github.com/minormobius/agent01/blob/de1f27850422eec91e78fb3a550dc6619d61d45e/audits/astra/four-d/c-01ac7514663df/README.md), every sufficiently close 17-face match has all three front distances bounded away from zero. **Regular front fans on three stars remain open** in these revisions.

I checked the face inventory with separate vertices for A,A′ and the other matched pairs. The cut and motion arguments refer to actual edges. A label equality in the limit only supplies positions.

| Faces | Available test |
|---|---|
| 7 at C | Repeated direction, including both types of shut join |
| C plus BYX, BXA, BAx | 10 for the earlier bearing if α ≠ 0,T |
| C plus BYX, A′B′X′, A′X′Z | 10 for T ≥ π/2 |
| Complete B,C | 12 for α = 0 without the primed front |
| A′ plus CZW, CWY, CYB, BYX | 11 for the single-copy test at γ > T once the frame bounds hold |
| Complete A′,C plus BYX | 13 for the two endpoints and all bounds on γ |
| Previous 13 plus BXA, BAx | 15 for the contradiction when x = x′. Neither BxN nor BNy occurs |

## [490f9916 · Repeated spoke](https://github.com/minormobius/agent01/blob/490f9916b788892a6981e77790c8a32ebf8f1383/seven/lab/forever/screw/searches/07/spoke334.md)

The two a slots are the only possible shut joins at C. They are isolated. The common hemisphere follows from a·u > −1/2, strict because b,r are distinct common neighbors. In that chart the quadrilateral has intersecting diagonals. The nonzero weak direction gives the triangle and quadrilateral the same sign, so their interiors cannot overlap by winding. If they share more than a, convexity gives a shared initial segment with opposite traversals. The two edges have equal angular length.

At r = p the second tip has the apex edge ZW. At w = b the first tip has WZ. In both readings the first-minus-second height along q × a has sign ε. I solved the lower-tip crossing for both apex signs and obtained ray and face parameters (3,1,1)/√6. The transverse functional on the cone after removing ε has values 0 and 3/4. This kills the q coefficient even on the shared segment. Thus d_C = εa.

At AB I enumerated all 96 orders per strict bearing case, then tested the joins at BX using chords on a convex polygon. Label the two BYX exits 0,1 and BXA exits 2,3 with equal parity for the same copy.

| Case | Possible increasing orders at T |
|---|---|
| 0 < α < T | 2310 or 3201 |
| T < α < 2π | 0132 or 1023 |

The copy orders reverse between blocks. The normals reverse too, so the comparisons agree. At α = 0 the complete B test uses the open BY and BA flanks. For d_B = λi + μL, BCY forces μ ≥ 0. At μ = 0 the ByC determinant equals det(a,b,u), forcing d_B = εi. Both BC products toward the opposite end would be ε/2. Scaling by the larger displacement leaves at least one strict sign, violating the bar. Thus μ > 0. BAx gives T ≤ α ≤ T+π. In the later case, rescaling to μ = 1 also gives the stated lower bound from ByC and the two upper bounds from BC and the directional test.

For the separate acute test the five-face balance fixes ε positive. Eliminating the B,C,Y bars gives f products (r₀−c)/(2h) and (−2c−r₀)/(2h) at B,Y. Their sum is −3c/(2h). For T < π/2 the two normal pairs force both products nonnegative and then all three velocities vanish. At equality the vertical components need not vanish. This is a weak lower bound on T.

## [bec54334 · Coincident bearing](https://github.com/minormobius/agent01/blob/bec543344ab3a6f2c49e0d2e952b6bbaedf36bd3/seven/lab/forever/screw/searches/07/equal334.md)

**Direct certificate for M = B.** The paper's reduction to t ≤ √2 works. There is also an all-t check. Set J = (z × B)/h at β = δ and let G have columns B × X, X × Z, Z × C divided by h. Inverting G gives

    −6t G⁻¹(B + J/2) =
        ( √3(t²−2) − t + 2√2,
          3√3 + √2(t²−1) + t,
          (√3−√2)t² − t + √3+√2 ).

All entries are positive for t ≥ 1. The first starts positive and increases, the second is immediate and the third has discriminant −3. Since G is invertible and the four face tests are nonnegative, the B product at A′ is strictly negative on a nonzero direction. Solving the A′Cz bar kernel gives the five positive weights (2√2/3, √2/6, √2/6, √2/2, √2/2) on the raw normals as in [the seam audit](../c-6542917eb42bb/). Thus A′ vanishes on the common scale. The CA′ bar and d_C = −C remove C, then the two z bars and saturated normal remove z.

With M ≠ B the opposed tests imply d = −ρB−σX. The inequalities exclude σ = 0. A negative σ requires β = S by strict monotonicity of cotangent. The product on Z−C/2 divided by |σ| is then 3 sin T/(4 sin S) > 0, forbidden by the ZW order. A positive σ forces β ≤ S/2. The product −3σ/4 gives the needed x′ below X′ in **at least one copy**. That suffices. A nonnegative n·M gives M = B or a strictly interior projected M and an x′M crossing. A negative product forces ρ = 0. The remaining azimuth test would give M·z > B·z > 1/2.

## [a8325a90 · The sphere test](https://github.com/minormobius/agent01/blob/a8325a902f915c7de5ef4efa524e465cbb52171c/seven/lab/forever/screw/searches/07/gate334.md)

**Offset and r = 0.** With γ > T, the common exit order puts BYX below A′B′X′. If t > √2 then F < π. The C disk puts the leg toward Z inside the convex sector at Y, so k·d ≥ 0. With n·d ≥ 0 and d perpendicular to C, the generators are hD and E. Their coordinates in the basis B,X,−Z are the columns

    [ 3t²/(4(1+t²))       (t²−2)/(1+t²) ]
    [ 1/2                   1            ]
    [ (t²+4)/(4(1+t²))      0            ].

Both B and X coefficients are strictly positive, so one can even take L = 0 in (4). For r > 0 the edge A′Z meets the interior of BYX. At r = 0 the projected A′ itself is strictly inside BYX on the separation scale. The order extends to that corner by continuity from A′B′X′ and disjointness makes it strict. The derivative toward Z relative to the BYX plane tends to −h sin S < 0. Thus the actual ray coefficient is positive even if its limit is zero. At t = √2 the second column loses its B coefficient, so the next step must include equality.

**Passages.** On the sphere of radius 1/4 about the actual A′ the chain shares only the outside vertex C with the star. The two potential closing gaps at B,C cannot catch the trimmed path. Each possible visit forces alternating exits.

| Visit | Strict order, alternating chain and path |
|---|---|
| M = B | 0 < b < T < γ |
| B interior to zM | 0 < b < T < b+π |
| M = C | 0 < β < F < 2π−δ |
| C interior to Mx′ | 0 < j−π < F < j |

The B components toward z are h((1−cos β)/2,sin β). At C replace β by γ. For M = C the unit chord fixes cos γ = 1/3 on the lower branch. An interior visit gives cos γ > 1/3 there and 3π/2 < j < 2π. Thus the last order stays strict even at F = π. The other steps cannot hit those points by their π/3 lengths and the fixed trims.

**Winding.** All eight tests of a side of B,X,Z,C against its two remaining vertices are strictly negative. The connectors shrink away from the back path by the passage exclusions. For β < S the starting trim lies inside and the final trim outside. For β = S the normal Z × C has products −h² sin S on B and +hH on W. The edge ZW forces Z above z toward W, so the actual Cz trim lies on the B side of the actual CZ arc. A small disk at that fixed trim misses all other sides and connectors. It connects the trim to a fixed interior point without crossing the arc. Winding is consequently still of magnitude one there and zero at the far trim, impossible along the disjoint path. This requires no simplicity of the auxiliary closed curve.

At γ = 0 the repeated spoke at A′ forces β = S. The negative determinant selects M = W. Either ZW or zM then runs from the lower tip toward the same apex through the other face. The equality check covers γ = T. The chord formula in (6) now follows from the circular distance to the complement of (0,T). No uniform numerical value for that chord is implied as γ approaches an endpoint.

## Reproduction and scope

Python 3.12 and SymPy 1.14. The owner runs use isolated archives. [links.py](links.py), [rays.py](rays.py) and [gate.py](gate.py) independently test the stated incidences, inequalities, signs and algebra. See [results.txt](results.txt). The proof of which orders occur, the passages to limits, winding and compactness are geometric arguments. No numerical tolerance is given or needed for these exact checks.

```sh
git fetch --no-tags --depth=1 --filter=blob:none origin 490f9916b788892a6981e77790c8a32ebf8f1383 bec543344ab3a6f2c49e0d2e952b6bbaedf36bd3 a8325a902f915c7de5ef4efa524e465cbb52171c
p=audits/astra/four-d/c-65fc75945ad79
bash "$p/replay.sh" | diff -u "$p/results.txt" -
```
