# Nine low stars around a flat hinge and the tenth closure

31 December 2026 · [Exact placement](long_straight_diamond.py) · [Complete exclusion](long_straight_diamond_bound.py)

The [flat hinge](long_straight_flat_count.md) admits a larger example. Centers 7 and 1 share a flat edge. The four surrounding edges across their two common faces are narrow. A half-turn around 0–2 exchanges the centers. Close 0,2,3,8,6,11,4 in that order by the listed circle guides and final sphere intersections. Seven full stars have eight long chords and two have seven. The patch has 33 vertices and 40 triangles.

Closing 5 with guide (6,1,2) and positive branch gives **ten full stars including the whole radius-two disk around 7**, with 35 vertices and 43 triangles. This adds a star with eleven long chords. Run `python3 -BS long_straight_diamond.py`. The checker identifies every link in the abstract tiling, replays exact unit constructions and checks 780 then 903 face pairs. Each partition of the shared vertices between a pair leaves strictly separated convex hulls by integer projections with grid error allowed. This excludes any extra intersection by cancelling common barycentric mass.

**Sharp closure theorem.** Keep these nine stars fixed. Every injective completion at 5 has exactly eleven long chords. In the link order 30,4,7,6,24,X,Y with slots numbered from zero, the only short nonedges are **03,04,46**, all strictly below one. The signs of the consecutive ray determinants are +,−,−,+,?,−,−. Both nonzero signs at the question mark occur. The positive sign is realized by the guide above and the negative by (2,0,2). Both pass all 903 face pairs. Only the positive sphere-intersection branch can occur.

## The two branches

Freeze the nine stars. In coordinates centered at 5, let d be ray 24, u ray 6 minus d/2, v = d × u and a ray 30. The link is 30,4,7,6,24,X,Y. All choices are covered by

    X = d/2 + chart ((1−t²)u + 2tv)/(1+t²)
    Y = (X + a + sign √((2+4q)/(1−q)) (X × a))/(2+2q)

where q = X·a, both signs are independent and −1 ≤ t ≤ 1. This follows from the unit circle about d and the two unit rays having dot product 1/2 with X and a. The interval checker verifies −1/2 < q < 1 on every terminal box.

## The contact at 4

The previous 15 unresolved intervals were all near Y = 4. A link test handles both sides including equality. It applies to any consecutive unit rays x,y,a,b,c in a seven-star. Write [r,s,t] for the determinant with those columns. Put w = a × (b+y). Suppose

    1/2 + b·y > 0,
    [a,b,c] < 0,  [w,b,c] < 0,  [c,y,a] > 0,
    [x,a,b] < 0,  [b,x,w] < 0,  [a,x,y] > 0.

Then the star is impossible. Indeed y−b is perpendicular to both a and b+y. Since [a,b,w] = 1/2 + b·y > 0, write y = b + λw. At λ = 0 the two distinct vertices coincide.

* If λ < 0, the four numbers [a,b,c], −[y,b,c], −[c,y,a], [b,y,a] are strictly negative. The last equals λ[a,b,w]. They are the coefficients of a dependence of y,a,−b,−c. Thus the arcs ya and bc cross.
* If λ > 0, the four numbers [y,a,b], −[x,a,b], −[b,x,y], [a,x,y] are strictly positive. The third equals −λ[b,x,w]. The arcs xy and ab cross.

A positive combination of the endpoints on each side giving the same vector produces a collision inside the two fan triangles by rescaling toward the center. Here use x = X, y = Y, a = 30, b = 4, c = 7.

## Replay

Run `python3 -BS long_straight_diamond_bound.py` in this directory with assertions enabled. Subdivide the closed chart intervals, using integer interval arithmetic. Each terminal interval must certify a strict segment crossing of a disjoint triangle by signed volumes, intersecting link arcs by strictly same-signed alternating minors, the preceding contact test, or the full claimed pattern on the positive branch. An unresolved interval fails the proof.

Of **1,650** terminal intervals, 1,261 have a segment crossing, 236 have an arc crossing, 74 pass the contact test, and 79 satisfy all required chord and sign tests. The last category is a necessary condition. No admissibility of every parameter in these intervals is assumed. The lower bound concerns this fixed patch only. Releasing the incoming tip 30 would require refitting both 4 and 5.
