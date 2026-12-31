# Slow surfaces bend, and still nothing moves outwards on them

30 December 2026. Follows [pressure](../pressure/README.md) and [lattice.md](../pressure/lattice.md). Mostly experiments. Not yet read by anyone else. Section 4 rewritten later the same day, after the long runs.

A *slow* surface is one that grows at most like a power of the distance, such as any repeating surface. The open question: can layers of an endless sheet pile up on one, by peeling away or spiralling in? For that, corners of the unrolled surface must be able to move outwards without stretching an edge.

**Where this stands.**

1. Slow surfaces are not rigid specimens on lattices. They come in continuous families. (Numerical.)
2. On all 845 tested after a bend, every corner is blocked within three steps. An attack that bends them on purpose does not weaken this. (Numerical certificates.)
3. A slow surface is compact in an exact sense: a random walk on it never spreads faster than the square root of time. (Proved, short.)
4. Compactness alone does not forbid outward motion. What might is a law that counts every corner equally. A computer contest finds none with 94 terms that look three steps far. Four steps are undecided. If neighbours' speeds may differ by at most a factor of 10, the same terms at four steps do seem to give a law, at three steps hardly (section 5). (Numerical; open.)
5. Separately: one payment rule seems to exclude every power from 0.15 to 0.25. A box proof was tried and stopped: it is far too expensive. (Numerical only, not proved.)

## 1. Families

A SAT solver gives surfaces on the face-centred cubic lattice with 12 or 24 corners a period, seven triangles at every corner, no two corners at one point. In samples of 6,036 and 351 such surfaces (many of them the same up to symmetry) **every one can bend** to first order if its period may change too, with 2 to 6 free parameters besides the rigid motions. Following the bends with all edges kept at 1 (to 10⁻¹²) works. After leaving the lattice nearly always 1 to 3 parameters remain (none in 17 of 95 surfaces with 24 corners). Some edge angles change by about 80 degrees before parts collide.

By plain counting this is a surprise: 12 corners have 36 coordinates and 3 parameters of the period, for 42 edges.

These bends do not help the layers. They stretch the period, so they move some corners in and others out.

## 2. Every corner is blocked

For each corner of a bent surface, unroll the surface to n steps and look for a certificate that the corner stands still in every outward motion, as in [directions.py](../pressure/directions.py).

| Surfaces | Corners tested | Blocked in 1 or 2 steps | in 3 steps | not blocked |
| --- | --- | --- | --- | --- |
| 833 after a random bend, 12 or 24 corners a period | 11,136 | 11,112 | 24 | 0 |
| 12 bent far, saved in [bent.json](bent.json) | 204 | 204 | 0 | 0 |

I did not record how far each of the 833 moved. The 12 saved ones are measured: the cosine of some angle between edges changes by 0.25 to 1.3.

**Attack.** Give each corner a strength: the least total error in edge lengths of a motion that moves it outwards at speed 1 (summed over its faces). Then bend to make it small.

- *Two steps.* The block can be bent away at half the corners of a surface. The third step restores it, to about 0.3.
- *Three steps.* On 410 surfaces and about 3,300 bends the weakest corner stayed at 0.144, its value on the lattice.

These surfaces all descend from one lattice. So this is strong evidence for them and weaker evidence for slow surfaces in general.

