# Joint refit of the sixth band

30 December 2026 · [Control with 46 fans](long_six.md) · [52-fan witness](long_joint.json) · [Exact replay and comparison](long_joint.py)

**One proper screw strip now contains all 46 old fans plus 56, 69, 70, 82, 94 and 141.** This closes five of the six gaps that already had a completed fan on both sides. Only 81 of those six remains. The five-ring disk at every spine vertex is intact. There are 37 missing sixth-ring fans in this record.

Run `python3 -BS long_joint.py` here with Python 3.10 or later. The proof uses the [spine and recursive unit construction](long_five.md) and the original [strip generator](../../strip.py). The new record has 291 vertex, 689 edge and 398 face orbits, including 107 full-star orbits. The longest completed boundary run has 19 centers from 66 through 119 in rim order. The height bound requires testing through offset **10**. The replay checks 1,663,043 face pairs up to the screw, with 4,866, 1,585 and 505 overlapping boxes sharing zero, one and two vertices respectively. The separate grid test gives an injectivity tolerance of 0.000004 Euclidean motion per vertex. Such motions need not preserve length.

## Which motions mattered

Here and in the checker all labels refer to the full build(6) numbering. The spine stays fixed. Old centers can move even deep inside the strip, and of the old three-parent choices exactly 99 and 131 switch signs. At 69, tip 194 moves between .257 and .258 while 158 moves between .056 and .057. At 56 and 82 the respective tips 179 and 220 move by more than .207 and .572. This explains how all three local exclusions in the control can coexist with this construction. No continuous path of unit embeddings between the two records is asserted.

## Sharp three-point displacement bound

Let O be a center and U,V the two unit spokes' endpoints. Suppose their distance is 2h with √3/2 < h < 1. To add a common unit neighbor of O,U,V, the new half-chord must be at most √3/2. Indeed both tips must be on the circle of radius √3/2 about the axis through O and the new neighbor. Set

    a = 1/2 − √(1−h²),    b = h − √3/2.

If the center moves by at most c and each tip by at most t, then

    t² ≥ b² + max(a−c,0)².

To prove this, write M=(U+V)/2 and H=(U−V)/2. The length of M−O increases from √(1−h²) to at least 1/2, while |H| decreases by at least b. Thus |ΔM| ≥ max(a−c,0) and |ΔH| ≥ b. The mean of the squared tip motions is |ΔM|²+|ΔH|² by the parallelogram law.

The bound is sharp for just these three points. Take e along M−O. Move O by −min(c,a)e and M by max(a−c,0)e. Shrink H along itself to length √3/2 and take the new common neighbor one unit from the new center along e. Orthogonality gives equality for each tip. Since 0 < b < a (the absolute slope of √(1−h²) exceeds one on this interval), the best common displacement cap is (a²+b²)/(2a). This follows by setting c=t and solving the inequality on [0,a].

For 81, U=218 and V=170 at the same screw index. The new distance lies strictly between 1.980952 and 1.980953. Hence at least one tip must move more than .124450, or **more than .383093 if the center is fixed**. Even when all three can move, one of them must move **more than .202531**. The checker brackets all three bounds to one millionth. These are necessary conditions for any completion relative to these coordinates, even without screw symmetry. Extra triangles can raise the cost. The sharpness example alone says nothing about them.
