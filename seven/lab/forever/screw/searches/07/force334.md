# Seven 07 · Three matches force the middle contact in 334

1 January 2027 · Draft for independent review · [Exact checks](force334.py)

**On the 17 faces at B,C,A′, matching A′ to A, B′ to B and X′ to X
forces X = C in the limit.** The bearing of x′ is independent of x.
The new exclusion needs just 13 faces. Even if both BC tips return
to A′, the order across Cz leaves only a flat configuration. A ray
in A′Mx′ then enters the face CBy in the same copy.

## 1. Two statements

Take pairs of disjoint embedded copies of the unit equilateral faces,
converging after translation to a common labelled limit. Primes denote
distinct vertices in the domain. All position equalities below are
limiting ones. Use the cyclic links in coherent order

    B    C  Y  X  A  x  N  y
    C    A′ Z  W  Y  B  y  z
    A′   B′ X′ Z  C  z  M  x′.

**Thirteen faces.** Retain the complete stars at C and A′ plus BYX.
We exclude

    Y = A′,    B′ = B,    X′ = X,    X ≠ C,    Z ≠ B.                 (1)

There is no condition on either back tip, y or z. If z = B use
[mixed334 §1](mixed334.md#1-patch-and-statements), whose eleven-face
inequality forces X = C here. With z ≠ B and y ≠ A′ use
[inside334](inside334.md). Our case is therefore

    Y = y = A′,    z ≠ B.

Sections 2–5 give the proof. The unprimed A, x and N are absent.

**Seventeen faces.** For every ρ > 0 there is ε > 0 such that if
all corresponding vertices across the two copies agree within ε and

    max(|A′−A|, |B′−B|, |X′−X|) ≤ ε

in the first copy, then |X−C| < ρ there. Indeed, otherwise send ε
to zero, translate and take a common labelled limit with X ≠ C.
By [separate334](separate334.md) we have Y = A or Z = B. Both
together contradict [double334](double334.md). If just one holds,
exchange the ends and reverse cyclic orders as needed to get (1).
This proves the assertion once the thirteen-face test is established.
We obtain no numerical tolerance or exclusion of X = C itself.

## 2. The two routes to z

Write A′ = 0, b = B, c = C, h = √3/2 and h k = b × c.
Set f = (c−b/2)/h and D = (b−c/2)/h. Use the handedness and
front rhombus of [tips334 §1](tips334.md#1-the-two-small-triangles).

    P(v) = b/2 + h(f cos v + k sin v),
    R(v) = c/2 + h(D cos v + k sin v),
    X = P(T),    Z = R(S),    0 < T,S < π,    tan(T/2) tan(S/2) = 2,
    x′ = j = P(γ),    z = R(β),    0 ≤ γ < 2π,    0 < β < 2π.

By the five-face balance of [tips334 §2](tips334.md#2-a-balance-that-fixes-the-turn-at-c),

    W = R(F),    F = S+δ,    δ = acos(1/3).

In particular W ≠ b. Use the [sign and displacement rules](median334.md#1-setting),
passing to subsequences. At C all comparisons agree. Indeed CY
and Cy are open by W ≠ b and z ≠ b, so BC cannot change alone.
CZ and CW are open. A change on CA′ would need one on A′z at
the complete A′, since A′Z is open. But Cz is already shut,
so all three edges of CA′z would be shut, impossible. This leaves
Cz isolated. Take the comparisons positive, including the three
front faces at A′ and BYX by open joins.

Put a = −c, p = Z−c, w = W−c and r = z−c. The link at C reads

    a, p, w, a, b−c, a, r.

Its first triangle has positive determinant by the turn to W,
so the unit displacement direction d_C belongs to the nonnegative
cone on a,p,w by the three dual normal tests. In particular a·d_C > 0.
The opposed normals on BC and Cz put d_C in both the horizontal
plane and the plane of c,z.

**If β ≤ S**, these planes are distinct, so d_C = −c.
This recovers every input from the regular back used in
[inside334](inside334.md). Here are the dependencies explicitly.

* The BCY and BYX tests and the bars of BCY with d_C = −c give
  T ≥ π/2 by [spoke334 §4](spoke334.md#4-no-acute-front). The
  nonzero back angle and β ≤ S are already given.
* [Gate334 §§2–4](gate334.md#2-which-side-of-abx) now exclude
  γ > T on the eleven faces omitting CBy and Cyz. For γ = T
  the argument of [equal334](equal334.md) after its starting
  bounds uses the C direction, positive tests and, at β = S,
  the order forced by ZW. For γ = 0 the repeated spoke test at
  A′ in gate334 §5 uses β ≤ S and the same ZW edge.
  Thus 0 < γ < T.
* With these bounds the sign tests, the balance at z and the
  winding proof of inside334 §§1–7 use only the stated C direction
  and comparisons, the A′ star and the chain CWY, CYB, BYX with
  ZW. The displacement or position of y is never needed again.
  This gives the same contradiction, including β = S.

## 3. The exit order for β > S

In the spherical link at C take a small disk about a with
tangent bearings from D toward k. The strand through y joins
the exit toward B at 0 to one toward z at β. The strand through
A′ joins the exit toward Z at S to the other toward z. The cyclic
order must be

    B, Z, z from A′, z from y.

The other order alternates the two disjoint strands. Other visits
to the disk cannot change this test. At β the increasing tangent
is −n, with

    n = c × z / h = sin β D − cos β k.

Thus in each copy A′ is higher than y along n. Indeed the two
actual tips are joined to both C and z, so their normalized
difference tends along ±n. Project centrally onto the plane
tangent at a. All the limiting spokes involved have product
at least 1/2 with a.
In coordinates from a along the β ray and −n the two starts
differ transversely to leading order, since the projection has
identity derivative at a. The legs to z are straight with the
same far endpoint, slopes tending to zero. At a small fixed
positive longitudinal coordinate their order is therefore that
of the starts. Indeed at the later starting coordinate the
longitudinal correction is little-oh of the transverse separation,
and the two lines do not meet before the common endpoint.
The exit order can be read on this cut by trimming the disk
with a short chord perpendicular to the β ray.
This is the disk test of [return334 §4](return334.md#4-the-remaining-side-of-cz)
and includes β = π.

Read y,z,A′ at C. The first face is higher along its own
normal −h n. By the [shut hinge test](shut.md#3-a-directional-test-at-a-shut-hinge),

    (a−r/2)·d_C ≤ 0.

On a,p,w the products are 3/4, (1−r·p)/2, (1−r·w)/2.
They are nonnegative and the first two are strict since β > S.
Thus r = w and d_C = w. By horizontality and 0 < F < 2π,

    β = F = π,    S = T = π−δ,    z = W = c−b,    n = k.            (2)

## 4. Motion of the other tip

Use [ends334 §1](ends334.md#1-use-both-ends) on the actual hinge
Cz. The A′ face is higher along its own normal h k in both copies.
Its unit tip direction d at A′ therefore satisfies

    (c+z)·d ≥ 0,    i.e.    f·d ≥ 0.

The test uses both ends of Cz and the three bars of A′Cz, so it
works even if the displacement scales are unrelated. The comparison
on the step C,z at A′ gives k·d ≥ 0. The bX step gives

    f·d ≤ cot T k·d.

Since cot T < 0, both components vanish. The Zc test forces
**d = −b**, since (Z × c)·b = −h² sin S.

All comparisons at A′ are positive. We have M ≠ b and z ≠ j
since b·z = −1/2 but M·z = b·j = 1/2. Thus A′M and A′x′
are open. Any shut hinges on A′z and A′B′ are isolated.
This includes M = c and γ = T.

Write M = m b + l f + v k. The two tests at −b from the steps
zM and Mj, together with z·M = 1/2, give

    v ≤ 0,       v cos γ ≥ l sin γ,       l = (1+m)/(2h) > 0.        (3)

Indeed M = −b would contradict M·j = 1/2. And m < 1 gives

    l cos γ + v sin γ = (1−m)/(2h) > 0.

If sin γ ≥ 0 then cos γ > 0, so (3) requires v = sin γ = 0.
The only horizontal unit solutions of z·M = 1/2 are c and −b.
Thus M = c, but j = c as well, impossible. Hence **sin γ < 0**.

## 5. A crossing even at the last bearing

We can give a specific interior ray of A′Mx′. Put u = cos γ,
s = l/h, so that the b,c coefficients of M in horizontal projection
are s−1,s by (3). Those of j are (1−u)/2,u. Define

    U = b+M−j,    V = z+j−M,    U+V = c.

The four unit vectors satisfy b·j = z·M = M·j = 1/2, giving

    2 b·(M+j) = |U|²,    2 z·(M+j) = |V|².

Thus z·j = (3u−1)/4 ≥ −1/2, or u ≥ −1/3. Using h f = z+b/2 gives

    9(s+u) = 3|U|² + 6|V|² = 2 + |U−2V|².

Now take L = (1−u)M + 2j. Both weights are positive and
k·L < 0 by (3) and sin γ < 0. Its projection has coefficients

    on b      (1−u)s > 0,
    on c      (1−u)s + 2u ≥ 2(1−u)/9 + u + u²
                           = 2/27 + (u+1/3)(u+4/9) ≥ 2/27.

This includes M = c and the endpoint z·j = −1/2.

In either copy center at y and take |A′−y| as unit. The scaled
A′ tends to k by §3. From it follow the ray in A′Mx′ using
the two actual unit edges with weights 1−u,2. Its limit from k
in direction L meets the horizontal plane at positive time
−1/(k·L) in the open cone on b,c. The three directions L,b,c
are independent, so the actual intersection with the plane of
CBy has positive bounded coefficients as well. The scaled edges
diverge in length. This forces an interior intersection of two
faces with no common vertex, completing the proof.

Run `python3 -BS force334.py` with the controls in [NEXT.md](NEXT.md).
The replay checks the patch, signs, exit order, normal products
and the ray inequalities. The limiting and crossing arguments
are analytic.
