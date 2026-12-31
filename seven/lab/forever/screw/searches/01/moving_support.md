# A continuous repair must reach exponentially many sites

31 December 2026 · Proof draft for independent audit · [Integer replay](moving_support.py) · [Sharp count for the shrinking fold](long_straight_support.py)

## The boundary determines a finite list

In a radius-n disk of the simply connected {3,7} tiling, n ≥ 1, fix the positions of all but fewer than

    L(n) = max(5, ⌈(26/7)(7/4)^(n−1)⌉)

vertices of the outer ring. Among all injective unit placements in three dimensions, **the center then has only finitely many possible positions**. They can be listed up to extraneous candidates by successively intersecting triples of unit spheres. Only distinct vertex images and unit edge constraints are needed.

Equivalently, in any family with infinitely many positions of the center, at least L(n) sites on ring n each take infinitely many positions. For a continuous family on a connected parameter set these are exactly the sites that vary. The theorem concerns variation somewhere in the family, with no minimum amplitude and no simultaneity assertion.

| n | 1 | 2 | 3 | 4 | 5 | 6 | 9 | 12 | 20 | 30 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Lower bound | 5 | 7 | 12 | 20 | 35 | 61 | 327 | 1,752 | 154,028 | 41,493,372 |

The same result applies about **any vertex** of an infinite sheet. A deformation of bounded width or even subexponential support about a changing vertex is impossible. For a single placement one can also take a subfield of the reals and count sites with at least one coordinate transcendental over it. If the center is such a site then every ring contains at least L(n) such sites, since sphere intersection only requires field operations and square roots.

## The five-neighbor rule

Start with the known outer positions. As long as an unknown interior vertex has three known neighbors, mark it known. Each known site has a finite list. Three distinct neighbors on a unit sphere cannot be collinear. Thus each compatible triple of candidates gives at most two possibilities for the new vertex. Discard repeated or collinear triples. The list need only contain all realizable answers.

Call remaining unknown vertices active. Every active interior vertex has at least **five active neighbors**. We now show that activity of the center forces at least L(n) active outer sites, a contradiction. The counting argument works for any marked set satisfying this rule. In particular it applies directly to sites taking infinitely many positions or to sites with a transcendental coordinate.

## A weighted count on one ring

Use the [usual collar](../../../../disk.py). A vertex has type 1 or 2 according to its number of parents on the preceding ring. The first ring is entirely type 1. Each boundary edge produces a shared child of type 2, and a type k vertex has 3−k private children of type 1 between the two shared children. Shared sites are never adjacent. The full child list has 5−k entries.

Give inactive sites weight zero. At an active site let j be its number of active parents. Replace each lateral neighbor by its type if active and by 0 otherwise. Sort the two symbols and use this table.

| Type | j | 00 | 01 | 02 | 11 | 12 | 22 |
|---|---:|---:|---:|---:|---:|---:|---:|
| 1 | 0 | 140 | 140 | 140 | 120 | 98 | 76 |
| 1 | 1 | 140 | 140 | 118 | 80 | 56 | 32 |
| 2 | 0 or 1 | 140 | 140 | — | 121 | — | — |
| 2 | 2 | 140 | 119 | — | 101 | — | — |

Write Wᵢ for the weight sum on ring i. The 29 possible first rings with at least five active sites and an active center all give W₁ ≥ 520. The claim for each transition is

    4 Wᵢ₊₁ ≥ 7 Wᵢ.

Hence Wₙ ≥ 520(7/4)^(n−1), and each active site contributes at most 140. This proves the bound, including the separate five-neighbor count at n = 1.

## Checking all transitions at once

Traverse the old ring in order. At the cut between two old sites record the types and activity bits of those two sites, the activity of the last private child on the left and that of the shared child at the cut. There are 48 possible states. One step moves the cut past the middle site of three old sites. Enumerate all old types without adjacent 2s, all three old activity bits, and the number of active parents of the middle site when active. Enumerate the last private bit before its child list and the whole child list. Check the five-neighbor rule at the middle site when active.

Charge the **first** shared child and all private children to this step. Their weights are visible since their lateral bits and their parents' activity are all in the step. The last shared child will be paid for at the next step. Put the cost of the step equal to four times the charged weight minus seven times the old middle weight.

Every legal pair of rings gives a closed walk in this finite directed graph. Allowing extra walks and inconsistent counts of active grandparents can only make the check harder. The [replay](moving_support.py) constructs an integer potential h by relaxation, then checks directly on all 854 arcs from a to b that

    cost + h(a) − h(b) ≥ 0.

Sum around the closed walk to get the claim. The weight table was found by linear optimization. The proof uses only the displayed integers and the finite checks.

## Exactly 101 of 147 for the prescribed shrinking family

Now keep the entire radius-three family centered at 5 from the [fourth-ring extension](long_straight_transfer.md), in its given coordinates, with the reflection at 70. Throughout 0 < k ≤ 10⁻⁶ the **minimum number of fourth-ring sites that vary is 101**. This count is specific to those prescribed inner data. Center 5 itself is fixed here.

Of the 85 inner sites, 54 vary, including 38 on ring three. The [check](long_straight_support.py) identifies parameter-independent coordinates by propagating the parameter through every arithmetic operation as a Jet. Every other site is checked to differ at two explicit inputs. For each of the 38 moving parents consider its four positions at k = i/(5 × 10⁶) for i = 1,2,3,4. A constant child would be the center of a unit sphere through all four positions.

* At 34 parents no such center exists. Write the positions as o, o+u, o+v, o+w. The determinant Δ = det(u,v,w) is nonzero. Twice Δ times the circumcenter relative to o equals z = |u|²(v×w) + |v|²(w×u) + |w|²(u×v). The check excludes |z|² = 4Δ².
* At two parents Δ is nonzero and the unique center is already a fixed neighbor.
* At two parents the first three positions are noncollinear and both possible centers are already fixed neighbors.

Thus each child of a moving parent must vary, even if one can choose arbitrary completions separately at the four inputs. The union has 101 sites. In fact each such child takes infinitely many values over the full interval. For a finite list of candidate centers, at least one unit-distance equality would have to hold identically by real analyticity of the parent path. The seed uses only arithmetic and positive square roots on this interval. An identically valid center is excluded by the same four samples or already occupied.

For attainment, prescribe the other 46 sites at their reference positions. No new prescribed edge touches a moving inner site, so all prescribed edges are unit. The [same contraction](long_straight_transfer.md#solving-the-remaining-edge-equations) works with 131 prescribed sites, 242 equations and 303 free coordinates. The replay checks ‖B‖ < 33, ‖BK‖ < 11, ‖I−JB‖ < 10⁻⁶ and ‖K‖ ≤ 2. All separation bounds remain unchanged. This gives a continuous family attaining 101.

```sh
python3 -BS moving_support.py
python3 -BS long_straight_transfer.py
python3 -BS long_straight_support.py
```

The support theorem allows a large family of tiny displacements. It does not convert a limit of normalized velocities into a family of exact motions, and it does not exclude a single isolated infinite placement. The next issue is how much freedom remains to select the *directions* of the forced changes when extending another layer.
