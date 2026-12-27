# Two neighboring stars cannot close together

Seven around in three dimensions · 27 December 2026 · Computer-assisted proof submitted for review

[Inspect the crossing](https://proofs.mino.mobi/seven/explore/accordion.html#neighbors) · [Checker](neighbors.py) · [40 positions](neighbor_patch.json) · [The two separate constructions](ACCORDION.md)

**Result.** Start with the R565-open disk with 384 complete fifth-ring stars. At every time on each of its nine paths, for every pair of opening scales in (0,1], no embedded extension by unit equilateral triangles can complete **both R1494 and R921**. This includes the original disk. All six new vertices are free. No uniform positive clearance is assumed.

At R566 scales at most 1/16, each star separately has an explicit embedded completion. This is therefore a compatibility obstruction. Even a search allowed to discard both earlier placements and choose all the new faces together cannot complete this pair on the given sheet.

The result is local. It says nothing universal about all double folds, other disks or the existence of an infinite sheet in three dimensions.

## The local statement

Use the abstract radius-seven disk and require intersections of any two faces to be exactly their common abstract subface. Consider the following part of the disk.

| Label | O | A | B | C | E | J | H |
|---|---:|---:|---:|---:|---:|---:|---:|
| Vertex | 566 | 1493 | 1494 | 921 | 567 | 1495 | 920 |

| Label | P | Q | R | S | L | K |
|---|---:|---:|---:|---:|---:|---:|
| New vertex | 2421 | 3922 | 3923 | 2422 | 2423 | 3924 |

The link cycles to be completed are

    B   O — A — P — Q — R — S — C — O
    C   O — B — S — K — L — J — E — O.

Thus BCS is the common new triangle. The union requires eight new faces. In particular QR must be a unit edge.

Take the 40 labeled centers in [neighbor_patch.json](neighbor_patch.json), in units of 10⁻⁷ edge lengths. Allow every listed point to vary in a closed Euclidean ball of radius 0.000062 about its center, except H, whose radius is 0.0035. Require the old triangles induced on the listed labels together with A and B to be present. Write Rot(I,J,X,q) for a right-handed rotation of X about I→J through twice the arctangent of q. Require

    B = Rot(O,C,E,v)          0 < v ≤ 0.0076
    A = Rot(B,O,C,u)          0 < u ≤ 0.0014.

**Local theorem.** No such patch can have both link cycles embedded. The parameters u and v are independent. The remaining old vertices can be discarded.

To recover the disk result, the checker reconstructs all nine analytic lifts by [the earlier proof](ACCORDION.md). The original signed half tangents are −u and v in the conventions of that proof. Reversing the first axis accounts for the sign. The tightening multiplies both magnitudes by the R566 parameter. Direct interval evaluation verifies both upper bounds. Among the other 40 positions only H moves at R566. The checker uses sixteen equal intervals in the opening parameter to enclose H. R534 changes none of these positions.

Every support ball contains the full enclosure of its corresponding point **plus 1/20000 in radius**. Thus a refit from any of these configurations is still excluded if each of the 40 points moves at most 0.00005 and the two hinge bounds and required unit faces are respected. The hinge bounds are part of this assertion. There is no claim that a larger displacement suffices.

## How to read the certificate

All computations use integer enclosures with outward rounding as in [the fold proof](ACCORDION.md). The local checks use no fitted coordinates beyond the explicit forty balls. Labels in a piercing witness list an edge followed by a triangle. The checker verifies that they are disjoint in the abstract disk, then tests the five signed determinants of the points. A strict piercing is forbidden.

There is a second test at a common vertex. Write four rays from that vertex as columns. Delete each column in turn and multiply the determinants by +, −, −, +. If the resulting coefficients are a,b,c,d, cofactor expansion gives

    a ray₁ + b ray₂ = c ray₃ + d ray₄.

Four equal strict signs give an intersection between the first and second sectors arbitrarily close to the vertex. If the first three signs agree and the fourth coefficient vanishes, ray₃ itself lies inside the first sector. For two tests differing only in the last column, the fourth coefficient is common. Opposite triples of strict signs therefore suffice to force an intersection in at least one test. This reasoning includes equality, even though the ball routines return zero for any sign they cannot certify.

### First restrict the two arms

The following numbers are bounds on the neighborhood, deliberately wider than those obtained on the smaller family in the earlier note. Divide v into 16 closed intervals. The full range of u is allowed in each.

1. Finish C first. S lies on the circle about BC through O, and L on the circle about CJ through E. Use the [two-circle test](ACCORDION.md#restricting-both-angles-before-building-either-fan), including both possible roots for K. In quadrant two, parameter x means an angle of π/2 + 2 arctan(x). The only surviving S angles are in that quadrant with 356/512 < x < 420/512. The turn from E to L has half tangent in (0,20/1024]. Every excluded box is covered by an actual piercing, a cone intersection, or lack of real roots. A singular or inconclusive root calculation cannot exclude a box.
2. P is on the circle about BA through O. Outside quadrant two with 88/128 ≤ x ≤ 105/128, the checker obtains an old piercing or a cone intersection. At B it compares AP against CO and CS. These tests have the same fourth coefficient. At A it can use BP against OH. For angles close to zero, it divides P−O by the absolute half tangent before testing a minor containing both points. At zero P would coincide with O. Likewise it uses (A−C)/u for any minor containing both A and C.
3. Now write m for the signed half tangent taking A to Q about BP, and n for the one taking C to R about BS. In each case two successive rotations enclose the new triangle. The checker tests the arm against the old sheet over both angles. The only intervals left for either m or n are

       low      [−3/29, 1/4]         about −11.81° to 28.07°
       high     [  1/2, 7/8]         about  53.13° to 82.37°.

   Indeed, quadrant one uses the half tangent directly. Its six excluded sixteenths have indices 4 through 7, 14 and 15, counting from zero. Quadrants two and three are excluded. Quadrant four keeps only the last three sixteenths. Its parameter x gives half tangent (x−1)/(x+1), yielding −3/29 at x = 13/16. A zero turn identifies Q with A or R with C and is impossible.

The rational quadratic arcs in these tests have positive homogeneous weights. Consequently the three controls enclose a whole arc by convexity. Bisection covers both closed halves. Where two angle ranges are nested, the interval for the second rotation includes all positions of the first hinge in the parent box.

### Then eliminate the four combinations

Use a proper rigid motion so B is the origin, O = (0,0,1) and C = (√3/2,0,1/2). Set E = Rot(O,C,B,−v) and A = Rot(B,O,C,u). The last calculation even allows u ≤ 1/700 and v ≤ 1/130. In these coordinates write

    A − C = u α           E = v η.

These factored vectors follow by substituting the half tangent into the rotation formula before taking interval bounds. The checker does the same with Q−A and R−C, keeping their magnitudes outside the divided differences. The test never divides by an interval reaching zero.

| Q turn | R turn | Reason |
|---|---|---|
| Low | Low | The triangle inequality through A and C gives length QR ≤ √3 (1/4 + 1/700 + 1/4) < 1. Each rotation circle has radius √3/2. |
| High | High | On every box the upper distance between Q and R is strictly below 1. |
| Low | High | A negative m makes BQR meet BAP away from B. For positive m the edge EC pierces BPQ or BQR overlaps a sector at B. |
| High | Low | A negative n makes BQR meet BCS away from B. For positive n the edge EC pierces BSR. |

For a negative low turn, take the rays (A,P,Q,R), or (C,S,R,Q) on the other side. The checker verifies four positive signed minors, substituting the divided difference for ray₃ minus ray₁ whenever both occur.

For a positive low turn write X,Y for P,Q or S,R. If Y−C lies in a positive cone generated by vectors z, the following five strict tests on every generator suffice for EC to pierce BXY. Brackets denote the determinant of three columns.

    [−C, X, z] > 0      [η, X, Y] > 0      [E−C, X−E, z] > 0
    [η, C, z] > 0       [C, η, X] > 0.

These are the signed affine minors in the order E,C,B,X,Y, with common positive factors removed. For R, the only generator is (R−C)/n. For Q set γ = (Q−A)/m. Then Q−C = u α + m γ. On u ≤ m ≤ 1/60 take γ and γ+α. On 1/60 ≤ m ≤ 1/4 take γ and γ+α/10, since u/m ≤ 60/700.

**The very small positive turn.** When 0 < m ≤ u, put λ = m/u. Then (Q−C)/u = α + λγ. For 0 ≤ λ ≤ 3/4 compare the rays (Q,R,C,O) and (Q,R,C,S). The first three signed minors are respectively positive and negative, so their common fourth minor forces a crossing. For 3/4 ≤ λ ≤ 1 all four signs of the first test are positive. The determinants containing Q and C are linear in their difference after subtracting columns, so checking the generators at the endpoints of each λ interval suffices. The remaining columns still range over their full boxes. This is the case that a fixed angular mesh can miss as u tends to zero.

## Replay and scope

Run with Python 3.11 or later and assertions enabled from the root of the review branch. No third-party libraries are used.

    python3 -S seven/lab/refit/fanlimit/neighbors.py
    python3 -S seven/lab/refit/fanlimit/neighbors.py --paths

The first command checks the local theorem. The second also replays the original disk proof, the two separate continuations and the inclusion of all nine paths. The viewer uses floating-point samples solely to illustrate the mechanism.

| Test | Terminal exclusions |
|---|---:|
| L arcs | 544 |
| S,L boxes by direct piercing | 8,807 |
| S,L boxes by both roots | 5,785 |
| P arcs | 497 |
| P,Q boxes | 16,101 |
| S,R boxes | 13,292 |
| Both high | 91 |
| Negative Q and negative R cases | 351 and 418 |
| Positive R case | 11 |
| Positive Q at or above u | 118 and 11 |
| Positive Q below u | 4,064 |

There are 45,026 exclusions in the angle restrictions and 5,064 terminal boxes in the last geometric tests, plus the low–low inequality. Each terminal test covers a continuum of placements.

The next construction can use the 40 support positions and hinge signs as a rejection test before solving a full ring. The final four-case argument depends only on the two angular intervals and the bounded hinges. A promising refit must open an additional arm angle, change the range of P or S, or leave those hinge bounds. The separate missing fifth-ring star at R565 remains open.
