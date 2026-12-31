# The exact motion of the tenth star

31 December 2026 · Computer-assisted proof draft for audit · [Verifier](long_straight_motion.py) · [Nine fixed stars and the chord theorem](long_straight_diamond.md)

**Theorem.** The injective unit completions of center 5 with the nine stars fixed form a **single open interval**. At its lower end edge 5–34 meets edge 30–31. At its upper end edge 5–33 meets edge 24–25. The parameter passes through a flat fold at 5–24 in the interior. Throughout this motion the chord list at 5 is constant with eleven long chords.

Use the [circle and sphere formulas](long_straight_diamond.md#the-two-branches) with origin at 5, chart −1, positive sphere sign and X = 33, Y = 34. Extend this chart to −1 ≤ t ≤ 2. The rest of the circle uses chart +1 on [−1/2,1], since opposite chart coordinates satisfy tt′ = −1. The previous exclusion rules out the negative sphere sign on the entire circle. Write [i,j,k,l] for det(j−i,k−i,l−i).

The endpoints are the unique zeros of the following functions in the indicated windows. Bounds in the final column are in units of 10⁻¹².

| Endpoint | Function | Window | Certified bounds |
|---|---|---|---|
| Left | [5,34,30,31] | [−0.078,−0.077] | (−77322998387,−77322998386) |
| Right | [5,33,24,25] | [1.049,1.050] | (1049496709104,1049496709105) |

In particular 0 belongs to the admissible interval. The determinant of the consecutive rays 6,24,33 is 3t/(2(1+t²)). This supplies the flat position and both strict signs allowed by the chord theorem.

## How the boundary works

Use r,s,b,h,m equal to 34,30,31,4,+1 on the left and 33,24,25,6,−1 on the right. Put D = [5,r,s,b], let z be the other moving tip, and n = r × (b−s) in the coordinates centered at 5. On the entire endpoint window the replay verifies that D has positive derivative and changes sign. The derivative of the sphere factor k = √((2+4q)/(1−q)) is 3q′/(k(1−q)²). The remaining derivatives use the product and quotient rules. The checker covers each window by 100 closed intervals and bisects 35 times for the bounds.

On the same window it verifies

    m[h,s,b,5] > 0,    m[h,s,b,r] < 0,
    m[5,r,h,s] < 0,    m[5,r,b,h] < 0,
    m n·z > 0,         m n·h < 0.

If mD < 0, edge 5–r pierces face h,s,b. The first two inequalities make the segment straddle the plane. The three oriented volumes around the triangle all have the same strict sign, placing the piercing in its interior. At D = 0 the intersection lies strictly inside edge s–b by the two remaining strict triangle signs. In both cases injectivity fails.

For mD > 0 the old face h,s,b and the moving face 5,r,z are strictly separated by projection onto m n. The projections of s and b are both −mD, and those of 5 and r are zero. For the other moving face 5,r,s the vertices b and h lie strictly on the same side of its plane, by the signs of D and [5,r,s,h]. Only the common vertex s is shared. This handles exactly the two pairs set aside at each end of the interval.

## Remaining faces and parameters

The replay uses all 120 moving versus old pairs and all three moving versus moving pairs. In the middle window all 148 partitions of shared vertices are checked. In the end windows 145 partitions remain after the two pairs just handled. Each interval is subdivided until each required partition has a separating projection. Directions computed from interval midpoints are only candidates. The separation inequality uses the lower and upper bounds of the full boxes. The check covers all three windows in 323 leaves.

For every remaining parameter outside the windows the checker verifies a strict piercing. This takes 2,303 leaves over the two charts. Thus there are no further components or isolated solutions. The chart is one-to-one on the stated interval, and the inverse there is t = −X·v/(3/4−X·u), so the parametrization is a homeomorphism.

Run in order with Python 3.10 or later and assertions enabled.

```sh
python3 -BS long_straight_diamond.py
python3 -BS long_straight_diamond_bound.py
python3 -BS long_straight_motion.py
```
