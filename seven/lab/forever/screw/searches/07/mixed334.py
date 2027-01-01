"""Exact checks for mixed334.md. Python 3.10+, standard library only."""

from fractions import Fraction as F
from itertools import permutations, product

from back334 import B, C, P, R, trig
from check import sub
from motion import add, gram4, scale
from seam334 import det
from three334 import patch, rotations
from tips334 import changes
from uniform334 import g, simple, tetra, top, zero


def pieces():
    # A,V,I,j represent A',B',X',x'. U represents the unprimed A.
    full = patch()
    star = {r for r in full if "A" in r}
    small = star | set.union(*(rotations(r) for r in ("CZW", "CWY", "CYB", "BYX")))
    large = small | rotations("CBy") | rotations("Cyz")
    assert small < large < full
    assert [len(x) for x in (star, small, large)] == [21, 33, 39]
    assert set("".join(small)) == set("AVIZCzMjWYBX")
    assert {"AVI", "AIZ", "CAZ", "CZW", "CWY"} <= small
    assert {"CWY", "CYB", "CzA", "CAZ", "BYX", "AzM", "AMj"} <= small
    assert set("BYXC").isdisjoint("AzM")
    assert set("jM").isdisjoint("CzA")
    # Only AV and Az can shut on the complete A' star.
    for edge, tips in (
        ("AV", "Ij"),
        ("AI", "VZ"),
        ("AZ", "IC"),
        ("AC", "Zz"),
        ("Az", "CM"),
        ("AM", "zj"),
        ("Aj", "MV"),
        ("BY", "CX"),
        ("CY", "WB"),
    ):
        assert {s[2] for s in small if set(s[:2]) == set(edge)} == set(tips)
    assert list(changes("VIZCzMj", "Vz")) == [""]
    # Exactly the exchanged 13-face hypothesis of double334 §1.
    original = {r for r in full if "B" in r or "C" in r} | rotations("AIZ")
    flip = str.maketrans("ABUVXIxjYZyzMN", "BAVUIXjxZYzyNM")
    assert {r.translate(flip)[::-1] for r in original} == large
    assert "AYyBZ".translate(flip) == "BZzAY"


def quadrilateral(t):
    # B,C,h k coordinates. Physical determinant divided by h².
    ct, st = trig(t)
    cs, ss = trig(2 / t)
    X, Z = P(ct, st), R(cs, ss)
    assert gram4(B, Z) == 1 + 3 * cs
    assert gram4(B, Z) > -2
    assert scale(4 + t * t, add(B, Z)) == scale(2 * (1 + t * t), add(X, C))
    assert det(B, X, Z) == det(Z, C, B) == -ss
    assert det(X, Z, C) == det(C, B, X) == -st
    # h D = B-C/2. The radial spokes at -C have transverse
    # D and k coordinates h cos S and h sin S respectively.
    assert gram4(sub(B, scale(F(1, 2), C)), Z) == 3 * cs
    assert Z[2] == ss


def circle(t, u):
    # Turn from x' to M. Its sine is positive for det(B,M,x') < 0.
    c, s = trig(t)
    d, r = trig(u)
    x, m = P(c, s), P(d, r)
    assert det(B, m, x) == s * d - c * r
    assert gram4(x, m) == 1 + 3 * (c * d + s * r)
    chord = sub(x, m)
    assert gram4(chord, chord) == 6 * (1 - c * d - s * r)


def cuts():
    # Near zero at C. Other exits are Z then W.
    assert [w for w in ("YA", "AY") if simple(w + "AY")] == ["YA"]
    # At the AB midpoint, Y is the BY strand and A is A'z.
    assert [w for w in ("YA", "AY") if simple("YA" + w)] == ["AY"]
    # If M=C the three legs toward C are ordered by their faces.
    face = {"M": "A", "Y": "Y", "C": "A"}
    orders = {
        "".join(p)
        for p in permutations("MYC")
        if p.index("Y") < p.index("C") and simple("".join(face[x] for x in p) + "Y")
    }
    assert orders == {"YMC", "YCM"}
    # In fact M comes before Y. B,C,sqrt(2/3) k coordinates.
    x = tetra(B, C, -1)
    assert det(B, C, x) == -1
    assert g(B, x) == g(C, x) == F(1, 2)
    assert add(x, top) == scale(F(1, 3), add(B, C))
    # Displace M upward from C. Its ray to x' hits the strict corner cone.
    assert add(top, sub(x, C)) == scale(F(1, 3), add(sub(zero, C), sub(B, C)))
    assert det(sub(x, C), sub(zero, C), sub(B, C)) != 0
    assert F(3, 2) * (1 - F(1, 3)) == 1


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    pieces()
    # Clearing (1+t²)(4+t²) gives degree at most six in the fan.
    for t in map(F, range(1, 8)):
        quadrilateral(t)
    # At most degree four per tangent after clearing squared denominators.
    for t, u in product(map(F, range(5)), repeat=2):
        circle(t, u)
    cuts()
    print("334 mixed: 11 and 13 faces, sectors, two cuts, lower apex and chord pass")
