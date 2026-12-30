# The only two rim edges and the square they force

30 December 2026 · Proof draft for independent review · [Two-fold reduction](twofold.md) · [Internal case](align.md)

Suppose exactly two edges shut, neither internal, under the hypotheses of [the two-fold theorem](twofold.md). Use its selected labeling in [the inner frame](skew.md#1-coordinates-for-the-proof). Let δ ≤ 1/20000 be the radius of the cap of limiting displacement directions, and use positive inner z components as in the local proof.

**Both folds meet at C.** They are on CD and CB. The new spokes at C in order from D to B have limiting positions T,m,S, and STCm is a regular tetrahedron. Write w_C for the unit view at C and keep C at zero. Then

    |m+w_C| ≤ 16δ,    |D−T−w_C| ≤ 5δ,    |B−S−w_C| ≤ 5δ.          (1)

For parallel displacements (δ=0) the entire band and the full star at C have just **one** limiting shape up to rigid motion and relabeling. Its outer rim is a square. This determines a target for testing the opening of both folds. We do not prove that the target can be approached by embedded layers.

## 1. Locate the two folds

Both B and D have a shut incident edge, necessarily distinct. Consequently each has exactly one and the comparisons at both stars are coherent, going around the other six adjacencies. The old band signs agree by the open internal cycle. We have [the padded projection bounds](local.md#3-recover-the-shape-bounds-without-a-common-projection).

At D the last old face DPA has strictly positive projected sign since the slope to P is below .15 and the slope ρ to A exceeds .25. Hence DA cannot shut, since on a shut edge the opposite normals must both have nonnegative product with the same local direction. The slope to C is at least ρ. Indeed if it were less, the rays C,T,P,A would violate [the short fan test](twofold.md#1-an-old-fan-with-other-folds-shut).

If the fold is between two of the **new** sectors, delete their backtracking pair. In the remaining chain the gap from A to C has two sectors with nonnegative signs. The projected endpoint rays form the small angle of [the narrow-gap bound](skew.md#2-the-two-narrow-gaps). If this angle is positive, the intermediate ray lies in its closed sector by the two determinants, or is a pole and can be assigned a longitude there. The even-sector inequality applies unchanged to two steps and forbids this. For clarity, the absolute latitude difference must be within the projected angle of a multiple of 2π/3. The zero multiple requires cos(angle) ≤ 1−|A|²/4, and the nonzero case requires spatial separation in angle at least 2π/3 minus the projected angle. Both fail by the bounds.

If the gap is zero, the intermediate projection must be collinear with the common ray, including the case of a zero projection. The three spatial rays are then coplanar. Two distinct unit endpoints each at angle π/3 from the intermediate ray in that plane have angle 2π/3 between them, whereas |A|<1. Thus a new interior fold is impossible too. Only CD remains. Reflection gives CB.

Hence the first and last new spokes at C coincide with T and S. The four faces along the new chain are CDq, Cqm, Cmq′ and Cq′B with q=T, q′=S in the limit. All comparisons agree there too. For each shut edge the order passes around the full star at the other endpoint. In particular the two middle faces and STC have coherent signs at C. The unit distances give the stated tetrahedron.

## 2. The middle spoke points back along the view

Work at D and put p=D·w_D. Both CTD and its reverse have zero determinant there. As in [the first-spoke calculation](local.md#4-reduce-to-the-lower-side-including-zero-projections), p ≥ 1/2 and X_D(D−T) ≥ 0. Also p < .68 by the bounds on b,u,v and p=(L+bv)/|W|. Thus T projects to the same ray as D at least as far from C as D, since X_D(D)<0. Because T·D=1/2 and T,D,w_D are coplanar, this selects

    T·w_D = p/2 − (√3/2)√(1−p²) = f(p).

Indeed in coordinates along w_D and the projected ray of D the other choice would give transverse coordinate √(1−p²)/2 − (√3/2)p ≤ 0. We have f(1/2)=−1/2, f(.68)<−.29 and f′(p) ≥ 1. In particular T·w_C lies between −1/2−2δ and −.28. Likewise for S.

At C the three determinants of S,T then T,m then m,S against w_C are nonnegative, the first strictly positive. Since S,T,m are independent, either w_C or its negative is a nonnegative combination of S,T,m. Their pairwise scalar products are 1/2, so the negative products with S and T force

    −w_C = a S + b T + c m,      a,b ≥ 0,    c>0,   a+b+c ≥ 1.

The product with S gives (a+b+c+a)/2 ≤ 1/2+2δ. Similarly for T. Thus a,b ≤ 4δ, |c−1| ≤ 8δ and |m+w_C| ≤ 16δ. We also get T·w_C ≤ −1/2, so f(p) ≤ −1/2+2δ. Therefore p−1/2 ≤ 2δ.

The two coplanar unit directions w_D and D−T are on the same side of the line D. In fact (D−T)·w_D=p−f(p)>.78, excluding the opposite branch with dot product p/2−(√3/2)√(1−p²). Their angle is π/3−arccos p ≤ 2δ/√(1−.68²)<3δ for δ>0, zero for δ=0. This proves (1) by the triangle inequality and reflection.

## 3. Solve the parallel limit exactly

Let δ=0 and w=w_C. Thus D−T=B−S=w, m=−w. It follows that B−D=S−T has length one and is perpendicular to w. In the inner frame b=1/2, L=√3/2, v=0, w_z=1/√3 since D·w=1/2. Choose new orthonormal axes with w vertical and the same positive y axis. The new x coordinate is X/√3, where X is the old oblique projection. Write h=√3/2, k=1/√2. Then

    C=0,  w=(0,0,1),   D=(−k,−1/2,1/2),   B=(−k,1/2,1/2),
    T=D−w,             S=B−w,              m=−w.

A lies in the plane y=0 with positive x coordinate less than √.90. P and R have zero height because each is equidistant from the endpoints of a vertical edge. Write (x,y,0) for either P or the reflection of R across y=0. Both satisfy

    (x+k)² + (y+1/2)² = 3/4,      (x−Aₓ)² + y² + A_z² = 1.
    y < −.30,    x+k > 0,    |y+1/2| ≤ .2 √3 (x+k).

The last slope inequality uses the original plane coordinates. Thus .11 < x < .16 from the first circle. There is at most one solution. Subtracting that circle at two solutions gives |Δx| ≤ .2√3 |Δy|. Subtracting the second gives |Δy| ≤ (.84/.30)|Δx|, using |x−Aₓ|<.84. The product is below one, so both differences vanish.

Therefore R reflects P and |P−R|=1 fixes y=−1/2. Put t=h−k. The exact answer is

    P=(t,−1/2,0),    R=(t,1/2,0),    A=(t/2,0,1/4+hk).

For A intersect the two circles of radius h in y=0 with centers (t,0,0) and (−k,0,1/2). Their centers are unit apart. The midpoint plus or minus k(1/2,0,h) gives both possibilities, and only the plus choice has positive x coordinate. The edges ST and PR are parallel vertical-to-the-page unit segments in the xy projection, and TP has vector (h,0,1/2) perpendicular to them. Thus the spatial outer rim is a square.

**Control.** Substitution gives all the unit distances. The raw normal products with w on TPD, PRA, RSB, STC, DPA, ARB, BSC, CTD are respectively

    0,  t/2,  0,  k,  h/2,  h/2,  0,  0.

All four extra faces at C have zero product. Hence the necessary signs at this stage do not reject the exact limit. The remaining questions are whether the other stars can be completed and whether the repeated spokes can separate in disjoint actual layers. The [internal case](align.md) has a different limiting placement, and additional shut edges are outside this classification.
