# Two shrinking double folds and a choice of continuation

Seven around · 27 December 2026 · Computer-assisted result for independent review

[Turn the folds](https://proofs.mino.mobi/seven/explore/accordion.html) · [Base disk](README.md#one-gap-at-r565) · [Integer checker](accordion.py)

**The construction.** Start on the sixth disk with R565 open. A double fold, or accordion, consists of three consecutive faces OAB, OBC, OCD. As it closes, A approaches C and B approaches D. At each of R534 and R566, the two openings can tend to zero together with the rest of the sheet clear. Each operation changes just four positions and six triangles. We can choose the two scales independently.

The construction can grow beyond the folded edge. On the R566 side there are two choices. One completes R1494 and the other completes R921. Already the first two added faces of the R1494 construction block R921. The shared vertex R2422 can be left completely free in this obstruction. This is a local example of the compatibility problem for an endless sheet.

## Statements

Write s for the R534 parameter and t for the R566 parameter. Start at s = t = 1. Distances are in edge lengths. Clearance means the minimum distance between any two disjoint subfaces of the abstract sheet.

1. **Independent closing.** For every 0 < s,t ≤ 1 there is an embedded sheet with the same 1,624 vertices, 2,238 faces, seven pins and 384 complete fifth-ring stars. Its clearance is greater than 0.002 min(s,t). Every pair of disjoint subfaces that stays vertex-disjoint after identifying A with C and B with D at both folds has clearance greater than 0.002. Each opening chord is less than 0.1 times its own scale. At R566 the first is less than 0.0025 t.
2. **Two continuations.** For 0 < t ≤ 1/16 and 0 < s ≤ 1 either of the following additions gives clearance greater than min(0.002 s, 0.00016 t). The new vertices and triangles are those of the seventh ring of the same abstract tiling.

   | Completed center | New labels | New faces | Vertices | Faces |
   |---|---|---:|---:|---:|
   | R1494 | 2421, 2422, 3922, 3923 | 5 | 1,628 | 2,243 |
   | R921 | 2422, 2423, 3924 | 4 | 1,627 | 2,242 |

3. **A blocked neighbor.** In the first continuation, hold the placed vertices fixed. No placement of the two remaining neighbors R2423 and R3924 completes R921 as an embedded unit star, even without a positive clearance requirement beyond embeddedness.

4. **An earlier obstruction.** Retain just the first two faces BAP and BPQ of the R1494 construction. Even if all retained vertices may move by 0.00005 each, no embedded extension can complete R921. This allows R2422 to be chosen from scratch. The other three added faces are discarded.

5. **The shared angle is forced into a short arc.** Remove the entire R1494 continuation. Any embedded completion of R921 on this sheet with 0 < t ≤ 1/16 requires

       109/19 < tan(θ/2) < 929/95
            0 < tan(φ/2) ≤ 19/1024.

   Here θ rotates R566 about R1494→R921 to place R2422. The angle φ rotates R567 about R921→R1495 to place R2423. Both rotations use the right-hand rule. The first interval runs from about 160.224° to 168.322°, the second from zero to about 2.126°. They are necessary conditions. The R921 continuation realizes a point in this rectangle. This test is for the stated sheet without the extra displacement allowance of statement 4.

All five statements hold at **every time on each of the nine analytic paths**. The new positions vary continuously with the parameters and analytically along the paths. The scale-zero formulas define limits, but the coincident faces there violate embeddedness. The extensions in the table are alternatives. Neither increases the count of fifth-ring stars.

## Constructing the folds

| O | A | B | C | D | W | V | U | H |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 534 | 1409 | 1410 | 869 | 535 | 868 | 1408 | 327 | 867 |
| 566 | 1493 | 1494 | 921 | 567 | 920 | 1492 | 347 | 919 |

Let Rot(O,P,X,q) rotate X about OP by twice the arctangent of q. The edges OP, OX and PX are unit. Writing u = P − O, v = X − O gives

    Rot(O,P,X,q) = X + q [2(u × v) + q(u − 2v)] / (1 + q²).

For a second point Y on this circle, the signed half-angle tangent from X to Y is

    T(O,P,X,Y) = (u × v) · (Y − X) / (3/2 − |Y − X|²/2).

These are the ordinary rotation identities with u · v = 1/2. The checker verifies the denominators are positive. Use the original positions to set l = T(O,B,C,A) and r = T(O,C,D,B). For local scale z, equal to s or t, put

    B' = Rot(O,C,D,z r)
    A' = Rot(O,B',C,z l).

