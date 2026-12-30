"""Exact independent checks for the two triangle notes."""

from collections import Counter
from itertools import combinations, product
from sympy import Matrix, Rational, expand, sqrt, symbols


def turns():
    counts = Counter()
    for raw in product(range(2, 6), repeat=3):
        side = tuple(sorted(raw))
        alt = tuple(sorted(7 - x for x in raw))
        k = min(side, alt)
        counts[k] += 1
        # Check both readings and preserve the actual inward triple separately.
        if any(t.count(2) >= 2 or 2 in t and 3 in t or t == (3, 3, 3) for t in (side, alt)):
            continue
        assert k in ((2, 4, 4), (3, 3, 4))
        if 3 not in raw:
            assert side == (2, 4, 4)
            assert side[1] - 1 == 3
    assert len(counts) == 10 and sum(counts.values()) == 64
    print(
        "oriented triples by side class",
        " ".join("".join(map(str, k)) + "=" + str(v) for k, v in sorted(counts.items())),
    )


def local():
    a, b, c = [Matrix(symbols(f"{name}:3")) for name in "abc"]

    def det(v, w, x):
        return v.dot(w.cross(x))

    assert expand(det(-a, c - a, b - a) - det(a, b, c)) == 0
    u, v, w, z, t = symbols("u v w z t")
    # t*u=1+w and z=t*(1+v) imply uz-vw=1+w+v.
    assert (
        expand((u * z - v * w - 1 - w - v) - (u * (z - t * (1 + v)) + (1 + v) * (t * u - 1 - w)))
        == 0
    )
    print("determinant transport and inward area surplus identities verified")
    lam = (3 + sqrt(5)) / 2
    assert expand(lam**2 - 3 * lam + 1) == 0
    one, two = 7, 0
    f, g = 1, 2
    size = 1
    for k in range(1, 129):
        # f=F(2k), g=F(2k+1)
        size += one + two
        assert one + two == 7 * f and size == 7 * g - 6
        f, g = f + g, f + 2 * g
        one, two = 2 * one + two, one + two
    print("sphere 7 F(2k) and ball 7 F(2k+1)-6 through radius 128")


def positive(y):
    # All products reduce to the basis (1, sqrt(334)).
    val = expand(y)
    b = val.coeff(sqrt(334))
    a = val - b * sqrt(334)
    assert a.is_Rational and b.is_Rational
    if b < 0:
        return a > 0 and a * a > 334 * b * b
    return a > 0 or b > 0 and (a >= 0 or 334 * b * b > a * a)


def disk(typ, labels, faces, rim):
    s = sqrt(334)
    points = dict(
        O=Matrix([0, 0, 0]),
        M=Matrix([1, 1, 0]),
        R=Matrix([1, 0, 1]),
        S=Matrix([0, 1, 1]),
        P=Matrix([65, -8, -47]) / 57,
        Q=Matrix([28, -37, 5]) / 33,
        H=Matrix([70, 5, 5]) / 33,
        W=Matrix([304 + 7 * s, -88 - 7 * s, 62 + 8 * s]) / 216,
    )
    d = Matrix([-20, 20, 1])
    pts = [points[i] for i in labels]
    # Coordinates still have edge sqrt(2).
    ds = {}
    for i, j in combinations(range(7), 2):
        r = pts[i] - pts[j]
        ds[i, j] = expand(r.dot(r))
    tris = [tuple(map(int, f)) for f in faces.split()]
    assert [sum(i in f for f in tris) for i in range(3)] == list(map(int, typ))
    tris.append((0, 2, 1))
    perimeter = set(zip(rim, rim[1:] + rim[:1]))
    arcs = Counter()
    links = [{} for _ in pts]

    def area(i, j, k):
        return expand((pts[j] - pts[i]).cross(pts[k] - pts[i]).dot(d) / 2)

    for f in tris:
        for h in range(3):
            i, j, k = f[h:] + f[:h]
            assert j not in links[i]
            links[i][j] = k
            arcs[i, j] += 1
    assert max(arcs.values()) == 1 and {(i, j) for i, j in arcs if not arcs[j, i]} == perimeter
    edges = {tuple(sorted(e)) for e in arcs}
    assert len(edges) == 14 and all(ds[e] == 2 for e in edges)
    for i, row in enumerate(links):
        starts = set(row) - set(row.values())
        assert len(starts) == int(i in rim)
        v = next(iter(starts or row))
        while v in row:
            v = row.pop(v)
        assert not row
    vals = [area(*f) for f in tris]
    small = vals[0]
    for x in vals:
        if positive(small - x):
            small = x
    assert positive(small - Rational(1, 8))
    assert all(positive(area(i, j, k)) for i, j in perimeter for k in range(7) if k not in (i, j))
    assert expand(sum(vals) - sum(area(0, i, j) for i, j in perimeter)) == 0
    print(
        typ,
        "minimum signed projected double area with unnormalized d =",
        small,
        "all links, edges, supports and total area pass",
    )


if __name__ == "__main__":
    turns()
    local()
    disk("244", "SOMRQPH", "013 203 125 143 154 236 265", [3, 6, 5, 4])
    disk("334", "OMRPHQW", "013 124 205 035 143 256 264", [3, 5, 6, 4])
