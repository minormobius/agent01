"""Exact checks for spoke334.md. Standard library only, assertions required."""

from fractions import Fraction as F
from itertools import permutations, product

from back334 import B, C, P, R, trig
from check import sub
from motion import add, gram4, scale
from seam334 import det
from three334 import patch, rotations
from tips334 import changes
from uniform334 import g, simple, tetra, top, zero


def incidence():
    # A,V,I,j = A',B',X',x' and U = A. Keep cyclic rotations.
    faces = patch()
    center = {s for s in faces if "C" in s}
    pair = {s for s in faces if "C" in s or "B" in s}
    ten = center | rotations("BYX") | rotations("BXU") | rotations("BUx")
    acute = center | rotations("BYX") | rotations("AVI") | rotations("AIZ")
    assert ten < pair < faces and acute < faces
    assert [len(s) // 3 for s in (center, ten, acute, pair, faces)] == [
        7,
        10,
        10,
        12,
        17,
    ]
    assert "N" not in "".join(ten | acute)
    assert {"CAZ", "CZW", "CWY", "CYB", "CBy", "Cyz", "CzA"} <= center
    assert {"ByC", "BCY", "BYX", "BXU", "BUx"} <= ten
    assert {"AVI", "AIZ", "AZC", "CZW", "CWY", "BCY", "BYX"} <= acute
    for joint, tips in (
        ("CA", "zZ"),
        ("CY", "WB"),
        ("CB", "Yy"),
        ("Cy", "Bz"),
        ("Cz", "yA"),
        ("CZ", "AW"),
        ("CW", "ZY"),
        ("BY", "CX"),
        ("BX", "YU"),
        ("BU", "Xx"),
    ):
        assert {s[2] for s in ten if set(s[:2]) == set(joint)} == set(tips)
    for opposite in ("CzA", "CYB"):
        assert opposite in center and "ZWC" in center and set("ZW").isdisjoint(opposite)
    assert list(changes("AZWYByz", "AY")) == [""]
    # BY and BA are open. Even allowing all five remaining hinges
    # to shut cannot give a change at BX.
    assert all("X" not in row for row in changes("CYXUxNy", "CXxNy"))


def join():
    # Local basis a,q,H k with H^2 = 2/3. Test both apex signs.
    a, q = B, C
    m = sub(q, scale(F(1, 2), a))
    assert [g(m, v) for v in (a, q)] == [0, F(3, 4)]
    for side in (-1, 1):
        apex = tetra(a, q, side)
        rise = scale(side, top)
        assert sub(sub(apex, q), rise) == scale(F(1, 3), add(sub(zero, q), sub(a, q)))
        # For q=p=Z the second tip has the apex edge.
        # For q=w=W the first tip has that edge.
        for (p, w), first_minus_second in (
            ((q, apex), scale(-1, rise)),
            ((apex, q), rise),
        ):
            eps = det(a, p, w)
            assert abs(eps) == 1
            assert det(q, a, first_minus_second) == eps


def blocks():
    # P,Q = BYX of copies I,II. p,q = BXA of the same two copies.
    # Test every order near 0, alpha and T in the AB section.
    for early in (True, False):
        possible = set()
        for y, u, at_t in product(
            permutations("PQ"), permutations("pq"), permutations("PQpq")
        ):
            ab = y + u + at_t if early else y + at_t + u
            if simple(ab):
                possible.add("".join(at_t))
        assert len(possible) == 4
        for word in possible:
            assert [s.isupper() for s in word] == [not early] * 2 + [early] * 2
            # At BX both legs of each copy are joined.
            opposite = (word.index("P") < word.index("Q")) != (
                word.index("p") < word.index("q")
            )
            assert simple(word.upper()) == opposite
        assert sum(simple(word.upper()) for word in possible) == 2


def bearings(t, b):
    # B,C,h k frame. det divides physical determinants by h^2.
    co, si = trig(t)
    c, s = trig(b)
    X, Z = P(co, si), R(*trig(2 / t))
    x = P(c, s)
    y, z = ((1 - c) / 2, (1 - c) / 2, s), R(*trig(2 / b))
    i, e, L, j, U = (sub(v, B) for v in (zero, C, X, x, y))
    a, cb, u = (sub(v, C) for v in (zero, B, y))
    assert gram4(sub(Z, X), sub(Z, X)) == gram4(sub(y, z), sub(y, z)) == 4
    for edge in (sub(X, R(c, s)), sub(y, R(co, si))):
        assert gram4(edge, edge) - 4 == 3 * ((1 - co) * (1 - c) - 2 * si * s)
    assert gram4(i, e) == gram4(a, cb) == 2
    assert det(e, i, L) == si and det(i, j, L) == -(si * c - co * s)
    assert det(U, e, i) == det(a, cb, u) == s
    # Last two bounds in §5.
    assert det(U, e, L) == s * (1 - co) / 2 - c * si
    assert gram4(e, L) == 1 + 3 * co
    m = sub(i, scale(F(1, 2), L))
    assert gram4(m, i) == 3 and gram4(m, L) == 0
    hn = (si / 2, -si, co)
    assert det(i, L, hn) == -1 and det(L, i, hn) == 1
    for d in (B, C, top):
        assert det(e, i, d) == d[2]
        assert det(i, L, d) == si * d[1] - co * d[2]


def balance():
    e = sub(C, B)
    for r, c in ((F(1), F(0)), (F(0), F(1))):
        vb = (r - (r - c) / 3, 2 * (r - c) / 3, 0)
        vy = (r + (2 * c + r) / 3, -2 * (2 * c + r) / 3, 0)
        vc = scale(-c, C)
        assert gram4(B, vb) == gram4(B, vy) == 4 * r
        assert gram4(C, vy) == gram4(C, vc) == -4 * c
        assert gram4(e, sub(vb, vc)) == 0
        # 2h times the f product is 3/2 times the second coordinate.
        assert 3 * vb[1] == 2 * (r - c) and 3 * vy[1] == -2 * (2 * c + r)
        assert vb[1] + vy[1] == -2 * c


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    incidence()
    join()
    blocks()
    balance()
    # After clearing denominators, degree at most 8 in each variable
    # (at most four trigonometric factors with quadratic denominators).
    for t, b in product(map(F, range(1, 10)), repeat=2):
        bearings(t, b)
    print(
        "334 repeated spoke: two ten-face sets, both joins, disk orders, signs and bars pass"
    )
