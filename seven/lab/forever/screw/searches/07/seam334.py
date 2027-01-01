"""Exact algebra in seam334.md. Standard library, Python 3.10+."""

from fractions import Fraction as F
from itertools import product

from back334 import B, C, P, R, trig
from check import K, cross, dot, root, sub, vec
from motion import add, gram4, scale


def det(p, q, r):
    # In B,C,h k coordinates det = physical determinant / h^2.
    return dot(cross(p, q), r)


def angles(t, b):
    T, i = trig(t)
    S, j = trig(2 / t)
    c, d = trig(b)
    X, Z, z = P(T, i), R(S, j), R(c, d)
    a, xb = scale(-1, B), sub(X, B)
    hn = (i / 2, -i, T)
    assert (1 + 3 * T) == gram4(C, X)
    assert (1 + 3 * S) == gram4(B, Z)
    assert (1 + 3 * c) == gram4(B, z)
    assert (T + S) * (5 + t * t + 4 / (t * t)) == -6
    assert (5 + t * t + 4 / (t * t) - 9) * t * t == (t * t - 2) ** 2
    for u in (t, 2 / t):
        co, si = trig(u)
        assert co * (1 + u * u) == (1 - u) * (1 + u)
        assert (5 * si - 4) * (1 + u * u) == 2 * (2 - u) * (2 * u - 1)
    # Signed orders and tests at A,B.
    assert det(B, X, Z) == -j
    assert det(B, X, hn) == det(xb, a, hn) == 1
    assert det(sub(C, B), a, xb) == i
    assert gram4(sub(X, scale(F(1, 2), B)), X) == 3
    assert gram4(sub(xb, scale(F(1, 2), a)), xb) == 3
    assert det(C, z, B) == d
    assert -det(C, z, X) == i * (c - t * d / 2)
    assert gram4(hn, z) == 3 * (T * d - i * (1 - c) / 2)
    assert det(B, X, z) * 3 == gram4(hn, z)
    assert gram4(hn, hn) == 3
    assert gram4(hn, B) == gram4(hn, X) == 0
    assert sub(C, B) == sub(add(scale(-(1 + T) / 2, B), scale(T, X)), scale(i, hn))
    # b is also used as tan(v/2) for the BC tip here.
    y = ((1 - c) / 2, (1 - c) / 2, d)
    assert det(sub(y, B), sub(C, B), a) == d
    assert gram4(xb, sub(y, B)) == (1 + 3 * c) / 2 + 3 * (T * (1 - c) / 2 + i * d)
    # Rotation by signed angle 2 atan b gives either tetrahedron
    # when c=1/3. Check signs at C and B for both rotations.
    W = R(S * c - j * d, j * c + S * d)
    N = P(T * c - i * d, i * c + T * d)
    assert gram4(Z, W) == gram4(X, N) == 1 + 3 * c
    assert det(scale(-1, C), sub(Z, C), sub(W, C)) == d
    assert det(a, xb, sub(N, B)) == -d


def bounds():
    # delta has cos = 1/3, tan(delta/2)^2 = 1/2.
    assert F(1, 3) ** 2 + F(8, 9) == 1
    assert (1 - F(1, 3)) / (1 + F(1, 3)) == F(1, 2)
    assert trig(F(2))[0] > 2 * F(1, 3) ** 2 - 1
    # v for beta = -delta.
    assert 4 / F(1, 2) == 8
    assert F(1 - 8, 1 + 8) == F(-7, 9)
    assert F(4 * 8, 9**2) == F(4, 9) ** 2 * 2
    assert (1 + 3 * F(-7, 9)) / 8 == F(-1, 6)
    assert 3 * (1 + F(7, 9)) / 8 == F(2, 3)
    assert 3 * F(4, 9) / 4 == F(1, 3)
    assert 2 * F(4, 5) ** 2 > 1
    # Bounds used in the g2 test.
    assert F(4, 5) - F(1, 2) == F(3, 10)
    assert 1 - F(4, 5) / 2 == F(3, 5)
    assert F(3, 10) ** 2 < 2 * F(1, 3) ** 2


def balance():
    # Cartesian with positions scaled by 6. L,J,K are scaled by 36.
    B6 = vec(6, 0, 0)
    C6 = vec(3, 3 * root(3), 0)
    z6 = vec(3, root(3), 2 * root(6))
    s = root(2)
    for p in (B6, C6, z6):
        for q in (B6, C6, z6):
            assert dot(p, q) == K(36 if p == q else 18)
    L, J, K0 = cross(C6, z6), cross(z6, B6), cross(C6, sub(C6, B6))
    # AzM normal J times d = 12 sqrt(6) V + 6 sqrt(3)
    # in this scale, so V >= -1/(2 sqrt(2)).
    assert J == vec(0, 12 * root(6), -6 * root(3))
    assert dot(L, L) == K(27 * 36)
    assert sub(scale(18, B6), scale(2 * s, L)) == scale(6, add(C6, z6))
    assert add(scale(s, L), scale(3 * s, K0)) == scale(12, sub(scale(2, z6), C6))
    assert add(scale(s, L), scale(3 * s, J)) == scale(12, sub(scale(2, C6), z6))


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    # At most degree 14 separately after clearing denominators.
    # The angular determinants have at most three trig factors,
    # with quadratics 1+t², 4+t², 1+b². Use an extra sample per axis.
    for t, b in product(map(F, range(1, 17)), repeat=2):
        angles(t, b)
    bounds()
    balance()
    print(
        "334 shut AB: crease signs, projection, rotations, angle bounds and ACz balance pass"
    )
