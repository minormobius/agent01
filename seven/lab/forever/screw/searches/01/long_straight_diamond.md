# Nine low stars around a flat hinge and the tenth closure

31 December 2026 · [Exact placement](long_straight_diamond.py) · [Partial exclusion](long_straight_diamond_bound.py)

The [flat hinge](long_straight_flat_count.md) admits a larger example. Centers 7 and 1 share a flat edge. The four surrounding edges across their two common faces are narrow. A half-turn around 0–2 exchanges the centers. Close 0,2,3,8,6,11,4 in that order by the listed circle guides and final sphere intersections. Seven full stars have eight long chords and two have seven. The patch has 33 vertices and 40 triangles.

Closing 5 with guide (6,1,2) and positive branch gives **ten full stars including the whole radius-two disk around 7**, with 35 vertices and 43 triangles. This adds a star with eleven long chords. Run `python3 -BS long_straight_diamond.py`. The checker identifies every link in the abstract tiling, replays exact unit constructions and checks 780 then 903 face pairs. Each partition of the shared vertices between a pair leaves strictly separated convex hulls by integer projections with grid error allowed. This excludes any extra intersection by cancelling common barycentric mass.

## How much of the last circle remains

Freeze the nine stars. In coordinates centered at 5, let d be ray 24, u ray 6 minus d/2, v = d × u and a ray 30. The link is 30,4,7,6,24,X,Y. All choices are covered by

    X = d/2 + chart ((1−t²)u + 2tv)/(1+t²)
    Y = (X + a + sign √((2+4q)/(1−q)) (X × a))/(2+2q)

where q = X·a, both signs are independent and −1 ≤ t ≤ 1. This follows from the unit circle about d and the two unit rays having dot product 1/2 with X and a. The interval checker verifies −1/2 < q < 1 on every terminal box.

Run `python3 -BS long_straight_diamond_bound.py`. Each closed interval splits into two closed halves until it certifies a strict segment crossing of a disjoint triangle by signed volumes, at least eleven long distances (code −1), intersecting link arcs by strictly same-signed alternating minors of two rays and two negated rays (99), or reaches depth 38.

Of 1,221 terminal intervals **15 remain open**, all on chart +1 and sign −1, with total t width at most 15/2³⁷. The replay prints their endpoints in units of 10⁻¹²⁰. The positive branch has sharp minimum eleven for this fixed input. The other branch still needs a contact analysis at the remaining endpoints before claiming a global minimum for the closure. Changing any of the nine stars is a separate problem.
