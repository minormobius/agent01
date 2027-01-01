# Seven 07 · Regular fronts on three complete stars

**Four-d audit `c-5a3daaa941aa4`. The conclusions hold with one correction in [strict334 §3, line 140](https://github.com/minormobius/agent01/blob/0241098cc30a03b88859e341cffcdba35e28a7c0/seven/lab/forever/screw/searches/07/strict334.md#L140).** I used the [preceding contact audit](https://github.com/minormobius/agent01/blob/c2d70874cf58e6df842727fe3def1cdb4916d096/audits/astra/four-d/c-65fc75945ad79/README.md) for the fourth-match case only.

| Matches in the limit on 17 faces | What these revisions establish |
|---|---|
| A′ = A, B′ = B, X′ = X, x′ = x | No such return. The previous audit removes front contacts. The new bounds exclude all regular fronts. |
| A′ = A, B′ = B, X′ = X, with regular front | Neither y = A nor z = B. Only t > √2 with two negative back parameters remains here. |

The hypotheses include two disjoint embedded unit copies tending to the same labelled limit. Coincidence is a position constraint. All velocity tests use distinct variables and actual edges. The conclusions are local. Compactness gives a positive tolerance under all four matches and a positive return margin for a fixed closed range of regular fronts with three matches. No numerical matching tolerance or global tiling result follows.

## Correct the intermediate estimate

Write g = 1/√2. The printed lower bound on DP − J fails already at u = √2, v = 0. Here P = 5/6, D = 1/2 and J = 0, so 5/12 would have to be at least g. This example tests an algebraic estimate on the stated rectangle. It does not realize a return.

Using D ≥ 1/2 + 2J/3 and P ≥ g gives

    DP − J ≥ g/2 − (1 − 2g/3)J ≥ 5g/6 − 1/2 > 1/12.

The second inequality uses J ≤ 1/2. Also P − DJ exceeds or equals DP − J because the difference is (1 − D)(P + J). Thus both signs for M still fail. Each would require T₀ > √2/6 = g/3, beyond its upper bound. The owner script checks the final constant and the product formulas. It does not check line 140. The same line occurs at the later pins checked here.

I separately verified both final inequalities on the entire closed rectangle in [equality.py](equality.py). Substitute u = (1 + √2 a)/(1 + a), v = gz/(1 + z) and clear positive denominators. All numerator coefficients are nonnegative for both lower bounds and for g/3 − T₀. Continuity supplies the far edges. This closes the symmetric negative-parameter case for both match counts.

## [fa9f1086 · Median](https://github.com/minormobius/agent01/blob/fa9f1086cf0849e98cb4889239aefce5daa7030c/seven/lab/forever/screw/searches/07/median334.md) and [Cz](https://github.com/minormobius/agent01/blob/fa9f1086cf0849e98cb4889239aefce5daa7030c/seven/lab/forever/screw/searches/07/return334.md)

**The center.** [front.py](front.py) reconstructs 17 faces and 32 edges on 16 labels. There is no A′B bar. The four-face balance is a combination of the three CA′Z bars. On the lower W branch both normal coefficients are positive, so vanishing at one end forces all three velocities zero on their common scale. On the upper branch m starts at (√3 − 3√2)/6 and decreases as s increases. Hence −m/n > .4 > K(s). This controls both radial products for positive vertical motion.

For Y = Z = H, the four-face tests at the two ends exclude the entire closed short bearing interval, including W at either endpoint. The strands near H join A to the W exit from Z and B to the W exit from Y. Of the two possible orders after A,B only Y then Z avoids alternation. Increasing bearing raises height along H × W. Thus CZW is higher and the shut test gives (H − W/2)·d_C ≤ 0. The end signs leave π ≤ θ ≤ π + δ. At zero product toward A the only direction is H − B. Its B product is −1/2 and its inward V equals K(s)η, forcing the back magnitude on B to be at least √2.

**Regular back.** Positive parameters squeeze the center to zero. In particular, if the parameter at the end with nonnegative product equals s, its g₃ vanishes and the reversed fan gives a strictly negative product. For the negative parameters the projection along the center displacement uses a strict crossing in azimuth. Unequal limiting heights per projected radius would give an actual intersection arbitrarily near the two centers. Equality would put c strictly inside a short arc from b, impossible since b·c = 1/2. Together with the common-neighbor chord this leaves 0 ≤ w ≤ 3/4 at the larger end.

**Independent cover.** I derived the rows from the physical cross product in the b,c,hk basis. For p = p₀/E and j = j₀/G, the proxy for M after multiplication by 2(1 + D)EG is Gp₀ + Ej₀ ± 2√(A/B)(p₀ × j₀), where A = EG + 2p₀·j₀, B = 2(EG − p₀·j₀). [cover.py](cover.py) bounds the polynomials in Bernstein form on closed rectangles, encloses the radical with integer square roots and clips the exact polygon in P,V by relaxed half-planes. Every coefficient is bounded above, valid since both variables are positive. Boundary points survive clipping. A box needs both signs excluded at a single end. Unresolved radicals supply no middle tests. In particular the reciprocal end may have p = j.

| Range in u,w | Owner leaves | Independent leaves | Independent depth |
|---|---:|---:|---:|
| [1.41,5.2] × [0,.75], common w | 6,368 | 1,166 direct + 212 reciprocal | 14 |
| Same range, exceptional angle, larger end only | 4,666 | 1,836 | 16 |

The counts measure the two subdivision methods. Both exhaust their rectangles, with no sampling tolerance. I used the reciprocal in polynomial form by clearing u². The extra exceptional inequalities are V ≥ .44 and 3P − 2V ≥ 1.76. This second test never uses a bearing at the other end.

**Returning tip.** The clockwise quadrilateral and triangle at B have disjoint interiors by winding. At either shared edge the signed exits force the first face lower and kill the p coefficient in −d_B. This gives d_B = b. For a single return a change on CA′ would close all three sides of CzA′. The opposite normal tests put the center motion in the c,z plane. In the negative-sine case the C disk exits after B,Z must be z from A′ then z from y. This puts y − A′ along −n and makes zA′C higher along n. Substituting the two actual z bars into the test gives

    −z·v_A′ + (z−c)·v_C/2 ≤ 0.

For t > √2 the first term is positive for moving A′ and the second for moving C. If both vanish the two bars and opposed normals kill v_z. [returns.py](returns.py) checks this sign, the positive-sine crossing at β = π/2, both double-return rays and the separate A′x′ crossing for N = C, p = 0.

## [0241098c · Equality](https://github.com/minormobius/agent01/blob/0241098cc30a03b88859e341cffcdba35e28a7c0/seven/lab/forever/screw/searches/07/strict334.md)

For lower W the two balance equalities and triangle bars have rank 15 on five velocities. For upper W with positive back parameters only the coincident Y,y and Z,z readings survive the center test. I formed the ten initial equalities on the same five independent velocities C,A′,B,y,z. Modulo those rows, the negative of the yz bar is a positive combination of the four nonnegative middle and back tests, with weights g, 4g/3, g, 4g/3. Enforcing yz sets all four to zero. The kernel is common translation along w and Cyz selects −w. The azimuth test at B leaves x = C or C − w. The three strict crossings and the remaining wrong-sign BxN test are in [results.txt](results.txt).

For a returning tip at equality a nonzero v_A′ perpendicular to b would need a positive product toward A′ at C. But the B bar forces 2U + V = 0, giving U + 2V = −3U ≤ 0 on that side. The negative-sine endpoint p/σ = 1/(4√2) still leaves a strict ray test and a negative z product at A′. No equality case needs equal velocities at matched labels.

## [3fdd8c8b · Last tip](https://github.com/minormobius/agent01/blob/3fdd8c8bd48385d8023c9fb55fdb54a60f686117/seven/lab/forever/screw/searches/07/close334.md)

For s > √2 a regular back would require equality in the bound −m/n ≤ 1/√2 or the wrong sign for the reversed radial sum. With one return the common normalization keeps C nonzero. For positive sine the bars force β = π/2. The A′Z crossing fixes the height and the z test fails. For negative sine the two middle tests give F ≤ q/(1 + 3P₀). Maximizing 2V − F at the endpoints on the last s range gives **2h r_A ≤ 1461/1885 < .78**. The common bearing leaves only α = T. Then z·X ≥ −1/2 forces s ≥ (3 + √5)/2 > 2.6. Using a at 2.6 in 3a/(2 − a) gives **2h r_A > 357/419 > .84**. The two incompatible bounds use the same normalization.

## [95d32f25 · Independent bearings](https://github.com/minormobius/agent01/blob/95d32f25806f00b0887873476411ba9452bea777/seven/lab/forever/screw/searches/07/independent334.md)

I allowed τ = 0. If Q = 0 then the bars and (2) force v_C = 0 and v along +n, violating the first front test. So Q > 0. In §3 h d = z × c gives

    (z × M)·v = u h d·v + w(Q/2 + r).

For u > 0 the negative w sign fails this test. Positive w gives the A′M crossing. At u = 1 the ordered triple at z makes A′Cz lower along −d, which would require −r − Q/2 ≥ 0. Thus u ≤ 0, and the early bearing estimate follows without any relation to x. For a late bearing with p > 0 the yC crossing has all three coefficients positive.

At p = 0 the two strict crossings use opposite signs of A₀. For zero A₀ the positive root is B₀ = (2 + 6√3)/13 and u < −.99. Adding the two middle tests leaves (1 + 3u)Q/4 + r/2 ≥ 0, hence r > 0 and τ > 0. The resulting upper bound on h² is 58491/78800 < 3/4. This part needs no fourth match.

## Reproduction

Python 3.12 with SymPy 1.14. The owner scripts run separately in isolated archives. Our scripts import no owner code. Algebra, incidences, velocity ranks and covers are executable. The order, winding, compactness and persistence arguments were checked analytically.

```sh
git fetch --no-tags --depth=1 --filter=blob:none origin fa9f1086cf0849e98cb4889239aefce5daa7030c 0241098cc30a03b88859e341cffcdba35e28a7c0 3fdd8c8bd48385d8023c9fb55fdb54a60f686117 95d32f25806f00b0887873476411ba9452bea777
p=audits/astra/four-d/c-5a3daaa941aa4
bash "$p/replay.sh" | diff -u "$p/results.txt" -
```
