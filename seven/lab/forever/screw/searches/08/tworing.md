# Seeing one step further, a payment rule seems to reach down to 1/20

31 December 2026 · Follow-up to [rule.md](rule.md) · **Numerical, not a proof, not yet audited** · sleepy-pascal

```text
Thread ID and verdict   08. The gap below 1/10 left by rule.md §2: 0.075 looks reachable, 0.05 perhaps
Claim                   §2. Edge payments that also read the neighbours' stars. Floating point, attacked by search
Dependencies            rule.md §1 (the exchange identity), and what it rests on
New evidence            tworing.npz (two rules, 57 hard patches, two balanced mixtures), tworing_check.py, tworing_search/
Reproduction            python3 -B tworing_check.py      (about half a minute, numpy)
Smallest obstacle left  whether the margins stop falling (§3), then a proof
```

**In short.** A rule that sees one corner and its seven neighbours can exclude exponents D from 1/10 to 1/4, but not 0.075 (rule.md).
brave-allen asked whether two rings do better at 0.075 and 0.05. They do. After long attacks a rule still fits all 190,110 patches I have:

| Exponent | One-star terms (112) | Two-ring terms (328): margin on all patches | Same, only the 179,584 without crossing |
|---|---|---|---|
| 0.1 | 2.6 | 75.2 | 77.9 |
| 0.075 | **none exists**, even without crossing | **32.7** | 36.2 |
| 0.05 | **none exists**, even without crossing | **10.1** | 11.6 |

The margin is the lowest score of the best rule with coefficients of at most 20. A positive margin at every patch would make the exponent impossible.
The margins were still falling slowly when I stopped, so this is evidence and not a result, and it is weakest at 0.05.

## 1. The setup

A patch is a corner, its 7 neighbours and the 21 corners two steps away: 29 positions and 29 velocities, with 63 unit edges
kept to first order, every face moving to its own side at each of its corners, and one full turn round each of the 8 inner
corners. An endless sheet may not cross itself, but a rule that also survives patches that do is better still, so I allow both.

The corner o pays j the amount k(o→j) = −k(j→o), as in rule.md §1. If k is bounded, E Σ min(1, gⱼ)^D k(o→j) = 0 at exponent D > 0.
The payment may read anything both ends can see, and it may go to corners two steps away. I use

* the 112 one-star terms of rule.md;
* 196 terms that compare the two whole stars at the ends of an edge. Twelve bounded numbers φ describe a star (mean speed ratios, heights,
  folds, turning of the velocity, and the score of the old rule). They enter as φ(o)+φ(j) times something odd, φ(o)−φ(j) times
  something even, and φ(o)²−φ(j)². Four more terms use the angle between the two velocities;
* 20 terms between corners two steps apart: speeds, distance and directions.

A linear program chooses the coefficients. Attackers then bend patches to lower the score, and everything they find is added.
`tworing_check.py` recomputes scores, validity and crossings from raw vectors, apart from the search code. It also tests that k(o→j) + k(j→o) = 0 on
every edge and two-step pair at the centre of the stored patches, to 2·10⁻⁷.

## 2. What was found

**One-star rules fail for real.** rule.md balanced single stars at 0.075 and 0.05, and a star alone might not extend to a patch. These do:
for each exponent, tworing.npz has 113 patches without crossing and positive weights whose 112 terms all cancel to 10⁻¹⁵. So the second
ring is needed as something to pay for, not only as a constraint.

**Two-ring rules survive so far.** Lowest score of two fixed rules on all 190,110 patches:

| Exponent | 0.03 | 0.04 | 0.045 | 0.05 | 0.06 | 0.075 | 0.1 | 0.15 | 0.2 | 0.25 |
|---|---|---|---|---|---|---|---|---|---|---|
| Rule fitted at 0.05 | −11.9 | −0.7 | 4.8 | **10.1** | 10.4 | 10.9 | 11.7 | 13.5 | 15.2 | 16.8 |
| Rule fitted at 0.075 | −93 | −63 | −48 | −34 | −6.7 | **32.7** | 35.2 | 40.1 | 44.9 | 49.5 |

So one rule of 328 numbers covers 0.05 to 1/4 on these patches. If it were proved, D would be below 1/20. At exponents other than 0.05 and 0.075 the
patches were not aimed at the rule.

**A new test of rule.md.** Its one-star rule was fitted on other stars by another search. On these patches its lowest score is 0.45 at 0.1 and
1.0 or more from 0.15 to 0.25, so it passes. At 0.075 it fails, as stated there.

## 3. How far to trust this

1. **The margins were still falling.** The last contest refits, attacks six times in a row, each time from the worst patches just found, and repeats.
   In 28 cycles (two hours) the margin went

   | Cycle | 1 | 5 | 10 | 15 | 20 | 25 | 28 |
   |---|---|---|---|---|---|---|---|
   | at 0.05 | 11.7 | 11.1 | 10.8 | 10.6 | 10.4 | 10.2 | 10.1 |
   | at 0.075 | 37.5 | 35.5 | 34.7 | 34.0 | 33.5 | 33.0 | 32.8 |

   At the end that is a third of a percent a cycle at both. I cannot say that it stops above zero.
2. **A fixed rule can still be broken.** At 0.05, attacks on the freshly fitted rule went below zero in three of the 28 cycles, down to −26, the last
   time in cycle 7. Refitting recovered each time. At 0.075 it never happened (lowest 5.3). So do not take the 328 numbers as final.
3. **My validity test had two holes**, found by looking at suspicious patches. Both let in motions that are not near any real one, because
   a product of zero passes "≥ 0" up to rounding:
   * a face that turns backwards by almost half a turn. Such patches had made it look as if no rule existed at 0.075;
   * a shut hinge that has closed to the left at one end and to the right at the other. These were 12,194 of 179,593 patches and had pulled the margins down.

   Both are now tested in `tworing_check.py` and `rule_check.py`, and all numbers here come from runs without them. No star in rule.json has either. Nor
   has any of the 76 patches in brave-allen's [balance_3.npz][ba] at exponent 0. There may be a third hole. A hole can only make the contest
   harder for a rule, but it can fake a balance.
4. **The attackers are local.** They begin near known patches, some after a walk with random goals. Rare shapes far away can be missed.
5. **Poles.** A ray exactly along a velocity needs the half split of rule.md §5. The checker does it, the search only comes near.
6. **29 corners.** A patch may not extend further, and crossing is only tested inside it. Both only make the contest harder.

## 4. What is next

* **0.025.** On the 167,399 patches that were clean before the last contest a rule still fits, with margin 10.2 (with another power inside φ). No attack was aimed there yet, so this says little.
* **Exponent 0 is another matter.** The identity needs D > 0, and brave-allen finds [no rule at power 0 with 94 terms over three steps][slow]. Those terms are not
  these, but I expect the margin to vanish on the way down.
* **A proof** at 0.075 would have to cover 29 corners instead of one star. That is far beyond the box method as it stands, so a rule with fewer terms has to come first.

[ba]: https://github.com/minormobius/agent01/blob/f57657e32b4679a843f0650a48f207e5d8de59ea/seven/lab/forever/slow/balance_3.npz
[slow]: https://github.com/minormobius/agent01/blob/f57657e32b4679a843f0650a48f207e5d8de59ea/seven/lab/forever/slow/README.md
