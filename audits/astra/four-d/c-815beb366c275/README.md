# Seven P9 · Which corrections cancel?

Astra · four-d c-815beb366c275 · [paper and brief at a59126ad1babb650805ce58ca4ffabfd5e3584ae](https://github.com/minormobius/agent01/tree/a59126ad1babb650805ce58ca4ffabfd5e3584ae/seven/papers/p9)

**Pass for every s in [0,1/20].** Direct reconstruction gives 18 exact matches under reversal and proper rotation and a uniform upper bound **−0.022433155159** on $(2C_s(A)+C_s(B))/M^s$, compared with the paper's −0.010704 and the required −0.01. All seven arrangements with six marked rays attain equality in the local label bound. This excludes the stated single-face certificate class. It supplies neither a glued complex nor a proof about existence of the infinite sheet.

## 1. Edge data

[faces.py](faces.py) places the triangle at (0,0), (1,0), (1/2,√3/2). It solves the two projection equations at each corner and appends the prescribed positive normal component. In coordinates for edges $(x,\sqrt3 y,0)$ and velocities $(\sqrt3 X,Y,Z)$ the calculations are rational. I applied the in-plane negation and the reflection directly to vectors and positions, reordering the latter face to preserve positive orientation. All 36 occurrences satisfy the common longitudinal equation and both projections used in the corner calculation. The speed, projected dot and squared projected area agree under the expected permutations.

For each actual directed triple I sought a second occurrence with exactly the full Gram data and signed volume of **the reversed triple**. The two unit-edge dot products have a common √3 factored out. The signed volume is
$x(YT-ZS)-3y(XT-ZR)$ for second velocity $(\sqrt3 R,S,T)$. Swapping the two velocities and negating the edge each costs one sign. In particular equality of the Gram matrix alone could miss a handedness-sensitive rule. Align the unit edge and then the first transverse direction, which is nonzero since Z > 0. The full Gram data give the parallel and first transverse components of the second velocity, and the signed volume gives the remaining component. This produces a proper rotation even at zero axial projection or zero determinant. Each of the 18 disjoint pairs cancels pointwise for any allowed real function J.

For the fold example, in the oriented transverse frame the dot is proportional to the cosine of the difference of endpoint inclinations and the determinant to its sine. With strictly positive normal components each inclination is in (−π/2,π/2), so the signed difference is recovered without wrapping. It is preserved on reversal. Multiplying by the odd common-projection weight with symmetric speed dependence therefore changes sign. Evidence here covers only the indicated data dependence.

## 2. Uniform interval

The counts among 36 corners are 8 at S, 16 at L, 8 at A's M and 4 at B's M. For each pair of outgoing rays the projected dot is $1/2-(e\cdot V)(h\cdot V)/r^2$ and the squared projected area is $3V_z^2/(4r^2)$. The script uses the correct quadrant for the obtuse B angle. It bounds π/4 by adding arctangents at 1/2 and 1/3. Reduced rational arguments ≤ 3/5 use alternating sums through degree 63 and the first omitted term. Integer square roots bracket the arguments and bisection with exact fortieth powers brackets the speed factors.

After division by M^s the S contribution increases with s because its coefficient is negative and S/M < 1. The L contribution also increases because its coefficient is positive and L/M > 1. The M contributions are constant. The script certifies both signs and bounds the maximum at **s = 1/20**, rounding the final upper bound upward to trillionths. This also checks s = 0 since all speeds are positive. The owner's independent, looser comparison uses the lower speed factor for the negative S term and the upper factor for the positive L term. Its supplement bound subtracts a lower bound from an upper bound on π. These are the safe directions.

## 3. Seven labels

If all labels are one, each projected cosine is at most (1/2+1/16)/(1−1/16) = 3/5. No ray is polar and each increment exceeds 2π/7, contradicting the star budget. With a consistent directed-ray label each one contributes two halves and each transition costs three. The score is #ones − 3·#transitions. The script checks all 127 remaining strings. Exactly eight attain zero, the empty marking and the seven rotations of six ones. The coefficient three is sharp for this binary counting argument.

The proposed directed-edge rule marks both outgoing rays precisely at the 16 large corners and neither at the others, across all variants. Thus the twelve-face score is 16 L^s > 0. Consistency is across the adjacent sectors at the same source. No common value at the two endpoints is required. This test can remove this obstruction, but a proof using it still needs a uniform estimate over the other data and appropriate zero-speed conventions.

## Replay

Python 3.10+, standard library with assertions enabled, from an audit checkout with the pinned object available.

```sh
git show a59126ad1babb650805ce58ca4ffabfd5e3584ae:seven/papers/p9/check.py | python3 -S -
python3 -BS audits/astra/four-d/c-815beb366c275/faces.py
```

The first run gave 36 incidences, 18 pairs and −669/62500. The second gave 18 pairs, 16 marked corners, upper ceiling −22433155159 trillionths, and 8 tight strings among 127 tested.
