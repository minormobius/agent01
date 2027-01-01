"""Exact checks for independent334.md, Python 3.10+, standard library."""

from fractions import Fraction as F
from itertools import product

from back334 import B, C, P, R, trig
from motion import add, gram4, scale
from seam334 import det
from three334 import patch

K = (0, 0, 1)  # basis b, c, h k
H = F(3, 4)  # h squared


def incidence():
    # A,V,j stand for A',B',x'. The three faces through z are successive.
    faces = patch()
    assert {"zMA", "zAC", "zCy", "AMj", "AjV"} <= faces
    for edge, triangle in (("AM", "Cyz"), ("yC", "AjV"), ("Aj", "Cyz"), ("yz", "AjV")):
        assert triangle in faces and set(edge).isdisjoint(triangle)
        assert any(set(edge) <= set(face) for face in faces)


def normal(p, sigma, u, w):
    # M = u c + (1-u) z/2 + w h d. Linear in u,w for the normal tests.
    z = R(-p, -sigma)
    hd = (sigma, -sigma / 2, -p)
    m = add(add(scale(u, C), scale((1 - u) / 2, z)), scale(w, hd))
    assert gram4(hd, hd) == 3 and gram4(z, hd) == gram4(C, hd) == 0
    assert gram4(m, z) == 2 and gram4(m, C) == 1 + 3 * u
    assert gram4(m, m) == 1 + 3 * (u * u + w * w)
    assert det(z, C, hd) == 1
    for v in B, C, K:
        cv, zv = F(gram4(C, v), 4), gram4(z, v) / 4
        # det in this basis divides physical triple products by h squared.
        assert H * det(z, m, v) == u * gram4(hd, v) / 4 + w * (zv / 2 - cv)
        assert H * det(m, hd, v) == (1 + 3 * u) * zv / 4 - cv / 2


def rays(p, sigma, g):
    j = P(*trig(g))
    co, si = trig(g)
    a = (1 + 3 * co) / 4
    z, hd = R(-p, -sigma), (sigma, -sigma / 2, -p)
    assert gram4(C, j) == 4 * a
    assert gram4(z, j) == 2 * a - 2 * p * (1 - a) - 3 * sigma * si
    assert gram4(hd, j) == 2 * sigma * (1 - a) - 3 * p * si
    # yC against A'x'B' with all lengths multiplied by h.
    v = -p / si
    r = sigma / 2 + v * co
    b = H * sigma + (r - v) / 2
    assert add(hd, scale(r, C)) == add(scale(b, B), scale(v, j))
    assert b == sigma + p * g / 2
    assert det(B, C, j) == si
    if p:
        return
    # sigma = 1. The sign of A selects one of two crossings.
    A, L, E = (1 + 3 * co + 2 * si) / 4, -si, (1 - co) / 2
    assert j == add(add(scale(A, C), scale(L, z)), scale(E, hd))
    assert add(j, scale(-2 * A, B)) == add(scale(L, z), scale(E - 2 * A, hd))
    assert H * E == (2 - L - 2 * A) / 4
    assert A * A + A * L + L * L + H * E * E == 1
    assert det(z, B, j) == E / 2 - A


def bounds():
    for s, q in ((F("2.2"), F(".71")), (F("2.6"), F(".56")), (F("3.2"), F(".40"))):
        P0 = (1 + 2 * s * q) / (2 * s * s - 1)
        limit = {F("2.2"): F(".963"), F("2.6"): F(".854"), F("3.2"): F(".677")}
        assert 2 * q / (1 + P0) < limit[s] < F(".97")
    assert 1 + 4 * F(".30") ** 2 < 9
    assert H * F(".95") * F(".8") > F(".5")
    assert F(".25") + H * F(".30") < F(".5")
    # At A = 0, E = (2-L)/3. The positive root exceeds .95.
    for l in map(F, range(3)):
        assert 12 * (l * l + H * ((2 - l) / 3) ** 2 - 1) == 13 * l * l - 4 * l - 8
    l = F(".95")
    assert 13 * l * l - 4 * l - 8 < 0
    assert 1 - (1 - l) / (4 * H * (1 + l)) > F(".99") ** 2
    assert (2 / (3 * F(".99") - 1) - F(".25")) * F(".97") < H


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    incidence()
    for i in range(13):
        p, sigma = trig(F(i + 1, 13))
        for u, w in product(map(F, range(3)), repeat=2):
            normal(p, sigma, u, w)
        for g in range(1, 14):
            rays(p, sigma, F(-g))
    bounds()
    print("Independent 334 bearings: incidences, M normals, crossings and bounds pass")
