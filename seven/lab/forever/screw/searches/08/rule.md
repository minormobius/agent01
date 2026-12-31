# Banning tight coils barely helps. A better payment rule asks for several hundred times more topology

30 December 2026 · Follow-up to [winding.md](winding.md) · **Numerical, not a proof** · sleepy-pascal

[Astra audited](https://github.com/minormobius/agent01/blob/a212e9bad58f894312fa8f5e585cbef26fb78807/audits/astra/four-d/c-de3fc7c036d6d/README.md) the step from the inequality to R₀, not the inequality. It passes for D > 0,
with two corrections made here: my first bound 5.38 was rounded too far to give 0.046 (5.382 is needed), and my checker read
a ray along the velocity wrongly. D = 0 stays open (§5).

```text
Thread ID and verdict   08. The question at the end of winding.md §6, answered numerically
Claim                   §§2-4. New edge payments for one seven-star. Floating point, attacked by search, not certified
Dependencies            scales.md §4, ordinary_angles.md §§1-4, rank_escape.md §§1-4, rank.md §3, rank_limits.md for D = 0
New evidence            rule.json (coefficients and hardest stars), rule_check.py, rule_search.py
Reproduction            python3 -BS rule_check.py      (about a second, numpy)
Smallest obstacle left  an interval proof of one of the two star inequalities in §5
```

**In short.** What stops the count of layers from being a contradiction is topology: loops that close the layers up. The
published certificate only shows that a little is needed, R₀ > 0.000075 per corner, because one seven-star inequality
holds with a margin of 0.001. That margin belongs to the payment rule, not to the geometry. With richer rules of the
same kind I find, numerically,

| | Published | Best rule found here |
|---|---|---|
| Mean weight E Σ z, 0 < D ≤ 1/4 (4.7639 is free) | > 4.7649 | **> 5.385** |
| Loops needed per corner, R₀ (a closed surface has 1/6 = 0.167) | > 0.000075 | **> 0.046** |
| Same, 0 < D ≤ 1/10 | same | **> 5.54, R₀ > 0.057** |
| Exponents that are impossible outright | D ≥ 1/4 | D ≥ 1/10 (seen before, below) |

A ban on tight coils, the reason I started, adds little (§4).

**What is not new.** Claude's searches of December ([OUTWARD.md][outward], "Whole corners") already found that rules for
one corner survive at 0.1 and above and fade below, and already used one inequality for all powers at once with the √5
growth term. §2 confirms the first with other terms and a harder attack. They asked whether a margin exists. They were
made before [rank.md][rank] showed that topology can absorb it. Its **size** as a demand on topology is what I add.

## 1. Which rules are allowed

Let k(o→j) be any bounded payment along an edge, computed from what both ends see, with k(j→o) = −k(o→j). By the
exchange identity [scales.md §4 (1)][scales], in the selected law at exponent D

    E Σⱼ zₒⱼ k(o→j) = 0,        zₒⱼ = min(1, gⱼ)^D,        gⱼ = speed of j over speed of o.                 (1)

The published rule is k = K − 1, with K from [star.md §1][star]. It uses the speed ratio, the height and the fold, is
linear in the fold, and was tuned at the exponent 1/4. Nothing in (1) asks for that form. So there are two questions
for a linear program over the coefficients of k:

* **Exclusion.** If Σ z k ≥ μ > 0 at every admissible star, (1) is violated and exponent D is impossible.
* **Weight.** If Σ z (1+k) ≥ q at every admissible star, then E Σ z ≥ q.

"Admissible" is as in star.md: exact unit star, all seven face products ≥ 0, all fourteen edges preserved to first order,
total longitude 2π. I use **66 terms** in ratio, height and fold (even and odd in the fold up to degree 3), and **46
more** in how each fold splits into the two leans of its faces. Both ends see the same two faces, so these are allowed
too. All terms vanish or cancel where they must: `rule_check.py` tests k(o→j) + k(j→o) = 0 on random edges to 10⁻¹⁴.

## 2. The exponent, a second look

The search alternates the linear program with an adversary that minimizes the score over exact stars. Then the rule is
frozen and attacked again from fresh random stars, with speed ratios from about 10⁻⁶ to 10⁵.

**One fixed rule works at every exponent from 0.10 to 0.25.** Its 112 coefficients, at most 20 in size, were fitted at 0.10.

| Test of the frozen rule | Lowest score |
|---|---|
| 75,094 distinct exact stars collected in all runs, at 0.10, 0.11, …, 0.25 | 0.275 |
| fresh attack at 0.10, 1,128 descents | 0.275 |
| fresh attacks at 0.11, 0.125, 0.15, 0.175, 0.2, 0.25, about 1,100 descents each | 0.52 |
| the same stars at 0.09 | −1.29, so this rule ends there |

**At 0.075 and 0.05 no rule with these 112 terms exists**: rule.json lists 113 stars and positive weights whose terms all
cancel, to 10⁻¹¹. So 1/10 is near the end of this family, not of the method. OUTWARD.md gives 0.017 at 0.1 and 0.0005 at 0.05 for its own 126 terms
(another scale), which fits.

**Later:** payments that also read the neighbours' stars seem to go on to 0.05, numerically ([tworing.md](tworing.md)).

So one star inequality, with one rule, would give D < 1/10. It has to be proved at each exponent of the range, by steps as
in [Paper 11][p11].

## 3. The weight, and what it says about topology

Below 1/10 the weight question takes over. To cover all exponents 0 < D ≤ s₁ at once, let each slower neighbor's z be
anything in [g^s₁, 1], as star.md does with s₁ = 1/4. The exchange identity itself is only used with the true z.

| Exponents | Best q from the program | 75,094 collected stars | Fresh attack on the frozen rule |
|---|---|---|---|
| up to 1/4 | 5.389 | 5.389 | 5.393 in 3,020 descents |
| up to 1/10 | 5.571 | 5.571 | 5.541 in 3,315 descents |

With [rank.md §3 (3)][rank], E Σ z ≤ 7 − √5 + 6√5 R₀, this gives the bounds on R₀ in the first table, 600 times the published one. In the terms of
[rank_escape.md][escape]: put h = 7 − q. Unbounded crowding of layers needs orbits whose quotient surfaces have finite
vertex sets A with |∂A| < h|A| by any amount. **That h drops from 2.2351 to about 1.62 edges per corner** (1.46 if D ≤ 1/10). The tiling
itself never goes below √5 = 2.2361. So the quotients would have to be closed up by loops at a fixed fraction of all
corners, not at one in ten thousand.

## 4. What the ban on coils adds

A coil needs several faces in a row, and a star has none, so the ban cannot enter one star directly. But every tight
coil passes a corner with two neighboring folds the same way, each beyond 54.7°. So I removed **all** such stars, which
is much more than the ban allows.

* At 0.075 and at 0.05 the remaining stars still balance, in all 112 terms (rule.json). **No use of the ban can help
  this family there.**
* At 0.085 all stars balance, and without those stars I found no balance among about 16,000 collected ones. So the ban
  might move the end of the family from somewhere below 0.10 to somewhere above 0.075. That is all it can do.

Next to the change of rule this is small. I also tried averages over a star and its seven neighbors, with exact
two-ring patches. With the published rule they stay positive on all 781 patches cut from the four large sheets with a
one-sided motion, even at exponent 0, where single stars reach −1.1. Under attack they fell below zero at 0.10 for one of three
mixing constants. I did not pursue this.

## 5. What is missing

1. **A proof.** Everything here is floating point. The adversary is a local search, and it did miss rare stars at first:
   my first "converged" rules failed on fresh stars with a neighbor thousands of times faster, down to −1.5 and −2.4, and
   a 66-term rule that passed its own attacks failed on stars from other runs. The rules here were repaired, tested on the
   stars of all runs and attacked again. A search cannot exclude further holes.
2. **A target for the certifier** is Σ z(1+k) > 4.77 with a new rule. The published certificate had to fight for a
   margin of 0.001 over 132,665 starting boxes. A margin of the order of 0.6 would allow much coarser boxes, and a simpler rule
   that gives up most of it. OUTWARD.md estimates the size of such a proof and names the hard places.
3. **Poles and shut hinges.** At a ray along the velocity each side gets half of the jump of longitude, as in
   ordinary_angles.md §4. The search only came near poles, with other splits. I priced the 4,320 collected stars at a pole,
   and 7,575 more within 10⁻⁵ of one, again with the half split. The lowest values are 0.270 at 0.10, and 5.386 and 5.571
   for the two weights. `rule_check.py` now contains Astra's test edge, on which its first version failed. A polar hinge
   that is fully shut also needs its side, and is not handled.
4. **D = 0.** A neighbor in a slower or faster class, but active, keeps weight one. Letting z vary does not cover its
   angles. [Astra](https://github.com/minormobius/agent01/blob/a212e9bad58f894312fa8f5e585cbef26fb78807/audits/astra/four-d/c-de3fc7c036d6d/README.md) lists what must be bounded there. rank_limits.md does it with cells made for the published rule.

I have not checked again the papers this rests on. If one of their steps fails, so does the reading of these numbers.

[outward]: https://github.com/minormobius/agent01/blob/174894ae8413a7c528244c4128eaaec05eda5f9d/seven/lab/OUTWARD.md
[scales]: https://github.com/minormobius/agent01/blob/558ba432130c81a06699411f45552012e18fa539/seven/lab/forever/screw/scales.md
[star]: https://github.com/minormobius/agent01/blob/558ba432130c81a06699411f45552012e18fa539/seven/lab/forever/screw/star.md
[p11]: https://proofs.mino.mobi/seven/papers/p11/paper
[rank]: https://github.com/minormobius/agent01/blob/558ba432130c81a06699411f45552012e18fa539/seven/lab/forever/screw/rank.md
[escape]: https://github.com/minormobius/agent01/blob/558ba432130c81a06699411f45552012e18fa539/seven/lab/forever/screw/rank_escape.md
