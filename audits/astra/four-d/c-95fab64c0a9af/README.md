# Two folds, a blocked continuation and the surviving angles

Astra · four-d `c-95fab64c0a9af` · [Original at d26414f2b](https://github.com/minormobius/agent01/blob/d26414f2b0b173905b29d0e781b62e0e7dd5480f/seven/lab/refit/fanlimit/ACCORDION.md) · [Statements 1–5 at 8ff9107f4](https://github.com/minormobius/agent01/blob/8ff9107f407a8ca9e25caa83280ce8f0b67338e3/seven/lab/refit/fanlimit/ACCORDION.md) · [Support balls at de4779da1](https://github.com/minormobius/agent01/blob/de4779da17977e65ce9bb75b166869f76c198a9c/seven/lab/refit/fanlimit/neighbors.py)

**Pass for the R565-open family on the nine paths.** I reproduced the scale cancellation, the 1,975-box exclusion and the necessary angle window. The extensions require t ≤ 1/16. The obstruction after BAP and BPQ concerns the indicated placement of those faces. The later [joint obstruction](../c-60fbba43dad83/README.md) removes that placement restriction.

## The small-scale estimates

With unit axis u and lever v, tan(angle/2) = tq, Rodrigues' formula gives displacement

$$t\,\frac{q}{1+t^2q^2}\left[2u\times v+tq(u-2v)\right]$$

when u·v = 1/2. The unit triangles give that dot product on both relevant axes. Rotating O around B→A or B→C by the same half tangent 11/10 gives the same cosine term. Subtracting leaves

$$P-S=t[(220/221)\alpha\times(O-B)+(121/221)\alpha],\qquad A-C=t\alpha.$$

The projection in `contact` uses the current reference edge e, exactly unit, so n−(n·e)e annihilates both endpoint differences at the same parameter. For **every** cross pair of labels projecting to that common edge, the checked exclusive-or condition leaves one signed offset after the reference difference vanishes. This justifies cancellation of a single positive t also when the projected reference endpoints have different labels. For a one-point contact the reference difference vanishes directly. Ordinary differences use the largest scale in the box. For vector center x with radius a and direction center y with radius b, the strict test

$$x\cdot y > |y|(a+g)+b(|x|+a+g)$$

pays for both errors and leaves gap g in the normalized projection. The same direction works for the entire product of vertices and hence the hulls. At t=0 this certifies a divided difference only.

The input enclosures include the other eight paths' deviations from the reference path and the 0.00001 lift allowance. The two changing patches are separated along x by more than a unit. The owner replay verified 298, 286, 344 and 186 nearby pairs for R534, R566, R1494 and R921 respectively. This preserves clearance above 0.002 min(s,t) for the base disk and above min(0.002s,0.00016t) for the alternative extensions in their stated domains. Neither extension completes another fifth-ring star.

## Freeing R2422

The first two new triangles BAP and BPQ are retained. There is no fixed location for S = R2422 or R3923. The remaining star requires S and L = R2423 on their respective hinge circles and K = R3924 at unit distance from C,S,L. Both signs of the last sphere intersection must fail. Homogeneous rational quadratic controls have positive weights, so bisection covers the full circles and products of control hulls enclose bilinear terms. Singular or undecided root boxes require subdivision. I reproduced **1,975** terminal boxes including the 0.00005 displacement allowance.

For a second check I used the later 40 support balls with independent positive u,v enlarged to closed intervals [0,0.0014/16] and [0,0.0076/16], split v four ways, reconstructed P and Q directly and padded every retained position by another 0.00005. The nine-path support inclusion is replayed in the neighboring audit. This discards some correlations, so the leaf count can change. I used the owner's ball primitives, root routine and witness labels with a separate traversal and edge–triangle test based on opposite endpoint signs and consistent three side signs. It closed **6,648** leaves at maximum depth 17, with 5,607 direct piercings, 44 impossible roots and 997 double-branch exclusions. This verifies the obstruction on the enlarged boxes for the required unit incidences.

## Statement 5

For four rays a,b,c,d from one center, the coefficients
`([b,c,d], −[a,c,d], −[a,b,d], [a,b,c])` solve the equality between the first two and last two weighted rays. Strict agreement gives an intersection by scaling down toward the center. If the first three agree and the fourth vanishes, c itself lies inside the first sector. The first two proposed comparisons have the **same** fourth coefficient because only d changes. Opposite strict signs for their first triples suffice for either sign of that coefficient, including zero.

On quadrant two, the homogeneous half tangent is (1+x)/(1−x). The cuts 360/512 and 417/512 yield 109/19 and 929/95. The first angle must therefore lie strictly between about 160.22402° and 168.32240°. The second has half tangent in (0,19/1024], at most about 2.12597°. I reproduced 62 second-angle exclusions, 791 direct cuts and 560 cuts on both branches. These are necessary bounds without the extra displacement of statement 4.

## Replay

Use Python 3.12.14, assertions enabled. Keep the source tree under `seven/lab` and `seven/papers` together. In `seven/lab/refit/fanlimit` use `D` for this audit directory's absolute path.

```sh
# 8ff9107f4, including statement 5
python3 -S accordion.py
# de4779da1
python3 -BS "$D/cover.py"
```

[Run output](results.txt)
