# A 62-fan screw strip and an obstruction on two circles

30 December 2026 · [Exact replay](long_arcs.py) · [62 fans](long_shift.json) · [61 fans](long_wave.json) · [Closing 81 in exchange for 130](long_swap.json) · [52-fan control](long_joint.md)

**All 46 original fans and 16 more fit simultaneously at every screw index.** There are 117 complete-star orbits, including a run of 29 along the fifth rim from 66 through 129. All three isolated missing fans require moving retained points. A separate placement completes the most resistant one, 81, while leaving 130 incomplete. The full sixth band still lacks 27 fans in the largest record. Even a completed sixth band would leave the unbounded-width problem open.

## Exact claims

Run the following here with Python 3.10 or later. Assertions must be enabled. Only the standard library is needed.

    python3 -BS long_joint.py
    python3 -BS long_arcs.py

The second command replays all three new records, compares the completed stars and certifies the local bounds below. For just one strip use `python3 -BS long_six.py long_shift.json`. All labels are full build(6) types before renumbering. The [long-chord construction](long_five.md) gives unit edges by circle and sphere intersections, then checks the triangles against all relative screw offsets using integer enclosures. The common rise is positive, so each finite-width strip is proper. The last column gives a separate injectivity tolerance in Euclidean motion per vertex. The perturbed positions need not preserve length.

| Fans | Vertex / edge / face orbits | Last offset | Pair representatives | Tolerance |
|---:|---:|---:|---:|---:|
| 54, swap | 295 / 699 / 404 | 10 | 1,713,566 | .0000004 |
| 61 | 314 / 744 / 430 | 10 | 1,941,235 | .0000016 |
| 62 | 316 / 749 / 433 | 9 | 1,780,929 | .0000004 |

The 61 record adds 76, 80, 83, 84, 86, 95, 97, 120 and 133 to the 52 control. Adding 132 then gives 62. The center 132 moves between .042468 and .042469, its two shared tips 153 and 221 move between .126236 and .126237 and between .029634 and .029635 respectively. Of the retained three-parent choices, exactly **352** changes sign. The records certify endpoints. The refit does not give a collision-free continuous motion.

