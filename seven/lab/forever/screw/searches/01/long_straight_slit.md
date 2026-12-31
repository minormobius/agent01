# An arbitrarily narrow fold with four complete stars

31 December 2026 · Computer-assisted proof draft for audit · [Exact replay](long_straight_slit.py) · [Lower bound from six vertices](long_straight_hinge_pair.md)

**Result.** With the first eight stars of the diamond fixed, the minimum possible value of max(c(4), c(5)) is **nine**, where c counts neighbor pairs farther than one unit apart. The six-vertex obstruction gives the lower bound. The family below attains nine at both centers simultaneously. Freezing the ninth star instead had [forced eleven](long_straight_diamond.md) at 5.

There is an additional geometric feature. Across edge 5–34 the opposite vertices 30 and 33 can be arbitrarily close. **All four vertices of these two faces have complete stars**, throughout a continuous family of injective unit placements in three dimensions. The patch has 44 vertices, 55 triangles and 13 complete stars, all of cost at most nine. In particular there is no positive lower bound on the distance between the two opposite vertices from these local hypotheses.

| Centers | Cost |
|---|---:|
| 3, 33 | 7 |
| 7, 1, 0, 2, 8, 6, 11, 30 | 8 |
| 4, 5, 34 | 9 |

## Constructing the family

Start with [vertices 0 through 29](long_straight_hinge_pair.py). Use 5 as origin and write b,e for points 4,24. Let a₀ be the positive intersection of the three unit spheres centered at 5,4,24 in that order. Write a,x,y for points 30,33,34. For every 0 < k ≤ 10⁻⁶ put

    s = b × a₀ − k(a₀ − b/2)
    a = a₀ + 2k s/(1+k²).

This is rotation around b through angle 2 arctan k. It preserves both unit constraints. Complete 4 by a circle projection and sphere intersection. For 5, project a fixed guide to the circle of points y at unit distance from the origin and a. Then take x at the positive intersection for centers 5,34,24. The [replay](long_straight_slit.py) gives all guides in the original coordinates and completes 30,33,34 by the same unit constructions. All square roots and divisions have checked domains.

The search order matters. Choosing only a cheapest closure at 4 lost this solution. At 5, solving for y from a and x would involve a division by a quantity tending to zero. Solving for x from y and e stays regular.

## Proving strict separation at every positive scale

Define r = (a+x) × y. Both x and a are unit vectors with dot product 1/2 against y. Thus x−a is orthogonal to a+x and y. Since e·r > 0, this gives the exact identity

    x−a = k f r,      f = −2(s·e) / ((1+k²)(e·r)).

Here e·x = e·a₀ = 1/2. The interval checks on the entire closed parameter range give f > 0 and 1.26 < f |r| < 1.28. In particular

    1.26 k < |x−a| < 1.28 k.

At zero the two points agree. The closed interval is used to bound factors only. The injection claim is for positive k.

For each pair of triangles, partition the common vertices between the two faces in every possible way, keeping the other vertices on their original faces. It suffices to strictly separate the resulting convex hulls for each partition. Any forbidden common point would give equal convex combinations. Cancel matching weights at shared vertices, normalize the remaining weights, and use the partition corresponding to their disjoint supports.

For a given partition seek a vector n having positive dot product with every difference from the left set to the right set. Replace x−a by r and a−x by −r wherever they occur. This is positive rescaling for every k in the claim. The verifier proposes integer normals from midpoints and accepts only strict interval tests. It checks 1,485 pairs, 1,881 partitions and **58 partitions using the rescaling**. A separate integer grid check at k = 10⁻⁶ verifies the incidence labels against the tiling and tests all face pairs directly.

## Costs and signs

The verifier compares each moving star to the endpoint data. Four chord comparisons approach equality. At 5 the chords a–e and b–x are long by s·e < 0 and b·r < 0. At 34 let p,q be 35,38 in the same coordinates. Then |p−a| = |q−x| = 1. The replay checks (p−a)·r > 1 and (q−x)·r > 1. Consequently |q−a| > 1. For |p−x| < 1 one needs k f |r|² < 2(p−a)·r, which follows from the speed bound above and |r| ≤ 2.

The fold determinant at 5 on the edge to 34 is det(x,y,a) = −k f r·(a × y) < 0. At 34 the indicated link order gives the same determinant. Other moving signs are strict by intervals. The old flat edge 7–1 stays fixed.

Run with assertions enabled and the standard library.

```sh
python3 -BS long_straight_hinge_pair.py
python3 -BS long_straight_slit.py
```

This closes the local minimax question. The next geometric test is to complete a collar around all four stars while retaining a positive range of k down to zero. Shrinking the fold in a fixed finite patch alone gives no injective limit.
