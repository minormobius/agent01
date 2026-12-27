# Two neighboring stars cannot close together

Seven around in three dimensions · 27 December 2026 · Computer-assisted proof submitted for review

[Inspect the crossing](https://proofs.mino.mobi/seven/explore/accordion.html#neighbors) · [Checker](neighbors.py) · [40 positions](neighbor_patch.json) · [The two separate constructions](ACCORDION.md)

**Result.** Start with the R565-open disk with 384 complete fifth-ring stars. At every time on each of its nine paths, for every pair of opening scales in (0,1], no embedded extension by unit equilateral triangles can complete **both R1494 and R921**. This includes the original disk. All six new vertices are free. No uniform positive clearance is assumed.

At R566 scales at most 1/16, each star separately has an explicit embedded completion. This is therefore a compatibility obstruction. Even a search allowed to discard both earlier placements and choose all the new faces together cannot complete this pair on the given sheet.

**Corollary for all three 384-star fits.** The same pair is impossible on the other two fits along their nine original paths. On the R566-open fit, R1494 itself is missing and cannot be inserted. On the R567-open fit, even R921 alone cannot be completed. [Proof for those two cases](#the-other-two-fits).

**Construction.** On the R567-open fit, removing one old vertex unlocks R921. The unique best label for preserving fifth-ring stars is R348. It retains 382 of 385. [See the four new constructions](#four-explicit-extensions).

These results concern three particular families. The existence of an infinite sheet in three dimensions remains open.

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

## The other two fits

Keep the original positions of the two [exchange fits](README.md#one-branch-always-hits-the-star-of-r212), at any time on any of the nine paths. Only the first, R565-open family additionally uses the two tightening motions here.

**R566 open.** B itself is missing. Giving it a complete star requires BA, BC and BO to be unit edges. The two possible solutions at A,C,O have already been excluded by the last-tip calculation in `last_gap.check_exchange`. On one branch BC pierces the old triangle (212,347,566). On the other it pierces (347,919,1492). These triangles are present on this fit and have no vertex in common with BC. The earlier checker allows a displacement of 0.0002 at each supporting site.

**R567 open.** B is present. The missing label here is R1496, which the link at C does not need. Retain only the 33 old sites used by `other_fits` and permit an extra displacement of 0.001 at each site, subject to the unit constraints. Even with this freedom the star at C cannot be completed.

To prove it, enclose those sites over the nine paths with `last_gap.enclose`. S must be on the circle about BC through O. L must be on the circle about CJ through E. Cover the product of their full circles using sixteen pairs of rational quadratic quadrants, alternating bisections between the two variables. For any surviving pair, K is a unit from C,L,S. Test both roots of this three-sphere problem. The 33 edge–triangle witnesses listed in `EAST` use only required faces and edges. The checker validates these incidences against the abstract disk and tests the strict minors on each box. Singular or unresolved boxes must be subdivided.

| Exclusion on the R567-open disk | Terminal boxes |
|---|---:|
| Piercing before placing K | 706 |
| Neither real root exists | 18 |
| Piercings on both branches | 216 |
| **Total** | **940** |

This argument leaves R1496 entirely unplaced. The obstruction at R921 is independent of the missing-tip obstruction at R567.

## How much has to come out to let R921 in?

Fix the R567-open sheet at any time on any of its nine paths. A deletion takes out one old vertex and all incident edges and faces. Keep every surviving vertex in its old position, including any edges left without a triangle. Add the three missing neighbors of R921 and their induced faces. Require all seven triangles at R921.

**One deletion is necessary and sufficient. The maximum number of complete fifth-ring stars after one deletion is 382, uniquely attained by removing R348.** Here uniqueness refers to the deleted label. The new placements need not be unique. A removal is an experiment on a punctured sheet. It does not solve the problem of putting that star back.

### Four explicit extensions

Take S = Rot(B,C,O,m/10⁶) and L = Rot(C,J,E,n/10⁶). Choose K at unit distance from C,L,S using the sign of its displacement along (L−C) × (S−C).

| Remove | m | n | Sign | Complete on ring five | Missing on ring five |
|---|---:|---:|:---:|---:|---|
| R348 | −1336168 | 3168 | − | **382** | 348, 567, 568 |
| R596 | −1336168 | 3168 | + | 381 | 366, 567, 595, 596 |
| R219 | 15512161 | 17307 | − | 380 | 358, 359, 567, 584, 585 |
| R223 | −1054830 | 4739 | + | 380 | 365, 366, 567, 595, 596 |

R348 and R596 have exactly the same S and L. Reflecting K in the plane of C,L,S exchanges the two new fans. At the negative root the old edge R213–R348 pierces CSK. At the positive root R223–R596 pierces CSK. The checker also verifies an old piercing in each of the last two rows.

The induced complex has 1,626 vertices and 2,235 triangles in each case. Seven old triangles leave and BCS, CSK, CKL and CLJ enter. Both rotation circles preserve the required unit edges. The root test verifies −1/2 < (L−C)·(S−C) < 1 over all nine paths, so the chosen root exists and varies continuously. The uncut replay already bounds the clearance of all retained old subfaces. For every pair involving a new triangle, split common vertices in all ways between the two simplices to obtain the maximal disjoint subfaces. Include old edges that have lost their last incident triangle. For each resulting pair the checker finds an integer direction in which the projected gap, divided by the length of the direction, exceeds 0.002 plus the largest position error on each side. This proves strict clearance above 0.002 throughout the motions.

### Why no other removal can keep as many stars

Of the 1,624 old labels, 1,591 lie outside the 33-site obstruction and leave it intact. Five labels within it are required by the link itself, namely O,B,C,J,E. Deleting any of those precludes the required star. This leaves 28 labels. The table settles four. Removing R347 already loses R347, R565 and R566 in addition to the missing R567. So even if this removal succeeded it could retain at most 381 fifth-ring stars.

For each of the other 23 labels, discard every witness that uses a missing edge or face. Add witnesses from `EXTRA` only when both the edge and triangle survive. Repeat the full two-circle proof, this time on the original paths with no extra displacement. The 23 covers total 10,396 terminal boxes, with 8,437 direct piercings, 204 root exclusions and 1,755 cases of piercing on both branches. None of these deletions can work, even with arbitrarily small clearance.

**At clearance 0.002 these four are the entire list.** To settle R347 at this clearance, run one more cover. In addition to the piercing tests, compare each of the sectors CKL and CSK at C with each of CEO, CBO and CEJ using the four strict signs above. For small boxes the checker can sharpen the two roots with the three unit equations as in the [fold proof](ACCORDION.md). A failed refinement simply leaves the original bounds in use. Finally, an upper distance below 0.002 between S and O, or L and E, excludes that box at the stated clearance. The 4,791 leaves consist of 2,156 direct piercings, 26 root exclusions, 2,558 double-branch exclusions and 51 distance exclusions. This last calculation leaves open what R347 can do at smaller clearances.

### The missing tip still matters

**No single deletion permits both a full R921 and insertion of R1496**, even without a clearance threshold. Require the surviving induced faces through the new tip. Only R219, R223, R347, R348 and R596 need consideration by the preceding clearance-independent tests. Each keeps R567, R922 and R1495. Their three distances determine the two candidates for R1496.

For the negative root in that order, the edge R567–R1496 pierces the triangle (346,918,1489). For the positive root, R922–R1496 pierces (212,213,348). The only exception is the deletion of R348, which removes this second triangle. Put the positive root in place there. In the R921 cover, drop the old witnesses using R348 and add the test of CS against (567,922,1496). This closes the remaining case in 369 boxes, with 329 direct piercings, 13 root exclusions and 27 exclusions on both branches. In particular, changing the new angles alone cannot make these two additions coexist.

There is also a constraint on repairing a hole. At each of these five candidate sites, every four of the seven old neighbors are affinely independent throughout the paths. The checker tests all 35 determinants per site. Distances to four such centers fix a point uniquely by subtracting the squared distance equations. So to change R348 itself while restoring all its incident edges, **at least four of its seven neighbors must move too**. The neighbors are R212, R213, R567, R568, R922, R923 and R1497. Keeping rings one through four fixed leaves only five neighbors available to supply the four changes.

### A refit with the first four rings fixed needs at least ten changes

Fix the center and rings one through four at any pose of the R567-open fit. Restore all old edges and faces. If R348 changes position, **at least ten of the 1,624 old vertices must change**, including R348, R567, R568, R922 and R1497. This is a necessary condition. The proof does not assume that ten changes suffice or that every possible construction must move R348.

R212 and R213 stay fixed. If a third neighbor i of R348 also stays fixed, the only possible new position of R348 is its reflection across the plane through R212, R213 and i. Indeed the three sphere equations fix the orthogonal projection onto that plane and the absolute height above it. The checker verifies that the plane normal has strictly positive squared length, then uses the reflection formula over the enclosures of all nine paths.

| Third neighbor kept fixed | Edge after reflection | Fixed triangle pierced |
|---|---|---|
| R567, R568 or R1497 | R212–R348 | (28,83,84) |
| R922 | R348–R922 | (77,212,213) |

Thus all four labels in the first column must move. R567 has six old neighbors and R568 has seven. Every four within either neighbor set are affinely independent throughout the paths. At least three neighbors of R567 and four of R568 must therefore change. These sets meet only at R348, so at least 3 + 4 − 1 = 6 vertices change in their union. R567, R568 and R1497 are outside this union and all three must change. This gives nine.

Suppose exactly nine vertices change. R348 and R922 already account for two changes among the neighbors of R567. The third must be one of R566, R921 and R1495. R348 accounts for one change among the neighbors of R568. The other three must come from R569, R923, R924, R1498 and R1499. With the inner vertices held fixed, there are only 3 × 10 = **30 possible sets of nine** left by this counting argument. None of these sets works.

With exactly nine changes, R568 has three fixed neighbors, R213 and two of the five candidates. Since R568 changes, it must reflect through their plane. Likewise R567 must reflect through the plane of R212 and the two fixed labels from its three candidates. These normals are nonzero by the same independence tests. This determines both new positions without fitting any free angles.

Now R348 must be at unit distance from R213, R212 and the reflected R568. The first center has unit distance to each of the other two. Use the same three-sphere bounds as before. In six of the ten choices on the R568 side there is no real root, eliminating **18 sets** regardless of what happens at R567. In the remaining **12 sets**, neither branch puts R348 at unit distance from the reflected R567. For each branch the entire distance enclosure is strictly above or strictly below one. The 30 cases exhaust equality, proving the bound of ten.

## Replay and scope

Run with Python 3.11 or later and assertions enabled from the root of the review branch. No third-party libraries are used.

    python3 -S seven/lab/refit/fanlimit/neighbors.py
    python3 -S seven/lab/refit/fanlimit/neighbors.py --paths
    python3 -S seven/lab/refit/fanlimit/refit348.py

The first command checks the local theorem. The second also reconstructs the three disks and their continuous lifts. It checks the inclusion, both separate continuations, both exchange fits and the single-vertex classification. The third checks the [ten-change bound](refit348.py) independently of the angle covers. The viewer uses floating-point samples solely to illustrate the mechanism.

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
