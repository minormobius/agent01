"""Identities for ends334.md in the basis a,b,h k. Python 3.10+, standard library."""

from fractions import Fraction as F
from itertools import product

from angle334 import a, b, normal
from back334 import P, R, trig
from check import sub
from motion import add, gram4, scale


def g(v, w):
    return F(gram4(v, w), 4)


def hinge(d, e):
    basis = ((1, 0, 0), (0, 1, 0), (0, 0, 1))
    for i in range(3):
        for v in basis:
            D, E, T = [v if k == i else (0, 0, 0) for k in range(3)]
            residual = g(add(d, e), sub(add(D, E), scale(2, T)))
            assert residual == 2 * g(d, sub(D, T)) + 2 * g(e, sub(E, T)) - g(
                sub(d, e), sub(D, E)
            )


def crossing(V, B):
    # v in [pi/2,pi), beta in (0,pi). epsilon is zero except at v=pi/2.
    c, j = trig(V)
    t = -c
    zc, zs = trig(B)
    z = P(zc, -zs)
    q = R(c, -j)
    D = normal(b, q)
    assert D == (-j, j / 2, t)
    L = j / 2 + t * zc / zs
    I = j - t * B / 2
    J = t / zs
    assert sub(scale(L, b), D) == add(scale(I, a), scale(J, z))
    k = 2 * j / (1 + t)
    assert k == 2 / V and j - t * k / 2 == j / (1 + t)
    assert (1 - k * k) / (2 * k) == (5 * t - 3) / (4 * j)
    assert (
        2 * j * j + t * (5 * t - 3)
        == 2 + 3 * t * t - 3 * t
        == 3 * (t - F(1, 2)) ** 2 + F(5, 4)
    )
    if V == 1:
        # Keep the coefficient of q fixed and solve for those of b,a,z.
        for eps in (F(0), F(1)):
            J1 = eps / zs
            I1 = 1 - J1 * (1 - zc) / 2
            L1 = F(1, 2) + J1 * zc - eps / 2
            assert add(sub(scale(L1, b), D), scale(eps, q)) == add(
                scale(I1, a), scale(J1, z)
            )


def rows(T, L, M, G):
    c, s = trig(T)
    r = -c
    # -a.U = L, -b.U = M, sqrt(3) k.U = G
    U = ((2 * M - 4 * L) / 3, (2 * L - 4 * M) / 3, 2 * G / 3)
    assert g(a, U) == -L and g(b, U) == -M
    for d, e, tip, X, Y, sign in ((a, b, P(c, s), L, M, 1), (b, a, R(c, s), M, L, -1)):
        assert g(tip, d) == F(1, 2) and g(tip, tip) == 1
        first = 2 * g(add(d, tip), U)
        second = sign * 2 * g(normal(d, tip), U)
        assert first == r * (2 * Y - X) + s * G - 3 * X
        assert second == s * (2 * Y - X) - r * G
        assert r * first + s * second == 2 * Y - (1 + 3 * r) * X
        mu = G
        endpoint = add(scale(-X, d), scale(mu, sub(tip, scale(F(1, 2), d))))
        assert endpoint[2] == s * mu and g(endpoint, add(d, tip)) == F(3, 4) * (
            mu - 2 * X
        )


def flat(T, B, H, L, mu):
    c, s = trig(T)
    C, j = trig(B)
    p = P(c, s)
    z = P(C, j)
    q = sub(b, a)
    assert 4 * g(p, q) == 3 * c - 1
    cosine = c * C + s * j
    U = add(scale(-H, a), scale(L, sub(z, scale(F(1, 2), a))))
    V = add(scale(-H, a), scale(mu, sub(p, scale(F(1, 2), a))))
    assert g(normal(z, a), V) == 3 * mu * (j * c - C * s) / 4
    assert U[2] == L * j and V[2] == mu * s
    e = add(a, p)
    f = sub(z, scale(2, a))
    assert 4 * g(e, V) == 3 * (mu - 2 * H)
    assert 4 * g(e, sub(scale(2, U), V)) == 3 * (2 * L * cosine - 2 * H - mu)
    assert 4 * g(f, U) == 3 * (L + 2 * H)
    assert 4 * g(f, sub(scale(2, V), U)) == 3 * (2 * mu * cosine - L + 2 * H)


def tetra():
    i, e = scale(F(1), sub(a, b)), scale(F(-1), b)
    assert normal(e, i) == (0, 0, 1)
    assert g(e, sub(e, scale(F(1, 2), i))) == F(3, 4)
    for height in (F(-1), F(1)):
        # Determinant signs are linear in the height, independent of its magnitude.
        tip = (F(1, 3), F(1, 3), height)
        assert g(normal(i, e), sub(tip, b)) == -3 * height / 4
        assert g(normal(i, sub(tip, b)), e) == 3 * height / 4


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    hinge(a, b)
    # Degree <= 8 per half-angle parameter after clearing denominators.
    # The displacement rows are affine in each input.
    grid = list(map(F, range(1, 10)))
    for V, B in product(grid, repeat=2):
        crossing(V, B)
        for values in product((F(0), F(1)), repeat=3):
            flat(V, B, *values)
        r, t = V, B
        assert (1 - r) * (1 - t) == 1 - r - t + r * t
        assert (1 + r) * (1 + t) - 4 * r * t == (1 - r) * (1 + t) + 2 * r * (1 - t)
        assert (1 + 3 * r) * (1 + 3 * t) - 4 == 3 * (r + t + 3 * r * t - 1)
    for T in grid:
        for values in product((F(0), F(1)), repeat=3):
            rows(T, *values)
    tetra()
    print(
        "334 two ends: bar sum, mixed and boundary crossings, central rows, contact signs and paired hinges pass"
    )
