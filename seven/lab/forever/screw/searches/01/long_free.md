# All 89 individual fan decisions with an entirely free sixth band

30 December 2026 · [Two-tip checker](long_free.py) · [Nine positive inputs](long_free_fits.json) · [Seven negative inputs](long_free_cells.json) · [One-tip theorem](long_28.md) · [Parent strip](long_rim.md)

**Keep the five-ring part of [pair](long_pair.json) and throw away its entire sixth band. Precisely 76 of the 89 centers can be completed individually.** At any screw index the remaining thirteen are impossible, even without screw symmetry of the extension. At most 76 can therefore be completed together on this inner strip. The known simultaneous lower bound is 64 with every rim edge covered. These bounds concern a specific geometry. They leave open the result of changing its first five rings.

| Private tips per center | In pair | Further individual completions | Impossible even alone |
|---|---:|---|---|
| One | 25 | 58, 68, 71 | 55, 57, 62, 77, 81, 85 |
| Two | 39 | 92, 96, 99, 103, 109, 112, 121, 126, 127 | 89, 91, 100, 107, 108, 138, 139 |

The entire first family has a simultaneous 28-fan realization. The second row has 48 individually possible centers. Each of the seven new exclusions in that row permits independent perturbations of the tested old points by 1/100,000,000 per Cartesian coordinate in the marked frame, maintaining unit triangles. This is a sufficient tolerance. The first row has its own larger tolerances.

## Replay and lower bounds

Use Python 3.10 or later with assertions enabled. No external libraries are needed.

    python3 -BS long_28.py
    python3 -BS long_free.py

The second command checks the original placement including its extra edge tips. It truncates the input to the 143 choices after the initial spine point. It then appends each of the nine saved four-choice lists separately, with every new orbit repeated at every screw index. Each resulting strip has 148 vertex, 352 edge and 204 face orbits, with 353,634 pair representatives through offset 8. The checker uses the exact circle and sphere construction and rechecks all intersections on each strip. For the exclusions the only retained faces are the 199 five-ring face orbits.

For discovery we sampled both edge-tip circles, selected a private tip on one side and solved for the remaining private tip using both sphere-intersection signs. At 109 direct sampling was ineffective. Filtering each side independently for intersections before pairing near-unit private-tip distances and solving the last tip gave passing guides. No exclusion uses the sampling frequency or a failed fit.

## Four angular variables

Write O for the center, taken as origin. In cyclic order the seven unit spokes are

    a, u, x, y, w, b, z.

