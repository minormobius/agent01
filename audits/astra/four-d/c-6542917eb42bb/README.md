# Seven 07 · Both ends of a closing hinge

**Pass for four-d `c-6542917eb42bb`.** In a common labelled limit of two disjoint embedded unit copies of [these four stars](https://github.com/minormobius/agent01/blob/fd7f0950c0eee70959eda2a38d9a261d9185dd49/seven/lab/forever/screw/searches/07/lift.md#4-a-finite-exclusion-for-approximate-returns), X = C. If Y ≠ A and Z ≠ B, the back cannot be regular. Up to reversing the reading, y = A, Y = B−A+C and Z = z. The comparisons change at A′Z, A′C and Cz. No fifth star or positive hinge opening is needed for this necessary condition. Eliminating the remaining cases is a separate question.

I used the [previous contact reductions](../c-7289b3b3d0516/), including the strict order at the first AB, the [directional test](https://github.com/minormobius/agent01/blob/c03c1e2a19c9831fa170ad78d2b0630d847e6ed2/seven/lab/forever/screw/searches/07/shut.md#3-a-directional-test-at-a-shut-hinge) and the local change rules. A complete star forbids an isolated change. At a boundary end I use only the two incident faces for the directional test. Positions transfer between lifts. Displacements and face orders belong to their actual occurrences.

## [Seam](https://github.com/minormobius/agent01/blob/c03c1e2a19c9831fa170ad78d2b0630d847e6ed2/seven/lab/forever/screw/searches/07/seam334.md) and [axial](https://github.com/minormobius/agent01/blob/c03c1e2a19c9831fa170ad78d2b0630d847e6ed2/seven/lab/forever/screw/searches/07/axial334.md)

* With AB shut and its comparison unchanged, the two end tests give σ ≥ 0 at A and μ ≤ 0 at B. BCY forces μ = 0. The ACz test for positive β below π restricts it to β ≤ S/2. Including zero, B·z > 1/2 then puts z on the positive p side. A nonnegative n·M forces M = B or the xM crossing. With n·M < 0 the AMx test kills ρ and the remaining azimuth would give M·z > B·z. At π the missing strict inequality comes from M ≠ −B. With a change and a regular back, −δ gives a spoke product below −1/2 even using just sin T ≥ 4/5.
* For M = B and β = δ I solved the ACz balance on the six-dimensional kernel of the three bars. The coefficients on L at A,C,z and then K at C and J at z are (2√2/3, √2/6, √2/6, √2/2, √2/2). All are positive. The assumed B product ≥ 0 for a nonzero A direction makes the middle front test at most −1/3 + 3/(10√2) < 0. Thus on a common maximum scale A vanishes, the triangle cone and AC bar remove C, then two bars and L remove z. For repeated y the actual BC bar selects the lower-turn W. Both YW and yN lead above ABC with strictly interior projections, so one pierces the opposing face.
* With AB open the opposed tests at B give a line. The first BX order fixes its positive direction. The z = B loop forces α = 0, while y = A requires α ≥ δ by the N ray and BC test. At α = δ an attempted BC change forces W = B and the wrong C product. For flat β = π the two cotangent bounds coincide only at zero vertical motion. The remaining M tests require a negative cosine incompatible with M·x = 1/2. For nonflat β the BC and Cz normals and the bar select C−A. If S = δ, none of the 20 interleavings of oppositely ordered triples allows alternating height differences. Hence the relative order is common to both copies and one BC endpoint fails. A lone z = B gives strict products away from each other at both ends of AC.

## [Angle and the fifth star](https://github.com/minormobius/agent01/blob/570b620ad00c96b6cfe5c9259e71ba2324a125fd/seven/lab/forever/screw/searches/07/angle334.md)

The two triangles available at X and C toward a,p use different A occurrences. With X−C normalized to D, the ray along p from C meets the XAB plane at parameters (−d,−J,Δ)/(h s) for the ray, A and B. At J = 0 the shared XB numerator is identical in both solves and the denominators differ by the negative factor d. The other coefficients stay strictly positive, so even a zero numerator is a forbidden hit. Together with the whole-face test when J > 0 this forces Δ ≤ 0 on the stated opposite sides.

For the angular bound the five vertices scaled together are A,B,X,C,Y. If C vanishes, (5)–(7) remove A,B,X and the opposed BY normals and two bars remove Y. Eliminating the back height in (8) gives the factor v²/2. With 0 < r ≤ 1/3, (8)–(9) would require

    t ≤ (3−5r−6r²)/(3−3r),     t² ≥ (1−r²)/(1+3r²).

The numerator of the lower bound minus the squared upper bound has Bernstein coefficients (0, 2/3, 164/135, 26/15, 932/405, 232/81, 80/27) in 3r. It is strictly positive there. Thus r > 1/3. Equation (7) then requires t ≤ 1/3 and r ≥ √(2/3). The path B′,A′,C,B would exchange these angles. It needs the complete B′ star. [order.py](order.py) tests the two separate 20-vertex windows of that 24-vertex path.

## [Four stars and equation (8)](https://github.com/minormobius/agent01/blob/fd7f0950c0eee70959eda2a38d9a261d9185dd49/seven/lab/forever/screw/searches/07/ends334.md)

1. At the second end of a hinge both the reading and the height axis reverse. Thus the endpoint inequalities have the same sign. Their sum is twice the tip product by the three bars. Setting the tip velocity to zero forces both products zero. With the plane constraints the remaining system has rank six on six endpoint components. This works also with the inequalities reversed.
2. The disk test fixes the order until the two exit bearings meet. At and beyond equality write V₀ = tan(v/2). The wrong-sign intersection gives I ≥ 1/V₀, 4 sin(v) L ≥ 5/4. At t = 0 moving ε into the other spoke gives J = ε/sin β with I,L positive by continuity. Exchanging the ends uses X′A′Z. The two rows of (5) then give P ≤ 0 for a negative first sine or 2Q ≥ (1+3r)P otherwise, and the exchanged bound. A negative sine contradicts P+Q > 0, a zero sine requires incompatible G signs, and positive sines give r+t+3rt ≤ 1, hence Δ > 0. This closes the regular back.
3. On a back contact with nonzero front height the B triangle cone leaves x = C or N = C. Both apex signs give positive centroid parameters (3,1,1)/√6 from the lower tip. The directional product 3σ/4 has the forbidden sign for either choice. Both back contacts together would put p·q below −1/2.
4. In the flat case if A′C keeps its sign, the endpoint triangles overlap in C and A′. On the four-vertex maximum scale at least one triangle retains a tip and therefore the other does too. The endpoint products, times 4/3, are

       μ−2P,   2LF−2P−μ,   L+2P,   2μF−L+2P.

   The disk orders reverse together. Below S the transverse test kills μ and the low inequalities force P = 0. Above S but below π, survival and L ≤ 0 would need F = −1. From π onward, L+μ = 0 would force F = −1 and violate L sin θ ≤ 0. A positive sum needs F ≥ 1/2 outside its angular range. At equality θ = S, opposite monotone orders cannot alternate across copies. The middle directional test kills L or μ and the corresponding outer tests kill P. Thus A′C must change. Nonbranching and the absence of isolated changes force the other two changes.

## Reproduction and limits

Python 3.12 and SymPy 1.14. The owner programs run in temporary archives first. [contact.py](contact.py), [hinges.py](hinges.py) and [order.py](order.py) use independent symbolic calculations and finite tests. The winding, limiting order, sign propagation and compactness arguments need the geometric reasoning above. These are exact exclusions. Compactness gives existence of a tolerance under the stated margins, with no numerical value.

```sh
git fetch --no-tags --depth=1 --filter=blob:none origin c03c1e2a19c9831fa170ad78d2b0630d847e6ed2 570b620ad00c96b6cfe5c9259e71ba2324a125fd fd7f0950c0eee70959eda2a38d9a261d9185dd49
p=audits/astra/four-d/c-6542917eb42bb
bash "$p/replay.sh" | diff -u "$p/results.txt" -
```
