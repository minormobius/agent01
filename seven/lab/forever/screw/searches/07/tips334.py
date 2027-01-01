"""Exact checks for tips334.md. Standard library only, assertions required."""

from fractions import Fraction as F
from itertools import permutations, product

from back334 import B, C, P, R, trig
from check import sub
from motion import add, gram4, scale
from seam334 import det
from three334 import patch
from uniform334 import g, simple, tetra, top, zero


def changes(rim, allowed):
    # Even number of changes, with no isolated change on a complete star.
    for size in range(1 << len(rim)):
        if size.bit_count() % 2:
            continue
        edges = {v for j, v in enumerate(rim) if size >> j & 1}
        if edges <= set(allowed) and all(
            v not in edges or {rim[j - 1], rim[(j + 1) % len(rim)]} & edges
            for j, v in enumerate(rim)
        ):
            yield "".join(v for v in rim if v in edges)


def incidence():
    # A,V,I,j = A',B',X',x' and U = A.
    faces = patch()
    assert len(faces) == 3 * 17
    needed = "CAZ CZW CWY CYB CBy Cyz CzA BYX BXU BUx BxN BNy AVI AIZ AzM AMj AjV"
    assert set(needed.split()) <= faces
    edges = {s[:2] for s in faces}
    edges |= {s[::-1] for s in edges}
    for edge, opposite in (("Nx", "ByC"), ("yN", "BCY")):
        assert edge in edges and opposite in faces and set(edge).isdisjoint(opposite)
    for face in ("CBy", "CAz"):
        assert all(face[j - 1] + face[j] in edges for j in range(3))
    # The five-face test uses four open joins.
    assert {"AVI", "AIZ", "AZC", "CZW", "CWY"} <= faces
    for edge, tips in (("AI", "VZ"), ("AZ", "IC"), ("CZ", "AW"), ("CW", "ZY")):
        assert {s[2] for s in faces if set(s[:2]) == set(edge)} == set(tips)
    # At A' a CA' change needs M=C. Exclude CA' changes by nonbranching.
    assert all("C" not in w or "z" in w for w in changes("VIZCzMj", "VCzMj"))
    by_b = list(changes("CYXUxNy", "CXUy"))
    by_c = list(changes("AZWYByz", "Byz"))  # W != B
    assert set(by_b) == {"", "XU", "Cy", "CXUy"}
    # A change on BC would force By and Cy, shutting all of CBy.
    assert [w for w in by_c if "B" in w] == ["By"]
    assert {w for w in by_c if "B" not in w} == {"", "yz"}
    # In either flat case M != B and z != x.
    assert list(changes("VIZCzMj", "Vz")) == [""]
    assert {"AC", "Az", "yC", "yz", "By", "BC", "AZ", "CZ"} <= edges


def boundary(t):
    # In basis B,C,h k the actual unit normal tests are h times G.
    X, Z = P(*trig(t)), R(*trig(2 / t))
    for d in (B, C, top):
        G1, G2, G3 = det(B, X, d), det(X, Z, d), det(Z, C, d)
        assert -2 * t * gram4(add(Z, C), d) == 3 * (
            (t * t + 4) * G1 + (t * t - 2) * G2 + 2 * G3
        )


def third_corner():
    # Local basis C,Z,H k with H=sqrt(2/3) and k along C cross Z.
    c, z = B, C
    w = tetra(c, z, 1)
    assert det(scale(-1, c), sub(z, c), sub(w, c)) == -1
    for d in (c, z, top):
        # n3,n4 tests divided by H. sin(delta) = H/h.
        G3 = det(z, c, d)
        G4 = det(sub(z, c), sub(w, c), d)
        assert 3 * G4 + G3 == 2 * g(add(c, z), d)
    # The C cone is spanned by these three rays.
    rays = (c, sub(c, z), sub(c, w))
    assert [g(c, r) for r in rays] == [1, F(1, 2), F(1, 2)]
    assert [g(add(c, z), r) for r in rays] == [F(3, 2), 0, F(1, 2)]
    # Verify the balance modulo the three actual bars, on a basis.
    u = add(c, z)
    for j, d in product(range(3), (c, z, top)):
        va, vc, vz = [d if k == j else zero for k in range(3)]
        bars = g(sub(c, z), sub(vz, vc)) + 2 * g(z, sub(vz, va)) + 2 * g(c, sub(vc, va))
        assert bars == g(u, add(vz, vc)) - 2 * g(u, va)


def order():
    # At B the signs of the apex height when N=C and x=C are opposite.
    i, e = scale(-1, B), sub(C, B)
    for sign in (-1, 1):
        j = sub(tetra(B, C, sign), B)
        assert det(i, j, e) == sign == -det(i, e, j)
    assert det(e, i, top) == 1
    assert g(sub(i, scale(F(1, 2), e)), i) == F(3, 4)
    assert g(sub(e, scale(F(1, 2), i)), i) == 0
    # At T: U denotes the BA strand. Near 0: Y, y give the two heights.
    for begin, expected in (("YU", "UY"), ("UY", "YU"), ("Yy", "yY")):
        assert [
            "".join(p) for p in permutations(begin) if simple(begin + "".join(p))
        ] == [expected]
    # z=B. The strands BY,By,A'z start in height order near C.
    assert ["".join(p) for p in permutations("Yyz") if simple("Yyz" + "".join(p))] == [
        "zyY"
    ]
    assert not simple("YyzyYz")


def flat():
    # Basis B,C,H k. T=S=pi-delta, alpha=T in the last case.
    X, Z = P(F(-1, 3), 1), R(F(-1, 3), 1)
    z = sub(C, B)
    M = add(X, z)
    assert g(z, X) == F(-1, 2) and g(M, M) == 1
    assert det(C, z, top) == 1
    assert det(X, Z, B) == det(B, X, M) == -1
    assert g(B, X) == F(1, 2)
    # N=P(pi-2 delta). M in the z=B alternative is P(pi).
    n = P(1 - 2 * F(1, 3) ** 2, F(2, 3))
    assert g(n, n) == 1 and g(n, X) == F(1, 2)
    assert det(sub(n, B), scale(-1, B), top) == F(7, 9)
    assert det(B, P(F(-1), 0), X) == -1
    # Verify the final equality as a sum of five actual bar residuals.
    for j, d in product(range(5), (B, C, top)):
        va, vb, vc, vy, vz = [d if k == j else zero for k in range(5)]
        assert g(B, sub(va, vb)) == (
            g(C, sub(va, vc))
            + g(C, sub(vc, vy))
            - g(z, sub(va, vz))
            - g(z, sub(vz, vy))
            + g(B, sub(vy, vb))
        )


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    incidence()
    # Clear (1+t²)(4+t²) in (1). Degree at most six, seven nonzero nodes.
    for node in range(1, 8):
        boundary(F(node))
    third_corner()
    order()
    flat()
    print(
        "334 two BC tips: 17 faces, Z balance, changes, exit orders and flat bars pass"
    )
