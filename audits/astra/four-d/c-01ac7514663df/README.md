# Seven 07 · Middle and paired contacts on three stars

**Pass for four-d `c-01ac7514663df`.** Under the stated limiting matches the 17 faces of B,C,A′ exclude X = C, the joint front contact, both BC tips at A, and the mixed contact Y = A with z = B. Exchange gives the corresponding exclusions at the other end. These steps leave a single front contact with a regular back for separate review.

I kept primed vertices distinct throughout. The inputs include the earlier [hinge and regular-back checks](../c-6542917eb42bb/) and [three-star contact and flat signs](../c-0cfa01dc21bf3/). The disk arguments compare actual faces over a fixed interior cut. Passing between two cuts on the same limiting triangle uses convexity of the common projected interior and disjointness. Only positions, incidences and the indicated orders enter. Separate lifts need no matched speeds.

## [a76edc73 · X = C](https://github.com/minormobius/agent01/blob/a76edc735b20f6c20f2c7c7659f1a3b76889161a/seven/lab/forever/screw/searches/07/middle334.md)

**CWY.** On the common B,C,Y scale the BY tip test retains C and the strict BC product retains B. Y is horizontal. Its CWY normal has horizontal part −D(a+b)/2 with D positive. Eliminating the three bars gives (a+b)·V_Y = 2R−3Q−P. The horizontal B cone gives Q ≤ R/2, including the two exceptional bearings by the apex tests. Hence P ≥ R/2 > 0. The signs use CWY at Y, even if W has a different speed.

**Cuts.** For x′ = C the regular apex M sends either zM through CA′Z or A′M through Cyz, according to which tip is lower toward M. For N = C, Nx forces N above C and NB then pierces CZW. Otherwise the AB exits toward N then x′ force G₀¹ below G₃² along k. At CA the other exits reverse. I enumerated all 8! orders of the F heights, imposing the two matched F₂,F₃ inequalities and the Cz and CA chord constraints. The projection onto F₀¹,F₁¹,F₂¹,F₃² has just two possibilities in increasing m order, with the superscript omitted here only for the three faces in copy 1.

    F₁ F₂ F₃² F₀      or      F₂ F₁ F₃² F₀

Both give the required sandwich. The test allows either order of F₁ and F₂. Additional monotonicity only restricts it further.

**Crease.** If (a+p)·v were positive then the point a fraction λ along A′₁Z₁ would be inside the projected F₃². Indeed λ/D diverges and λη/D tends to zero with the paper's choice, giving clearance along the edge while controlling the error transverse to it. Both bounding graphs agree on the crease, forcing a forbidden intersection there by continuity. In fact the resulting unit v is in the nonnegative span of the unit rays −a and p−a. Their a products are −1 and −1/2, so **a·v ≤ −1/2**. With P positive, κ and τ both vanish. The remaining system for U and μ has a nonzero minor h s, so no residual motion can realize the maximum scale.

**Regular back.** The two initial projection exclusions need only XA, CA′ and X′B′, CB respectively. The [two-end test](../c-6542917eb42bb/) then supplies the strict sign of the normalized X−C, s,u > 0 and Δ > 0. For J > 0 the projected b coefficient at λ = t/J is Δ/J and the normal coefficient is strictly positive. Increasing λ a little gives the crossing CA′Z against XBY. For J < 0 the three parameters toward XBA are (t,−J,Δ)/(hs). At zero the shared XB numerator and opposite denominators force a hit on one of XBA and XBY. The face XAZ is absent and unnecessary.

## [c6ac0349 · Y = A and Z = B](https://github.com/minormobius/agent01/blob/c6ac03499f638f71a821c9893b7aa5ab1281f377/seven/lab/forever/screw/searches/07/double334.md)

The central link alone selects exactly one back return by winding and the four-fold obstruction. Take y = A. The two full stars B,C plus A′ZX′ give 13 faces. YW puts Y above y. The C triangle and the directional inequality select d_C = B−C. At Cz the transverse product is 3/4, so at least one copy puts y above A′ along k. Only that copy is needed for CA′Z < CBy < CYB.

