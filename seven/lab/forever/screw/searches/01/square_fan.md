# A square outer loop forces two blocked corners

30 December 2026 · Proof draft for audit · [Rational checks](square_fan.py) · [Previous winding test](quad_turns.md)

**Result.** Start with just the eight unit equilateral triangles between two four-edge rims O and M of the [3333 collar](quad_turns.md#1-the-three-circuits). Suppose each O vertex is within 2·10⁻⁹ in Euclidean norm of its assigned corner of one spatial unit square. The four M vertices are completely free. Take any orthogonal projection in which this band is a graph, with O surrounding M. At **two opposite M vertices** even a single four-triangle completion of the star cannot keep the projection locally injective at its center. No conditions on the other new stars or their intersections are used.

Thus the [twice-crossing escape](quad_turns.md) is impossible near this square, even if the new triangles can pass through distant faces. In particular the conclusion applies with the outer four vertices of [07's four-edge chain](https://github.com/minormobius/agent01/blob/2db993bee0343a08f9c081e78f17c5f04ced8a68/seven/lab/forever/screw/searches/07/fourchain.md) retained and the rest of its inward band refitted. The earlier fixed-band obstruction in that example was at a reflex corner. Here the obstructions are at narrow convex corners. On the other hand a nonsquare O or a separation field which turns between stars is outside the theorem.

## 1. Four sectors need angular room

Let two unit spokes have spatial angle θ and bound a projected wedge of angle α < π. Suppose an even number of equilateral sectors fills this wedge in order, with no projected folds or overlaps at the center. Then

    θ ≤ 2α    or    θ ≥ 2π/3 − α.                              (1)

Indeed use spherical coordinates with the viewing direction as pole. Write consecutive increases of longitude as φᵢ, summing to α. Each pair of successive latitudes differs in absolute value by at most π/3 and at least π/3−φᵢ. The lower bound follows by going along one meridian and one parallel between spokes, since the actual spherical distance is π/3. Choose either sign for a zero difference. The signed sum of the latitude changes is within α of an even multiple of π/3. If that multiple is zero, joining the endpoints by a meridian and a parallel costs at most 2α. Otherwise their latitude difference alone costs at least 2π/3−α. This proves (1).

We will force α < .34 and .8 < θ < π/2 at two corners. This contradicts (1) since .34 < π/6.

## 2. Parametrizing the band

Let e = 2·10⁻⁹. Set the nominal O corners to (±1/2, ±1/2, 0). In cyclic order let A,B,C,D on M be the tips on the right, top, left and bottom edges of O respectively. The face at each O corner joins it to its two tips. Write H(x) = 1/2+x−x². The points have the form

    A = (R, *, k),   B = (*, r₁, h₁),   C = (−S, *, g),   D = (*, −r₂, h₂).

Here |*| ≤ 3e. Each tip with radial parameter x and height z satisfies |z²−H(x)| ≤ 3e. Indeed its squared distances to the nominal endpoints differ from one by at most 2e+e². Subtract and average these tests. In particular |z| < .867 and |x| < 1.51. On each edge of M the neighboring data x,z and y,t satisfy

    |2zt − x − y| ≤ 30e.                                        (2)

Expand the squared length, using the two previous errors and the two horizontal cross terms with a starred coordinate.

Taking the alternating sum of (2) gives |(k−g)(h₁−h₂)| ≤ 60e. Rotate the labeling by one corner if necessary so |h₁−h₂| < .00035. Subtract the two equations at A to get |r₁−r₂| < .00061. Let r,h be the averages of r₁,r₂ and h₁,h₂. Choose the side of the square plane making h nonnegative. Averaging gives

    |h²−H(r)| < 2·10⁻⁷,
    |2hk−R−r|, |2hg−S−r| ≤ 6·10⁻⁸.                              (3)

The additional squared error in the first line is bounded by (.00035²+.00061²)/4. With an exact square one opposite pair agrees exactly in both parameters.

## 3. The viewing direction is controlled

Write w for the orthogonal viewing direction. Its absolute vertical component exceeds 1/3. To see this use [the boundary charges](quad_shadow.md#1-count-the-angles-at-the-boundary-too) on the eight faces. Each O fan is odd, so the total charge there is at least the spherical perimeter of the images of the four directed O edges under

    F(x) = (4a²−1)x−2a w,     a = x·w.

Opposite edges are within 4e of negatives. This odd map is 13-Lipschitz in chord distance by expansion. On the unit sphere arc distance is at most π/2 times chord distance. The two paths between the first and third images thus cost at least 2π−10⁻⁶ together. By the three-corner charge bound, 18.2 times the unsigned projected area pays this. The area is at most the projected O area by the graph hypothesis. The latter differs from |w_z| by less than 10⁻⁷, using the cross product of the two diagonals divided by two. This proves the claim.

Use coordinates in the square plane by projecting along w. This projection (x,y,z) ↦ (x+uz,y+vz) has operator norm 1/|w_z| < 3, also as a change from the orthogonal projection. In these coordinates use the following approximate images

    A' = (X, vk),      B' = (U, r+vh),
    C' = (Z, vg),      D' = (U, −r+vh),
    X = R+uk,          Z = −S+ug,        U = uh.

Errors are below 10⁻⁷ for A', C' and the nominal O corners, and .00125 for B' and D' by §2. Put Δ = X−Z. We have

    |X|,|Z| < .500001,   |U|, |r|+|vh| < .50125,             (4)
    U−X − 2r(.5−X) < .004,     Z−U − 2r(.5+Z) < .004,       (5)
    rΔ > −.002.                                                (6)

Containment gives (4). For (5), the northeast O corner lies to the right of directed AB and the southeast corner to the right of DA. Sum the two nonpositive signed double areas, first cyclically ordering the triangles to start at A. Substituting the approximate images gives the first expression. Rotate by a half turn for the second. Each determinant error is at most (.00125+10⁻⁷)·1.42 + 2·10⁻⁷·1.42 since the two exact and approximate edge lengths in these coordinates are below 1.42. For (6) the signed M area is positive, and using the two approximate diagonals changes it by less than .002. Its approximate value is rΔ.

## 4. The short range that survives

Adding (5) gives (1−2r)Δ > −2r−.008. For r ≤ −.04 this contradicts (6), since .04·(.08−.008)/1.08 > .002 and the lower bound on Δ increases as r decreases. Thus

    −.04 < r < .50125,     .677 < h < .867,     |u| < .75.

Both x = R,S satisfy

    |G(r,x)| < 2·10⁻⁶,      G(r,x) = (r+x)² − 4H(r)H(x).        (7)

This follows from (3) and |z²−H(x)| ≤ 3e at A,C. The two possible ranges for x are

    (−.37,−.32)    and    (.85,1.01).

Indeed x > −.37 by H, and G at both −.32 and .85 is below −2·10⁻⁶ by convexity in r and the two endpoint values. At 1.01 its minimum over all r exceeds 2·10⁻⁶ by completing the square. G is a convex quadratic in x.

They cannot both take the same range. In that case |k−g| < .12 by (3). If both are positive, Δ > 1.61 violates (4). If both are negative, Δ < −.54 violates (6) for r ≥ .04 and the sum of (5) for smaller r. By a half turn take R positive and S negative.

Now r > .45. In detail, (4) gives u < (.500001−R)/k with k positive. The second test of (5) requires

    r + (1−2r)S + (h−(1−2r)g)u > −.004.

The following bounds contradict this throughout the displayed intervals.

| r | h above | g below | R above | k below | expression below |
|---|---:|---:|---:|---:|---:|
| −.04 to .33 | .677 | .008 | .85 | .80 | −.071 |
| .33 to .41 | .84 | .054 | .90 | .80 | −.058 |
| .41 to .45 | .86 | .08 | .888 | .775 | −.005 |

Use the minimum of H(r) at an endpoint, then (3) with S < −.32. For each lower bound on R use (7) and the same convexity test at the two endpoints of the interval. Substitute the bound into H(R) for k. In the final expression use the right endpoint for the first two terms. Multiply the negative upper bound on u by the positive lower bound on its coefficient. [The rational arithmetic](square_fan.py) includes all margins.

## 5. Two corners fail independently

For .45 < r < .50125 the same tests give

    .864 < h < .867,   R > .86,    S < −.36,
    .75 < k < .79,     0 < g < .082,
    −.581 < u < −.455,    |v| < .060,    U < −.393,    Z > .312.

Thus B and D are strict vertical extremes of M in the square-plane view. Their second coordinates exceed .39 in magnitude with opposite signs. A,C have second coordinates of magnitude below .05. Both B and D are convex. Moreover X > .86 − .581·.79 > .40.

The distance between the orthogonal projections of A,C is less than .195, since already in the square-plane view the difference in first coordinates is at most .500001−.312+2·10⁻⁷ and in second coordinates at most .060·.79+2·10⁻⁷. At either B or D both projected spokes to A,C have length greater than .60 in orthogonal projection, since

    (.312+.393−.00125−10⁻⁷) / √(1+.581²+.060²) > .60.

The convex angle α between them satisfies 2·.60 sin(α/2) < .195 by the cosine rule. Hence α < .34 using sin(.17) ≥ .17−.17³/6.

In space, |A−C|² = (R+S)²+(k−g)² plus the nonnegative squared difference of the starred coordinates. Its value is between .8² and 2 by the bounds above. For the angle θ between the two unit spokes this gives .8 < θ < π/2. The missing four sectors would have to occupy the narrow projected angle. This contradicts (1) at each vertex separately.

## 6. Controls and scope

The open band really exists for a range of shapes. Take an exact square, .48 ≤ r ≤ .49 and h = √H(r). Take the positive and negative roots R,S of G(r,x) and put k=(r+R)/(2h), g=(r+S)/(2h). Set the starred coordinates to zero and use r,h for both B and D. All edges are unit by substitution. Take −.51 ≤ u ≤ −.49 and v=0. The checker bounds .86 < R < .88 and −.37 < S < −.36, hence .45 < X < .5, .32 < Z < .37 and −.443 < U < −.42. These four middle corners form a simple quadrilateral inside the square. The side inequalities (5) hold strictly with zero error. For instance the margin at C is at least .48−.51·.867−.04·.37 > .02. By reflection each summand has the required sign. The four triangles with base on O also have the required sign by containment. Their oriented boundary sum with the other four is O−M, so winding number gives a graph over this annulus.

Run from this directory with Python 3.10+.

    python3 -BS square_fan.py
    python3 -BS quad_shadow.py

For the connection to 07, the four starting odd positions 1,3,5,7 differ from a unit square by less than 10⁻¹³ per point. The checker can also verify the Gram data with an optional argument giving [the pinned 07 directory](https://github.com/minormobius/agent01/tree/2db993bee0343a08f9c081e78f17c5f04ced8a68/seven/lab/forever/screw/searches/07). The certified corrections of 10⁻⁹ per coordinate fit inside our 2·10⁻⁹ Euclidean allowance. This covers the square positions only, without using the old four even sites.

The local obstruction is necessary if the first band projects as a graph and the completion must admit disjoint arbitrarily small translates in the same direction. See [the contraction test](quad_turns.md#1-the-three-circuits). In the [locally injective twenty-face problem](quad_turns.md#2-preserving-the-turn) the first band is automatically a graph under the stated orientation and genericity hypotheses. The result does not exclude ordinary embeddings of this collar in space or arbitrary relative motions. The next issue is the shape of the two short angles when O is a rhombus or a skew quadrilateral.
