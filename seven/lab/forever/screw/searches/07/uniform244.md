# Seven 07 · Uniform exclusion for 244 through shut hinges

31 December 2026 · Draft for independent review · [Exact checks](uniform244.py)

**There is a single ε > 0 for 244 in [lift §4](lift.md#4-a-finite-exclusion-for-approximate-returns)
with the clearance condition deleted.** On those four lifted stars
take two disjoint embedded copies with unit faces. It is impossible
both to match all prescribed labels within ε in the first copy
and to match the two copies within ε at every marked vertex.
The tolerance here is qualitative.

Suppose otherwise. Translate and take a common labelled limit as
in lift §4. Use the [contact reduction](tetra244.md) through §7,
including its subsequences and sign convention. In the B frame the
link has limiting positions

    b, c, q, c, e, s, r, (b)       with B = 0, C = b.

Write P for the actual shared tip of BC tending to the **first**
c, and q_B,c_B,e_B for the next three vertices. At C use q_C,c_C,e_C
in the reflected reading. The actual positions c_B,c_C tend to c,
and e_B,e_C tend to e. Allow either A or X to be the c label. Keep
both lifts of A separate. Write

    k = b × c,        D = k·e = 1/√2.

The unit vectors b,c,e have pairwise products 1/2. A test such as
q = b always refers to the local chart at the indicated end.

## 1. The return q = b crosses the opposite star

Suppose q = b at B. Work inside the first copy. By
[tetra244 (8)](tetra244.md#7-the-two-wings-cannot-leave-symmetrically)
the direction from P to c_B tends to +k/|k|. The three consecutive
faces BCP, BPq_B, Bq_Bc_B tend to the same triangle. Their heights
along k over a small interior disk are strictly monotone by the
[crossing test](../../paths.md#three-consecutive-faces).
The last is above the middle. Indeed evaluate their affine height
difference at the projection of c_B. Its sign is that of the product
of c_B−P with the upward normal of the middle face. The disk is on
the same side of their projected hinge.

Hence the middle is above the first. The tips q_B and C have equal
distances to B and to P. Subtracting squared lengths shows that
every limiting direction of q_B−C is perpendicular to b and c.
Comparing heights at q_B now selects +k/|k|.

Translate by the **actual** C and divide lengths by |q_B−C|/√6.
Put a = −b, g = c−b, z = e−b. The rescaled q_B tends to

    2√2 k = −a−g+3z.

The rays from q_B toward B,c_B tend in direction to a,g. Those
from C toward c_C,e_C tend to g,z. In these coordinates

    2√2 k + a + 2g = g + 3z.

This is an interior intersection of the two limiting sectors.
It persists. Keep the coefficient 2 on the unit ray toward c_B
and solve for the other three coefficients. The matrix is invertible
since a,g,z are independent, and the answers tend to 1,1,3.
The rescaled edges grow without bound, so the intersection is
interior to both actual triangles Bq_Bc_B and Cc_Ce_C. This violates
embeddedness. The reflected argument excludes q = b at C as well.

## 2. A strict imbalance on BC

By tetra244 §7 choose B with q distinct from b,e and u ≥ w,
exchanging ends if needed. The directions of the displacements
between copies at B,C are positive multiples of

    d_B = u b − c + w e,        d_C = u_C(−b) − (c−b) + w_C(e−b).

Use x_B = u+(w−1)/2 and x_C = u_C+(w_C−1)/2 for their respective
products toward the other center. We have x_B > 0 and x_C ≤ 0 by
the BC bar. At either end, suppressing the subscript, tetra244
(3)–(5) and §6 give

    0 ≤ w ≤ 1,   0 ≤ u ≤ 3(1−w)/2,   u+w > 2/3,
    w ≥ f(l) − m(l)x,                          .64 < l = −L ≤ 1,
    f(l) = (4l⁴−2l²+3l+4)/(9l),                m(l) = 2(2l²+1)/3.

Here 1 ≤ m ≤ 2 and f > 7/8. Indeed

    9l(f−7/8) = (2l²−1)² + 2l² − (39/8)l + 3,

and (39/8)² < 24. At B use u ≥ w, at C use u_C ≥ 0. Thus

    (1+2x_B)/3 ≥ w   > 7/8 − 2x_B,         x_B > 13/64,
       1+2x_C  ≥ w_C > 7/8 − x_C,          −x_C < 1/24.             (1)

## 3. The shared tip cannot escape the scale of the centers

Divide the displacements between copies by the largest displacement
norm on B,C,P,c_B,e_B,c_C,e_C,q_B. Include q_C as well if q ≠ e
in the C chart. Pass to limits V with maximum norm one. Use the
bar equations and weak corner signs of [tetra244 §2](tetra244.md#2-what-the-tetrahedron-forces).
They apply even to a face with some vertices outside the list when
testing the sign at an included corner. Write

    V_B = β d_B,     V_C = χ d_C,     β,χ ≥ 0.

Suppose both vanish. Then V vanishes at both ce pairs by the
two-face argument of tetra244 §2. Indeed the two inward comparisons
at each end of ce give a product toward the local center at least
half the product toward the other end of ce. The former products
are zero by the bars to the center and the latter sum to zero.
Equality forces both constrained coefficients at each tip to
vanish and then the third vanishes too.

At either included q the two faces on its spoke have the same
comparison sign because both adjacent hinges are open. Their
limiting normals are opposite, so V at q is tangent to their
common plane. The bars to the local center and the local c tip
make it zero. Meanwhile BP and CP give V_P parallel to k, and
the BCP sign gives k·V_P ≥ 0.

* If q ≠ e at C, the bar to q_C forces V_P perpendicular to
  q_C−P in the limit. The local q lies in the span of c−b and
  u_C(−b)+w_C(e−b) by tetra244 (8), and is independent of c−b.
  Since w_C > 7/8 this plane does not contain the direction −b.
  Its normal cannot be parallel to k.
* If q = e at C, the CP hinge is open since q ≠ b there.
  The positive face Cq_C P gives N·V_P ≥ 0 for
  N = (e−b) × (c−b). But N·k = −1/4.

Either way V_P vanishes, contradicting the normalization.
Now β x_B + χ x_C = 0 and (1) imply

    χ > 0,                β/χ < (1/24)/(13/64) = 8/39.               (2)

## 4. The shared tip forces the opposite bound

Use the basis a = −c, g = b−c, z = e−c at c. Define

    H = −c·V_B     = β(2−u−w)/2,       E = e·V_B = β(u−1+2w)/2,
    K = (b−c)·V_C = χ(2−u_C−w_C)/2.

The bars give a·V_P = a·V_{c_B} = H and g·V_P = K. Write

    V_{c_B} = α a + γ g + ζ z,          α,γ ≥ 0.

These two signs come from the inward comparisons across c_B e_B.
Only the limiting normal is used from the face across that edge.
Its opposite rim vertex need not move with the actual C.

At e_B the two-face inequality gives
(c−e)·V_{e_B} ≤ 2(−e)·V_{e_B} = −2E. Hence by the ce bar

    2E ≤ z·V_{c_B} = ζ+(α+γ)/2 ≤ H+ζ/2,      ζ ≥ 4E−2H.              (3)

The bars from B and q_B to both P and c_B give V_P−V_{c_B}
perpendicular to c and q. By tetra244 (8),

    V_P = V_{c_B} + λ n,            n = (u b+w e) × c.

Here k·n = (3u+w)/4 > 0, g·n = −wD and k·V_{c_B} = Dζ.
Since k·V_P ≥ 0 we have λ ≥ −4Dζ/(3u+w). It follows that

    K = γ+(α+ζ)/2 − λ wD
      ≤ 2H − 3α/2 + [2w/(3u+w) − 1/2] ζ
      ≤ 2H + max(0,−ζ)/2
      ≤ max(2H,3H−2E).

The bracket is between −1/2 and zero by u ≥ w. The last step
uses (3). Now u+w > 2/3 gives

    2H ≤ 4β/3,        3H−2E = β[4−(5u+7w)/2] ≤ 7β/3.

But x_C ≤ 0 and w_C ≤ 1 give u_C+w_C ≤ 1, so K ≥ χ/2.
Thus β/χ ≥ 3/14 > 8/39, contradicting (2). This proves the claim.

## 5. Consequence and replay

In an actual embedded sheet the number of 244 flags rooted in
any spatial unit ball with the prescribed label errors at most ε
is uniformly bounded, independently of the hinge openings.
Use [lift §5](lift.md#5-a-power-law-and-a-count-in-the-actual-sheet)
with one fixed mesh. For each marking, box the at most twenty
vertices within distance five of the ball center to diameter ε
per vertex. Two patches in the same box must meet in the domain,
so their roots are at most eight intrinsic steps apart. Bounded
degree finishes the count. This says nothing about how often
a return must occur and leaves the shut 334 question open.

Run `python3 -BS uniform244.py` here with the controls
`tetra244.py`, `motion.py` and `clearance.py`. The new script checks
the transverse intersection, signs of the normal products, fan
inequality, bar calculations and strict rational bounds. The
compactness, order and common-scale arguments are analytic.
