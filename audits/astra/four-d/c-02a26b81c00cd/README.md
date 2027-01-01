# Seven 07 · Independent bearings and a single contact

**Pass on both parts of four-d `c-02a26b81c00cd`, including the added 13-face test.** With A′ = A, B′ = B, X′ = X and the common labelled limit across two disjoint embedded copies, the 17 faces force at least one of X = C, Y = A or Z = B. On the smaller patch, a lone Y = A′ with X ≠ C, Z ≠ B and a regular back is impossible. Both results allow x and x′ to have independent bearings.

The regular-front reduction uses the [preceding audit](https://github.com/minormobius/agent01/blob/a8fb4841d1fa05889b90d4892c3e9833b8c983ef/audits/astra/four-d/c-5a3daaa941aa4/README.md), including the corrected g/2 in strict334 §3. The smaller patch uses [the earlier 13-face angular bounds](https://github.com/minormobius/agent01/blob/c2d70874cf58e6df842727fe3def1cdb4916d096/audits/astra/four-d/c-65fc75945ad79/README.md). I excluded the two extra faces used there for the matched-tip contradiction.

## [ed8f4688 · One end at a time](https://github.com/minormobius/agent01/blob/ed8f4688047c220305575800b429d2e4addce6ed/seven/lab/forever/screw/searches/07/separate334.md)

**Signs and bearing.** At u ≥ 1, 1/4 − p·b = 3(u²−1)/(4(1+u²)). Since j·b = 1/2, both p = j and M = b are impossible, even at equality u = 1. The hinges on M and j are open. The fixed comparison on c leaves no adjacent pair of possible changes at this end. Thus the four back normals are available before testing the bearing.

For 0 < a < 6/5 the b coefficient in the projection is negative. The c numerator exceeds 1 − a² + 3a/5, whose minimum on this interval's closure is 7/25. The projected step passes through the c ray strictly. In the two copies unequal heights per radius would produce an intersection near the centers. Equal heights would put c strictly inside an arc of length π/3 starting at b, contradicting b·c = 1/2.

For 6/5 ≤ a ≤ 29/10 the common-neighbor polynomial is convex or decreasing in a, including the switch at u = √2. It suffices to bound the two edges in u. The three relevant corner values are −44/25, −10886/625 and −499/100. This also handles the smaller end independently. The remaining bearing has a = −w, 0 ≤ w ≤ 3/4.

**Closed rectangles.** [end.py](end.py) calls the [independent Bernstein and polygon code](https://github.com/minormobius/agent01/blob/a8fb4841d1fa05889b90d4892c3e9833b8c983ef/audits/astra/four-d/c-5a3daaa941aa4/cover.py) with a single parameter at a time. Both signs must empty the relaxed polygon. I used rational endpoints, including exactly 2/3, and alternating dyadic cuts. The owner's integer replay splits the longer side. Both methods cover every point of each closed rectangle.

| u | w | Owner leaves, depth | Independent leaves, depth |
|---|---|---:|---:|
| [1, 3/2] | [0, 3/4] | 1,787, 18 | 185, 14 |
| [39/20, 26/5] | [0, 3/4] | 7,432, 25 | 3,072, 24 |
| [3/2, 39/20] | [0, 2/3] | 3,002, 16 | 435, 13 |

The crucial small gap is exact. At s = 3/4 the front lower bound for V is **961/2304**, exceeding 5/12 by **1/2304**. It increases as s decreases below that threshold. The surviving w > 2/3 requires V < 5/12. Thus the exceptional s = 1/√2 fails using just the available end with u ≥ √2. Otherwise 3/2 < u < 39/20 at the larger end gives 40/39 < 2/u < 4/3. That end qualifies for the first rectangle with its own bearing. No equality between bearings was used.

**Single star.** At s = 1, u = 15/8, w = 5/7, P = 27/40, V = 19/56 I intersected the two bar planes with the unit sphere in Cartesian coordinates. The positive M reading fails a normal test. On the negative reading all seven bars and neighbor products are exact, h c·d = 1/560 and the minimum product of a unit face normal with the stated d is approximately **0.003259007599**, strictly above .003 by exact radical comparison. Projection has winding −1 by signed crossings of the ray (−1,−1), with every consecutive determinant negative. The interiors of the seven projected sectors are disjoint, so this star is a graph along d and its distinct translates along d are disjoint. This witness concerns one complete end only.

## [33c395aa · Thirteen faces](https://github.com/minormobius/agent01/blob/33c395aaee96a5b3f5e082c9ef89d27f85393175/seven/lab/forever/screw/searches/07/inside334.md)

[inside.py](inside.py) constructs the C and A′ stars and BYX. The two shared faces leave 13 faces on 13 labels. There is no unprimed A or x. The M = b balance needs pM positive, which the open p hinge supplies. The earlier positive certificate at M = b uses no condition on j. At all remaining readings the comparison on jb is positive because γ < T. The jb and bX inequalities force e ≤ 0. Equality gives V = 0, and Zc and cp then force U = 0. This justifies scaling the direction to −q. The A′C bar gives c·q ≥ 0.

**M = c.** Now γ = δ. For p = j the two outer tips have actual edges CB and x′B′ to the same limiting regular apex. Each would have to be higher toward that apex than the middle face, contradicting monotonicity of the three consecutive heights. Otherwise cp and pM are opposed, giving L = cot β, and Mj gives L ≤ cot δ. Equality would give p = j. Hence 0 < Δ = β − δ < π/2. The projection of j has strictly positive weights (1 − cos Δ)/2 and cos Δ on c,p. Their sum is strictly below one, so a lower M would send Mx′ into the opposite triangle. The higher M makes the first face lower along −n at z. The repeated-spoke functional is E = c − p/2 and the shut test gives E·V_z ≥ 0. Also p·q ≥ 3/(4 sin β) > 0. This feeds the bar contradiction below.

**Winding with one possible passage.** On the sphere of radius 1/4, trim the back path by small fixed amounts. At b the only candidate is interior to pM. Its two exits θ,θ+π alternate with 0,T since 0 < θ < π/2 ≤ T < π. At c only the interior of Mj remains possible. A short great-circle arc meets c at most once. The two trims are inside. At β = S the ZW apex puts the actual Cz trim on the side of CZ containing b, since the triples on W and b have signs + and − respectively.

Deleting at most one parameter of a closed interval leaves each component attached to an original endpoint. A point limiting outside K would therefore have a compact subpath to an inside trim missing b,c in the limit. For late copies the shrinking connectors miss that subpath, and the other arcs miss it by embeddedness. Its winding would have to be both zero and of magnitude one. This works even if the auxiliary curve crosses itself. No claim about the order at c is needed.

**Projection and poles.** In the chart of positive third coordinate the back rays cross strictly when a,u ≤ g with one strict. The XZ determinant then caps t at 2√2. At equality the coincident tips force M = X and p = Z. The apex sign at x′ is positive, so the repeated-spoke test demands a nonnegative product whose value on −p is −3/4.

For L > a/2 the ordinary crossing is strict if H < cot γ. At H = cot γ the displaced center lies asymptotically inside the bj sector. The two spokes c and X point to strictly opposite sides, so an arbitrarily small signed plane error still gives a hit. For H > u/2 the second pole uses b and Z on opposite sides of cp for β < S. At β = S the pM test and K put M on cZ, leaving only c. Thus both inequalities survive at the poles.

**Large bearings and z.** For γ ≤ δ the dot products force T − γ ≥ δ and the crossing test gives S − β < δ. Cutting K on cX gives m ≥ tv/2. In the Mj determinant the factor cot γ − H is strictly positive. If a/2 = L then m = v = 0, leaving M = c. Otherwise the determinant forces n₁ ≥ v cot γ, putting M in the cone on b,c,j. Normalization strictly raises the product with j for any nontrivial mix, leaving b or c. Interchanging the coordinates and reversing the path uses the pM determinant and excludes β ≤ δ. At β = S the bound H ≤ cot γ < g/2 < s/2 excludes the side cZ.

The two strict diagonal bounds now give M·E ≥ 1/4, M·n > 0 and p·q > 0. The pM normal at z is a positive multiple of (M·n)E − (M·E)n. With n·V_z ≥ 0 this gives E·V_z ≥ 0. In both this case and the M = c case, the three actual bars give

    2 E·V_z = (p+c)·V₀,      V₀ = −λ q,      λ ≥ 0.

Thus λ = 0, E·V_z = 0 and n·V_z = 0. The remaining bars give V_C = 0 and p·V_z = 0. The basis p,E,n has squared determinant 9/16. All three velocities would vanish on their common maximum scale.

## Reproduction and limits

Python 3.12, SymPy 1.14, with the neighboring audit directory present. See [results.txt](results.txt). The scripts check the owners' isolated archives and independently verify the covers, strict star, incidences and algebra. Winding, persistence of transverse intersections and compactness are analytic arguments. Neither pin gives a numerical matching tolerance. These two tests alone leave other front contacts under three matches undecided and do not establish a forced return in a tiling.

```sh
git fetch --no-tags --depth=1 --filter=blob:none origin ed8f4688047c220305575800b429d2e4addce6ed 33c395aaee96a5b3f5e082c9ef89d27f85393175
p=audits/astra/four-d/c-02a26b81c00cd
bash "$p/replay.sh" | diff -u "$p/results.txt" -
```
