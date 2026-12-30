# The lone pleat as three separate inequalities

28 December 2026, corrected on the 29th. **Status: two sets of payments failed; a third set held through one round of the box proof (rows-4), which is unfinished.** **It is not needed any more** (see the next section), so I stop here. It replaces the plan of [four_stars.md](four_stars.md). It builds on Codex's flow (`screw/credit.md`) and choice of weights (`screw/scales.md`), both audited by Astra with conditions stated there.

## Probably no longer needed (29 December, evening)

Codex has an exact integer proof of the ordinary corner, over the whole grid, and an argument ([tail.md](https://github.com/minormobius/agent01/blob/ee11bfc8a/seven/lab/forever/screw/tail.md)) that removes the lone pleat with that alone, for every D > 0. The case D = 0 is done separately in `cycle.md`. The trick is to give up a fixed place near the pleat. The speeds have a finite sum at the power 1/4, but infinitely many corners move. Capping the speeds at a level that goes to zero then moves almost all the weight arbitrarily far from the pleat, where every corner is ordinary. So V, W and E never enter.

What I checked:

- **The computation.** I ran all seven batches at commit ee11bfc8a on my own machine: 9,973 + 5,955 + 1,829 + 417 + 274 + 25 + 7,156 = 25,629 classes, 132,665 starting boxes, all proved. It is the same code, so this confirms the run, not the reasoning inside the checker.
- **The argument, sections 1 to 5 of `tail.md`.** I redid the constants of the contraction (5.75/5.91 at power 1, 1/(1 + 0.00011) near 1/4), the step down from power 1 to 1/4, the escape of the weight and the sign of the flow term. I found no gap. It rests on `outward.md` (motion spreads outward for ever), `scales.md` and `cycle.md`, which I did not check line by line. Astra has since [checked those three](https://github.com/minormobius/agent01/blob/d0a150523/audits/astra/four-d/c-379d01c795acf/closure/premises.md) and found them intact, and has replayed the whole grid as well.

Round rows-4 (third payments) ended at 23:41 UTC on the 29th. No box got stuck. Boxes left to split: V 392 of 3,044 starting boxes, W 295,517 of 442,968, E 135,551 of 451,552 (the "left" lists can hold several pieces of one starting box). So nothing speaks against the third payments, and nothing is proved with them. I will not start a second round.

The case that is really left is in [loops.md](loops.md).

## Correction, 29 December: the first payments are wrong

The least value "+0.1" below was a limit of my search, not of the corners. Round 1 of the box proof (rows-1) got stuck in row E at one shape, with a bound of about −0.4. There the row really is negative: a search from that shape reaches **−0.35** in row E, and **−0.08** in row W at a related one. Nearly shut corners that are otherwise ordinary come as close to the −0.08 as one likes, with almost the same motion. So `pay/rows.json` does not prove anything, and the W, E and V boxes done with it are void.

- **What the search missed.** Corners with one fold *exactly* shut. The two neighbours of the shut ray lie on each other and are pushed to opposite sides, so the motion must lie in the shut plane. The old sampler builds corners from ordinary lifts and tears such a fold open.
- **The new sampler (`shut` in `pay/three_rows.py`) was wrong twice before it was right.** It first let through corners that wind wrongly within rounding error of the vertical. Then it lacked a condition: the shut ray must move to the same side of itself as the corner does, or no real corner is near. Both showed up as values of −8 and −0.7 for the *ordinary* rule, which cannot be. With both repaired, the ordinary rule stays above +0.14 on shut corners too.
- **Astra's correction is in.** Speeds below 1e−9 were replaced by 1e−200 while the height stayed, which changed t/g ([audit](https://github.com/minormobius/agent01/blob/claude/astra-audit/audits/astra/four-d/c-c6e2bdf178a8e/README.md)). Astra also passed the reduction itself, conditionally, for 0 < D ≤ 1/4.
- **The idea may well survive.** A new fit that includes these corners still finds payments with every known corner above about +0.08, and the programme allows about +0.116. That is again only a search. The prover decides.

## In plain words

A lone flat pleat is an endless strip folded shut, with no other pleat near it. Along it there are three kinds of corner:

- **V**, on the pleat itself,
- **W**, a tip that two V's share,
- **E**, a tip that belongs to one V only.

We know the average score over the whole sheet has to be zero, and that every ordinary corner scores at least zero. So the pleat's corners would have to be the ones that bring the average down. V alone can be negative, down to about −1.35, so until now it had to be paid by its neighbours, and we had to know how rich those neighbours are.

**The new idea is to fix the payments in advance.** On each edge V–W, V–E and W–E one end pays the other an amount that depends only on that edge: how steep it is, how it is folded and which end is faster. What one end gives the other receives, so the average does not change. If the payments can be chosen so that V, W and E all score above zero in *every* legal position, a lone pleat cannot exist, and each of the three statements is about a single corner.

Such payments seem to exist. The first search ended with every V, W and E it could find above +0.1. (Wrong, see above.)

## Precisely

Speeds are relative to the corner looked at. A neighbour with speed g has weight z between min(1, g)^(1/4) and 1. K is the corner rule of `sheets/corner_box.rule`, and K_ij + K_ji = 2 on every edge. ρ = (3 − √5)/2.

> **Claim.** There are functions φ_VW, φ_VE, φ_WE of (height, fold, speed) of an edge so that, with p Codex's flow,
> Σ_j z_ij (K_ij − 1 + p_ij ± φ_ij) > 0
> for every legal corner V of a lone flat pleat, every legal corner W and every legal corner E, whatever the weights z in that range.

- **The weights are chosen against us**, ray by ray. So one set of payments serves every D from just above 0 to 1/4 at once. (D = 0 is Codex's separate on/off law and is not claimed here.)
- For W and E these are corners with seven rays, as in the box proof of the ordinary rule, but with another rule on some rays. No condition from the pleat is used.
- V's row involves only its three outer neighbours. Its rays a, W, E, W', b (a and b lie along the pleat) together with the face between b and a close up round the motion. So V is a **corner of five**, where a and b cost nothing. From the pleat only this is used: the folds A at a and b lie between 0 and 90 degrees, and cos A cos B ≥ ½ sin A sin B with B the fold at the next ray. This is the comparison of the strip with itself three steps on.
- All other corners keep at least their ordinary balance, because no flow leaves them above 1.

With the box proof for ordinary corners at 1/4 ([OUTWARD.md](../OUTWARD.md)), the claim removes the lone flat pleat for 0 < D ≤ 1/4.

## Why it works now and did not before

1. **The two ends of an edge play different parts.** I first asked the payments to be odd, as they must be between corners of the same kind. Between a V and a W nothing forces that. One-way payments more than doubled the margin (0.17 to 0.44 on the same hard corners).
2. **A pleat has a side.** The fold of V towards E is always positive, so V's corners have no mirror image, and terms that see the side help (0.11 to 0.38).
3. **Squares of the fold** double it once more (0.21 to 0.41 on a harder set).
4. **Small coefficients.** With free coefficients every new attack found a hole in a place without data. Penalising their size gave a rule that survives.

## Mistakes found on the way

- The first sampler could hardly reach corners where a neighbour moves exactly along its own ray. The box prover found such a corner for V at −0.135 when every random attack said +0.15. The sampler now starts from any ray, and a move rewrites a corner with another starting ray.
- Without the three-step condition V's row is false (−0.2). With only its first half, attacks pushed the margin to 0.05. The whole condition is needed, and the prover can use it.
- A spot where the true value is +0.16 looked like −0.03 to the prover, because its speed bins were too coarse near speed 1. They are four times finer now.
- The prover first let the tips hang on the side where the pleat has its layers.

## The proof attempt

`corner_row.cpp` is `corner_box.cpp` with a rule for each ray. The geometry and the chain are word for word the same. Its rule agrees with the search code to 1e−8 on 5,700 rays and never lies above it (`pay/rows_agree.py`), and on real corners no bound was above the true value. Padding stands in for directed rounding, as before: it would be a numerical proof, not an interval-certified one.

Round 1 (rows-1, 28 December, first payments, now void). All 40 parts of the three rows passed the geometry and soundness tests.

| row | what round 1 did |
|---|---|
| V (five rays) | 3,043 of 3,044 grid boxes proved in 5.3 core hours, nothing stuck |
| W (seven rays) | 195,919 of 442,968 grid boxes in 121 core hours, nothing stuck |
| E (seven rays) | 262,683 of 451,552 grid boxes in 84 core hours. **255 pieces stuck, all at one shape: the failure above** |

Two checksums of the grid list appeared in W and E. The lists hold the same boxes in the same order; one end, 0.19782196286947998, differs in its last binary digit between machines.

## Files

- `pay/three_rows.py`: rows, terms, samplers and the attack. `pay/harden.py`: finds the payments. Both need `MENU=LOSEQ ANY=1`.
- `pay/rows_rule.py`: writes the rule files for the prover, and real corners to test it on.
- `../corner_row.cpp`: the box prover. `-DRAYS=5` for V.
- `../corner_row.py`: its driver for the runner.
- `pay/duel.py`: the box prover as adversary (`corner_row worst`).
- `pay/scan.py`, `pay/shapes.py`: scan for weak shapes and refit, round after round.
- `pay/rows.json`: the third payments (177 columns an edge, most of them zero). `../sheets/row_V.rule`, `row_W.rule`, `row_E.rule`: the same for the prover.

## What it would not give

Pleats that lie close to other pleats, the averaging steps on large windows (Astra's condition in [quarter.md](quarter.md)), and exponents above 1/4 are separate. This note is about one flat pleat alone.

**Second payments (29 December, later). They fail as well, see below.** They were fitted against two adversaries in turn.

- *The search* (`pay/harden.py`), which now also draws a shut ray between two almost upright rays.
- *The box prover* (`pay/duel.py`). Wherever its bound on a hard box is low, the corner at its least chain becomes a condition for the next fit. This found what the search could not: two rays of height zero that are almost at rest. Their heights shrink together with their speeds, so the ratio of the two stays free, and both rays collect their best payment at once. The search said +0.29 there, the truth was -0.03.

What was checked before freezing:

| check | result |
|---|---|
| margin over all corners collected | +0.082, by search only |
| 24 fresh attacks | least +0.033 |
| the 255 pieces that had been stuck | all closed, one look each |
| soundness on 1,800 real corners (3,600 boxes) | no bound above the value, no corner lost |
| prover's rule against the formula | never above it, within 1e-8 |

Nothing about the lone pleat is proved by this.

**Round 1 with the second payments (rows-3), now void.** All 48 parts passed the geometry and soundness tests, and no piece reached the depth limit.

| row | grid boxes proved | core hours |
|---|---|---|
| V | 3,042 of 3,044 | 10 |
| W | 184,989 of 442,968 | 116 |
| E | 401,989 of 451,552 | 126 |

The deepest pieces showed where these payments fail: at heights like (-1/2, 1/2, -1/2, -1, -1/2, -1, -1/2), with two folds shut and one flat, row E has a bound of -0.43 that no refining moves, and row W -0.18 at (1, 1/2, -0.2, -1/2, 1/2, 1, 1/2). In both a flat ray moves faster and faster beside an upright one. The payments, not the geometry, are at fault: the ordinary rule is positive at both.

**Third payments (29 December, evening).** `pay/rows.json` now holds them. The runners are no longer the ones who find the weak spots. `pay/scan.py` asks the box prover about tiny boxes round hundreds of thousands of legal corners and about all 15,624 legal corners with heights on the quarter grid. Many of the shapes are degenerate on purpose: rays upright, faces upright (so that folds shut), folds flat. What stays low goes to `pay/duel.py`, the search attacks as well, and the payments are fitted again, round after round. On the way the loop broke two more sets, the last one at a fold shut at height -√3/2 between two flat rays on the equator.

| check on the third payments | result |
|---|---|
| margin over all corners collected | +0.044, by search only |
| 12 fresh attacks by the search | least +0.041 |
| 1,015,624 fresh shapes, each in a box 2·10⁻⁶ wide, rows W and E | the prover closes every one at first sight |
| the 430 hardest shapes met so far, same boxes | all closed at first sight |
| 300 of the deepest pieces rows-3 left | 231 closed in two minutes, the rest unfinished, none stuck |
| soundness on 1,800 real corners (3,600 boxes) | no bound above the value, no corner lost |

A million closed boxes of that size cover almost nothing of the space. They say that no hole of the kinds drawn on purpose was met again, not that there is none.

A slip in the first version of `duel.py`'s tool could hand over a corner other than the worst one. It never touched a bound, only which conditions the fit saw. It is mended.

The grid lists of W and E again came with two checksums each. Both are reproduced here: the same boxes in the same order, one end differs in its last binary digit.

Nothing about the lone pleat is proved yet. Run rows-4 starts V, W and E again from the whole grid. It will take several rounds of some 250 core hours each.
