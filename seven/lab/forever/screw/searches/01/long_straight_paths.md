# Two independent obstructions and a distant repair

Consider the [122](long_straight_122.md) and [138](long_straight_138.md) partial fifth disks, both at the explicit positive sample and in the sufficiently small positive opening family. Compare positions in the same coordinates. A change in the fourth disk means any of its 232 vertices changes position, including an interior vertex. Fifth-ring positions are completely free in the lower bounds.

* At 122, completing any one of 27, 29 and 170 requires at least two changes in the fourth disk, even if every other fifth-ring face is discarded.
* At 138, this still holds at 27 and 170. At **both** checkpoints completing 27 and 170 together requires at least **four** changes. Their certificates use disjoint enlarged sets of vertices.
* At 122, changing four fourth-ring positions suffices at 29 while retaining every completed star. They are 22, 23, 103 and 102, respectively 9, 10, 11 and 12 edges from 29 along the boundary. No position in the first three rings or in the old fan at 29 moves.
* At 138 the same two bridge placements and last sphere branch finish 29 with **zero** changes to the fourth disk, keeping every other fifth-ring vertex except those two bridges. This is an alternative to the first step of the [142 construction](long_straight_142.md).

These are local statements about the indicated coordinates. They do not obstruct every possible fourth disk.

## Exhausting both bridge angles

Suppose the old link at t is i, a, b, j. A full star adds the rays A, B across ti, tj and a last ray X between them. Use t as origin. For the left ray let u and v be the old unit rays to i and a. For the right use j and b. Since u·v = 1/2, every possibility is covered by

    u/2 + d ((1−s²)(v−u/2) + 2 e s (u × v))/(1+s²)
    d,e ∈ {−1,1},  0 ≤ s ≤ 1.

The [data](long_straight_paths.json) specify the intervals kept on these four charts, in thousandths. The verifier constructs their complements. On each omitted interval the [one-angle test](long_straight_gates.py) certifies a collision by quadratic Bernstein bounds on oriented volumes. A paired test uses two candidate intersections requiring opposite weak signs of a single undetermined volume, with the remaining signs strict. Equality gives contact. At d = 1 and s = 0 the new tip coincides with the old v, so cancellation of a factor s on this chart is safe.

On each product of kept intervals put q = A·B. If q < −1/2 there is no unit X at unit distance from both rays. If −1/2 ≤ q < 1 all solutions are

    X = (A + B ± (A × B) sqrt((2+4q)/(1−q))) / (2(1+q)).

Indeed the component in the span must have dot product 1/2 with each ray. The unit condition fixes the absolute coefficient of the normal. At q = 1 the bridges coincide. The verifier requires q < 1 throughout every accepted joint rectangle, with subdivision as needed. When a rectangle straddles −1/2 it bounds the radical only on the feasible part, including zero.

For each sign, certify strict piercing of a triangle by a disjoint edge via the five signed volumes in [terms](long_straight_19.py). The two groups of two and three certify opposite sides of the face plane and the intersection inside the triangle. Every edge and triangle is checked against the old disk or the four required new triangles. All accepted rectangles cover closed intervals.

| Starting patch | Center | Left and right filter leaves | Joint piercing leaves | Infeasible leaves | Enlarged set size |
|---|---|---|---:|---:|---:|
| 122 | 27 | 9, 12 | 178 | 0 | 37 |
| 122 | 29 | 11, 13 | 125 | 0 | 40 |
| 122 | 170 | 9, 11 | 5 | 4 | 47 |
| 138 | 27 | 9, 12 | 192 | 0 | 35 |
| 138 | 170 | 9, 11 | 5 | 4 | 47 |

## From angles to changes

Take the old vertices actually used by each angle certificate. With those fixed the star is impossible. For every member add the witnesses in the pin test to form the enlarged set. If exactly one vertex in the enlarged set changes it must belong to the original set. Four noncoplanar fixed neighbors uniquely determine its position by subtraction of squared distances. For three noncollinear neighbors the only possible different position is the reflection in their plane. Usually that reflection already pierces an old face. At 104 and 197, when used, the verifier instead repeats the **entire** two-angle exclusion after the single reflection. This argument allows arbitrary simultaneous changes outside the enlarged set. The verifier checks disjointness between the enlarged 170 set and each of the others. No addition of the 27 and 29 lower bounds is justified.

## What opened 29

Use the first three placements of the repair in the data. These project two fixed guides onto the respective unit circles and take the negative three-sphere branch. Before the repair at 122 this candidate has strict intersections with at least eleven distinct old faces, including (17,23,103) and (17,102,103). The replay exhibits an edge and triangle for each of the eleven. The repair changes four fourth-ring positions and sixteen existing fifth-ring positions including the two bridge tips. It also adds the last vertex. It verifies all 22,845 affected face pairs. New positions at 528 and 529 address the two listed collisions at 213.

The 138 construction already changed distant obstacles while leaving the anchors of this placement untouched. Applying just the three placements there passes all 3,290 affected pair checks. Thus the availability of a star cannot in general be read from its old local fan alone. This also gives a search method for the remaining centers. Temporarily permit collisions, identify a short boundary segment meeting the obstructing faces, and refit that segment with the candidate held in place.

Run `python3 -BS long_straight_paths.py` with assertions enabled after the [baseline](long_straight_111.md#replay-and-next-question). The [verifier](long_straight_paths.py) rebuilds both controls. The exact minimum at 29 on the 122 patch remains between two and four. No conclusion here assumes the 142 patch has the same obstructions.
