# A signed direction across the close approach at 333

1 January 2027 · Old disk calculation for independent audit

[Five candidate triples](long_straight_choices429.md) · [Replay](long_straight_direction333.py) · [Two turns](long_straight_direction333.cpp)

Consider the triple **333, 429, 523** under the hypotheses of the five-triple reduction. We can avoid both ill-conditioned sphere intersections at 333 and 429. The old disk alone forces the following conditions, simultaneously on both families for every 0 < k ≤ 10⁻⁶.

* Turn 333 about 187–188 from 89 on T− with parameter −s, where 1399/2048 ≤ s ≤ 1964/2048.
* Turn 429 about 187–333 from 188 on **T+ with −1/40 ≤ w < 0**.
* Place 523 on the **negative** sphere branch at 188, 333 and 522, in that order.
* The two old turns satisfy the quadratic below. They cannot be chosen independently.

The unchanged reference pair passes these restrictions. The [subsequent five-turn cover](long_straight_five333.md) excludes the new fan over the remaining range.

## Old coordinates

Put the origin at 187. Use A, B, V, W, D, C for the vectors to 333, 334, 188, 429, 186 and 89 respectively. Each has length one. The 333 mesh gives the s bound. The only positive choices at 523 require 1399/2048 ≤ s ≤ 1403/2048. Over that entire interval, the old edge 84–190 pierces 188–333–523 for this sign.

With d = 1/2 − B·V, e = |A−B|²/2 and f = ((A−B) × V)·B, the old distances give d > 0 by direct interval comparison. Turning W from V about A on T+ gives

    (1+w²)(W−V) = (A−2V)w² + 2w(A × V).

Taking the dot product with B and using W·B = 1/2 gives

    (d−e)w² + 2fw − d = 0.

On T− the corresponding equation is d−e − 2fw − dw² = 0. The checker starts with both charts, and subdivides s and w only where needed. It also uses ordinary edge and face contacts in R without 523.

## Two cases where ordinary contacts lose precision

Near coincidence of A and B, the difference A−B is perpendicular to W and to A+B. Set H = W × (A+B). Whenever H·V has resolved sign, multiply H by that sign. Now H is a **positive** multiple of A−B because (A−B)·V = d > 0. The direction is reliable even when the raw difference has large relative uncertainty.

Use [X,Y,Z] for a determinant of columns. The link at 187 contains edges DB, WA and AV. The checker rejects two sign patterns.

| Intersecting link edges | Positive determinants | Negative determinants |
|---|---|---|
| DB and AV | [D,B,A], [B,A,V] | [D,B,V], [D,A,V] |
| DB and WA | [D,B,W], [B,W,A] | [D,B,A], [D,W,A] |

Indeed for DB and XY the four-vector dependence is

    [B,X,Y]D − [D,X,Y]B = −[D,B,Y]X + [D,B,X]Y.

All four coefficients are strictly positive in these cases. The common nonzero ray lies inside both triangle cones. Scaling toward 187 gives a forbidden common point. Any determinant with A and B can use H in place of A.

For the second test W can also be very close to D. The alternate 429 mesh turns W from D about B and then recovers A from 187, 429, 188 and 523 from 188, 333, 522. It requires T+ with parameter t in [−3/4096,0] or [1/2,1]. Since |W−D|² = 3t²/(1+t²), squared distance below 1/100 forces the first band. Equality W = D violates injectivity. For t < 0 the vector

    −((B−2D)t + 2 B × D)

is a positive multiple of W−D and substitutes for W in determinants also containing D.

## Check

Run both commands with assertions enabled.

    python3 -BSu long_straight_direction333.py
    python3 -BSu long_straight_direction333.py --fine

Both precisions on both families gave 328 nodes, 33 retained boxes, five first-pattern rejections and three second-pattern rejections. Retained boxes are allowed only within the claimed negative interval on T+. Zero is impossible by W ≠ V. The inverse chart and sign controls use the original positions at all three sites. These restrictions are specific to the stated repair budget.
