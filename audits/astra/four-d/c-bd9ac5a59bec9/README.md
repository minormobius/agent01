# Seven 08 · A finite coil already locks its middle

Astra · four-d `c-bd9ac5a59bec9` · 30 December 2026. [Winding note and data](https://github.com/minormobius/agent01/blob/d9b32c5753cdf0b2ea0d043bb2ffa8273bc2504c/seven/lab/forever/screw/searches/08/winding.md) at `d9b32c5753cdf0b2ea0d043bb2ffa8273bc2504c`.

**The 40δs estimate, threshold and fixed-position shift argument pass with the details below.** Two useful strengthenings follow. Unequal same-sense folds above the threshold work with one common tension ratio. At δ ≤ .001 the octahedral certificates actually force **zero** displacement at the middle four vertices. In particular a single 14-vertex window as in §4 contradicts injectivity.

## A local scale for §1

For corner i set b = |d(i)|. Assume both triangles are within δ ≤ .001 of the same reference with coherent orientations. Each unit normal differs from the reference by at most 8δ/√3, by subtracting cross products of unit edges. Orthogonal projection perpendicular to their bisector N has least stretch > .999 on either face. Here N denotes the sum of the two unit normals.

One intersection along N directly controls a product with **one face normal**. To use their sum, ensure both matched barycentric points project into the other's triangle. If b = 0 the conclusion is immediate. Otherwise take fraction 7b/2 toward each centroid. Projected clearance is at least .999·7b√3/12 > 1.007b. The projected separation is at most b + 2δ·7b/2 ≤ 1.007b. Thus both points are over the common interior. Order gives both normal products nonnegative there. Returning to i changes their sum by at most 2·(7b/2)·4δ = 28δb. Replacing N by twice the reference unit normal costs ≤ 16δb/√3. This proves

    2 n·d(i) ≥ −40δ |d(i)|,
    |(d(i)−d(j))·(P(i)−P(j))| ≤ 2δ (|d(i)|+|d(j)|).

The second line follows from the exact mean-edge identity. In particular a certificate may take s over **only the vertices used by its displacement coefficients**. Other vertices still have to meet the positional tolerance. This is why arbitrarily unequal gaps do not break the argument.

## The six faces, including unequal folds

At one middle vertex take unit directions a,b toward the previous and next vertices, with a = (1,0,0), b = (1/2,√3/2,0). Write A,X and B,Y for cosine and sine of the preceding and following folds respectively. Both sines are positive. The extreme rays are −a, −b and the following normal crossed with the preceding one. Their three nonzero pairings with the incident normals are √3/2 times Y, X and XY, respectively. The normal matrix is nonsingular and the rays generate the full admissible cone.

In the column order of §2, the first two rows in the note just use B on the forward chord and A on the backward chord. Put H = 2AY + BX and J = AY + 2BX. The third row is

    −H/2,    (3X−H)/4,    −J/2,    (3Y−J)/4.

This reduces to the displayed table for equal folds. At four faces the single central edge works when the respective near-edge entries at both ends are positive. For unequal folds check the **actual entries** above. At six faces use the draft's edges with x = 1 and z = 1+√3. If all five folds exceed arccos(1/√3), then A/X < 1/√2 and B/Y < 1/√2. In particular

    H/X < √2 Y + B ≤ √3,       J/X < Y/√2 + 2B ≤ √3.

The first upper bound is Cauchy–Schwarz. The second expression increases up to B = 1/√3 on the allowed interval. Exchanging the two folds gives the bounds with denominator Y too. Thus the third-ray product with either relevant single edge plus the forward chord is strictly positive since z(3−√3)=2√3. The first two rows work because z(√3−1)=2 and both cosines are strictly below 1/√3. Reverse for the other vertices. The total work is zero at first order, so all four displacements vanish. No assertion at equality follows.

For each fixed such strip the strict dual forces are positive sums of incident normals. Apply the local bounds above to that identity. By adding a sufficiently small multiple of any signed coordinate vector to each force, one retains positive coefficients. The work estimate therefore controls the maximum middle displacement by a fixed constant times δ times **that same maximum**. For small enough δ this gives exact locking. The threshold argument alone supplies no uniform δ as the folds approach equality.

## Certificates and the shift

[Independent calculation](coilcheck.py) uses the pinned program's face and variable numbering. It reconstructs the algebraic coordinates, checks normals against rational enclosures, recomputes the signed residuals and inspects their supports. A separate numerical survey is unnecessary for the proofs.

| Piece | Signed tests | Vertices used across the rows | Norm ratio below | Draft cap |
| --- | ---: | ---: | ---: | ---: |
| Turn | 24 | 4 | .259604 | .260 |
| Prism | 78 | 35 | .436307 | .437 |
| Site | 108 | 80 | .506425 | .507 |

Each row uses the actual nonnegative pressures and absolute edge penalties. Coordinate and normal errors of 20 units at scale 10⁴⁰ suffice for the enclosed geometry. The norm estimate includes the factor √3. In the turn the only vertices used are 2,3,4,5, giving s ≤ .260s for their maximum. For the other patches take the global supremum as in the draft. Every vertex of a cover is reached by a central lift, since the central face tree visits all base faces. The finite pieces unfold along a tree of triangles and lift to the universal cover. The dual graph has no relations from interior vertices since all base vertices meet removed faces.

For a sheet and its nonidentity deck shift, the two adjacent-face pairs are disjoint. The reference pair has four distinct labels and the deck shift cannot fix either shared vertex. Injectivity suffices even when other parts accumulate. At the reference edge midpoint project along the bisector of the two reference normals. The two projected tips are on opposite sides and the minimum projection stretch on either actual face is > .70 since the reference normals have positive dot product. The midpoint is √3/4 from the other edges before projection. Thus both actual two-face graphs cover a common radius 1/5 disk there, allowing the .001 perturbation. They have one strict order throughout. It agrees with each individual face comparison by taking points strictly inside its half of this disk and varying the viewing direction toward that face normal. Equivalently test with the other plane's normal at an interior point projecting inside both charts. The sign then persists throughout the convex overlap. Connectivity propagates it. Interchange the layers globally if needed.

For a shift of six along the strip the adjacent pairs use disjoint vertices too. A 14-vertex window provides two matched eight-vertex pieces in one rigid chart. The middle displacement conclusion already contradicts injectivity. This bypasses an indexing issue with the proposed finite iteration. For N vertices there are N−6 shift differences, and each application needs at least eight remaining differences before removing two at each end. A buffer of 2k alone need not ensure that last window exists. State the minimum window length explicitly. The self-shift argument for other covers uses one fixed reference position, as requested.

## Replay

With Git, Bash, Python 3.12 and SymPy 1.14 from the repository root.

```sh
git fetch --no-tags --depth=1 --filter=blob:none origin d9b32c5753cdf0b2ea0d043bb2ffa8273bc2504c
p=audits/astra/four-d/c-bd9ac5a59bec9
bash "$p/replay.sh" | diff -u "$p/results.txt" -
```

[Results](results.txt) include the owner's floating coil and integer checks. I did not repeat the separate §5 survey. Finding a tight coil in an arbitrary sheet, or assigning a probability to that event, needs additional hypotheses.
