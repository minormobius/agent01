"""Combinatorial checks on the lifted path, without quotienting vertices by label."""

from itertools import combinations, product
from collections import Counter

order = {"A": "BXZCzMx", "B": "CYXAxNy", "C": "AZWYByz"}
# Only identify shared spoke endpoints at the three consecutive edges.
rings = {
    "A0": "B0 X0 Z- C- z- M0 x0".split(),
    "B0": "C0 Y0 X0 A0 x0 N0 y0".split(),
    "C0": "A1 Z0 W0 Y0 B0 y0 z0".split(),
    "A1": "B1 X1 Z0 C0 z0 M1 x1".split(),
}


def cycle(row):
    return zip(row, row[1:] + row[:1])


triangles = set()
directed = set()
for center, ring in rings.items():
    for a, b in cycle(ring):
        tri = (center, a, b)
        triangles.add(frozenset(tri))
        for i in range(3):
            directed.add(tri[i:] + tri[:i])
assert len(triangles) == 22 and len(directed) == 66
assert len(set.union(*[set(t) for t in triangles])) == 20
edges = Counter(frozenset(pair) for t in triangles for pair in combinations(t, 2))
assert max(edges.values()) == 2 and len(edges) == 41


def occurrence(center, swap):
    # Reversing the reading exchanges Y,Z and y,z, while X and x stay fixed.
    change = str.maketrans("ABYZyzMN", "BAZYzyNM") if swap else {}
    seq = [center] + rings[center][:: (-1 if swap else 1)]

    def label(p):
        return p[0].translate(change)

    row = "".join(map(label, seq[1:]))
    assert order[label(center)] in row + row
    return {label(p): p for p in seq}


def combine(*views):
    d = {}
    # Require agreement on the shared edge and both actual adjacent tips.
    for v in views:
        for k, p in v.items():
            assert k not in d or d[k] == p
            d[k] = p
    return d


def lifts(swap):
    firstA, firstB, atA, atB = ("B0", "A0", "B0", "A1") if swap else ("A0", "B0", "A1", "B0")
    A, B, U, V, T = [occurrence(c, swap) for c in (firstA, firstB, atA, atB, "C0")]

    def rel(d, keys):
        return "".join(d[k] for k in keys)

    def obj(d, keys):
        points = frozenset(d[k] for k in keys)
        assert len(points) == len(keys)
        assert points in edges if len(keys) == 2 else points in triangles
        return points

    crossings = []

    def pierces(d1, edge, d2, face):
        assert obj(d1, edge).isdisjoint(obj(d2, face))
        crossings.append((rel(d1, edge), rel(d2, face)))

    def hinge(d, ab, tips):
        assert edges[obj(d, ab)] == 2
        for tip in tips:
            obj(d, ab + tip)

    def strip(d1, one, d2, two, d3, three):
        a, b, c = obj(d1, one), obj(d2, two), obj(d3, three)
        assert len(a & b) == len(b & c) == 2 and len(a & c) == len(a & b & c) == 1

    # Keep two C's at the first edge, two A's or B's on the next test.
    assert A["C"] != B["C"] and U["B"] != T["B"] and V["A"] != T["A"]
    F = combine({k: A[k] for k in "ABXx"}, B)
    G = combine({k: T[k] for k in "ACZz"}, U)
    J = combine({k: T[k] for k in "BCYy"}, V)
    hinge(F, "AB", "Xx")
    hinge(G, "AC", "Zz")
    hinge(J, "BC", "Yy")

    # Symmetric boundary. x is only a label in the argument at the central C.
    pierces(T, "yz", T, "CWY")
    strip(V, "BCY", V, "ByC", V, "BNy")
    pierces(V, "NB", T, "CAZ")
    pierces(V, "yN", V, "BCY")

    # One back return and both spokes toward the B position.
    hinge(T, "Cz", "Ay")
    pierces(T, "yB", T, "ACz")
    pierces(U, "AB", T, "yCz")
    for tip in "Xx":
        pierces(T, "yC", U, "AB" + tip)
    pierces(U, "AZ", T, "yCz")
    hinge(U, "Az", "CM")

    # Joint front returns. X only needs the three displayed faces.
    strip(B, "BYX", B, "BXA", A, "XAZ")
    strip(V, "ByC", V, "BCY", V, "BYX")
    pierces(T, "YW", T, "ByC")
    pierces(T, "CW", V, "BYX")
    pierces(V, "yN", T, "BCY")

    # Single side return at the first AB.
    hinge(B, "BX", "YA")
    pierces(B, "YC", A, "ABX")
    pierces(A, "AC", B, "BYX")
    for dest in "BX":
        pierces(B, "Y" + dest, A, "AZC")
    strip(B, "BYX", B, "BXA", B, "BAx")
    pierces(A, "XZ", A, "ABx")
    pierces(B, "xN", A, "ABX")
    print(
        "first AB",
        rel(F, "AB"),
        "central CA and CB",
        rel(T, "CA"),
        rel(T, "CB"),
        "B spokes",
        rel(U, "AB"),
        rel(T, "yB"),
        "disjoint edge/face pairs",
        len(crossings),
    )


def options(center, opened):
    # Relative to face 0. Allow all unlisted hinges to shut.
    seq = order[center]
    for signs in product((1, -1), repeat=6):
        f = (1,) + signs
        changes = {seq[i] for i in range(7) if f[i] != f[i - 1]}
        if changes.intersection(opened):
            continue
        if any(
            seq[i] in changes and seq[i - 1] not in changes and seq[(i + 1) % 7] not in changes
            for i in range(7)
        ):
            continue
        yield changes


def comparisons():
    # A rim change would require the other two sides of the back face shut.
    for a, b, oa, ob, back in [
        ("A", "B", "XZ", "YX", "x"),
        ("B", "C", "YX", "ZWY", "y"),
        ("C", "A", "ZWY", "XZ", "z"),
    ]:
        for i, j in product(options(a, oa), options(b, ob)):
            if b in i and a in j:
                assert back in i and back in j
    # Joint contact: C has Y=A, Z=B, y=A, z!=B. Single side:
    # only A,Y could change at C, only X,x,N,y could change at B.
    for center, opened, fixed in [("C", "ZWYy", "B"), ("C", "ZWByz", "AY"), ("B", "YAC", "X")]:
        rows = list(options(center, opened))
        assert rows and all(c.isdisjoint(fixed) for c in rows)
    print("rim changes require a third shut edge, joint and single isolated switches excluded")


def exits():
    # Join four boundary points by straight chords and test strict intersection.
    pts = [(1, 0), (0, 1), (-1, 0), (0, -1)]

    def side(a, b, c):
        return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])

    for other in ("Cx", "xC"):
        valid = []
        for sign in (-1, 1):
            labels = ("xC" if sign > 0 else "Cx") + other
            p, q = [v for v, k in zip(pts, labels) if k == "C"]
            a, b = [v for v, k in zip(pts, labels) if k == "x"]
            if side(p, q, a) * side(p, q, b) > 0:
                valid.append(sign)
        assert valid == ([1] if other == "Cx" else [-1])
        print("away from X", other, "allowed transverse sign", valid[0])


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("enable assertions")
    lifts(False)
    lifts(True)
    comparisons()
    exits()