Then take W' at unit distance from O,U,A' and V' at unit distance from U,H,W'. For three centers I,J,K in the listed order with |IJ| = |IK| = 1, set p = J − I, q = K − I, h = 1 + p · q. The two roots are

    I + [p + q ± sqrt((4h − 2)/(2 − h)) (p × q)] / (2h).

Take the positive sign for W' and the negative for V'. The verified inequalities 1/2 < h < 2 keep each branch real and distinct. The original orientations select exactly these signs at z = 1. The neighbors of A,B,W,V are checked against the disk, so the formulas preserve every incident edge. All other vertices stay on their old paths. At z = 0 the formulas give A' = C and B' = D. In the rest of this note primes are suppressed.

## Growing the tip

Use O = R566, A = R1493, B = R1494, C = R921 and D = R567. Write P = R2421, S = R2422, Q = R3922, R = R3923. The first continuation fills the missing chain A,P,Q,R,S,C in the link of B. Take

    P = Rot(B,A,O,11/10)       S = Rot(B,C,O,11/10)
    Q = Rot(B,P,A,−1/10)       R = positive root at B,Q,S.

As t tends to zero, P and S coincide. The limiting B,P,Q,R form a regular tetrahedron, since R is also a unit from the limit of P. This accounts for the extra approaching pair in the gap check.

The other choice instead fills the chain B,S,K,L,J in the link of C. Here J = R1495, L = R2423, K = R3924. Take

    S = Rot(B,C,O,32/5)        L = Rot(C,J,D,1/160)
    K = positive root at C,L,S.

The two choices put S on the same circle at different angles. Their separation is constant, independent of both scales and of time. It equals √3 times the sine of the difference of the two arctangents. The checker reconstructs ring seven, verifies each induced face list, and counts seven faces at the new center.

## Why the gaps persist all the way down

The checker first reconstructs the base disk, proves the nine continuous lifts using the correction allowance 0.00001 and rechecks the 0.002 clearance of the old sheet. Only pairs involving a changed or added face need new checks. The two patches, including the extensions, are separated by more than one edge along the x axis over their entire ranges. Thus separate checks suffice also when both scales vary.

The new calculations use integer balls with unit 10²⁴. A time interval is enclosed by evaluating the first Chebyshev predictor at its midpoint, adding the coefficient bound on the maximum drift to the other paths, the speed bound times the half-width, the old correction allowance and rounding. Dot and cross products use the bilinear error bound |x| b + |y| a + ab for radii a,b. Each rational operation rounds outwards. On the three-sphere branches, `third_balls` first supplies an enclosure. To refine it, write the point as x + δ and a center as y + ε. Then

    2(x − y) · δ = 1 − |x − y|² + 2(x − y) · ε − |δ − ε|².

The three rows give a bound on δ by the cofactor formula, using the previous radius in the last term. Each refinement starts with an already valid enclosure.

The issue at tiny scales is that two independently rounded positions cannot certify an arbitrarily small gap. Keep **exact factors** A − C = z α and B − D = z β. Substitution in Rot cancels the scale algebraically before interval evaluation. Similarly, in the R1494 continuation,

    P − S = t [(220/221) α × (O − B) + (121/221) α].

For each pair of triangles, allocate every shared vertex to one side or the other. This covers all disjoint subfaces. Repeat with the limiting identifications to check every pair that stays disjoint by the ordinary fixed-gap test. For a pair acquiring a common vertex, check all vertex differences against one separating projection, retaining the scaled difference at each coincident pair. When the limits share an edge, project the trial direction perpendicular to the **actual** edge joining the two reference vertices. In that projection the two reference endpoints agree exactly, so the same factored differences cover the cross terms too.

