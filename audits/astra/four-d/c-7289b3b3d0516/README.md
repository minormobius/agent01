# Seven 07 · Which contacts a 334 return would require

Four-d `c-7289b3b3d0516` · [regular334](https://github.com/minormobius/agent01/blob/488feca4ab035a4e12e47b4a279b1f82f8038c43/seven/lab/forever/screw/searches/07/regular334.md) · [back334](https://github.com/minormobius/agent01/blob/d31c5391429e2e618bba24a53dfb266453742677/seven/lab/forever/screw/searches/07/back334.md) · [both334](https://github.com/minormobius/agent01/blob/f936f5f05bf31a22260f25e698f1e00af14db4e5/seven/lab/forever/screw/searches/07/both334.md) · [side334](https://github.com/minormobius/agent01/blob/f936f5f05bf31a22260f25e698f1e00af14db4e5/seven/lab/forever/screw/searches/07/side334.md)

**Pass for the two disjoint embedded copies in [lift §4](https://github.com/minormobius/agent01/blob/488feca4ab035a4e12e47b4a279b1f82f8038c43/seven/lab/forever/screw/searches/07/lift.md#4-a-finite-exclusion-for-approximate-returns), with no hinge clearance.** A common limit requires X = C or a front side contact. The two front side contacts cannot occur together, even if X = C. With X ≠ C, exactly one side contact remains and it forces x = X or y = A or z = B.

Consequently any fixed positive lower bound on all four distances |X−C|, |x−X|, |y−A| and |z−B| gives a uniform positive exclusion tolerance. Otherwise translate a center to zero, keep the finite incidence pattern fixed and pass to a convergent subsequence. Unit edges bound the coordinates, the four lower bounds persist, and the contact alternatives contradict them. This gives no numerical tolerance. It leaves contact cases open and does not force a return.

## Which vertices are shared

[lifts.py](lifts.py) builds the four complete stars by gluing consecutive edges and their two incident tips. It gives 20 vertices, 41 edges and 22 triangles. The following are actual occurrences in the two readings of the same path. The last column lists the two edges used at the back return.

| Reading | First AB | CA at central C | CB at central C | Edges toward the B position |
|---|---|---|---|---|
| Original | A₀B₀ | C₀A₁ | C₀B₀ | A₁B₁ and y₀B₀ |
| Exchanged | B₀A₀ | C₀B₀ | C₀A₁ | B₀A₀ and z₀A₁ |

The exchanged reading reverses the links and spatial handedness together. All 17 tested crossing pairs in each reading use an actual edge and an actual face with disjoint vertex sets. The script also checks the short face chains. Only positions transfer between lifts. For the bar signs divide the exact difference of squared lengths by the sum of the two displacement norms on that edge. Strict products of the same sign toward one another are impossible even if one limiting weight is zero.

I used the [previous 334 check](../c-9068e35af41fa/) for the open-fan inequalities and [the local change rules](../c-c06cc1e2dac47/) for the shut cases. With an open front flank at both ends, a change on a rim edge requires both remaining edges of the back triangle to shut. This is excluded. At C the front four have open interior hinges when the front threes are regular, since A·Y = B·Z ≤ 0 in the C frame and |Y−Z| ≥ 1. The same rules exclude isolated changes in the later contact cases.

## 488feca4 · Regular threes

* For negative back parameters the two-edge argument still has BC and CA′. If the zero axial product used in the boundary test occurs at B, transfer the resulting **angle** restriction to the central chart. The other endpoint test then uses A′ on CA′. No BA′ bar is required.
* For positive back parameters, the two rim comparisons at the chosen AB end imply u ≤ s, including equality if that hinge shuts. If both back angles match the front ones, the opposed end normals force equality and the reversed middle normal gives η ≤ 0. Zero would kill both in-plane components. The median inequalities therefore squeeze to equality. The identity (s−√3 n)² = (2−√3 m)(1+√3 m) and uv = 2 give s = t = u = v = √2.
* In the rotated frame the zero axial direction at one first-edge endpoint is −w. I obtain the same three horizontal constraints at either end. A strict azimuth overrun of c would force the arc to contain c. Otherwise one can use the higher ray from the lower center and the lower ray from the upper center. The crossing radius tends to zero as the centers approach, while both available ray lengths stay positive. The first arc has interior J-product above 1/2, so l ≤ g. In the negative branch the squared excess over Cauchy's bound is (m−1)(2m+1)/2, forcing m = −1/2. In the positive branch the second projected step advances by less than π/2. Passing c strictly would require an interior point of height 1/2 where all have greater height. Stopping at or before c with φ < ψ gives p > 0 and q ≥ 1/2, forcing the inconsistent l = 0, m = 1/2. Thus φ = ψ. These alternatives give x = C−w or x = C.
* [frame.py](frame.py) solves the three ray intersections. In units g/2 the positive triples for yz against CWY, NB against CA′Z, and yN against BCY are (3,1,1), (1,2,1) and (3,1,1). The first fixes y−Y along −n. For x = C−w the sphere constraints force N = C and the monotone three-face order gives N−C along −n. For x = C the two sphere candidates give the third crossing or four signed tests proportional to (−μ,μ,−λ,λ), forcing zero motion. Each solve uses its own tip separation. Invertibility and strict interior coefficients make it stable.
* With both back tips returned, the regular front quadrilateral closed by the back face and the triangle at the repeated spoke lie in a common hemisphere. The weak direction has to satisfy both sets of edge normals, so their senses agree. The triangle gives strict negative AB products at both ends, impossible.

## d31c5391 · One back return

With y = A the triangle and quadrilateral at B cannot overlap in their common chart. Their sectors give T ≤ α ≤ 2π−δ. The AB bar supplies a nonnegative axial product at A. The middle test forces U > 0 since 1+cos T+cos S is at least 1/3. Equality α = T would set g₁ to zero and force all three products to vanish. The opposite comparison excludes T < α ≤ π.

The two B spokes in the table are essential. If cos β > 0, the projection onto C,z has strictly positive coefficients ((1−cos β)/2, cos β). The nonzero normal component determines which spoke pierces the opposite face. The first A comparison then gives π/2 ≤ β ≤ S, allowing the shut equality separately.

For separation along +n, the yC intersection with ABX has positive first two coefficients. After multiplying by h/sin β they are bounded below by 3/8 and 1/2 respectively. At β = π/2 the third coefficient vanishes. The X and x determinants have opposite signs and the same two other rays are used in both solves, so one actual third coefficient is nonnegative. If both are zero, hitting the actual AB segment still violates embeddedness. For −n the AZ edge pierces yCz whenever β < S. Thus β = S.

For s > √2 the individual Z × W test is decisive. After the axial bound V₀ ≥ −L/2 the contradiction has the positive factor

    s²−1−s q ≥ (s−√2)(s+1/√2).

At s = √2 set ρ = tan((2π−α)/2) ≥ 1/√2. I find (1+ρ²)(x·Z+1/2) = 1−√2 ρ. The chord condition forces equality, so M = x+Z = C. On the star actually adjacent to C the three hinges of CAz would then all be shut.

## f936f5f0 · Joint and single front contacts

**Exit order.** In physical axes perpendicular to the first AB, label the two X exits by the other end of their strand. A positive transverse separation gives the pair x,C in increasing angle. The remaining exits must occur in order C,x to avoid alternation. A negative separation requires the reverse. Changing the projection pole reverses a chart orientation but preserves the alternation test. In each disk the starting vertical difference is asymptotic to its own signed separation, and compensating the horizontal offset on the two graphs costs little-oh of that separation. Thus the opposite normals from the three-face chain at X force incompatible orders if all three bearings differ. X = x would shut three sides of ABX.

**Joint case.** At C, two regular loops of matching sense sharing a directed edge would wind twice. Two back contacts would give four consecutive shut hinges. With just y = A, the isolated BC change is forbidden. Y must be above y toward W, since the lower tip cannot send an edge toward the tetrahedral apex without crossing. For X = C the height order then forces CW through BYX. For x = C the signed volumes at C and B are h times the height of W and minus h times the height of N above ABC. The BC bar selects exactly the two choices with N and W on the same side. They coincide in the limit and yN pierces BCY.

**Single case.** [angles.py](angles.py) solves the projections and crossings. At T = π/2 the YB solve loses a strict coefficient, but the YX solve gives (2/5,1/2,3/5). Hence the separation has the positive sign and the disk gives 0 ≤ α ≤ T. If α < T, the opposed comparisons kill the transverse coefficient at B even at α = 0. The regular back makes its remaining axial sign strict. At C the two convex loops have disjoint interiors. A shared segment from A has to follow oppositely traversed edges of equal length. The A ray and the entire segment to B have strictly positive B-product, so only z = Z can remain.

This gives v = T and 1 ≤ t ≤ √2. The A bound gives α ≤ T/2, whereas at B both projected steps decrease by less than π/2, forcing α ≥ S/2 without a wrap. At equality the x,y coordinates on the meridian are (1/2,h) and (0,1). The two dot equations would put N at (1−h,1/2), strictly inside the unit circle. For the separate x = X branch, the strict crossing excludes t > 2 only. At t = 2 one projection weight vanishes. When y = A the positive tetrahedral choice still crosses, leaving N = P(T−δ).

## Reproduction

I used Python 3.12 and SymPy 1.14. The owner replays run in temporary archives. The independent checks use exact algebra and incidence tests with no numerical tolerance. The order, winding, limit and compactness arguments are analytic. See [results.txt](results.txt).

```sh
git fetch --no-tags --depth=1 --filter=blob:none origin 488feca4ab035a4e12e47b4a279b1f82f8038c43 d31c5391429e2e618bba24a53dfb266453742677 f936f5f05bf31a22260f25e698f1e00af14db4e5
p=audits/astra/four-d/c-7289b3b3d0516
bash "$p/replay.sh" | diff -u "$p/results.txt" -
```
