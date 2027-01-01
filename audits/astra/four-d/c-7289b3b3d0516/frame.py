"""Check Cartesian coordinates and signs symbolically, with no imports from Seven."""

from sympy import (
    Matrix as V,
    Rational as Q,
    cancel,
    factor,
    sqrt,
    symbols,
    solve,
    simplify,
    together,
    eye,
)

half = Q(1, 2)
h = sqrt(3) / 2
g = 1 / sqrt(2)
i, j, k = (eye(3).col(t) for t in range(3))
zero = 0 * i


def eq(v, w):
    diff = v - w
    for e in list(diff) if hasattr(diff, "shape") else [diff]:
        a = cancel(together(e))
        assert a == 0 or simplify(a) == 0, factor(a)


def det(x, y, z):
    return x.cross(y).dot(z)


def norm(v):
    return v.dot(v)


def hit(offset, ray, first, second):
    # Meet offset+r ray with u first + v second. Return all three distances.
    a = V.hstack(-ray, first, second)
    assert cancel(a.det()) != 0
    return (a.adjugate() * offset / a.det()).applyfunc(cancel)


def bases():
    A, B, C = g * i - j / 2 - k / 2, g * i + j / 2 - k / 2, zero
    X, Y, Z = 2 * g * i, B + k, A + k
    n = Y.cross(B)
    eq(n, -i / 2 + g * j)
    for origin, other, tip in [(A, B, Z), (B, A, Y)]:
        sign = 1 if origin == A else -1
        J = other - origin
        u, v, w = X - origin, tip - origin, C - origin
        eq(v, k)
        a, b, c = [sign * p.cross(q) for p, q in [(J, u), (u, v), (v, w)]]
        eq(b.cross(c).cross(k), zero)
        assert norm(b.cross(c)) > 0 and a.dot(k) < 0
        ell, m, p, q = symbols("ell m p q", real=True)
        dx = -ell * i + J / 2 + m * k
        df = -p * i + q * J + k / 2
        eq(sign * det(dx, J, -k), ell)
        eq(sign * det(df, dx, -k), p / 2 - ell * q)
        eq(dx.dot(df), ell * p + q / 2 + m / 2)
    eq((1 - m) ** 2 / 4 - 3 * (1 - m**2) / 4, (m - 1) * (2 * m + 1) / 2)
    eq(hit(n, Z - Y, k - Y, C - Y), g * V([3, 1, 1]) / 2)
    eq(hit(-n, B, A, Z), g * V([1, 2, 1]) / 2)
    coords = symbols("x1:4", real=True)
    N = V(coords)
    solutions = []
    for x in [-k, C]:
        eq(norm(x - B), 1)
        # Intersect two radical planes with a sphere to recover all N.
        system = [norm(N - B) - 1, norm(N - x) - norm(N - B), norm(N - Y) - norm(N - B)]
        points = solve([v.expand() for v in system], coords, dict=True)
        solutions.append([N.subs(row) for row in points])
    assert solutions[0] == [C] and len(solutions[1]) == 2
    outcomes = []
    for N in solutions[1]:
        if N[0] == 0:
            eq(hit(-n, N - Y, C - Y, B - Y), g * V([3, 1, 1]) / 2)
            outcomes.append("edge crosses")
        else:
            eq((C - B).cross(Y - B), n)
            coeff = V(
                [
                    [det(u - B, v - B, d) for d in (B, k)]
                    for u, v in [(A, C), (C, N), (N, Y), (Y, X)]
                ]
            )
            eq(coeff, g * V([[0, -1], [0, 1], [-1, 0], [1, 0]]))
            outcomes.append("cone zero")
    assert len(set(outcomes)) == 2
    print(
        "symmetric case: N counts",
        *[len(v) for v in solutions],
        "three strict crossings, remaining cone zero",
    )


def tetrahedra():
    A, B, C = zero, i, i / 2 + h * j
    center = (A + B + C) / 3
    apices = [center + sign * sqrt(Q(2, 3)) * k for sign in [-1, 1]]
    for W in apices:
        for F, D, E in [(A, B, C), (B, C, A), (C, A, B)]:
            altitude = W - center
            eq(hit(-altitude, W - F, D - F, E - F), V([1, Q(1, 3), Q(1, 3)]))
            spoke = V.hstack(D - F, E - F, W - F)
            eq(spoke.T * spoke, (eye(3) + V.ones(3)) / 2)
        for N in apices:
            dC = det(B - C, W - C, A - C)
            dB = det(C - B, N - B, A - B)
            eq(dC, h * k.dot(W - A))
            eq(dB, -h * k.dot(N - A))
            assert (dC * dB < 0) == (W == N)
    print("opposite nonzero BC signs select exactly the two same-apex assignments")


def cosine(t):
    return (1 - t**2) / (1 + t**2)


def sine(t):
    return 2 * t / (1 + t**2)


def P(t):
    return i / 2 + h * (cosine(t) * j + sine(t) * k)


def apex(t):
    return (i / 2 + h * j) / 2 + h * (cosine(t) * (h * i - j / 2) + sine(t) * k)


def regular():
    s, u, v, m, n = symbols("s u v m n", real=True)
    A = h * i - j / 2
    B = h * i + j / 2
    Z = (h * i - (2 * s * s - 1) * j / 2 + 2 * h * s * k) / (1 + s * s)
    Y = Z - 2 * Z[1] * j
    W = m * i + n * k
    eq(A.dot(Y), (2 - s**2) / (2 * (1 + s**2)))
    eq(B.dot(Z), A.dot(Y))
    eq((Y - Z).dot(j) - 1, (s * s - 2) / (1 + s * s))
    eq(2 * (1 + s * s) * (Z.dot(W) - half), 2 * h * (m + 2 * s * n) - 1 - s * s)
    # Reduce the median discriminant modulo the two defining equations.
    eq(
        (s - 2 * h * n) ** 2 - (2 - 2 * h * m) * (1 + 2 * h * m),
        3 * (m * m + n * n - 1) - (2 * h * (m + 2 * s * n) - 1 - s * s),
    )
    eq((Z.cross(W) + W.cross(Y)), (Y - Z).dot(j) * (-n * i + m * k))
    eq(
        (1 - u**2) / (2 * u) + (1 - v**2) / (2 * v) + (u + v) / 4,
        (u + v) * (2 - u * v) / (4 * u * v),
    )
    # Back case, normalize the vertical component to -1. Test Z cross W directly.
    q, V0 = symbols("q V0", real=True)
    L = (s * s - 1) / (2 * s)
    d = (L + V0) * i + (L - V0) * j / (2 * h) - k
    p = (1 + 2 * s * q) / (2 * s * s - 1)
    eq(2 * (1 + s * s) * det(Z, k - q * i, d), (2 * s * s - 1) * (q - L - V0 - p * (L - V0)))
    eq(1 - p, 2 * (s * s - s * q - 1) / (2 * s * s - 1))
    eq((1 + 3 * p) * L / 2 - q, (s * s + 1) * (s * s - 1 - s * q) / (2 * s * (2 * s * s - 1)))
    eq(s * s - s * g - 1, (s - sqrt(2)) * (s + g))
    print(
        "median discriminant and individual middle normal: strict factor (s-sqrt(2))(s+1/sqrt(2))"
    )


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("enable assertions")
    regular()
    bases()
    tetrahedra()