For an offset in a ball (x,a) and a direction in (y,b), a sufficient test for projected gap g is

    x · y > |y| (a + g) + b (|x| + a + g).

Use g equal to the claimed slope for factored differences and the slope times the box's upper scale for the others. A passing projection separates the full convex hulls. The direction search is only a source of proposals. Failure to find one triggers subdivision or an assertion failure. Every parameter box is covered, including those abutting zero. At zero the factored inequality is a statement about the normalized offset only.

## Why R921 is blocked after R1494

In the first continuation S is fixed. The only new neighbors needed at C are L and K. Since L must be a unit from C and J, it lies on a full circle. For each possible L, the unit constraints on K give the two roots at C,L,S, or no root. The proof covers the full circle by the four rational quadratic quadrants and their dyadic subdivisions from `fans.py`. Their positive weights put L in the convex hull of the three control points of each arc. For the root test the control points bound the affine dot and cross terms by convexity, with the scalar square root enclosed by its extreme values.

**Nineteen terminal arcs suffice.** Each is excluded by a strict piercing between a disjoint edge and triangle, impossibility of the three-sphere solve, or certified piercings for both possible roots. Every witness is checked against the abstract seventh disk. The test includes the whole range of t and all nine paths. The argument persists under a refit. Inflate the input balls before covering the same circle. The circle frame remains valid because a proposed fit must still have unit edges. Only eighteen old labels enter these tests. They are 27, 28, 48, 81, 82, 83, 84, 137, 138, 223, 566, 567, 921, 1494, 1495, 2421, 2422 and 3922. All other positions may be forgotten.

| Labels allowed to move among the eighteen | At least one must move more than | Terminal arcs |
|---|---:|---:|
| All eighteen | 0.001 | 32 |
| Only 2421, 2422 and 3922 | 0.02 | 30 |
| Only 2422 | 0.05 | 54 |

The bounds are relative to the first continuation. They do not rule out a larger refit or a different placement of the R1494 fan.

## The obstruction starts before the shared vertex is chosen

Keep only the two new faces (1494,1493,2421) and (1494,2421,3922) at B. To complete C, the point S must be a unit from B and C, and L must be a unit from C and J. They range over **two full circles**. Use O as the reference for the first circle and D for the second. The last point K must be a unit from C,S,L. The two root signs exhaust its choices whenever the three-sphere calculation is nonsingular.

In `shared`, inflate all retained positions by 1/20000 and cover the product of the two circles by sixteen pairs of quadrants. Bisect the two angles alternately. Each box is eliminated by a piercing that does not require K, by a three-sphere impossibility, or by strict piercings on both root branches. The bilinear terms in the dot and cross products of the two circle points lie in the convex hull obtained from all nine pairs of controls, with errors added as in `third_balls`. A singular or inconclusive calculation is never an exclusion. The checker validates the six required new triangles against the seventh disk, including precisely the two retained faces, and terminates with **1,975 boxes**. It never uses a position for R3923 or a prior position for R2422.

Consequently, looking only for a different position of the shared point cannot repair this particular start. The obstruction concerns the chosen placement of the prefix, not the abstract triangles themselves.

## Restricting both angles before building either fan

The R1494 example uses θ = 2 arctan(11/10), about 95.45°. The R921 example uses θ = 2 arctan(32/5), about 162.24°. We can exclude the first angle for R921 without using **any** of the R1494 additions.

At C write a lower-case letter for the ray vector to the corresponding capital letter. For four columns u,v,w,x take the determinants obtained by deleting one column at a time, multiplying them in order by +, −, −, +. Call these numbers a₁,a₂,a₃,a₄. Cofactor expansion gives

    a₁ u + a₂ v = a₃ w + a₄ x.

