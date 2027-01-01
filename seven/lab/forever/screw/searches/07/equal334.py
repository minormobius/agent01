"""Exact checks for equal334.md. Standard library only."""

from fractions import Fraction as F
from itertools import product

from back334 import B, C, P, R, trig
from check import sub
from motion import add, gram4, scale
from seam334 import balance, bounds, det
from three334 import patch, rotations
from tips334 import changes


def incidence():
    # A,V,I,j are the primed A,B,X,x. No unprimed A,x or N.
    faces = {s for s in patch() if "A" in s or "C" in s} | rotations("BYX")
    assert len(faces) == 3 * 13 and set("".join(faces)).isdisjoint("UxN")
    assert {
        "AVI",
        "AIZ",
        "AZC",
        "ACz",
        "AzM",
        "AMj",
        "AjV",
        "CZW",
        "CWY",
        "CYB",
        "BYX",
    } <= faces
    for edge, tips in (
        ("AI", "VZ"),
        ("AZ", "IC"),
        ("Az", "CM"),
        ("AM", "zj"),
        ("Aj", "MV"),
    ):
        assert {s[2] for s in faces if set(s[:2]) == set(edge)} == set(tips)
    assert list(changes("VIZCzMj", "VC")) == [""]
    assert set("jM").isdisjoint("AVI") and "jMA" not in faces and "MjA" in faces


def signs(t, b):
    co, si = trig(t)
    cs, ss = trig(2 / t)
    c, s = trig(b)
    X, Z, z = P(co, si), R(cs, ss), R(c, s)
    hn = (si / 2, -si, co)
    assert det(B, X, Z) == -ss
    assert gram4(C, X) == 1 + 3 * co
    for rho, sigma in [(1, 0), (0, 1)]:
        d = add(scale(-rho, B), scale(-sigma, X))
        assert det(X, Z, d) == rho * ss
        assert det(Z, C, d) == rho * ss + sigma * si
        assert det(C, z, d) == -rho * s + sigma * si * (c - t * s / 2)
        assert gram4(sub(X, scale(F(1, 2), B)), d) == -3 * sigma
        for M in (B, C, (0, 0, 1)):
            assert det(M, X, d) * 3 == rho * gram4(hn, M)
            if not rho:
                assert det(z, M, d) == det(X, M, z)
    assert ss * t / 2 - cs == 1
    assert gram4(B, z) == 1 + 3 * c
    assert gram4(hn, z) == 3 * (co * s - si * (1 - c) / 2)
    d = sub(X, scale(si / ss, B))
    assert d == sub(scale(si / ss, Z), C)
    assert det(Z, C, d) == 0
    assert gram4(sub(Z, scale(F(1, 2), C)), d) == 3 * si / ss
    # Z x C is the first oriented normal at A' and at C.
    for w in (B, C, (0, 0, 1)):
        assert det(Z, C, w) == det(scale(-1, C), sub(Z, C), w)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    incidence()
    balance()
    bounds()
    assert 1 + 2**2 < 3**2  # cos(arctan 2) > 1/3, since 1+2^2 < 9.
    # Degrees after clearing quadratic half-angle denominators
    # and the monomial from 1/sin S are at most 10 per variable.
    for t, b in product(map(F, range(1, 12)), repeat=2):
        signs(t, b)
    print(
        "334 equal bearing: thirteen faces, primed signs, ACz balance, both direction tests pass"
    )
