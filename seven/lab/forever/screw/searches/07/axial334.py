"""Exact signs in axial334.md, standard library. Run with assertions."""

from fractions import Fraction as F
from itertools import combinations, product

from back334 import B, C, P, R, trig
from check import sub
from motion import gram4, scale
from seam334 import det

a = scale(-1, B)
cb = sub(C, B)
ac = scale(-1, C)
bc = sub(B, C)


def orders():
    # Strict orders of the six heights consistent with opposite readings.
    # Encode each increasing triple by its indices in the common order.
    indices = set(range(6))
    count = 0
    for p in combinations(range(6), 3):
        q = sorted(indices - set(p), reverse=True)
        signs = tuple(t > s for s, t in zip(p, q))
        assert signs not in ((True, False, True), (False, True, False))
        count += 1
    assert count == 20


def tests(t, u):
    # Coordinates in basis B,C,h k. Physical determinant divided by h².
    T, i = trig(t)
    c, d = trig(u)
    X, x = P(T, i), P(c, d)
    Xb, xb = sub(X, B), sub(x, B)
    hn = (i / 2, -i, T)
    assert det(a, Xb, hn) == -1
    assert det(cb, a, Xb) == i
    assert det(a, xb, Xb) == -(i * c - T * d)
    assert gram4(sub(a, scale(F(1, 2), Xb)), a) == 3
    assert det(C, B, X) == -i
    N = P(T * c - i * d, i * c + T * d)
    assert det(a, Xb, sub(N, B)) == -d
    assert gram4(X, N) == 1 + 3 * c
    assert det(a, cb, (0, 0, 1)) == -1
    assert gram4(sub(a, scale(F(1, 2), cb)), a) == 3
    assert det(ac, bc, (0, 0, 1)) == 1
    assert gram4(sub(ac, scale(F(1, 2), bc)), C) == -3
    Z = R(T, i)
    W = R(T * c - i * d, i * c + T * d)
    assert det(ac, sub(Z, C), bc) == -i
    assert det(ac, sub(Z, C), sub(W, C)) == d
    assert gram4(Z, W) == 1 + 3 * c
    # Flat z and the two transverse components m2/h, m3/h of M.
    z = cb
    for M in (B, C, (0, 0, 1)):
        p, q, r = M
        m1 = p + q * F(1, 2)
        assert det(B, X, M) == T * r - i * q
        assert det(x, B, M) == d * q - c * r
        assert det(C, z, M) == r
        assert gram4(M, z) == -2 * m1 + 3 * q
        assert det(z, M, a) == -r
        assert det(M, x, a) == r * c - q * d
        assert gram4(M, x) == 2 * m1 + 3 * (q * c + r * d)
    # Lone z contact. The BC tip of turn 2 atan u.
    y = ((1 - c) / 2, (1 - c) / 2, d)
    assert gram4(y, y) == 6 * (1 - c)
    assert gram4(cb, a) == 2
    assert det(sub(y, B), cb, a) == d
    assert gram4(ac, cb) == -2


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    orders()
    # Each variable occurs to degree at most eight after clearing
    # the quadratic denominators in the two independent turns.
    for t, u in product(map(F, range(1, 10)), repeat=2):
        tests(t, u)
    # S_max < 2 delta and delta < pi/2.
    assert trig(F(2))[0] > 2 * F(1, 3) ** 2 - 1
    print(
        "334 axial tests: signed hinges, triangle senses, flat back, 20 height orders and final products pass"
    )