* X = C and x = C fail by the CW and yN crossings. At N = C the increasing BNy, ByC, BCY stack puts ByC **lower along its own −k normal**. Both By ends give nonpositive products. A disappearing C would force a rank-four homogeneous system on the four horizontal endpoint components. The retained C product is 3/2, a contradiction.
* The C exits in the order Z,y,Y require the others in order Y,y,Z. With the negative triangle sense at B this gives θ = α+δ without wrap and θ ≤ T′. For α < T the double exit forces the opposite directional sign at BX. Equality of the normal test would put d_B = −l with θ = π and e·d_B = 1/2, forbidden by BC. Thus T ≤ α.
* In the range T < π−δ the three B,C,Y bars give r = 2τ and f·V_Y = −3τ/(2h). The two normal bounds give 0 ≤ height ≤ 9Hτ, forcing τ > 0. Thus −cot T ≥ 1/(6hH) and cos T ≤ −1/√19. The remaining range to π obeys the cosine bound directly. Hence δ ≤ T′−T < 3π/2. **The chord is at least one** without matching x and x′. No equality example follows.

## [1de06732 · Y = y = A](https://github.com/minormobius/agent01/blob/1de067324d41befc44d883fefa7132d62a6ddf39/seven/lab/forever/screw/searches/07/tips334.md)

I inverted the three A′ unit normal columns on the five-face strip. In units √3/(12t), the rows giving the C and C+Z products from the three tests are

    (−t²−4,       −3t²,       2(t²−2))
    (−3(t²+4),    −3(t²−2),  −6).

For a negative turn at C the CA′ bar needs the first product nonnegative. Below t² = 2 this already fails. At equality only the third test can remain and the second product is strictly negative, as it is above the threshold. At Z the 3 to 1 combination of its two oriented normals gives 2H(C+Z). The C cone and actual three bars now exclude that negative A′ product, including the zero-rate cases. Thus the turn is positive. The five-face step uses no y match.

A BC change would force changes on By and Cy, shutting all three sides of CBy. The disk and apex orders put y above Y and select σ positive, θ = α−δ and d_B = −B. For z = B the four heights put BY, By, A′z in that order. The far exits y,Y,z disagree with the required z,y,Y. For z = C−B, horizontality and the radial crossing fix S = T = π−δ. For α < T the cotangent tests and M products contradict its unit chord. At equality the final five bar weights are (1,1,−1,−1,1) on A′C,Cy,A′z,zy,yB in path order. They equate the B products of A′ and B even without an A′B edge. Opposite signs kill both motions and the CA′ bar kills C. As a check, without the additional Cz bar two modes remain. Including it leaves only vertical motion at y, killed by the coefficients −1 and 7/9.

## [272ce91e · Y = A and z = B](https://github.com/minormobius/agent01/blob/272ce91eab19041e0640612720ef12c07977f230/seven/lab/forever/screw/searches/07/mixed334.md)

On eleven faces, the A′ link and five-face strip give T ≤ α and ψ = α+δ modulo a full turn, with α+δ ≤ 2π. At C the ordered Z,W exits force the B leg before z, so CYB is below CzA′. No complete C star is used here. At AB, M = C would make x′ the lower apex and require A′zM below CYB by the M,C corner comparison. The two joins would alternate. Otherwise the far exits reverse, giving T+δ ≤ ψ ≤ v. The chord is at least one for v−T ≤ 2π−δ. Above that value its shorter arc contains C strictly, so both subchords are shorter. If a tip is C the bound is immediate.

Adding CBy and Cyz gives exactly the exchanged 13-face double-contact patch. It handles Z = B as well. With all 17 faces the match X = X′ requires X = C and the earlier contact exclusion applies.

## Replay

Python 3.12 and SymPy 1.14. [cuts.py](cuts.py), [middle.py](middle.py) and [sides.py](sides.py) are independent of the owner programs, which run first in temporary archives. See [results.txt](results.txt). The exact algebra and finite enumerations supplement the geometric arguments about disjointness, winding and limits. Compactness gives qualitative tolerances only.

```sh
git fetch --no-tags --depth=1 --filter=blob:none origin a76edc735b20f6c20f2c7c7659f1a3b76889161a c6ac03499f638f71a821c9893b7aa5ab1281f377 1de067324d41befc44d883fefa7132d62a6ddf39 272ce91eab19041e0640612720ef12c07977f230
p=audits/astra/four-d/c-01ac7514663df
bash "$p/replay.sh" | diff -u "$p/results.txt" -
```
