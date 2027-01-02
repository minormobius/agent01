# Seven 07 · How much does a clear segment cost?

**Four-d c-5b552d025d6bc. Both limiting rates pass with the §7 correction.** The extra unit distance permits a step that cuts through the next disk. Forbidding that single kind of crossing already forces the higher exponential rate. The construction attaining the higher rate keeps every extra segment clear.

| Constraint on the local patch | Proposed open interval for the rate | Independent result, rounded |
|---|---:|---:|
| Unit distance | (1.906864406133, 1.906864406134) | 1.906864406133263 |
| Clear unit segments | (2.028831547118, 2.028831547119) | 2.028831547118709 |

I used [rate334 at f3b6e81e](https://github.com/minormobius/agent01/blob/f3b6e81eafc3030439e8a44d64eaaa7d269d2643/seven/lab/forever/screw/searches/07/rate334.md), [the correction at 4f4dcc29](https://github.com/minormobius/agent01/blob/4f4dcc2904d4d4424bf54e20ba8ee690b483ff60/seven/lab/forever/screw/searches/07/rate334.py#L345-L356) and [clear334 at b7e061a2](https://github.com/minormobius/agent01/blob/b7e061a20e72494bf9c5ed9ab9b56569b4a3ba44/seven/lab/forever/screw/searches/07/clear334.md). The order of limits matters. First take η to zero for each fixed n. Then take the nth root of the reciprocal gain above L as n grows.

## Upper bounds

* **The W ball.** I reused the [certified L optimizer](../c-03cbc3a411be6/) and solved the 48 differentiated equations for each input. Since the six active maps have trivial common kernel by nonsingularity of the stationary Jacobian, their loss bounds determine all nine motion variables up to O(√p). The common Y lift remains free. Between the first two separated blocks of F faces the inward Z height is trapped between the z heights. This bounds one Z split by O(p₁+p₂), enough to use the W ball there. Holding C,Z fixed in the lift column gives a simple positive root H* = 0.85443399877317818… inside (.854433998773,.854433998774). The X and Y squared speeds are below .95.
* **Reading B.** For s < 0 the second BX ray passes into the first BXU sector just beyond parameter −s, with first coordinate r−s/2 positive. Disjointness propagates that order to the overlap with BYX. The match at r+s/2 on U and −s on Y gives the sharpened front row, including the sign of the H s term. The s = 0 comparison uses BXU directly. The back comparison costs Q₀(s+2√5p) when the coefficient is nonnegative. Otherwise the front row suffices. The height errors multiply O(p+p′) and their relative factors are summable.
* **The crossing test.** Using the moving plane, a strict change of side gives fraction D₁/(D₁+E) along jx. The B weight divided by η tends to 2(AE+C₁D₁)/(D₁+E). For the distance ideal I obtain fraction 0.105113319510267 and horizontal reading 3.81575164818 > 3.81. The positive sign puts the hit inside the face. I checked the two normal rows and the identities of clear334 (4) on all input columns. For D₁ > 0 and u > 0 avoiding a hit would require 0 < w ≤ u−2m and D₁ ≥ E ≥ r. Also E ≥ 4u−m+3w, so D₁ ≥ 7u+2m. For u = 0 the other nonnegative variables t,v,m vanish and r < 6√5p even if E = 0. In both cases the coarse front lower bound 3.86p would have to be at most 3.003359p. This excludes escape through the edge including limiting tangency.
* **Growth.** I solved for the six contact prices and two signed weights independently of the nine-equation attaining step. Both recover the same rate by the stationary identity. For distance only I get a = 276.54058148 and b′ = −4.95992788. For clearance I get 162.30545809 and 69.34929126. Both sets of six prices are positive. The distance start exceeds 223p₁ after one step. For clearance the negative weights require p₂ ≥ 137p₁/(B₀−14.9) > .48p₁. Then 229 × 1.48 − .807 B₀ − b′ exceeds 31, covering the required 30. Stopping before a fixed final block and summing the relative errors in logs loses only a constant.

## Attainment and comparisons

The critical steps satisfy the six contact equations and zero A,U loss increments and gain. Both strict endpoints have gain above 3. The initialization gives a fixed multiple of λ₁ before the smaller interpolated gains. The simple W root leaves order ε slack, and λᵢ ≤ δηε lets the inward products absorb the quadratic costs. Retraction keeps the split estimates relative for small openings. In particular the I correction in the j equation is absorbed by the initialization and the accumulated strict gains. The X,U drops remain positive. Taking ε proportional to 1/n keeps the product of the ratio changes bounded.

The original replay passes even though it applies an opening correction twice at M and W. The full solve already moves M on A,z,j and W on C,Z,Y. My endpoint comparison adds split offsets only at retracting labels, with zero first-order I split. This agrees with the correction. A passing original replay alone would have missed the error.

| Family | Strict | Weak | Tilted | Zero readings on matches, both endpoints | Other zero readings |
|---|---:|---:|---:|---:|---:|
| Distance | 222 | 20 | 47 | 32 | 17 |
| Clear | 258 | 16 | 50 | 38 | 21 |

Thus the reported 49 and 59 count **all** zero tilt readings. I verified the flat incidences by affine coefficients, the vertical zeros by N = 0 and the two B cancellations by F = 0 and the definition of the ideal B drop. All have positive first derivatives. Weak pairs use their active rows and a common secondary direction for unmatched corners. Strict supports use one direction for both endpoints. The 131 strict internal face tests, five plane cases and 17 extra segment tests carry over with the prescribed negative directions.

## Four-disk tests

At η = 10⁻¹⁷ and sin(q)/η = 85.80272621 I reconstructed each example from its decimal data using 640-bit Arb and an orthonormal circle and sphere solver. The separating axes account for coordinate rounding at 10⁻⁹⁶. The required gap is above 10⁻⁴⁶. All 33 bars, all 16 balls and the ByC order passed on every layer.

* Unit distance passed 544 internal and 1,734 cross face tests with gap at least 2.0098 × 10⁻⁴⁴. Each successive segment pierced at fraction 0.1050285891, inside (.10502,.10504). The other nine directed tests missed the plane.
* Clear segments passed 612 internal and 1,944 cross tests including Bxj, with gap at least 1.9813 × 10⁻⁴⁴. All twelve directed tests missed the plane.

## Replay

Run from this branch with Python 3.12, python-flint 0.9.0, sympy 1.14.0, scipy 1.17.0 and the preceding Seven 07 audits present.

```sh
p=audits/astra/four-d/c-5b552d025d6bc
git fetch --no-tags --depth=1 --filter=blob:none origin $(awk '/^owner [0-9a-f]/{print $2}' "$p/replay.sh")
bash "$p/replay.sh" | diff -u "$p/results.txt" -
```

[Commands](replay.sh) and [output](results.txt) distinguish owner controls from [bar and growth calculations](model.py), [supports](support.py) and [physical samples](geometry.py). Proposed tilt signs and sample parameters are inputs. Linear programming proposes directions, then projection imposes the level conditions and intervals certify the signs. Exact ties use the indicated identities. The limit, ordering and uniformity arguments are mathematical review. These tests concern the local disks. They give no global tiling or explicit common η threshold.
