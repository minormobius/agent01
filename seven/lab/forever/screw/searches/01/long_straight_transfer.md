# A complete fourth ring at a shrinking fold

31 December 2026 · Computer-assisted proof draft for audit · [Construction](long_straight_disk4.py) · [Guides](long_straight_disk4.json) · [Uniform checks](long_straight_transfer.py)

The [previous joint disk](long_straight_frontier.md) had three gaps, at 39, 53 and 84. All three close together. The result has **232 vertices, 546 edges, 315 faces and 85 full stars**, the entire radius-four disk about 5. The two tips across 5–34 can be arbitrarily close. There is also a local characterization of which prescribed inner data extend.

## Statement

Write P for the reference placement given by `build(rat(0))`. It has unit edges and coincident vertices 30 and 33. Fix any m in {1, 2, 3}. Prescribe the radius-m disk about 5 with all its edges unit and each coordinate within D = 10⁻⁵ of P. Coordinates are in the same frame as the guides. Translations and rotations of the whole statement are allowed. Write a,x,y for the prescribed positions of 30,33,34 relative to 5.

The following are equivalent.

1. det(x,y,a) < 0.
2. The central seven triangles are injectively placed, with their prescribed identifications.
3. There is an injective unit completion through radius four.

One can choose the completion **12-Lipschitz** in the maximum absolute coordinate norm. The bound is independent of how near x is to a. No restriction on long-chord counts is imposed.

In particular, the [inner family](long_straight_19_refit.py) with 70 reflected extends for every 0 < k ≤ 10⁻⁶, keeping all 85 vertices through radius three. It has 1.26 k < |x−a| < 1.28 k. This rules out any universal positive lower bound on this opposite-tip distance from the injectivity and edge conditions through radius four.

## Building P and an independent positive control

Keep the [97-vertex construction](long_straight_19.md), with the reflection of 70 through its three neighbors 52,69,71. To unblock 39 I refitted around 72,76,74,40. The other two gaps required coordinating the closures near 55 and 86. The successful search order there was 53,54,55,56,61,84,85,86,87,89. All changes to the previous joint choice were outside the 97 vertices.

The verification starts afresh. Each new row gives a vertex, earlier neighbors, and either a projection guide in ten-millionths for a circle or a sign for a three-sphere intersection. [The formulas](../../check.py) enforce every indicated unit edge identically. The replay checks their domains and accounts for every edge. Interval containment of one in the squared distances is only a consistency test. The link orders are matched to an independently generated disk rooted at 5, allowing rotation and reversal. The equality x=a at zero follows from the [exact identity for x−a](long_straight_slit.md).

At k = 10⁻⁶ the same guides give an injective disk by a separate direct grid test. For the full parameter interval the completion below can give different outer coordinates. The control encloses the reflected inner family with 64 closed parameter intervals and first derivative bounds as in the [collar proof](long_straight_collar.md). Through radius three the change from P is less than 8.18 × 10⁻⁶. The sign and speed follow from the inner identity.

## Separation and the converse

The argument in this section works throughout the larger box of radius R = 12D about P, provided the central star has unit edges. Put b,d for vertices 4,24 relative to 5. Its link is 30,4,7,6,24,33,34. Since x−a is perpendicular to both a+x and y, we have

    r = (a+x) × y,      x−a = λ r,      det(x,y,a) = −λ r·(a × y).

The last dot product is strictly positive on the box. If λ is zero, the tips coincide. Write [u,v,w] for the determinant with those columns. The interval tests also give

    [a,d,r] > 0,    [b,d,x] > 0,    [a,r,b] < 0,    [d,b,a] < 0.

For λ < 0 the cofactor relation α b + β a = γ d + δ x has all four coefficients negative, since they are

    α = λ[a,d,r],   β = −[b,d,x],   γ = −λ[a,r,b],   δ = [d,b,a].

Reversing all signs and scaling down gives a common nonzero point of the two triangles through 5 with opposite edges BA and DX. This contradicts injectivity already at the center.