**The same in ordinary finite sheets (added later the same day).** The session cool-keller-k5vx7i has a [solver](https://github.com/minormobius/agent01/blob/d9c870f0efcde829cb5f529db47ab9f0c4c57f49/seven/roll/README.md) that rolls a full seven-layer sheet in under a minute. I rolled four, seeds 3 to 6, and checked two of them with our own [verify.py](../../verify.py): unit edges, no crossing. `typical.py` asks of each corner whether it could move outwards:

| Sheet | not blocked at 1 step | at 2 steps | at 3 steps |
| --- | --- | --- | --- |
| four rolled, seven layers | 923 of 1,200 | 21 of 1,200 | 1 of 928 |
| our two grown ones, seven layers | 474 of 600 | 4 of 600 | 0 of 464 |
| built to move, no crossing ([side_6](../../sheets/side_6.json), [6b](../../sheets/side_6b.json), [6c](../../sheets/side_6c.json)) | 900 of 900 | 696 of 696 | 255 of 255 |

(Correction: the last row first showed `outward_5` and `outward_6`. They can move at every corner too, but those sheets cross themselves. The three `side` sheets do not.)

So being blocked is what is normal, and not special to slow surfaces. A second layer can follow an ordinary sheet closely almost nowhere, unless its gap at a corner is far smaller than at the corners up to three steps away. An endless sheet in a bounded part of space has layers that do follow each other closely. If their gaps are comparable, those layers must be of the rare kind that is built to move. Growing sheets at random does not find that kind, which fits what cool-keller sees: random rolling jams at the eighth layer.

## 3. The walk law

Let S be a surface with seven triangles at every corner and finite parts A with |∂A|/|A| → 0. Take a corner o at random in A and walk n random edges from it to xₙ. Let m(y) be the mean of the seven edge vectors at y, and P the step of the walk.

> **Proposition.** In the limit  mean |xₙ − o|² = n − 2 ⟨m, qₙ(P) m⟩  with  qₙ(P) = Σ_{k=1}^{n−1} (n − k) Pᵏ⁻¹ ≥ 0.  So it is at most n.

*Proof.* The steps Δ₁, …, Δₙ have length 1. For i < j, Δᵢ · Δⱼ has the mean of Δ₁ · g(x₁) with g = Pᵏ⁻¹m, k = j − i. Summed over all directed edges (a, b), (b − a) · g(b) is −7 Σ_b m(b) · g(b), by reading each edge from b. So the mean is −⟨m, Pᵏ⁻¹m⟩. Everything is bounded, so edges that leave A cost at most a constant times |∂A|. On an eigenvalue λ of P in [−1, 1) the sum qₙ is (n(1 − λ) − (1 − λⁿ))/(1 − λ)², which is ≥ 0. At λ = 1 it is n(n − 1)/2. ∎

The bound is Keith Ball's Markov type 2 inequality for Euclidean space. On the saved bent surfaces the mean excess over n is −0.19 to −0.40 at two steps and −0.51 to −1.13 at four.

**It looked like the answer.** The five saved sheets that can move and do not cross themselves (`side_5` to `side_6c`) all have a *positive* excess at their centre from three steps on, 0.36 to 0.51 at four steps, and it grows with every further step. (Of the six `outward` sheets, which do cross, one is below zero up to four steps.) If every movable patch spread like that, slow surfaces would be finished.

**It is not.** A search for compact movable patches ([outward.py](../../outward.py) with the walk as its goal) reaches an excess of −0.70 at three steps, −1.38 at four and −0.20 at five, if parts may cross. With crossing forbidden, attacks of a minute still reach −0.59 at three steps and −0.27 at four. The price is always the same: speeds that grow outwards by factors of 10⁴ and more in three steps.

## 4. Counting every corner equally

On a slow surface such growth cannot be typical. An edge to a faster corner is an edge to a slower one from the other side. So any term J(a, b) that is bounded and changes sign when a and b change places has mean zero, provided V is single-valued on S, or is multiplied by a constant round each loop. If some sum of such terms is above a fixed η > 0 at every corner of everything that moves, then

    η |A| ≤ C |∂A|   for every part A on which all corners move,

and slow surfaces are out, without any assumption on how fast the speeds grow. This is the pressure law at power s = 0. The known law stops at s ≈ 0.26 for its own payments, and older searches with one corner at a time found no rule near 0 ([OUTWARD.md](../../OUTWARD.md)).

**Duel.** A linear programme picks the best rule for all patches seen so far. Attackers bend patches to break it. The terms now compare corners one, two and three steps apart: speeds, directions, distances, folds, and functions of a whole star "there minus here". I checked on three two-sided repeating surfaces that all 94 have mean zero to 10⁻¹⁶, for random velocities that also grow by a factor each period.

**At three steps there is no such law, crossing or not.**

| Contest | Margin, coefficients up to 30 | Reading |
| --- | --- | --- |
| parts may cross, 3 steps | 658 → 4.4 → 0.36 → 0.004, 316 rounds | no rule |
| **no crossing, 3 steps, first run** | 92 → 0.75 → 0.057 → 0.008, 146 rounds, one hour | **no rule** |
| **no crossing, 3 steps, second run** | 86 → 0.69 → 0.021 → 0.007, 144 rounds, one hour | **no rule** |
| parts may cross, 4 steps, two runs of 5 hours | 26 and 14 after about 135 rounds, still falling | undecided |
| no crossing, 4 steps, two runs of 5 hours | 362 → 76 (round 159) → 20, and 362 → 64 (round 164) → 26 | undecided, attack too weak |
| the same, continued 5 hours with a stronger attack | 20 → 4.6 and 26 → 6.0, still falling | probably no rule |
| the same two, 5 hours more | 4.6 → 2.3 and 6.0 → 3.5, still falling | stopped here, probably no rule |
| fresh, stronger attack, two runs of 5 hours | 362 → 12 and 362 → 15 after 123 rounds, still falling | the same |

The two runs without crossing started apart and ended alike. (A further contest was void: all its attackers ended at one place.) What rules a law out is a *balanced mixture*: patches with weights such that every one of the 94 terms averages to zero. [balance_3.npz](balance_3.npz) holds one of 76 patches. `python3 balance.py` checks it apart from the search: unit edges to 10⁻¹³, every face moves to its own side, no crossing in any patch, and all 94 means together come to 0.0034, where the terms themselves are of size 0.4. So a law with coefficients up to 1 has a margin of at most 0.0034. All patches of that run together bring it down to 0.00016.

**Four steps look different, but not yet for a good reason.** At round 146 the three-step margin was 0.008, the four-step one about 80. The rule of the first run was also positive on all 12,000 saved rows of the second, and one rule covers both sets with margin 20. That would be a sign of a law if the attack were strong. It was not: the attackers' patches had closed up to 10⁻⁵ and 10⁻⁸ between parts, and there almost every move was refused. With moves that first win the clearance back, the two hardest patches went from 17.4 to 11.8 and from 20.3 to 14.2 in 85 seconds, still falling. A full round of attacks took the first run's rule from 20 to −12. So that rule is broken, and the margin of 20 was no sign of a law. With that attack the margins fell further in all four runs, without levelling off. One rule for all their patches together has margin 4.3. None of the 1,935 kept patches crosses itself. I expect that there is no such law at four steps either, but this is not shown yet.

The "no" at three steps is a numerical statement about these 94 terms. More terms, or more steps, could still give a law.

**What the mixtures look like.** They live on cliffs. In half of the kept patches some edge joins corners whose speeds differ by a factor of 10⁵ or more. Even the calmest has a factor of 50.

**Are cliffs needed to move at all? Not for three steps.** Making the steepest jump along an edge as small as possible, without crossing, ends at a factor of 1 for two and for three steps: all corners move at one speed. That turns out to be plain sliding in one direction. It is possible exactly when the patch is a *terrain*, met at most once by every line in that direction. An endless terrain would be an endless sheet, but there is none: [terrain.md](terrain.md) has a short proof, audited by Astra, and at most six layers are possible. For four steps the search did not reach a terrain. The gentlest patch found there has speeds that differ by a factor of 2.0 along the steepest edge, still falling slowly after ten minutes.

**Why this matters beyond slow surfaces.** An endless sheet in a bounded part of space gives a law of random patches, with a power D < 1/4 ([Paper 11](https://proofs.mino.mobi/seven/papers/p11/paper)). For it the same terms, weighted by min(1, ratio)^D, average to zero. So a rule at a power excludes that power as D. The session sleepy-pascal-x7zwpx found, numerically, [one rule with one corner's star](https://github.com/minormobius/agent01/blob/9a81790ec87988435d1afeb2eab87c0e7cdb6079/seven/lab/forever/screw/searches/08/rule.md) for every power from 0.10 to 1/4, and none at 0.075. Rules with more steps at every power down to zero would exclude them all. At zero itself, neighbours infinitely faster or slower need care.

**What it means if no rule exists.** For a finite list of terms the linear programme then gives a mixture of patches in balance: seen from a random corner, no term prefers either side. If that stayed so for all terms and any number of steps, without crossing, the mixtures would point to a random endless sheet that moves outwards and looks the same on average from every corner. So both answers would be progress.

**Even a rule would leave gaps.** Corners that are blocked while their neighbours move need their own argument. So do layers whose order changes round loops in a way that is not one factor per loop.

## 5. How gentle can a motion be?

The balanced mixtures use neighbours with speeds 10⁵ apart. A repeating surface does not have that freedom. Suppose every corner of it moves, and the motion repeats with the surface, or is multiplied by a constant with each period. Then only finitely many speed ratios occur along edges, and there is a largest one, K. So:

> Let K(n) be the least possible steepest ratio along an edge, over all patches of n steps that move outwards and do not cross. If K(n) grows without bound, no repeating surface has such a motion.

This needs no law and no averages. What I know is K(n) = 1 for n ≤ 3, reached by sliding. Sliding ends at six layers at the latest. Motions with one speed but different directions are not excluded by that. [gentle.py](../../gentle.py) looked at four, five and six steps:

| Steps | Least steepest ratio found | Searches | State |
| --- | --- | --- | --- |
| up to 3 | 1 | | sliding |
| 4 | 1.87 | 16 | all ended, between 1.87 and 2.28 |
| 5 | 3.10 | 24 | all ended, between 3.10 and 4.18 |
| 6 | 9.40 | 3 | cut off after 5 hours, still falling slowly |

**So it grows, as far as I can see.** These are upper bounds. A search ends where no small move helps, and it ends in many different places, so a gentler patch may exist. All starts were cut from the same few large sheets. The three best patches are saved (`gentle_4.npz`, `gentle_5.npz`, `gentle_6.npz`; check them with `gentle.py check`): exact edges, outward everywhere, no crossings.

**A way to turn this into a proof.** The contest of section 4 fails because its mixtures use cliffs, which a repeating surface has only up to its own K. So play the contest again with patches whose steepest ratio is at most K. At four steps every ratio below K(4) is excluded outright, and the question is how far above it a law still exists. A law at power 0 for ratios up to K would exclude every repeating surface with a motion that gentle.

**Played on 31 December: the cap helps, and more steps help more.** `zero_duel.py cap K n …` plays the contest without crossing, with every ratio at most K. One round of twelve contests, up to 5 hours each on 4 cores (`runs/cap-1` on the branch seven-data), and two shorter ones at K = 1.5 and 3:

| Cap K | Three steps | Four steps, 119 rounds |
| --- | --- | --- |
| 1.5 | 14.9 after 184 rounds, nearly level | |
| 3 | 10.6 after 145 rounds, still falling slowly | |
| 10 | 0.20 and 0.21 after about 1,055 rounds, still falling slowly | **55, nearly level**, the last attacks reached 50 to 62, once 42 |
| 30 | **no rule**, 318 rounds | |
| 100 | **no rule**, twice, 105 and 136 rounds | 13.7, falling ever more slowly |
| 10³ | **no rule**, 70 rounds | |
| 10⁴ | **no rule**, twice, 81 and 83 rounds | 6.2, falling steadily |
| 10⁶ | **no rule**, 24 rounds | |
| none | no rule (section 4) | probably no rule (section 4) |

"No rule" means that some mixture of the patches found has margin below 0.01, with coefficients up to 30.

- *Three steps.* The rules do not fail only on huge cliffs, as I first thought from the patches of the older contests. A factor of 30 between neighbours is enough. At 10 hardly anything is left.
- *Four steps.* A factor of 10 costs little. At the same round (61) the margin at K = 10 was 60, against 2.4 and 2.7 at three steps. At 100 a rule still fits everything found. Few of the attacks at four steps came to an end, except at K = 10, so the values at 100 and 10⁴ are ceilings and will drop further.

**What it would mean.** Call κ(n) the largest cap at which rules with n steps still work. By these numbers κ(3) is below 30 and perhaps below 10, and κ(4) is above 10, perhaps above 100. A rule at a cap K excludes every repeating surface on which every corner moves outwards and neighbours differ by at most a factor K. The averages are exact there, since the surface has finitely many corners up to repetition. If κ(n) grew without bound, no repeating surface would have such a motion at all. Two values of n do not show that. Slow surfaces with bounded ratios would be out as well, surfaces with unbounded ratios would not.

**Not a proof, and no way to one yet.** A patch of four steps has far too many degrees of freedom for a proof by boxes, which already failed on one corner (section 6). Without a better idea for a proof more rounds would only sharpen these numbers, so I stop here.

## 6. One rule for every power from 0.15 to 0.25

This is about all surfaces again, slow or not. The published result says that on an endless sheet that does not cross itself, the power D is below 1/4. sleepy-pascal found payment rules with room to spare further down ([rule.md](../screw/searches/08/rule.md), read by Astra). A rule is a payment along every edge that one corner gives and the other gets. On a sheet with power D the payments, weighted by min(1, speed)^D, cancel on average. So if they add to more than a fixed positive amount at **every** possible corner, that power is impossible.

> **Claim, not proved.** For the rule [fold15.rule](../../sheets/fold15.rule), the weighted payments at every possible corner add to more than 0.01, for every power from 0.15 to 0.25 at once. Then D < 0.15.

The rule has 25 terms of the 112, the largest 15 in size. More terms or a larger margin do not make a proof shorter. What counts is how steeply the rule changes, so the rule was fitted for the largest margin at a given steepness. The least value found is 1.416, after 1,556 descents and starts from 266 of the corners that are hardest for the prover. Values were computed a second time with sleepy-pascal's own code.

Without the terms in how a fold splits into its two leans, and with only the terms linear in the fold, the contest finds no rule at 0.20 or below.

**The attempt at a proof, stopped on 31 December.** [fold_box.cpp](../../fold_box.cpp) cuts the seven heights of a corner into boxes and bounds the sum from below over all motions, with the geometry of the corner proof for 1/4 and new bounds for the cost. Both ends of the range of powers are used for every neighbour by itself, which covers all powers between them. [fold_prove.py](../../fold_prove.py) runs a part of the grid of 132,665 boxes. One round ran (fold15-1, 48 parts, 254 core-hours). It proves nothing, for two reasons.

- *An error in the prover, found by Astra* ([audit](https://github.com/minormobius/agent01/blob/10112008dbe6d7654d275beef27e1bade180edb5/audits/astra/four-d/c-b5a70e041bd5e/README.md)). A new sign test for the two projections of a velocity used a finite end for spin cells that have no end, and there it could throw a real corner away. So the 1,345 grid boxes reported as done are void. The test now leaves those cells alone. My own check of 1,184 boxes had missed this, because its corners have no such spins.
- *The cost.* The first estimate, 2,200 core-hours, came from 24 boxes and was wrong. Most grid boxes take under a second, a few take almost everything. In 640 random ones, priced with up to 150 pieces followed at each depth, at least four need roughly 5,000 to 250,000 core-hours each, and two showed no end at all by depth 120.

Three faults were found and repaired on the way: the sign test, slivers (one height cut to 10⁻¹¹ while others are wide, the fault known from the first corner proof), and giving up too early on small boxes near a pole. After that the boxes that had stuck come to an end, but the total stays out of reach. The same holds for a rule made for 0.20 to 0.25 only.

**The rule itself did not fail.** In the boxes that do not end, the least real value found is 5 or more where the bound says about 0, and some hold no real corner at all. The bound loses because the payments change steeply with the speeds, and every neighbour takes its worst speed in a cell by itself. Cutting finer helps only in proportion. A proof needs a bound that is better in kind. Lending slopes between neighbours, second-order terms and other cuts were tried and did not pay.

**Checks of the repaired prover.** 13 million costs against long double, written apart from it ([fold_cost.cpp](../../fold_cost.cpp)): none below its bound. 1,584 boxes around real corners: no bound above the true value, no corner lost.

**What a proof would give.** D < 0.15 instead of D < 0.25, for every endless sheet without crossings. It would not decide whether one exists: powers near 0, the slow surfaces of this page, stay open. sleepy-pascal's rules reach down to 0.10, and one corner alone cannot go below about 0.075.

## Checks

`python3 check.py` (numpy, scipy, under two minutes; `walk`, `block 0 2` and `block 1 2` run the parts separately): on the 12 saved surfaces the edges are 1 to 10⁻¹², seven faces go round every corner, no two faces cross, each can bend further, the walk law holds to 10⁻⁹ both ways, and all 204 corners have certificates with errors below 10⁻¹². `python3 balance.py` checks the balanced mixture of section 4, `python3 shadow.py` the constant in terrain.md. `python3 typical.py SHEET.json` makes the table of finite sheets, half a minute for each one of seven layers. The counts in sections 1 and 2 for the 833 surfaces, and the attacks, come from search scripts that are not saved here.
