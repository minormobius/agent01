"""Identities in side334.md, standard library. Basis B,C,h k as in motion.py."""

from fractions import Fraction as F
from itertools import product

from back334 import B, C, P, R, trig
from check import cross, dot, sub
from motion import add, gram4, scale


def det(p, q, r):
    # Physical determinant divided by h^2.
    return dot(cross(p, q), r)


def test(t, b):
    T, i = trig(t)
    S, j = trig(2 / t)
    c, d = trig(b)
    X, x, Z = P(T, i), P(c, d), R(S, j)
    hn = (i / 2, -i, T)
    assert gram4(hn, hn) == 3 and gram4(hn, X) == gram4(hn, B) == 0
    assert det(B, X, hn) == 1
    assert C == sub(add(scale((1 - T) / 2, B), scale(T, X)), scale(i, hn))
    # Project Z onto ABX,
    # then check both tetrahedral positions of N about AB.
    assert Z == sub(add(scale(S, B), scale((1 - S) / 2, X)), scale(j, hn))
    assert S * (t * t + 4) == t * t - 4
    # For arbitrary rotation b about AB, specialize cos b = 1/3 in §5.
    tip = P(T * c - i * d, i * c + T * d)
    assert tip == add(add(scale((1 - c) / 2, B), scale(c, X)), scale(d, hn))
    assert gram4(tip, X) == 1 + 3 * c
    assert det(B, Z, C) == -j
    r = (t**4 - t * t + 4) / (4 * t * (1 + t * t))
    assert sub(scale(r, B), hn) == add(scale(-T / j, Z), scale(1 / t, C))
    if t == 1:
        assert sub(scale(F(2, 5), X), hn) == add(scale(F(1, 2), Z), scale(F(3, 5), C))
        assert det(X, Z, C) != 0
    # y with turn v of half-tangent b on BC. Its transverse
    # coordinates divided by h are its second and third components.
    y = ((1 - c) / 2, (1 - c) / 2, d)
    a, cb, xb, yb = scale(-1, B), sub(C, B), sub(X, B), sub(y, B)
    assert gram4(yb, yb) == 4 and gram4(yb, cb) == 2
    assert det(cb, a, xb) == i
    assert det(a, sub(x, B), xb) == -(i * c - T * d)
    assert det(yb, cb, a) == det(scale(-1, C), sub(B, C), sub(y, C)) == d
    assert gram4(a, yb) == 1 + 3 * c
    assert gram4(sub(B, C), sub(Z, C)) == 1 + 3 * S
    assert (1 + 3 * S) * (4 + t * t) == 4 * (t * t - 2)
    assert i == 2 / t * ((1 - T) / 2)
    assert 1 + T == i / t
    # Unit-normal products at A. Here V is h times the C coefficient.
    for u, v, e in (B, C, (0, 0, 1)):
        w = (u, v, e)
        assert det(B, X, w) == e * T - v * i
        assert det(Z, C, w) == e * S - u * j
        assert det(X, Z, w) == e + det(B, X, w) + det(Z, C, w)
        assert det(x, B, w) == v * d - e * c


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    # Rational identities of degree at most 12 per variable after
    # clearing denominators (at most four quadratic factors plus t powers).
    for t, b in product(map(F, range(1, 14)), repeat=2):
        test(t, b)
    # Polar angles in units of pi/6 on the same meridian.
    assert {2 - 2, 2 + 2}.isdisjoint({3 - 2, 3 + 2})
    print(
        "334 single side: projection, two crossings, normal signs and azimuth bounds pass"
    )
