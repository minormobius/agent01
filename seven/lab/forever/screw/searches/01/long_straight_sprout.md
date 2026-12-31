# Reopening all four obstructions together

31 December 2026 · Computer-assisted proof draft for audit · [Refit and all bridges](long_straight_sprout.py) · [Guides](long_straight_sprout.json) · [One-point gaps](long_straight_gaps.py) · [Collision witnesses](long_straight_gaps.json)

**Result.** There are paired fourth disks sharing exactly 213 of their 232 vertex positions. The first has the [four blocked boundary edges](long_straight_gates.md). The second admits **all 147 next triangles simultaneously**, one bridge across each boundary edge. This is a partial fifth ring, with 379 vertices, 840 edges and 462 faces. Both disks can have the same arbitrarily narrow fold at 5–34.

Consequently **eight to nineteen changes** are needed to add all the bridges to the first disk of each such pair. The lower bound allows arbitrary refits. Nineteen is a construction, and optimality is open.

## Quantifiers

Let P be the previous [singular reference](long_straight_transfer.md). Let P′ be the second reference obtained by applying the 19 changes below at P. The same radius R = 0.00012 in coordinate maximum norm is used around each reference.

* Prescribe any unit star or radius-two unit disk within 10⁻⁵ of P with det(x,y,a) < 0 in the earlier notation. One can choose the two completions together in their respective R boxes, agreeing at the same 213 sites and differing at the other 19. The dependence through ring four is 12-Lipschitz. The new bridge coordinates depend continuously on the second completion.
* For every 0 < k ≤ 10⁻⁶ in the [prescribed three-ring family](moving_support.md#exactly-101-of-147-for-the-prescribed-shrinking-family) one can choose the first disk to attain the minimum 101 varying fourth-ring sites and simultaneously obtain the second by changing the same 19 positions. Three of the changes are in ring three.
* There is also a direct guide construction at k = 10⁻⁶. It gives an explicit pair without solving a fixed point equation. Its first disk lies outside the uniform box at 124 only. That vertex occurs in none of the four enlarged obstruction sets, so the same lower bound holds. The first disk's injectivity is checked in [the direct disk replay](long_straight_disk4.py).

These are existence claims for pairs. An arbitrary starting disk in the first box need not have a 19-site repair. All face separation claims apply within each realization separately.

## The changes

| Previously blocked edge | Replaced sites |
|---|---|
| 151–229 | 223, 224, 228 |
| 205–206 | 92, 93, 96 and 198 through 206 |
| 188–187 | 188, 189 |
| 160–159 | 160, 161 |

In the first row the edge itself stays put and the obstructing old geometry moves. In the second row the search reached back through 92 to move the fan at 93. Necessity of moving that far remains open.

The replay discards precisely the 19 positions, then fills them in the order of the data, checking all earlier neighbors at each step. Guides are in billionths for circle projections. A sign selects the branch for three-sphere intersections. The two references differ by more than 2R in some coordinate at every replacement. The 147 bridge rows are independent projections onto the circles for the new boundary. Every boundary edge is used once and each tip has a fresh label. The numerical search for angles is absent from the proof.

For the direct construction the grid check tests all pairs. For the family put a box of radius R around each point of P′ before projecting the bridge guides. The [rescaled separation check](long_straight_slit.md#proving-strict-separation-at-every-positive-scale) applies since the central tips are unchanged between the two disks. All **106,491 pairs and 109,928 partitions** pass by each method.

## Solving two disks together

Make two copies of the edge equations, identifying the 213 common vertices and deduplicating common edges. This gives 251 variables in three-space and 595 edges. A new label for each of the 19 replacements lets us use the [same right inverse check and contraction](long_straight_transfer.md#solving-the-remaining-edge-equations) on the joint system.

| Prescribed | Fixed vertices | Equations left | Free coordinates | Bound on ‖B‖ | Bound on ‖BK‖ |
|---|---:|---:|---:|---:|---:|
| One ring | 8 | 581 | 729 | 33.05 | 10.97 |
| Two rings | 29 | 532 | 666 | 27.80 | 8.52 |
| Prescribed path with fixed outer sites | 143 | 260 | 324 | 13.46 | 9.39 |

Use ‖B‖ < 34 throughout. The other certified bounds are unchanged. The free displacement is at most 11 × 10⁻⁵ + 34 × 10⁻⁷ < R. The contraction factor is at most 10⁻⁶ + 12R × 34 = 0.048961. The resulting Lipschitz bound is 11 + 34 × 0.015842/(1−0.048961) < 12.

In the last row prescribe the original 85 inner sites, the same 46 fixed outer sites as in the minimum-support construction and the 12 replacement positions for the second obstruction at their P′ values. Only 54 of the 143 sites vary. The check omits the zero displacement columns from K and verifies that any prescribed edge involving a varying site belongs to the original inner path. All remaining prescribed edges are constant. Thus both unit systems hold, the first attaining the sharp motion count. The count of 19 differences between disks is distinct from the count of 101 variations along the first disk's path.

## Exactly 25 of 56 one-point gaps with the bridges fixed

A shared site on ring four has three old faces and two new bridge faces. It needs one more vertex to complete the seven-star. Its two incident tips are unit neighbors of the site. For their squared span d the three unit spheres have two distinct intersections when 0 < d < 3. This follows since the triangle of their centers has circumradius 1/√(4−d). The checks give **0 < d < 2.939 at all 56 sites** throughout the full R box after these projections.

For the direct construction, and separately for fourth disks within **0.000005** of P′ using the same bridge projections on the injective side, the exact status is as follows.

| Successful choices for the last point | Sites |
|---|---:|
| Neither | 31 |
| One | 19 |
| Both | 6 |

The [gap replay](long_straight_gaps.py) constructs both sphere intersections at every site. For each rejection it verifies a specific disjoint segment and triangle intersect by strict determinant signs. Label 379 in the collision file denotes the local candidate. Each surviving choice passes every face comparison with the bridge patch, including its two new faces against each other. Choosing the first successful branch in each row also passes all comparisons across sites. Thus **25 close together**, giving 404 vertices, 915 edges, 512 faces and 110 full stars. The narrower box has actual examples with arbitrarily small positive fold opening by continuity at zero of the joint fixed point.

The exact 25 count fixes the fourth disk and every projected bridge. The 31 failures have real unit solutions before separation is imposed. The next target is to reselect bridge angles jointly with the last points, testing a complete fan before accepting its two bridges. The other 91 sites each require two more points.

## Replay

```sh
python3 -BS long_straight_disk4.py
python3 -BS long_straight_transfer.py
python3 -BS long_straight_support.py
python3 -BS long_straight_gates.py
python3 -BS long_straight_sprout.py
python3 -BS long_straight_gaps.py
```
