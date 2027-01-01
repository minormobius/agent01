"""Exact checks for force334.md. Standard library, assertions required."""

from fractions import Fraction as F
from itertools import permutations, product

from back334 import B, C, P, R, trig
from check import sub
from motion import add, gram4, scale
from seam334 import det
from three334 import patch, rotations
from tips334 import changes
from uniform334 import simple, top


def incidence():
    # A,V,I,j denote A',B',X',x'. The unprimed A is U.
    full = patch()
    kept = {t for t in full if "A" in t or "C" in t} | rotations("BYX")
    assert len(kept) == 3 * 13
    assert set("UxN").isdisjoint("".join(kept))
    assert {"AVI", "AIZ", "AZC", "ACz", "AzM", "AMj", "AjV"} <= kept
    assert {"CZW", "CWY", "CYB", "CBy", "Cyz", "BYX"} <= kept
    assert set("AMj").isdisjoint("CBy")
    flip = str.maketrans("ABUVXIxjYZyzMN", "BAVUIXjxZYzyNM")
    assert {t.translate(flip)[::-1] for t in full} == full
    # The C-star joins. Besides BC,Cz only CA' could shut.
    for edge, tips in (
        ("CY", "WB"),
        ("Cy", "Bz"),
        ("CZ", "AW"),
        ("CW", "ZY"),
        ("BC", "Yy"),
        ("Cz", "yA"),
        ("CA", "Zz"),
        ("AI", "VZ"),
        ("AZ", "CI"),
        ("Az", "CM"),
        ("AM", "zj"),
        ("Aj", "MV"),
    ):
        assert {t[2] for t in kept if set(t[:2]) == set(edge)} == set(tips)
    assert set(changes("AZWYByz", "ABz")) == {"", "Az"}
    # A change at CA' would also shut A'z. All three edges of CA'z
    # would then be shut as Cz is shut from the start.
    assert all("C" not in s or "z" in s for s in changes("VIZCzMj", "VCzMj"))
    assert "CzA" in kept
    assert list(changes("VIZCzMj", "Vz")) == [""]  # flat case
    # Ignore the Y strand. Starting exits B,Z, then the two z exits.
    assert ["".join(v) for v in permutations("yA") if simple("yA" + "".join(v))] == [
        "Ay"
    ]


a = scale(-1, C)
z = sub(C, B)
hf = sub(C, scale(F(1, 2), B))
hD = sub(B, scale(F(1, 2), C))


def exit_angle(t):
    # Basis b,c,h k. det is physical determinant divided by h².
    u, v = trig(t)
    tip = R(u, v)
    r = sub(tip, C)
    hn = sub(scale(v, hD), scale(u, top))
    assert r == add(scale(F(1, 2), a), add(scale(u, hD), scale(v, top)))
    assert gram4(a, r) == 2 and gram4(r, r) == 4
    # n is along c cross z. The y,z,A' first step has normal -h n.
    assert gram4(hn, hn) == 3
    for d in (B, C, top):
        assert gram4(hn, d) == 3 * det(C, tip, d) == -3 * det(a, r, d)
        assert det(r, a, d) == det(C, tip, d)
    # The increasing tangent points along -n. The fixed cut in the
    # chart from a has transverse axis -n.
    tangent = R(-v, u)
    assert sub(tangent, scale(F(1, 2), C)) == scale(-1, hn)
    m = sub(a, scale(F(1, 2), r))
    assert gram4(m, a) == 3
    # Check on an affine basis for p,w in a/2 + a-perpendicular.
    for f in ((0, 0, 0), hD, top):
        w = add(scale(F(1, 2), a), f)
        assert 2 * gram4(m, w) == 4 - gram4(r, w)


def flat():
    # Here use the basis b,c,sqrt(2/3) k just for determinants.
    X = P(F(-1, 3), 1)
    Z = R(F(-1, 3), 1)
    assert R(-F(1), F(0)) == z and sub(z, C) == scale(-1, B)
    assert add(C, z) == scale(2, hf)
    assert gram4(B, z) == -2
    assert det(a, sub(Z, C), sub(z, C)) == 1
    assert det(Z, C, B) == -1
    assert det(a, sub(z, C), top) == -1
    for d in (B, C, top):
        assert det(C, z, d) == d[2]
        assert det(B, X, d) == -d[2] * F(1, 3) - d[1]
        assert gram4(add(C, z), d) == 6 * d[1]


def ray(s, u, w, t):
    # Return to b,c,h k. w=v/h, t=sin gamma. The two linear bars
    # z.M=b.j=1/2 are built in. Retain the quadratic residuals.
    M, j = (s - 1, s, w), P(u, t)
    assert gram4(z, M) == gram4(B, j) == 2
    m = gram4(B, M) / 4
    assert 2 * (1 + m) == 3 * s
    assert det(z, M, scale(-1, B)) == -w
    assert det(M, j, scale(-1, B)) == w * u - s * t
    assert gram4(M, j) == 2 * m + 3 * (s * u + w * t)
    assert gram4(M, M) - 4 == 12 * s * (s - 1) + 3 * w * w
    assert gram4(z, j) == 3 * u - 1
    U, V = sub(add(B, M), j), sub(add(z, j), M)
    assert add(U, V) == C
    residual = gram4(M, M) - 4 + gram4(j, j) - 4 - 2 * (gram4(M, j) - 2)
    both = add(M, j)
    assert gram4(U, U) - 2 * gram4(B, both) == residual
    assert gram4(V, V) - 2 * gram4(z, both) == residual
    assert 3 * gram4(U, U) + 6 * gram4(V, V) == 36 * (s + u) + 9 * residual
    diff = sub(U, scale(2, V))
    assert 3 * gram4(U, U) + 6 * gram4(V, V) == 8 + gram4(diff, diff)
    L = add(scale(1 - u, M), scale(2, j))
    assert L == ((1 - u) * s, (1 - u) * s + 2 * u, (1 - u) * w + 2 * t)
    assert L[1] - (1 - u) * (s + u - F(2, 9)) == F(2, 27) + (u + F(1, 3)) * (
        u + F(4, 9)
    )
    assert det(L, B, C) == L[2]


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    incidence()
    flat()
    # Degree at most four after clearing the half-angle denominators
    # for exit_angle, at most two per independent parameter in ray.
    for t in map(F, range(1, 6)):
        exit_angle(t)
    for row in product(map(F, (-1, 0, 1)), repeat=4):
        ray(*row)
    print(
        "334 forced middle: 13 faces, ordered exits, signed flat tests and strict ray pass"
    )
