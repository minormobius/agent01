# Six long chords are necessary and sufficient in a seven-star

31 December 2026 · Proof draft for audit · [Small integer interval replay](long_straight_six.py) · [Application to the strip](long_straight_lens.md)

**Theorem.** Let seven equilateral unit triangles form an injective fan about an interior vertex in three-dimensional Euclidean space. Of the fourteen unordered pairs of nonconsecutive neighbors, at least six have distance **strictly greater than one**. Six is attainable.

The lower bound uses only the geometry of the seven faces. A short chord in this note has length at most one, including equality. A long chord has length greater than one. The example concerns one star. Extending it to the whole tiling is a separate question.

## The link and two geometric facts

Put the center at the origin. Its neighbors lie on the unit sphere. The seven faces give a simple closed polygon of minor great-circle arcs of length 60 degrees. Indeed, a common direction of nonincident arcs gives an intersection arbitrarily close to the center. Write distances as Euclidean chord lengths. A spherical cap of chord radius one is strictly geodesically convex. In particular, an open minor arc between distinct points of the cap is in its interior, by normalizing a convex combination of the endpoints.

**Fact 1.** Suppose U and V have distance at least one. In either closed half of the common unit caps about U and V, any two points other than U,V have distance strictly less than one. The halves are defined by the great circle through U,V. Existence of a point in the caps ensures UV has angular length at most 120 degrees.

To see this, take points P,Q in the same half. At U measure directions from UV into that half, with P at the smaller angle. Put R on the minor arc UV at distance UP from U. The angle PUQ is no larger than RUQ, so PQ ≤ RQ by the spherical cosine law. If R is interior to UV, strict convexity of the cap about Q gives RQ < 1. If R = V, then P differs from V and the angle comparison is strict, again giving PQ < 1.

Consequently two disjoint unit arcs AB and DE cannot have all four cross distances short. Otherwise D,E are strictly on opposite sides of AB and A,B strictly on opposite sides of DE. All four points are in an open hemisphere, so central projection to a plane gives crossing segments. Here and below one can project to the tangent plane at the pole of the hemisphere by dividing each vector by its dot product with the pole.

**Fact 2.** For disjoint unit arcs AB and DE, if BD, AD and BE are short, then A and E are strictly on opposite sides of the great circle BD.

Neither can be on that circle. For example, BA has angular length 60 degrees, and going away from D would give AD > 1, while going toward D would hit D. Suppose both are on the same side. Let X on that side have BX = DX = 1. It exists because BD is positive and short. In the spherical triangle BDX the direction BA is between BD and BX, including BX. This follows from AD ≤ DX and BA = BX by the cosine law at B. Similarly DE is directed between DB and DX. The only possible points of the triangle at distance one from B are X and possibly D, by strict convexity of the cap about B. A cannot equal D. Thus the arc BA must reach DX. Likewise DE reaches BX. Projecting the triangle to a plane, the two segments from B and D to their opposite sides intersect. This also holds if either reaches X. This contradicts disjointness.

In particular, for any four consecutive faces with link path **A B F D E**,

    max(AD, BD, BE) > 1.

Otherwise applying Fact 2 to AB and DE, AB and DF, and FB and DE would put A,E,F pairwise on opposite sides of BD. This is impossible. This test does not involve the position of F.

## Counting the chords

Label neighbors cyclically 0 through 6. Let yᵢ denote the chord from i to i+2 and xᵢ the one from i to i+3, indices modulo seven. In the circular list

    y₀ x₀ y₁ x₁ y₂ x₂ y₃ x₃ y₄ x₄ y₅ x₅ y₆ x₆

there cannot be three consecutive short entries. For yᵢ xᵢ yᵢ₊₁ use Fact 1 on the first and third edges of a three-edge path. For xᵢ yᵢ₊₁ xᵢ₊₁ use the four-face test above.

Thus at least five entries are long. With exactly five, their cyclic spacings must be 3,3,3,3,2 up to rotation, since each is at most three and the sum is fourteen. Rotating the star shifts the list by an even number of places. This leaves just two cases. Below, ij denotes the pair of labels i and j.

### Case I. Long pairs 02, 04, 14, 16, 35

Points 0,1,4 all lie in the common unit caps about 3 and 5, and their three mutual distances are at least one. Two lie in the same closed half, contradicting Fact 1.

