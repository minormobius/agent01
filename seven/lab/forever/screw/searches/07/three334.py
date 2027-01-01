"""Exact checks on the three-star patch of three334.md, with assertions on."""

from fractions import Fraction as F
from itertools import product

from check import cross, dot, sub
from motion import scale
from uniform334 import a, b, g, tetra, top, zero


def rotations(s):
    return {s[i:] + s[:i] for i in range(len(s))}


def patch():
    # Here A,V,I,j denote A',B',X',x' and U denotes the unprimed A.
    faces = set()
    for center, rim in {"B": "CYXUxNy", "C": "AZWYByz", "A": "VIZCzMj"}.items():
        for t, u in zip(rim, rim[1:] + rim[:1], strict=True):
            faces.add(min(rotations(center + t + u)))
    assert len(faces) == len({frozenset(s) for s in faces}) == 17
    assert len(set("".join(faces))) == 16
    # Audit the orientations across all two-sided edges.
    directed = [r[:2] for s in faces for r in rotations(s)]
    assert len(directed) == len(set(directed))
    assert {e[0] for e in directed if e[::-1] not in directed} == set("ZWYyzMIjVUXxN")
    # Exchange the ends and reverse the cyclic orders.
    flip = str.maketrans("ABUVXIxjYZyzMN", "BAVUIXjxZYzyNM")
    assert {min(rotations(s.translate(flip)[::-1])) for s in faces} == faces
    # Disk at AB and the two crossing tests in uniform334 §§6–7.
    used = "CzA AzM BXU BUx CYB BxN CBy"
    assert {min(rotations(s)) for s in used.split()} <= faces
    assert set("CAzM").isdisjoint("BXUx")
    return {r for s in faces for r in rotations(s)}


def signs(faces):
    # Right-handed basis a,b,sqrt(2/3) k. Dot with a cross here means
    # a determinant, not the Euclidean metric g of these coordinates.
    p, i = sub(a, b), sub(b, a)
    W, N, M = tetra(a, p, 1), tetra(b, i, 1), tetra(a, b, -1)
    point = dict.fromkeys("CXIxj", zero)
    point.update(dict.fromkeys("AYU", a))
    point.update(dict.fromkeys("BVz", b))
    point.update(Z=p, y=i, W=W, N=N, M=M)
    for u, v, _ in faces:
        edge = sub(point[v], point[u])
        assert g(edge, edge) == 1
    for edge in ("BC", "By", "BN"):
        assert len({point[w] for u, v, w in faces if {u, v} == set(edge)}) == 2

    def normal(s):
        assert s in faces
        o, u, v = map(point.get, s)
        return cross(sub(u, o), sub(v, o))

    assert normal("CYB") == normal("AIZ") == top
    assert normal("CzA") == normal("CAZ") == sub(zero, top)
    assert dot(normal("CZW"), a) == -1 and dot(normal("CZW"), p) == 0
    assert g(i, b) == F(1, 2)
    spokes = [sub(point[t], b) for t in "xNyC"]
    assert spokes[0] == spokes[3]
    for j, face in enumerate(("BxN", "BNy", "ByC")):
        for k, v in enumerate(spokes[:3]):
            assert dot(normal(face), v) == int(k == (j + 2) % 3)
    assert [g(v, b) for v in spokes[:3]] == [-1, F(-1, 2), F(-1, 2)]


def identity():
    p = sub(a, b)

    def coeff(v):
        return g(sub(scale(4, a), scale(2, p)), v) / F(3)

    assert (coeff(a), coeff(p), coeff(top)) == (1, 0, 0)
    assert g(a, p) == F(1, 2) and g(p, p) == 1
    for k, v in product(range(3), (a, b, top)):
        C, A, Z = [v if j == k else zero for j in range(3)]
        bars = 4 * g(a, sub(C, A)) - 2 * g(p, sub(C, Z)) - 4 * g(b, sub(A, Z))
        assert bars == 3 * (coeff(C) + coeff(Z) - 2 * coeff(A))


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    signs(patch())
    identity()
    print(
        "334: three stars, 17 faces, both ends, CZ identity and opposed BC signs pass"
    )
