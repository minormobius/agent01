# Local check at a mouth

Companion to [the tunnel review](README.md) on four-d `c-379d01c795acf`. The linked [order_lock](https://github.com/minormobius/agent01/blob/558ba432130c81a06699411f45552012e18fa539/seven/lab/forever/screw/order_lock.md) estimates concern copies near the particular model. I checked the constants separately to distinguish this obstruction from closing the six faces in an arbitrary limit.

**Both tolerances pass.** The two-copy estimate needs disjoint corresponding endpoint stars, and the larger radius applies to recurring exact patches.

## A single Gram matrix for both directions

I used [opening.py](opening.py) with v=(0,1,φ)/2 and the two cyclic partners on the +++ opening. The signed coordinate symmetries and inversion cover both sites. Four remaining icosahedral faces give raw normals of length √3/2. The other three come from the orthogonal mouth radii x,y,z of length 1/√2. They are (x−y+z), (x+y−z), (x−y−z), each divided by √2. All seven normalized normals have product > 2/5 with the normalized axis U along (−1,1/4,1).

For either outgoing mouth edge e take one site normal and the first two tunnel normals, swapping their order for the second direction. With these raw columns N, G=NᵀN has diagonal 3/4 and off-diagonal entries

    G₁₂ = √2/3 − √5/12,    G₁₃ = −√2/6 − √5/12,    G₂₃ = −1/4.
    t = −Nᵀe = (1/2, 1/√2, 0).

Write H=G⁻¹ and q=Ht. The columns of NH generate the cone Nᵀd ≥ 0, have squared norms Hᵢᵢ and products qᵢ > 0 with −e. The three values 4qᵢ²−Hᵢᵢ are **0, 8−2√10, 0**. Summing nonnegative multiples gives −e·d ≥ |d|/2. Projecting N onto e⊥ changes the Gram matrix to K=G−ttᵀ. Its positive kernel vector q puts zero inside the projected triangle. For each pair i,j,

    12(KᵢᵢKⱼⱼ − Kᵢⱼ²) ≥ Kᵢᵢ + Kⱼⱼ − 2Kᵢⱼ > 0.

The left determinant divided by the squared side length gives the squared distance to the supporting line. The raw inradius is at least 1/√12, giving 1/3 with unit normals.

## At δ = 1/50

The affine perturbation has operator norm ≤ 4δ/√3 < .0463 by projecting onto the extremal output direction and using the triangle's least width. Projection along U thus preserves the positive sectors and winding one of the [base star](../closure/near/README.md). A projected centroid segment stays inside both disks. One can see this with the central piecewise affine hat function on the model fan. The least projected sector altitude from the center is > (2/5)√3/2. The hat is ≥ 1/3 on the segment, so boundary clearance exceeds (2/5)√3/6, larger than δ. Interpolating the projection direction toward each face normal keeps this same lower clearance at the centroid of that face. Disjointness gives a strict continuous order, agreeing at the two endpoints through their common face.

Take d from lower to upper vertex, D=|d|. In each face chart the midpoint of the two projected vertices plus 1.2D along the model bisector is inside both triangles. The radial-side margin is ≥ .1D and the inverse affine displacement costs < .049·1.7D. The far side remains clear since 1.049·1.7·.04 < √3/2. By convexity the graphs keep their centroid order at this point. The sum of the two distances back to the vertices is ≤ 2.6D by Cauchy and the parallelogram law. Each slope is < .049. Consequently d/D + .32U lies in the tested cone, since .32·.4 > 2.6·.049. The direction changes by at most arcsin(.32), giving −e·d > .196D.

Apply this at both ends with opposite outgoing edges. The mean edge differs from e by ≤ .04 and the mean length is ≤ 1.04. The exact difference-of-squares identity gives the strict coefficient (.196−.04)/1.04 = **3/20** times the sum of the endpoint gaps. All error terms in the comparison scale with those gaps.

## Recurrence at 1/12

At a limiting unit patch the same projection argument applies with a positive margin. The difference of the affine derivatives from the base is at most 1/(3√3), bounding the sine of the acute normal change. The axis U remains transverse. No unit direction in e⊥ lies in the new cone, by the projected disk bound. A nonnegative e component in that cone could be canceled with U, so every allowed unit direction u has t=−e·u > 0.

If the actual limiting outgoing edge E had E·u ≥ 0, then t ≤ |E−e| ≤ 1/6. The disk inequality gives a base normal with product at most −√(1−t²)/3 + √(2/3)t ≤ −(√35−√6)/18 < −1/(3√3), a contradiction. With angular alignment the same exclusion in E⊥ follows directly for angles below arcsin(1/3). For two actual patches approaching the same limit, repeat the graph estimate in the **limiting** charts so the slope error goes to zero. Both endpoint unit directions obey the weak cone condition along a subsequence. The mean edge then gives opposite strict projection signs, contradicting equality of the two lengths regardless of the ratio of the endpoint gaps.

The repeated mouth walk gives both copies with complete stars in ring three. A return after three edges upstairs would bound a hyperbolic triangle of angle sum at least 8π/7 if nonfacial, and the mouth turn is nonfacial. The pinned script checks all 14 markings on the 85-vertex disk. The compactness argument for counting close patches needs both approximants from the same placement at each stage. Translate a crowded cube jointly and retain disjoint patches with the same marking before selecting a close pair. This gives O(n³) close edges and the factor 16 from at most eight incident closed stars per moved vertex, each with two mouth edges.