If all four signs agree then the sectors uv and wx meet along a nonzero ray. Multiplying by a sufficiently small positive number puts a common point inside both triangles at C. This contradicts embeddedness when the triangles share just C. If the first three signs agree and the fourth coefficient vanishes, the ray w itself is inside the first sector, which is also forbidden.

The checker uses two versions of this observation near φ = 0.

* On the negative side it can exclude a box by testing the four signs for (d,o,l,j). The triangles are CDO and CLJ.
* On the positive side, take (b,s,l,k) and (b,s,l,j). Whenever the first three signs are positive in the first list and negative in the second, **the same fourth determinant** completes one of the two exclusions regardless of its sign. Thus CBS meets either CLK or CLJ away from C. This handles the transition between two different crossings.

Why can this work uniformly down to a shut fold? Put v = |tan(φ/2)|. The rotation formula gives L − D = v γ for a bounded, directly evaluated vector γ on each side of zero. We already have B − D = t β. Whenever the first and third columns occur together in a minor, subtract the first from the third. This gives v γ or v γ − t β. Check each coefficient vector separately for the required determinant sign. Both v and t are positive in an embedded candidate, since φ = 0 gives L = D. No numerical resolution of the small difference is necessary.

In `angle_window` ordinary edge piercings and this cone test exclude 62 arcs of the second angle. Every remaining arc has 0 ≤ tan(φ/2) ≤ 19/1024 by the homogeneous control points. For (h,p,q) the half-angle tangent is q/(h+p), so the control inequalities persist by convexity. On the second quadrant of θ, the parameter x in [0,1] gives (h,p,q) = (1+x², −2x, 1−x²) and tan(θ/2) = (1+x)/(1−x). The checker covers every other quadrant and the closed complement of (360/512,417/512) in this one. Of the resulting angle boxes 791 fail by direct piercing and 560 fail on both root branches. The two interval bounds in statement 5 follow. They remove over 97% of the shared circle without restricting the shape of a future R1494 fan.

## The construction plan

**Update.** [The neighboring stars cannot close together](NEIGHBORS.md) anywhere on these paths, even at the original opening. The first step below is now resolved negatively on the stated neighborhood. The next construction must change the old support or leave the hinge bounds. The angle intervals in this note need to be proved again if the support moves outside its certified bounds.

1. **Choose the shared vertex first.** Release R2421 and R3922 before committing to the fan at R1494. Restrict R2422 and R2423 immediately to the two intervals above. Sweep the two free angles for R2421 about BA and R3922 about BP. Solve both roots for R3923 at B,Q,S and both for R3924 at C,L,S. Check the two fans against each other as well as against the retained sheet. If the sets are disjoint, change the two hinge angles independently or refit the neighboring support before adding more faces.
2. **Test the next shared edges.** For a surviving interval, complete R1493 as well and check both ends of the new strip against the old sheet. Record the boundary angles, the normalized offsets and the half-spaces that earlier faces avoid. Check a whole interval of inputs. A single successful angle can be isolated.
3. **Prove a repeatable rule.** Find a finite list of such boundary conditions whose outputs satisfy the same list at a smaller scale. Prove that adjacent choices agree, the untouched parts stay separated from future additions, and every pending vertex is eventually completed. A shrinking family on one finite disk does not by itself give that induction.
4. **In parallel, close ring six.** Neither fold changes R7, R13, R27, R128, R212, R347, R565, R918 or R1491. The [two R565 piercings](README.md#the-last-tip-forces-a-change-on-the-first-fit) survive exactly. A joint solve for R565, R566 and R567 must release part of that support. Track the two faces sharing the R212–R347 edge and the position of R921 together. Retest all old faces on the continuous paths before counting a 385th closure.

## Replay

From the root of the review branch `claude/seven-frame-refit`, run `python3 -S seven/lab/refit/fanlimit/accordion.py` with Python 3.11 or later and assertions enabled. No third-party libraries, solver state or browser data are used. The viewer shows rounded samples. “Spread layers” offsets the three faces for display only. The measurements and the true-scale view use the constructed positions.
