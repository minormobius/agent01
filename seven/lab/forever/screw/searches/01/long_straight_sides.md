# The opposite side is forced as well

31 December 2026 · Computer-assisted proof draft for audit · [Verifier](long_straight_sides.py) · [A flat control](long_straight_sides_check.py) · [Same-side result](long_straight_spread.md)

**Theorem.** Consider an injective facewise affine unit placement of the simply connected {3,7} tiling in three dimensions. In a ball of graph radius ten suppose all centers have at most eight long chords. Then some center O in the ball has a face OBC with the following properties.

* Across OB the two opposite vertices are farther apart than √2.
* Across OC the two opposite vertices are at distance at most 1/√3.
* The outside tips A and D of the other triangles on OB and OC lie in **strictly opposite open half-spaces** of the plane OBC.

In particular OB is nonflat. Every such ball also contains a [same-side example](long_straight_spread.md) with the same fold thresholds. Both statements concern full stars at centers in the ball, without requiring the outside tips to belong to the ball.

With d and e the distances across OB and OC, the four-ray identity gives

    |A − D|² > 1 + d²e²/3 > 1 + 2e²/3.

Indeed the additional term is (3/2) sin α sin β for the two strictly nonflat openings. This distinguishes the configuration even from the limiting case where one triangle is coplanar.

## Independent signs in a single star

Label the unit rays pᵢ in cyclic order. Let fᵢ = det(pᵢ₋₁,pᵢ,pᵢ₊₁). A zero means a flat opening, since zero opening would identify two rays. At the original star **every choice of signs on the zero entries** is attained by arbitrarily small generic perturbations of the rays, keeping the signs of all other fᵢ. The perturbations are used only for signs, as in the [signed catalogue](long_straight_signed.md).

To prove this, the flat set F is proper. If all entries vanished, the consecutive pairs would span one common plane and successive rays would advance by 60 degrees in the same direction. A reversal repeats a ray, and seven such steps cannot close.

The differentials of the fᵢ with i in F are independent in the ambient space of seven triples of coordinates. Suppose their linear combination with coefficients λᵢ vanishes, extending λ by zero outside F. At a nonflat slot j, the block of derivatives with respect to pⱼ only involves λⱼ₋₁ and λⱼ₊₁. For a flat predecessor its derivative is a nonzero normal to the plane of pⱼ₋₁ and pⱼ, since the predecessor's three rays span that plane. A flat successor likewise gives a nonzero normal to the plane of pⱼ and pⱼ₊₁. The planes are distinct by nonflatness at j. Thus both coefficients vanish. Starting at this boundary of any flat run, two consecutive coefficients are now zero. In the next block of derivatives the sole remaining coefficient multiplies a cross product of consecutive rays, which is nonzero. Continue to the end of the run.

The linear map to the first variations of the zero entries is therefore onto. Choose a variation with any desired strict signs and take a sufficiently small positive step. A further generic perturbation can break the other determinant ties while preserving these strict signs. This argument does not prescribe flat signs independently on the whole tiling.

## Passing a flat fold across an edge

Use a common generic perturbation on the finite patch to obtain consistent signs for the pair tests. A state at a center has a list L, signs h and intervals D in the [35,602-state cover](long_straight_spread.md#exact-reduction). To test a possible flat at slot i use two necessary conditions.

1. The interval at i includes infinity.
2. In the **full** catalogue there is a state with the same L and only sign i flipped, whose interval at i also includes infinity and whose intervals intersect D in every slot.

Indeed the single-star lemma allows the second sign assignment locally. The original lengths still belong to some box for this assignment, regardless of which perturbations could be extended to adjacent stars. Compute this test before deleting any states. Only 376 of the 35,602 states pass at slot zero.

Assume the configuration of the theorem is absent. Whenever a box forces a wide and an adjacent narrow slot with different signs, the wide slot must be flat. Otherwise the two outside tips are strictly opposite. The narrow slot cannot be flat. Keep a state only if all such required slots pass both flat tests. This retains the 19,698 states with no such requirement **and 252 more**.

Form the usual [sector relation](long_straight_sector.md) with unselected pairs allowed. At the facing slot 112 retained states allow flatness by the test, and 36 require it. If one end requires it, both must allow it, since they see the same two opposite vertices. This changes the initial pair count from 21,153,500 to **21,135,636**.

Use closed turns with these pairs, taking the reciprocal intersection at each step as in the [spread proof](long_straight_spread.md#exact-reduction). Each directed support remains necessary under the absence hypothesis in a ball of the indicated depth around the first endpoint.

| Depth | Directed supports | Reciprocal pairs | Possible first states |
|---:|---:|---:|---:|
| 1 | 6,482,340 | 5,041,100 | 19,642 |
| 2 | 3,429,416 | 2,882,820 | 18,214 |
| 3 | 1,916,444 | 1,535,272 | 14,350 |
| 4 | 1,061,152 | 815,068 | 12,068 |
| 5 | 463,960 | 360,408 | 8,848 |
| 6 | 181,344 | 126,012 | 5,264 |
| 7 | 48,580 | 29,768 | 2,688 |
| 8 | 8,464 | 3,964 | 1,120 |
| 9 | 108 | 12 | 56 |
| 10 | 0 | 0 | 0 |

The last row proves the assertion. Ten is sufficient. No minimality claim is made.

## An exact control that needs the flat exception

Start the [circle construction](long_straight_types.py) with the standard rays (1,0,0) and (1/2,√3/2,0). Use the guides

    (−1,0,0), (5,2,−4), (8,−4,0), (3,−2,7)

and the positive final intersection. The first guide points along the projection giving p₂ = (−1/2,√3/2,0), so slot 1 is exactly flat. The [control](long_straight_sides_check.py) checks all comparisons and disjoint link arcs by integer intervals. There are eight long chords. The signs before perturbation and the grid cells by upper index are

    + 0 − − − − −
    1 6 1 6 4 3 2

Either choice at slot 1 gives an opposite sign to one of its two narrow neighbors. The only other adjacent wide and narrow pair, slots 3 and 2, has equal signs. This is an actual star with **no strict opposite example**. Both states 8467 and 8473 in the sorted catalogue pass the flat test, with slot 1 their only required and only possible flat. Dropping all states with opposite signs would wrongly discard this star.

After the [input checks](long_straight_balance.md#replay), run in this directory with Python 3.10 or later.

```sh
python3 -BS long_straight_sides.py
python3 -BS long_straight_sides_check.py
```

The [joint test](long_straight_contact.md) forces both patterns within two edges of one another in every radius-13 ball under the same chord limit. Neither sidedness theorem proves a ninth long chord or resolves the existence of a placement.
