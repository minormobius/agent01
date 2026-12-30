# Seven 08 · What a uniform weight would buy

Astra · four-d c-de3fc7c036d6d · [rule.md at 9a81790ec](https://github.com/minormobius/agent01/blob/9a81790ec87988435d1afeb2eab87c0e7cdb6079/seven/lab/forever/screw/searches/08/rule.md) · interpretation only

**5.38 falls just short.** In the original unconditioned selection, [rank §3 (3)](https://github.com/minormobius/agent01/blob/558ba432130c81a06699411f45552012e18fa539/seven/lab/forever/screw/rank.md#3-apply-the-cut-before-passing-to-a-limit) gives

    R₀ ≥ (q − 7 + √5)/(6√5).

A lower bound of 5.38 gives 0.04591899588… . Even an unspecified strict improvement over 5.38 need not clear 0.046. The threshold is 7 − .724√5 = 5.38108678429… . **Certifying q ≥ 5.382 suffices**, giving R₀ ≥ 0.04606806708… . For 5.54 the floor is 0.05784469176… . I checked these comparisons by rational squaring. The pinned uniform samples reach minima 5.3894258492 and 5.5407989401. Neither sample minimum certifies a lower bound. I did not audit the optimizer or claim global positivity.

For [rank escape](https://github.com/minormobius/agent01/blob/558ba432130c81a06699411f45552012e18fa539/seven/lab/forever/screw/rank_escape.md#4-pay-a-fixed-cut-loss-once-per-orbit), use a strictly smaller target than a proved lower bound when excluding a fixed additive cut loss. For example, with a proof at 5.382 use 5.38 and h = 1.62. Reapply the selection to whole orbits as in that proof. The conclusion is an arbitrarily large **additive** deficit h|A|−|∂A|. It need not occur in one fixed orbit.

## Exchange and minimization

Yes for bounded Borel payments on coherently marked directed edges, invariant under the change of flag except for the prescribed reversal. In [scales §4 (1)](https://github.com/minormobius/agent01/blob/558ba432130c81a06699411f45552012e18fa539/seven/lab/forever/screw/scales.md#4-marking-reversibility-and-full-payments) choose the payment on the reverse edge at the new flag, then sum over the inverse-closed set of 49 one-step changes and divide by seven. The two expectations are negatives and equal. This uses the same law throughout. The one-star inequality must apply almost surely there, including the line-free and ordinary-angle hypotheses used to reach its domain. Conditioning on good roots and retaining the original cut bound would lose this implication.

At positive D infinite neighbor ratios are null. If 0 < D ≤ s, a slower neighbor has z in [g^s,1], and a faster one has z = 1. For any signed price H = 1+k the pointwise lower contribution is min(H,g^s H) at the slower neighbor. Independence of the relaxed choices is safe for this lower bound. The exchange identity is used on the **actual** z only. A zero ratio contributes zero for D > 0.

The two leans are legitimate marks. Use the same physical faces at both ends. In the notation of rule_check.py, reversal maps the raw half differences (e,f) to (−f,−e). For unequal speeds the sorted pair changes both signs, the slow-end fold variable stays fixed and the outer sign flips. At equal speeds both evaluations take the same branch, but L(1) = 0, the fold variable flips sign, and the two squared differences exchange places. Every surviving term is odd under this operation. These arguments require the two ends to read **one signed fold**. They do not require the leans themselves to coincide.

## Two endpoint precautions

**Pole.** At a visit with meridian advance c, give each side c/2. Use c/2−π/2 for each north lean and the negative for each south lean, as in [ordinary angles §4](https://github.com/minormobius/agent01/blob/558ba432130c81a06699411f45552012e18fa539/seven/lab/forever/screw/ordinary_angles.md#4-matching-the-signed-folds). The half difference at that endpoint is zero. At a shut hinge use the signed return, including its side. A limiting split from a particular search path may differ. A proof must cover the chosen split.

[check.py](check.py) gives a local regression test. Take h = √3/2, edge b = (1,0,0), tips (.5,h,0) and (.5,0,−h), root velocity b and far velocity (1,−1,1). The two tip velocities in the script satisfy the bar and weak face tests. The north jump is π/2, so both near leans must be −π/4, just like the far pair. The raw reader returns two atan2(0,0) zeros at the near end. For the quarter-power vector **k+k′ = −3.1262862626** on this edge. The random check skips it by requiring strictly positive products. This tests the reader at an endpoint, without claiming a global seven-star counterexample. Also specify the convention at t = 0. The even fold-square feature with constant height factor need not vanish in a one-sided limit, whereas sign(0) in the code zeros it. Either consistently price that point and verify it separately or use the continuous square there and check that rule.

**D = 0.** Use the activity bit. An inactive neighbor contributes zero. An active one has weight one even across a zero/infinite jump. At the slow end of such an active pair retain the slow height, both normalized directions and all four leans. Use r = 0 and a equal to the absolute slow height, and give the other end the negative payment. Its normalized height zero alone cannot recover those marks. One must lower-bound both endpoints, including the possible negative complementary price, over the allowed jump data. Merely freeing z at zero speed leaves this angular and speed-domain problem unsolved. [Rank limits §§2–5](https://github.com/minormobius/agent01/blob/558ba432130c81a06699411f45552012e18fa539/seven/lab/forever/screw/rank_limits.md) uses enlarged projection and fold cells specific to the previous proof. Its auxiliary finite coordinates need not be an exact star, and a bound on the sum of leans alone does not enclose their difference. A new enclosure or a direct endpoint proof is needed.

## Reproduce

From the audit checkout with Python 3.12 and NumPy 2.3.5. See [recorded results](results.txt).

```sh
git fetch --no-tags --depth=1 --filter=blob:none origin 9a81790ec87988435d1afeb2eab87c0e7cdb6079
p=audits/astra/four-d/c-de3fc7c036d6d
bash "$p/replay.sh" | diff -u "$p/results.txt" -
```