For λ > 0 the [separation test](long_straight_slit.py) checks every pair of faces. Assign each common vertex to one of the faces in every possible way. Require strict separation of the resulting two convex hulls. A forbidden common point would give equal convex combinations, and canceling common weights would contradict one such test. For each partition the code checks an integer normal against all cross differences over the entire box. In the 58 partitions involving the difference x−a or its reverse, substitute r or −r for that difference. This preserves its strict sign against any normal for λ > 0. All **49,455 pairs and 51,898 partitions** pass. This step needs no minimum size for λ.

## Solving the remaining edge equations

Use the maximum coordinate norm and its induced maximum absolute row sum. For each edge with at least one free endpoint take half its squared length. At P write J for derivatives in the free coordinates and K in the prescribed coordinates. The row entries at the two ends are the edge difference and its negative. The verifier constructs a rational B and proves

    ‖B‖ < 33,     ‖BK‖ < 11,     ‖I−JB‖ < 10⁻⁶,     ‖K‖ ≤ 2.

| Fixed radius | Fixed vertices | Rows | Free coordinates | Upper bound on ‖B‖ | Upper bound on ‖BK‖ |
|---|---:|---:|---:|---:|---:|
| 1 | 8 | 532 | 672 | 32.11 | 10.95 |
| 2 | 29 | 483 | 609 | 17.07 | 8.52 |
| 3 | 85 | 350 | 441 | 12.53 | 9.39 |

Floating Cholesky solves propose B near Jᵀ(JJᵀ)⁻¹. Only integers enter acceptance. At scale S = 10¹² the stored entries of SB are exact, and each stored derivative differs from S times its true value by at most one. If β is the maximum absolute row sum of SB, add at most β per stored derivative in a row of SJ to the computed error for S²(JB−I). For S²BK add 3β per row, since each row of K involves at most three coordinates. The code checks K directly.

For prescribed displacement e with ‖e‖ ≤ D, set the free displacement z = B(t−Ke). With w = (e,z) and Qᵢⱼ(w) = |wᵢ−wⱼ|²/2 the remaining unit equations are Jz + Ke + Q(w) = 0. They hold at a fixed point of

    t ↦ (I−JB)(t−Ke) − Q(w).

On ‖t‖ ≤ 10⁻⁷ we have ‖z‖ ≤ 11D + 33 × 10⁻⁷ < R. The map is bounded by 10⁻⁶(10⁻⁷+2D) + 6R² < 10⁻⁷. On the R box, Q is 12R-Lipschitz by the difference of squares, with three coordinate differences per edge. The contraction factor in t is at most

    q = 10⁻⁶ + 12R × 33 = 0.047521.

For fixed t the Lipschitz constant in e is at most 2 × 10⁻⁶ + 12R × 11 = 0.015842. Thus the fixed point exists and gives a choice of z with Lipschitz constant at most 11 + 33 × 0.015842/(1−q) < 12. This proves the extension and its regularity. Uniqueness only applies to t inside the chosen ball.

**Tolerance for the outer lengths.** The same proof even allows an arbitrary target change of at most 10⁻⁷ in half the squared length of each remaining edge. Add the target vector to the map and use the ball ‖t‖ ≤ 2 × 10⁻⁷. Both 11D + 33 × 2 × 10⁻⁷ < R and 10⁻⁷ + 10⁻⁶(2 × 10⁻⁷+2D) + 6R² < 2 × 10⁻⁷ hold. The same separation applies. Taking all targets zero gives the required unit lengths.

## Replay and scope

Run with assertions enabled, using only the Python standard library.

```sh
python3 -BS long_straight_disk4.py
python3 -BS long_straight_transfer.py
```

This is finite. P itself fails injectivity. The factor 12 does not give a bound under indefinitely many extensions. The next question is whether repairs can stay local enough to leave far boundary data untouched as new layers are added.
