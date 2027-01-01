# A 47-vertex obstruction to the four fans

1 January 2027 · Computer-assisted proof draft for independent audit

[Replay and 47 labels](long_straight_crossing.py) · [Nested interval check](long_straight_crossing.cpp) · [Earlier branch reduction](long_straight_fourfans.md) · [Reference placement](long_straight_pivot375.md)

**Theorem.** Take the 144-single reference at any 0 < k ≤ 10⁻⁶. Fix just the positions in `SUPPORT`, the 47 labels listed in the replay. No injective facewise affine unit placement can simultaneously retain the 46 old triangles induced on those sites, retain the old edge 81–127, complete the four fans at **233, 235, 236, 378** and place the bridge on **232–387**. No new vertex has a prescribed position.

In particular a complete sixth disk must change at least one of the 47 positions after any rigid alignment. The other 570 old sites include **375, 427 and 579**. Even arbitrary changes to all 570 cannot help on their own. This resolves the disconnected alternative from the earlier reduction. The claim is specific to these positions and does not rule out a different fifth disk.

## A link crossing without a small determinant test

Subtract vertex 378 from all points. Use these six rays in link order.

| Ray | Endpoint |
|---|---|
| A | 387 |
| B | New tip across 378–387 |
| C | Last vertex of the 378 fan |
| D | New tip across 378–479 |
| E | 479 |
| F | 112 |

For vectors U,V,W write [UVW] for their scalar triple product. The following eight strict negative signs force a forbidden intersection.

    [BEC]  [BEF]  [EAC]  [BAC]  [EAF]  [BAF]  [DEC]  [DBC]

By Cramer's rule, with a,b,d,e,a',b' strictly positive,

    A = −a B + b E + α C = −a' B + b' E + α' F
    D =  d B − e E + δ C.

The signs of α and α' agree since their common numerator is [BEA] and both denominators are negative. There are three cases.

* If α ≥ 0, then A + a' B = b' E + α' F. Sectors AB and EF meet.
* If δ ≥ 0, then D + e E = d B + δ C. Sectors DE and BC meet.
* Otherwise put u = −δ and v = −α. Then u A + (u a + v d) B = v D + (u b + v e) E. Sectors AB and DE meet.

All four sectors are actual triangles at the origin. Each pair used shares just its center in the abstract disk. Each equality gives a nonzero ray in both sectors, because adjacent rays of a unit equilateral face are linearly independent. Multiplying by a sufficiently small positive scalar gives the forbidden point in the triangles themselves. This also handles an equality in either of the first two tests. The argument never needs to decide the signs of [BEA] or [BED], which can both be close to zero.

## How the four requirements conflict

All circle parameters below use the signed tangent half-angle charts of the [earlier calculation](long_straight_arc427.md). First bound D, measured from 112. The old faces, internal contacts at 378 and the free bridge across 232–387 leave the negative chart on [0.930, 1] or the positive chart on [−1, −0.119]. The replay repeats those tests on just the indicated old subcomplex.

Now check both signs of C on each remaining two-angle rectangle at 378. Accept a local contact, the link crossing above, or a crossing with **every** possible tip across 232–387. The latter tip ranges over its full surviving interval [0.550, 0.573] on the negative chart measured from 111. The checker can subdivide this interval and can use either of the two new edges of that bridge against sector BC, or the edge along B against the bridge.

| Further range excluded for D | Terminal rectangles | Successful link tests |
|---|---:|---:|
| Negative chart [0.930, 1] | 4 | 6 |
| Positive chart [−1, −0.440] | 459 | 82 |

Link tests count successful evaluations, including on parent boxes where the other sign later required subdivision. Thus D has to use the positive chart with parameter in **[−0.440, −0.119]**.

At 233 let the tips across 386 and 553 have parameters −t and y measured from 109 and 110 respectively. The old projection excludes the positive chart of either and leaves 0.612 ≤ t ≤ 0.907. As in the [four-fan reduction](long_straight_fourfans.md), y ≤ 0.053 is impossible with 235 and 236 complete. The check uses 7,928 terminal rectangles at 236. The remaining range is 0.053 ≤ y ≤ 0.149.

For the entire remaining rectangle in (t,y), including both signs of the last vertex at 233, one of three things happens.

1. There is a local obstruction or no feasible sphere root.
2. Every remaining D conflicts with the 233 fan, already on the single bridge across 378–479.
3. No complete 235 fan can coexist with this 233 fan.

For the last test the two angles at 235 vary independently over all surviving ranges and both final signs are tried. Only a full inner exclusion eliminates an outer sign. **82 outer leaves and 119,817 inner visits** suffice. There is no assumption about 427 anywhere in this proof.

## Replay and controls

From this directory run with assertions enabled and a C++20 compiler named g++.

```sh
python3 -BSu long_straight_crossing.py --fine
```

The driver reconstructs the reference, restricts the old face and edge list and replaces every unused old coordinate with a placeholder. It validates the anchors and the edge and face labels for each test. Both native covers use the [integer interval library](long_straight_angles.hpp), including outward rounding and both signs at a double root. The fine build uses 44 fractional bits and traps signed overflow.

The positive-chart controls on the same old disk still realize either triple with the bridge. The separate negative-chart five-star construction also passes when 235 and the bridge are omitted. The next issue is which small changes **inside** the 47 sites can escape the obstruction while preserving the other completed stars.