The old triangles are Obz and Oza. The shared edge tips u,w and private tips x,y are all free. Each adjacent pair of spokes must have scalar product 1/2. Use the [one-tip proof](long_28.md#upper-bound) to enclose u and w on closed rational arcs, rejecting angles that already force old-face crossings for Oau or Owb. The checker validates the old triangles and common z. The event u = z or w = z identifies distinct vertices.

For fixed u the possibilities for x are the semicircles about Ou starting at a. With σ = ±1, 0 ≤ t ≤ 1, set A = (1−t)², B = 2σt(1−t), C = t². Then

    x = [A a + B (u×a) + C (u−a)]/(A+C).

Here a−u/2 and u×a are perpendicular and have length √3/2. The analogous formula uses b,w for y. The start x = a is forbidden, as is y = b. The formulas cover every other point, including the opposite endpoints.

On a restricted t interval the three coefficient triples are given by polarization as in the [one-tip proof](long_28.md#upper-bound). Split the semicircle at least once before using rational control points so that every restricted denominator weight is positive. Since x is affine in u for fixed t, applying these three restricted formulas at each of the three u controls gives nine controls for x. It lies in their convex hull. The same holds for y.

### Side triangles

A Cramer numerator for a piercing of Oux or Oxu against a fixed face is a linear combination of a constant and coordinates of u, x and u×x, by expanding its signed volume about O. Use

    (A+C)(u×x) = (A−C)(u×a) + B (u/2−a).

This follows from u·a = 1/2 and |u| = 1. Thus after clearing A+C the expression is affine in the **actual circular** u, with quadratic coefficients in t. The middle rational control of u may be off the unit sphere. To avoid using the unit identities there, interpolate from actual arc endpoints and midpoint. For each of the three t coefficients let the three sample values be L,M,R. For arc weights p,q,r the middle control is

    ((p+2q+r)M − pL − rR)/(2q).

This is the rational quadratic midpoint identity. The resulting tensor of nine coefficients for each of the five numerators needs one common strict sign. At the first u control of an arc starting at z, a coefficient row vanishes identically when the signed volume contains both labels. At the analogous t endpoint the vanishing column is checked by exact zero. These zeros are allowed only at excluded endpoints. The opposite endpoint coefficient is always strict. The right side uses Owy in the same manner.

### Joining the sides

The checker visits every product of surviving side boxes. It can split any of the four parameters. The four possible terminal arguments are as follows.

1. The 81 scalar products of controls for x and y all lie strictly on the same side of 1/2.
2. An old triangle pierces a side triangle or conversely, by the preceding tensor check.
3. There is a piercing between the middle triangle Oxy and an old face. Check the [five numerators](long_rim.md#why-the-old-five-ring-geometry-had-to-move) first by interval bounds, then if needed on all 81 control pairs. They are separately affine in x,y.
4. Two nonconsecutive faces of the seven-star intersect away from O. This includes a two-test version at transitions between possible crossings.

For the last test let p,q and r,s be disjoint pairs of consecutive spokes, and write [pqr] for their determinant. If the four quantities

    −[qrs], [prs], [pqs], −[pqr]

have the same strict sign, the cofactor identity gives a positive combination of p,q equal to a positive combination of r,s. The common vector is nonzero because each pair makes an angle of 60 degrees. Scaling down gives a point common to both faces away from O. Even one zero coefficient is allowed with the other three strict. This gives the two-test rule. Prove three strict signs in each test and check by permutation parity that the two missing determinants after sign normalization are exact opposites. At least one test then succeeds, including equality.

Each determinant is separately linear in its three spoke entries. The checker may let their convex weights vary independently, even when they are actually correlated. A control triple with two entries equal to z has determinant zero, verified by labels and start-of-arc flags. Every actual allowed edge tip has positive weight off that initial control, leaving a strictly signed contribution.

## Counts and file format

| Center | Surviving left × right | Binary splits after pairing | Distance | Side cut | Middle cut | Single cone test | Two cone tests |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 89 | 24 × 11 | 318 | 323 | 110 | 51 | 41 | 57 |
| 91 | 23 × 14 | 322 | 353 | 148 | 110 | 33 | 0 |
| 100 | 7 × 21 | 52 | 144 | 43 | 12 | 0 | 0 |
| 107 | 16 × 23 | 1689 | 791 | 962 | 304 | 0 | 0 |
| 108 | 13 × 16 | 4017 | 1873 | 1549 | 52 | 738 | 13 |
| 138 | 2 × 3 | 4 | 8 | 2 | 0 | 0 | 0 |
| 139 | 5 × 22 | 30 | 103 | 23 | 14 | 0 | 0 |

Before pairing there are 197 single and 19 two-test outer triangle cuts, then 153 side cuts. The 1,425 product boxes and 6,432 splits give 7,857 terminal boxes. The split trees are checked for exact stream consumption.

Each center stores side instructions, a table of lifted old faces and edge codes, and a preorder product tree. The side trees start from every retained edge arc and both signs. Code −1 keeps a side box, −2 and −3 bisect its edge and private parameters respectively, and a nonnegative code selects a piercing. In the product tree −1 tests distance and −2 through −5 split the four parameters in order. Code 3k+j uses table entry k on the left, right or middle for j = 0,1,2. Code −10−7i−j tests a crossing of faces i and j, with face zero starting at a. Code −6 is followed by two integers of the form 8(7i+j)+4s+h, where s selects positive or negative normalization and h selects the omitted determinant.

The next obstruction to check is joint compatibility. Each edge tip must be identical as seen by both neighbors. The individual witnesses here allow different choices.