### Case II. Long pairs 03, 05, 24, 26, 36

All points lie in the unit cap about 1. Project it to a plane and write [ijk] for the oriented area sign of the indicated triple. Choose orientation with [012] positive. The following pairs of arcs give the indicated consequences of Fact 2.

| Arcs | Separating line | Relation |
|---|---|---|
| 01 and 23 | 12 | [123] = −[012] |
| 12 and 34 | 13 | [134] = [123] |
| 23 and 45 | 35 | [235] = [345] |
| 34 and 56 | 45 | [456] = −[345] |

All signs shown are strict. The reflection of the labels i ↦ 2−i preserves the long pairs. Reversing the plane orientation after this reflection preserves [012] and changes [345] into the old [456]. We may therefore take [345] positive.

Now [123] and [134] are negative while [235] is positive. Consider the line 15.

* If [135] is negative or zero, the three signs [123], [253], [513] are nonpositive, the first two strict. Thus 3 is in the closed triangle 125. This is impossible since 1,2,5 lie in the unit cap about 2, and 3 is a distinct point at distance one from 2.
* If [135] is positive, the signs [143], [453], [513] are positive. Thus 3 is inside triangle 145. The cap about 4 gives the same contradiction.

Projection preserves the triangular regions. The cap contradictions follow from strict convexity, including a point in the interior of an edge. This rules out the second case and proves the lower bound.

## At least two incident edges must open past the same threshold

Mark an edge of a triangulated surface when the vertices opposite that edge in its two incident triangles are farther than one apart. This condition agrees at the two endpoints. Equivalently the angle between the two half-planes of the faces at the edge is greater than arccos(1/3), since their opposite vertices are each √3/2 from the edge midpoint. At a star, yᵢ is long exactly when the edge to neighbor i+1 is marked.

**Every complete seven-star has two marked edges separated by one or three sectors in the shorter direction.** In particular at least two edges are marked. Both separations are attainable with degree exactly two along an [infinite path of full stars](long_straight_chain6.md).

Suppose there is no such pair. All marked pairs would have separation two. There are at most two marks since the step-two graph on seven positions is a cycle without triangles. Rotate the labels so only y₀ and y₂ can be long. Now y₁, y₃, y₄, y₅, y₆ are short. The three-entry test forces x₃, x₄, x₅ long.

* If x₁ is long, points 1,4,5 all lie in the common caps about 3,6, which are farther than one apart. Their mutual distances are at least one. This contradicts Fact 1.
* If x₁ is short, x₀ must be long because x₀,y₁,x₁ are consecutive. Points 0,3,4 now lie in the common caps about 1,5, which are farther than one apart. Their mutual distances are again at least one.

The second contradiction also uses Fact 1. Thus in any hypothetical placement of the whole tiling the subgraph of marked edges has minimum degree at least two. It contains either a finite cycle or a doubly infinite simple path, since in a forest a path can be extended in both directions without returning to a visited vertex. This conclusion alone permits both alternatives.

## A six-chord example

Start with p₀ = (1,0,0) and p₁ = (1/2,√3/2,0). For each successive guide in

    (1,0,−1), (0,1,0), (1,0,−1), (0,1,0)

project the guide perpendicular to the previous unit vector p and normalize that projection to a unit vector w. Take the next point to be p/2 + √3 w/2. This gives p₂ through p₅. On the unit sphere take p₆ at unit distance from p₅ and p₀, choosing the solution on the positive side of p₅ × p₀. These formulas give unit radial and rim edges.

The long pairs are exactly **03, 05, 14, 16, 25, 36**. The replay uses outward-rounded integer intervals to test all fourteen lengths and every nonincident arc pair. For rays a,b and d,e an intersection would require a nonzero nonnegative dependence of the columns a,b,−d,−e. The signed maximal minors have both strict signs, so the columns have rank three and their one-dimensional kernel rules this out. Adjacent unit arcs can only meet again by overlapping, which would force their other endpoints to coincide. The nonadjacent distances in the example are strictly positive.

```sh
python3 -BS long_straight_six.py
```

The script also enumerates the fourteen candidate words with at most five long chords that survive the three-entry test. The two eliminations above require no numerical search.
