# Seven 07 · The quadratic correction puts the linear prediction below threshold

30 December 2026 · Draft for independent review ·
[Interval replay](curvature.py) · [Packing law](fringe.md) ·
[The original fourchain angle at finite tolerance](radius.md)

With the marks, angle in radians and parameter rectangle
−.4 ≤ r ≤ −.365, .83 ≤ w ≤ .87 of [fringe §1](fringe.md#1-the-count),
the lower packing threshold satisfies

    H_c = H* − λ(r) η + β(r) η² + O(η³),
    1.840367 < β(r) < 1.945245.                                 (1)

The error is uniform. The quadratic coefficient decreases strictly
with r. At the fourchain shape **1.862214 < β < 1.862218**.
In particular H_c is strictly convex in η for sufficiently small
positive η, uniformly over the rectangle.

The sign has a packing consequence. Prescribe exactly the
linear prediction H = H* − λ(r)η and write d for the minimum
distance between copies. The maximum count for eight faces
through five stars has order

    1 + log(1 + η/(η² + √d)).                                   (2)

For each sufficiently small fixed η this stays bounded as d
decreases to zero. Even for d much smaller than η⁴ the order
is only 1 + log(1/η). Raising that angle by 2η² gives order

    1 + η⁴/d + log(1 + η/(η² + √d)).

Both statements follow by substituting in fringe (3), since
the two signed offsets from H_c are respectively negative and
positive with magnitudes comparable to η². They use the
asymptotic regime of fringe. The finite computation for the
original angle in [radius](radius.md) is separate.

## 1. Formula using just the original stationary point

Use the five critical marks Y = (0,a,b,c,D) in order U,A,B,C,D.
Let h = √3/2, k = (a × b)/h, f = c·k, L = √(1−f²),
l = D−b, j = c−b and M = l × j. For a five-vector list x put

    A(x) = x_A−x_U,    B(x) = x_B−x_U,
    D(x) = x_D−x_B,    C(x) = x_C−x_B,
    Ψ(x) = [(A(x) × B(x)) · (D(x) × C(x))]/h².

On the unit bars Ψ equals Φ, the product of the two unit normals.
At a critical template Ψ vanishes, so its full ambient gradient
agrees with that of Φ there. In particular G = ∇Ψ(Y) is the
vector in [fringe §2](fringe.md#2-the-maximizing-marks).

Take v,z,μ from fringe (4). Thus G = Eᵀz + μv, with E the
differential of the seven half squared bar lengths, Ev = 0
and each |v_i| = 1. Put

    p_D = λ M,      p_i = 0 otherwise,        u = v+p.

For an edge e = ij write Δ_e u = u_i−u_j. Define

    b_e = (|Δ_e u|²−|Δ_e p|²)/2,
    Q(u) = [ (A × B)·M + (A × b + a × B)·(D₁ × j + l × C)
              + h k·(D₁ × C) ] / h²,

where A,B,C,D₁ are the four differences evaluated on u. Then

    L β = z·b_edges − Q(u).                                     (3)

Here b_edges denotes the list of b_e. The subtraction inside b_e
matters at BD and CD.

**Proof.** Along the threshold the moving template has the
expansion Y + ηp + η²q + O(η³). Only D moves. Indeed the derivative
of its position with respect to H is −M at H*, while the angle
derivative with respect to η is −λ. The critical template is the
point of expansion. Since Ψ of the moving template equals
L sin(H_c−H*) and Q(p) = 0, we have G·q = Lβ.

Use smooth continuation of the maximizing point from fringe.
The actual maximizing marks expand as

    Y + ηu + η²(q+s) + O(η³).

All five optimizing balls stay tight for sufficiently small η.
Differentiating the unit displacement directions gives v_i·s_i = 0.
Subtract the two sets of bar equations at degree two. This gives
Es = −b_edges and hence G·s = −z·b_edges. The degree two term
of Ψ on the actual optimizing marks is G·q + G·s + Q(u).
It vanishes by definition of H_c, giving (3). Smoothness on a
neighborhood of the compact critical rectangle gives the uniform
remainder and permits differentiating the expansion.

## 2. Strict decrease

Primes denote derivatives in r along the critical templates.
Let F(x,r) be the 27 residuals of fringe (4), x = (v,z,μ)
and J = ∂ₓF. In the order stationarity, bars, balls,

    J x' = (G'−E'ᵀ z, −E'v, 0),       G' = ∇²Ψ(Y) Y'.

The last equality holds because the gradient identity holds
along the entire critical curve. To compute E' use the same bar
matrix on Y'. For the last mark one may differentiate

    D = b + (1/2−t f)j + t k,         t = h/L.

Indeed l lies in the plane of j,k with l·j = 1/2, |l| = 1
and positive product with k−f j. The replay uses
λ' = (∑ μ_i'−λ L')/L, then differentiates (3) term by term.
In particular p_D' = λ'M + λ M'. It checks β' < 0 on 256 closed
r cells. At the two endpoints the enclosures are

| r | β |
| --- | --- |
| −.400 | (1.945244, 1.945245) |
| −.365 | (1.840367, 1.840368) |

## 3. Replay

Run with assertions enabled in this directory after the inputs
of [fringe §8](fringe.md#8-replay-and-scope).

    python3 -BS curvature.py

The code uses the cross product derivatives from [radius.py](radius.py)
and the original coordinates with the full 10⁻⁹ uncertainty of
[fourchain](fourchain.md). It reuses the trial centers and groups
of [rectangle.py](rectangle.py). All acceptance tests use outward
integer intervals.

For a fixed proposed center x₀ on a cell, enclose x₀−C F(x₀,r)
by evaluating at the midpoint and adding the r derivative bound
times the displacement from that midpoint. Here C is the fixed
preconditioner for the group. The root test uses a box of radius
max(10⁻⁸, six times the cell width). It checks strict containment
of the image after adding (Id−CJ)(box−x₀), and checks that the
maximum absolute row sum of Id−CJ is below one. The image gives
tighter bounds on the root. The five positive multipliers identify
the maximizing branch by fringe (6).

For the derivative use the affine fixed point equation

    x' = −C ∂ᵣF + (Id−CJ) x'.

The verifier checks strict inclusion starting with the box of
radius 12 about zero and applies the interval map four times.
Thus the derivative sign uses enclosures of the stationary point
and its derivative throughout each cell.
