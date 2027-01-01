"""One-end exclusion boxes and a strict one-star example for separate334.md."""

from fractions import Fraction as F
from itertools import product

from back334 import B, C, P, R, trig
from check import cross
from median334 import excluded, identities
from motion import add, gram4, scale
from neighbor import point, q, span, split
from seam334 import det


def bounds():
    # At a nonnegative radial product, V > .30 and J < 1.25.
    assert (F(16, 9) - F(4, 3) + 4) ** 2 > F(4, 3) * F("3.6") ** 2
    assert F(7, 2) ** 2 < 25 * F(1, 2)
    assert 1 - F("2.9") ** 2 + F("2.5") * F("2.9") < 0
    assert 1 - F("1.2") ** 2 + F(".60") * F("1.2") > 0
    assert 1 - F(".75") ** 2 - F(".60") * F(".75") < 0
    assert 1 - F("5.2") ** 2 + 5 * F("5.2") < 0

    def chord(u, a):
        return 2 + 2 * u * u + 2 * a * a - u * u * a * a - 6 * u * a

    # Convex in u at a = 1.2, decreasing in u at a = 2.9.
    assert max(chord(u, F("1.2")) for u in (1, F("5.2"))) < 0
    assert chord(1, F("2.9")) < 0
    # t = tan(alpha/2) in this identity only.
    for u, t in product(map(F, range(1, 8)), repeat=2):
        p, j = R(*trig(-u)), P(*trig(t))
        assert gram4(B, p) * (1 + u * u) == 4 - 2 * u * u
        assert (1 + gram4(p, j) / 2) * (1 + u * u) * (1 + t * t) == chord(u, t)

    s = F(3, 4)
    assert (s**4 - s * s + 4) / (12 * s) > F(5, 12)
    assert 4 * s**3 < 5 and 1 - F(2, 3) ** 2 == 2 * F(2, 3) * F(5, 12)
    assert F("1.5") ** 2 > 2 and 1 < 2 / F("1.95") < 2 / F("1.5") < F("1.5")


def cover(left, right, top):
    # Outward closed boxes. No condition at the opposite end.
    todo = [(span(left, right), span(point(0), top), 0)]
    count, depth = 0, 0
    while todo:
        u, w, d = todo.pop()
        if excluded(u, w, False):
            count += 1
            depth = max(depth, d)
        else:
            assert d < 30, (u.lo, u.hi, w.lo, w.hi)
            if u.hi - u.lo > w.hi - w.lo:
                todo.extend((part, w, d + 1) for part in split(u))
            else:
                todo.extend((u, part, d + 1) for part in split(w))
    return count, depth


def one_star():
    # In basis b,c,hk. Determinants here are physical determinants / h^2.
    s, u, w, L, V = F(1), F(15, 8), F(5, 7), F(27, 40), F(19, 56)
    d = (-L, V, -1)  # h times the translation direction
    assert gram4(C, d) == F(4, 560)
    X, Z = P(*trig(2 / s)), R(*trig(s))
    p, j = R(*trig(-u)), P(*trig(-w))
    D = gram4(p, j) / 4
    assert D == F(803, 1156)
    a, b, c = cross(p, j)
    axis = (a - b / 2, b - a / 2, c)
    assert gram4(p, axis) == gram4(j, axis) == 0
    assert gram4(axis, axis) == 4 * (1 - D * D)
    center = scale(1 / (2 * (1 + D)), add(p, j))
    delta = scale(-1 / (1 + D), axis)
    rad = (F(1, 2) + D) / (1 - D)
    assert gram4(center, center) + rad * gram4(delta, delta) == 4
    assert gram4(center, p) == gram4(center, j) == 2
    lower, upper = F("1.9779"), F("1.9780")
    assert lower**2 < rad < upper**2
    for r in (lower, upper):
        M = add(center, scale(r, delta))
        spokes = [B, X, Z, C, p, M, j]
        for v, next_v in zip(spokes, spokes[1:] + spokes[:1], strict=True):
            if v != M:
                assert gram4(v, v) == 4
            assert gram4(v, next_v) == 2
            assert det(v, next_v, d) > F(3, 1000)
        # Quadrants in the b,c plane, projected parallel to d.
        for v, (i, jj) in zip(
            spokes,
            [(1, 0), (1, -1), (-1, 1), (0, 1), (1, 1), (1, 1), (1, 1)],
            strict=True,
        ):
            pair = (v[0] - L * v[2], v[1] + V * v[2])
            for x, sign in zip(pair, (i, jj), strict=True):
                assert (x > 0) - (x < 0) == sign


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    bounds()
    one_star()
    for i, j in product(range(1, 14), repeat=2):
        identities(F(i, 5), F(j, 5))
    a, b, c, d = point(1), q(3, 2), q(39, 20), q(26, 5)
    stats = [cover(a, b, q(3, 4)), cover(c, d, q(3, 4)), cover(b, c, q(2, 3))]
    assert stats == [(1787, 18), (7432, 25), (3002, 16)]
    print(
        "334 independent ends: bounds, strict star, row identities and covers pass",
        stats,
    )
