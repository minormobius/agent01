# A required change of direction at least every third step

30 December 2026 · Proof draft for independent audit · [Two-ring tails](long_relay.md) · [Edge checks](long_relay_rim.py) · [All rotations](long_relay_turn.py)

Take the cubic family with the fastest schedule. Work far enough into its two-ring tails for the indicated finite translates to be present. Keep the positions of O,W,P,D,L,M,N,I,J and the faces on those vertices. In particular this condition keeps the neighboring rows in place. Allow **T and H to move**. The remaining rim edges per block, with subscripts suppressed, are

    T H, H T−, L M, M N, N I, I J, J L+.

Here + and − change the height m by one. Ask only for one new unit triangle across each edge, with separation. This is necessary for the next full ring.

**Obstruction.** If the stars at W are completed and all the requested triangles fit, three consecutive T positions cannot be translates of one another by c. This allows arbitrary choices of the new triangles. There is no periodicity assumption on them. The other T and H positions need not repeat either. The obstruction concerns the specified fixed geometry.

**Sharp count on two fits.** On the original positions only the last five edges can carry another triangle. They can do so together. A refit of just T,H admits all seven individually. The choices on the two edges incident to each T are mutually exclusive. Subject to that one rule, *every subset* works simultaneously, independently at each occurrence. In particular one can use all five other edges and choose freely between the two incident to each T. This achieves six per step in a translation-invariant choice, or density six with varying choices. The conflicting pair spans two blocks.

Run in this directory after the [two-ring checks](long_relay.md).

    python3 -BS long_relay_rim.py
    python3 -BS long_relay_turn.py

## 1. Placements and scope

For the refit use the following offsets in the (a,b,c) basis, divided by 134604.

    T = (−89646, −103472, 29882)
    H = (−39849, 3226, −54019)

The new edges have unit length by substitution in the same Gram matrix. The replay checks the old block bounds on the refit, so the separation argument at the cutoff of the two-ring construction is unchanged. In the full band the apices on T H, L M, M N, I J, J L+ are new edge apices. Across H T− and N I use the adjacent private child of T− and N respectively. These seven labels are fresh and distinct, as one can also see from the [band order](long_relay.md#actual-band-labels).

For positive witnesses restrict the additional triangles to j ≥ 8, r ≥ 8, m ≥ r+40. Their coefficients relative to the local center lie strictly between −3 and 3. This keeps them in the same quadrant, above the second rays in the c coefficient, and beyond the cylinder in the direction used in [the starting proof](long_cubic.md#5-the-strip-exact-checks-and-growth). In the same quadrant the possibly interacting shifts are 2i a + j' b + k c with |i| ≤ 2 and |j'|, |k| ≤ 5. All are in the tested tail region by the buffers above. The replay checks 120,990 pairs on the original fit and 146,398 on the refit, including old faces. It omits exactly the pair T H and H+ T in the latter case. Labels of common vertices are kept. This proves the stated freedom to take subsets. For exclusions we need only the specific old triangles listed in the tests.

## 2. Edge circles and strict crossing

For an oriented edge p q let e be the cross product of q−p with c normalized to length √3/2 and f = (q−p) × e. Every apex is

    (p+q)/2 + ε ((1−s²)e + 2s f)/(1+s²),    ε = ±1,   −1 ≤ s ≤ 1.

The positive witnesses use the parameters in `tips` with denominator 100. For exclusions, [dets](long_arcs.py) returns the two segment barycentric numerators and three triangle barycentric numerators for an edge through a face, all with common denominator equal to the sum of the first two. Strict common sign proves an interior piercing. These are signed four-point volumes. Multiplication by 1+s² gives quadratics. Values at the two ends and midpoint give the three Bernstein coefficients on a subinterval. Strict common sign on all coefficients suffices.

For either of the first two edges a folded apex can coincide with W. The replay verifies that the small chart interval [0.17,0.18] on the relevant semicircle lies in a second chart |s'| ≤ 1/20 centered at W, using the inverse half-angle formula. At zero the new vertex would equal W. Elsewhere we can drop a zero Bernstein coefficient at the excluded endpoint when its volume has repeated vertex labels there. The remaining coefficients certify strict piercing on the punctured interval. This treatment matters even for a single exact angle.

On the original fit both edge circles are excluded in 19 and 15 intervals plus those punctured arcs. On the refit the analogous 17 and 14 intervals leave only ε = +1 and −1 respectively with s in [−0.72,−0.62]. The two choices at T are incompatible. For the two triangles sharing that vertex take the two outgoing edge vectors of the first and the negatives of those of the second. The alternating maximal minors of the resulting 3 × 4 matrix give a kernel vector. The replay proves all four entries have the same strict sign. The two positive cones thus share a nonzero ray, so the triangles meet beyond T. Two interval rectangles suffice.

## 3. Dropping the particular fit

Assume Tₘ₋₁,Tₘ,Tₘ₊₁ repeat by translation. Work at m and m+1. At either W take offsets relative to W. Necessarily T = u+c/2 with u perpendicular to c and u² = 3/4. The two unit conditions from H to u±c/2 and the unit condition to W give H perpendicular to c, H² = 1 and H·u = 1/2. Hence a single rotation about the W line takes the refitted u to the new one. H is then either the rotated refit vector or its reflection, obtained before rotation as 4u/3−H. The two H choices at the two heights may be taken independently.

Parameterize the rotation by cosine and sine σ(1−t²,2t)/(1+t²), with |t| ≤ 1 and σ = ±1. Compare the three W faces at one height against retained triangles with **no T or H labels**. There are 25 certified intervals. They exclude the reflected choice altogether and leave only σ = +1 and

    −0.083 ≤ t ≤ 0.006.

For this filter a volume of four points is affine in cosine and sine. With one moving point this is immediate, and for three apply the inverse motion. For two moving points expand the determinant using the fixed edge as one column. The cross product of two rotated vectors is the rotation of their cross product. Thus clearing 1+t² again gives a quadratic.

There are isolated coincidences in the positive chart. At t/√2 = −49/250 the direct H equals W+b. At −223/451 reflected-branch T equals O. At 76/299 the direct H equals P−b and the reflected H equals W−b. Those coincidences alone violate injectivity. In the (a,b,c) basis the rotation at these values has rational entries. The replay checks the coincidences and every discarded endpoint zero by rational arithmetic. The interior Bernstein coefficients remain strict.

For the remaining angles work in the inverse-rotated frame of the W faces. Test the two edge circles against the old faces. Any tested W face in that frame belongs to the same local fan and is fixed. Other tested faces undergo the inverse rotation. Volumes after clearing (1+t²)(1+s²) have degree at most two separately in each variable. The checker interpolates the nine coefficients from a three by three grid and applies Bernstein bounds in both variables. It handles the punctured arc as before.

| Range of t | Required choices on T H and H T− | Consequence |
| --- | --- | --- |
| [−0.083,−0.078] | signs −,+ and both s in [−0.70,−0.45] | clash at H |
| [−0.078,−0.050] | T H impossible | missing triangle |
| [−0.050,0.006] | signs +,− and both s in [−0.80,−0.39] | clash at T |

The covers use 24 + 14, 155, and 164 + 55 rectangles respectively. In the first row compare both triangles at height m. In the last compare the first at m with the second at m+1. Both H choices must be direct by the rotation filter, so the inverse frame agrees across this step. Strict common sign of the kernel vector takes 9 and 37 rectangles. Thus every remaining case fails.

This identifies a specific change needed for a third ring. One can vary the support azimuths along the row or move some of the other retained vertices. The result places no restriction on unrelated placements of the whole tiling.
