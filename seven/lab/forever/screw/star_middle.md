# A counterexample needs an absolute height above one half

29 December 2026 · [Rule](star.md#1-exact-rule-and-domain) ·
[Focused replay](star_middle.py) · [Grid](star_start.md) ·
[Polar bounds](star_apex.md)

**Proposition.** Write tᵢ=U·bᵢ for the heights of the seven unit rays
in the direction of the central unit velocity. Every ordinary star with

    −1/2 ≤ tᵢ ≤ 1/2    for i=0,…,6

has B > .0010079. The conclusion includes every boundary and makes
no restriction on how often the signs change.

Together with the [polar result](star_apex.md), any counterexample to
the ordinary bound would satisfy

    1/2 < maxᵢ |tᵢ| < 1.

In particular, after rotation and sign reversal the ray at 0 can be
taken at a strict angle between 0 and π/3 from U, and all other
absolute heights are at most t₀. The possible positions inside
that range still require proof.

## Covering the cube

Use the four closed intervals [j/4,(j+1)/4] for −2≤j≤1 in each
coordinate. Enumerate all 4⁷=16,384 products. For each of the seven
faces apply the [rational longitude bounds](star.md#5-how-far-back-does-the-check-go)
from [star_grid.py](star_grid.py). On this cube J² is nonnegative,
since x²+y²−xy≤3/4. Also 1/2−xy≥1/4, so the two-argument
arctangent is defined even at J=0. The sum of lower longitude
bounds exceeds 2π in 4,652 products. None of these can contain
an ordinary star.

For each of the remaining 11,732 words take the lexicographically
largest image under shifts, reversals and simultaneous height
negation. The [symmetry argument](star_start.md#quotient-of-the-initial-grid)
applies also at zero and at a shut hinge. The verifier enumerates
all 28 operations and compares the answer with the general orbit
routine on every word. There are 450 distinct representatives.

## Testing the 450 representatives

The input of every payment test is regenerated from the cube.
The two grid plans select the method by zero-based index after sorting
the representatives. They supply no coordinates or scores. Take
a whole-box proof when both methods are available.

| Proof | Representatives |
|---|---:|
| [Whole-box chain](star_chain.md), layers 1, 2, 3 | 36 + 28 + 150 |
| [Uniform table](star_strip.md), 8 or 16 slices | 141 + 16 |
| Uniform table and chain, methods 17, 18, 20, 22, 23 | 38 + 2 + 1 + 12 + 1 |
| [Two tables](star_sector.md) and chain, methods 25, 26, 30, 50 | 2 + 13 + 8 + 2 |
| Total | 450 |

For clarity the two method-50 words in signed quarter units are

    65   (1, 0, −1, −1, 0, 1, −2)
    153  (1, 0,  0,  0, 0, 1, −2).

After intersecting the two sets of surviving height intervals,
the chain proves the two residual products in 697 and 499 visits,
respectively, each at maximum depth 20. Although this method
allows a separate pole branch, the heights here never reach a pole.

Each successful payment test proves ΣF > 4.764940. Since
2.2360679² < 5, adding √5−7 proves the claimed bound.
The proof uses no archived numerical discards. These products
already count toward the full grid proof.

## Replay

From this directory run

    python3 -BS star_middle.py

To check only the longitude enumeration, symmetries and proof
assignments, run

    python3 -BS star_middle.py --inventory
