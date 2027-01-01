# How far must a complete set of doubles be from these placements?

1 January 2027 · Computer-assisted proof draft for audit

[The 303 and 296 references](long_straight_growth145.md) · [All openings](long_straight_locked303.md) · [Integer checker](long_straight_distance303.py) · [Certificates](long_straight_distance303.json)

Choose any member of a reference family with 0 < k ≤ 10⁻⁶. Compare with any injective facewise affine unit placement containing the same labelled faces and **all 238 double fans**. The two missing single fans may remain open. In particular every exact sixth disk satisfies the requirements. Count the labels of the reference whose positions differ after any rigid alignment. New labels are free.

| Allowed to change | First reference, 303 | Second reference, 296 |
|---|---:|---:|
| Only existing sixth-ring positions, first 617 fixed | **≥ 86** | **≥ 89** |
| Any existing position, including the first 617 | **≥ 68** | **≥ 67** |

These counts are lower bounds, with no claim of optimality or even feasibility. They measure distance from two explicit families. They leave open both the sixth-disk problem for those fixed fifth disks with two singles omitted, and arbitrary constructions of the plane.

## Proof

Use an indicator zᵢ for each existing label i, one if displaced and zero otherwise. Set the indicators of any required fixed labels to zero.

1. For each missing double start with the union G of its four turn labels and the existing labels in all its [interval contact tests](long_straight_locked303.py). If G stayed fixed, every point, determinant and unit axis used by this cover would have the same premises. The edge and triangle witnesses remain simplices of the required complex even if positions elsewhere change. Thus at least one member of G moves.
2. A **mirror** row chooses three noncollinear unit neighbors of i. If fixed, they determine i up to reflection in their plane. The checker computes that reflection and verifies a strict piercing by an edge through a disjoint triangle using it. Let E comprise the three anchors and all other labels in this piercing, excluding i. If E is fixed the reflected choice is forbidden. Thus zᵢ ≤ sum of zⱼ over E.
3. A **four** or **spread** row chooses d ≥ 4 unit neighbors E. Every four are tested for affine independence. Distances to four such fixed neighbors determine i uniquely by subtraction of their squared distance equations. A changed i allows at most three fixed neighbors in E. Hence (d−3) zᵢ ≤ sum of zⱼ over E.
4. Each of these implications allows the following substitution. In any set G requiring a change, replace any member i by E, taking the union with the remaining members. If i was the only moved label in G, E must contain a moved label. In every other case the remaining members already contain one. The resulting set again requires a change. Iteration is valid and duplicates are counted once.

Erase forced zero terms in every step. Multiply each resulting requirement or implication by the indicated positive integer and sum. A requirement contributes its weight to the constant W and its weight to each member's coefficient. An implication contributes its weight to each member of E and subtracts the weight times its factor from i. With final coefficients cᵢ and C = max cᵢ, the sum gives

    W ≤ ∑ cᵢ zᵢ ≤ C ∑ zᵢ.

Round W/C upward. All inequalities hold for the same arbitrary placement, so coordinated changes are allowed.

| Reference | First label counted | Weighted rows | Distinct implications checked | W | C | Ceiling |
|---|---:|---:|---:|---:|---:|---:|
| 303 | 617 | 147 | 96 | 171 | 2 | 86 |
| 296 | 617 | 155 | 103 | 178 | 2 | 89 |
| 303 | 0 | 1161 | 4424 | 671684 | 10003 | 68 |
| 296 | 0 | 1149 | 4385 | 66323 | 1003 | 67 |

## Certificate and replay

The outer array gives the two references in order. For each, take the fixed fifth disk first, then all positions free. Each object has a list of implications called `pins` and a list of weighted rows. Each implication gives the kind, displaced label, neighbor list and, for a reflection, a five-label piercing. A row `[weight, index]` adds an implication directly. A row `[weight, center, path]` adds a requirement from that center after the listed substitutions. Indices into the implication list start at zero.

Discovery used numerical geometry to propose crossings and linear programming to weight inequalities. To find extra requirements, at fractional solutions replace a member by a support that decreases the sum on the union, then resolve with the extra inequalities. Round the proposed weights to integers and recompute both W and C. No solver result or rounding estimate is a proof premise.

Run `python3 -BSu long_straight_distance303.py --fine` with assertions enabled and a C++20 compiler. The checker rebuilds both references, replays all openings and controls, verifies the used implications and adds the integer rows. The 40-bit and 44-bit turn tests agree.