An isolated gap has both immediate rim neighbors complete. In the 61 record these gaps are 81, 100, 107 and 132. In the 62 record they are 81, 100 and 107. At 81 the [three-point argument](long_joint.md#sharp-three-point-displacement-bound) applies again. The distance between 218 and 170 exceeds 1.986047 and 1.996427 respectively. In the second case at least one of 81, 218 and 170 must move more than **.239971**. Holding 81 fixed forces at least one tip to move more than **.459669**.

In the swap record the completed list is the 52 control less 130, plus 80, 81 and 84. The construction retains 129. At 130 the two-circle obstruction needs only three retained triangles with their indicated screw offsets. These are (70,196,248) at +7 and (18,49,50) and (49,132,133) at zero.

## Two-circle obstruction

Suppose a missing sector consists of OUX, OXY and OYV, with O,U,V given and OU and OV unit. Hold the listed retained points within the coordinate tolerance in the table, maintaining the unit conditions. A valid extension requires X and Y on their respective circles and |X−Y|²=1. The following bounds exclude that value. Each survivor count is an upper bound on the number of parameter intervals left after removing proved crossings. An interval can contain impossible points.

| Record | O | Coordinate tolerance | Intervals per circle | Survivors X / Y | Squared distance at most | Or at least |
|---|---:|---:|---:|---:|---:|---:|
| 61 | 100 | .0005 | 512 | 185 / 145 | .973 | 1.222 |
| 61 | 107 | .00005 | 512 | 92 / 80 | .341 | 1.402 |
| 61 | 132 | .0001 | 512 | 308 / 102 | .563 | 1.048 |
| 62 | 100 | .0005 | 512 | 185 / 145 | .930 | 1.268 |
| 62 | 107 | .0001 | 512 | 99 / 84 | .462 | 1.731 |
| 54, swap | 130 | .0002 | 1,024 | 296 / 111 | .988 | 1.026 |

The tolerance is per Cartesian coordinate of each retained point used in that test, in the fixed index-zero frame. The checker moves each referenced occurrence to its stated offset before widening the intervals. The conclusions therefore apply to a refit that breaks screw symmetry too. At a different index apply the same test in its transported frame.

**Proof.** Write u=U−O. Take e parallel to u crossed with the vertical axis, normalized to length √3/2. The checker verifies positive norm before division. Put f=u×e. Then all possibilities are covered by

    X−O = u/2 + σ ((1−t²)e + 2t f)/(1+t²),    −1 ≤ t ≤ 1,    σ = ±1.

Each sign covers a closed semicircle. Use the same formula with V for Y. For every proposed outer triangle test the retained faces in the witness table of [long_arcs.py](long_arcs.py). All three types of every such face are retained, and the strip generator keeps every full face on retained types. For an edge p to q against triangle a,b,c solve

    p−a = s(p−q) + x(b−a) + y(c−a).

If the Cramer numerators of s, 1−s, x, y and 1−x−y have one strict sign, their common denominator has that sign and the edge interior pierces the triangle interior. Each numerator is affine in the single moving apex by determinant multilinearity and alternation. Multiplication by 1+t² therefore yields a quadratic. Its degree-two Bernstein coefficients on [−1,1] are A, 2B−(A+C)/2, C where A,B,C are its values at −1,0,1. Subdivide at the midpoint by averaging adjacent coefficients twice. The nonnegative Bernstein basis sums to one, so a strict common sign across all five rows certifies piercing throughout the closed interval. The interval arithmetic encloses the coefficients for all allowed retained positions.

For every remaining pair of intervals evaluate the squared distance by subtracting the two enclosed spokes. The bounds in the table follow by outward rounding. No angle sampling enters the proof. As a control, delete only 353 and 354 from the successful 62 record. The obstruction for 132 then leaves a possible unit distance, as required by the known completion.

## Joint search

The [solver](long_relax.py) moves nonspine orbit representatives together, fitting unit lengths and penalizing triangle intersections by sparse damped least squares. The [contact code](long_contact.cpp) differentiates the chosen separating axes through the rotations. For triangles with exactly one common vertex, translate it to zero and reflect the second pair of edge vectors. The triangles intersect again precisely if zero belongs to the convex hull of these four vectors. A convex dependence gives equal positive combinations on the two sides and scaling puts the common point inside both triangles. Nondegeneracy prevents a dependence using just one side. Conversely a second intersection gives the dependence directly. This test helps the search escape crossings where two opposite edges nearly touch.

The numerical search proposes only integer circle guides and three-parent signs. It replays the exact construction and all pair checks before saving. The separate grid tolerance is checked by the replay command. To reproduce the successful 132 refit with NumPy and SciPy installed, use a fresh output path.

    g++ -std=c++17 -O3 -Wall -Wextra -fPIC -shared long_contact.cpp -o /tmp/long-contact.so
    OPENBLAS_NUM_THREADS=1 python3 long_relax.py /tmp/long-contact.so long_wave.json /tmp/shift132.json 132 --seed 132 --attempts 2
    python3 -BS long_six.py /tmp/shift132.json

This produced the committed 62 record byte for byte here. Numerical results can vary by platform. The default heuristic adds temporary repulsion between nearby vertices. With `--fold` the initial link follows the old link from both ends and bridges the middle in two or three steps, with a small perturbation before fitting. The 61 record came from combining two different extensions. Use a common source record, an output path and `--merge left.json right.json` to add their two displacement fields on shared types and refit the union. The source must have precisely the intersection of the completed lists. The order of merging can change the result. A failed fit proves no exclusion.

## Where to resume

The trial at 81 can transfer the obstruction to 130. Transporting just 170 and 259 from the swap into the 62 record, then reseeding 219 and the private pairs at 130 and 131, gave no accepted record in 45 exploratory refits. All 62 old completions were required. That trial used temporary code in `/workspace/pleat3/scratch/longnext/v3/transfer.py` if still present. Its negative result has no role in any certificate.

The next coupled search should include the three retained triangles from the swap proof as explicit moving targets. One approach is to place the two new tips on a pair of arcs whose distance can be one, identify the old triangle cutting each arc, then move that triangle and its neighbors before restoring the incident stars. The earlier optimizations start by minimizing all contact errors together. The two-circle proof identifies which conflicts to resolve first. At 100 the analogous test uses only three retained triangles, all at offset +2. A general extension still needs a rule with compatible incoming and outgoing boundary geometry at every depth.
