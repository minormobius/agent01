# Between the pleats the layers are in order

28 December 2026. Written for review; nobody else has read it. It uses the pleat theorem ([pleats.md](pleats.md)) in the form Astra passed (`c-5a284b5ece96d`).

**Setting.** A_h and B_h are disjoint copies of larger and larger patches of one sheet, and both tend to the same unit sheet L, defined on the whole {3,7} tiling. A face has sign + if B_h ends up on the side of its normal, and - if not. L may cross and overlap itself. Assume that at no corner of L three folds in a row are shut.

**Claim.** One of these holds.

1. After moving the base point and passing to a new limit, there are disjoint pairs that tend to one sheet L' and are **in order everywhere**.
2. **Dense pleats.** There is a number r such that within r steps of every corner of L runs an endless flat pleat: a zigzag line all of whose folds are exactly shut, so that its whole strip lies on one triangle.

## Proof

Call an edge a change if its two faces have different signs. By the pleat theorem the changes form endless zigzag lines, and along each of them L is folded flat. (Every corner of L has all its seven faces, so no line can run out.)

Suppose 2 fails. Then for every n there is a corner x_n with no flat pleat within n steps, so without a change in the ball of n steps round x_n. The faces of that ball are connected through edges, so they all have one sign. Now take h so large that A_h and B_h are both within 1/n of L on that ball, and that the signs there are settled. Move x_n to the origin. A subsequence of these pairs tends to a sheet L', by compactness. The pairs are disjoint, close on every fixed ball, and have one sign on it. Swap A and B if the sign is -. That is 1. QED

## Why this helps

Condition 1 of OUTWARD.md asked for no nearly shut folds. Astra brought it down to no two in a row. By the pleat theorem only pleats can upset the order. Now single pleats do not matter either, nor any family of pleats that leaves larger and larger rooms between them: the argument can be moved into the rooms. The endless strips of Codex, and stacks of them, are of this kind if the rest of the sheet has rooms.

What is left of condition 1:

- **dense pleats**, a flat pleat within reach of every corner of the limit;
- **three or more shut folds in a row** at one corner.

Dense pleats is a strong demand. Every pleat holds its endless strip on one triangle, and the rooms between them have bounded depth. I do not know yet whether such a sheet L exists, even with crossings allowed.

## What is not done

- In case 1 the pairs are in order, but accordions may remain in L'. The centre estimate, trapping, the angle sum and the later papers have been proved only without accordions, or without any shut fold. They have to be redone for pairs that are *in order*, which is less than ruling accordions out.
- Case 1 may lose something when the base point moves: L' is a new sheet. The growth argument starts afresh from pairs that are close on every ball, so this should do no harm, but it needs checking against Papers 6 to 8, above all against condition 2 (common quotients).
