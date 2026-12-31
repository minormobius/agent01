"""Check positional and velocity separators. Factor known vanishing velocities first."""

import sys
from concurrent.futures import ProcessPoolExecutor
from boxes import dot, mul, sub, rat, add, unit
from paths07 import normal, ride, meet
from paths import cache, separate, pathsD, selections
from tests07 import pairs, support, complete, linear
from strip import build
from tube import cell
from intervals import request
from sweep import read, F


def fill(X, V, sigma):
    N, H = normal(X, "UBC"), normal(X, "UZP")
    if sigma is None:
        complete(X, V)
        for face, tips in [
            ("UOA", "D"),
            ("UZP", "D"),
            ("UPO", "Iy"),
            ("BGF", "SXWV"),
            ("CLV", "ZEYwx"),
        ]:
            n = mul(normal(X, face), -1 if face == "CLV" else 1)
            assert all(5 * dot(n, V[i]).hi < 4 * unit for i in tips), (face, tips)
        # Factor out epsilon in the E,C comparison.
        return {"E": ("C", N)}
    assert dot(N, sub(V["C"], V["Z"])).lo > 0
    d = dot(normal(X, "BGE"), sub(X["F"], X["B"]))
    assert d.lo > 0 or d.hi < 0
    V["D"] = add(V["U"], mul(N, sigma))
    V["S"] = sub(V["B"], mul(N, rat(7, 100)))
    V["I"] = ride(X, V, "C", "D", "I", rat(-4))
    V["V"] = ride(X, V, "C", "S", "V", rat(58, 100))
    V["L"] = meet(X, V, "C", "I", "V", "L")
    offsets = {
        "E": ("C", N),
        "X": ("B", N),
        "W": ("B", mul(N, 2)),
        "Y": ("C", mul(N, 2)),
        "w": ("C", H),
        "x": ("C", mul(H, 2)),
        "y": ("I", H),
    }
    if not sigma:
        offsets["D"] = ("U", N)
    for i, (k, _) in offsets.items():
        X[i], V[i] = X[k], V[k]
    n = normal(X, "BGF")
    for t in (
        dot(H, V["C"]),
        dot(H, V["I"]),
        -dot(normal(X, "UOA"), N),
        -dot(normal(X, "UPO"), V["I"]),
        dot(n, N),
        -dot(n, V["V"]),
        dot(normal(X, "CLV"), V["Z"]),
    ):
        assert t.lo > 0
    return offsets


def remaining(X, V, sigma, todo):
    offsets = fill(X, V, sigma)

    def origin(i):
        return offsets.get(i, (i, X["U"]))

    for idx in todo:
        f, g, ordered, k = pairs[idx]
        if ordered:
            if sigma is not None and f in ["CDI", *pathsD[3:]] and "U" in k[0]:
                n = normal(X, "UZP")
                if all(dot(n, X[i]).lo > 0 for i in k[2] if i not in "UCP"):
                    continue
            elif separate(k, X, V) or support(X, V, f, g, k):
                continue
        else:
            alt = {}
            for i, j in k[-1]:
                a, u = origin(i)
                b, v = origin(j)
                if a == b:
                    alt[i], alt[j] = u, v
            if separate(k, X, V | alt):
                continue
            if "BGF" in (f, g) and {f, g} & {"UCS", "USZ", "CVS"}:
                n = normal(X, "BGF")
                if all(
                    dot(n, v).lo > 0
                    for v in (
                        sub(X["U"], X["B"]),
                        sub(X["C"], X["B"]),
                        normal(X, "UBC"),
                        sub(V["F"], V["V"]),
                    )
                ):
                    continue
        yield idx


def cover(X, V, sigma=None, todo=range(1001), depth=0):
    def project(A):
        return {
            k: tuple(linear(t) if sigma is not None else t.affine() for t in v)
            for k, v in A.items()
        }

    try:
        rest = list(remaining(project(X), project(V), sigma, todo))
    except AssertionError:
        if depth >= 11:
            raise
        rest = todo
    if not rest:
        return 1
    assert depth < 11, (sigma, [pairs[i][:3] for i in rest[:5]])

    def cut(A, s):
        def part(t):
            if sigma is None:
                return t.cut(1 - depth % 2, s)
            return t.value(cell(-1, 0) if s == -1 else cell(0, 1))

        return {i: tuple(part(t) for t in v) for i, v in A.items()}

    return sum(cover(cut(X, s), cut(V, s), sigma, rest, depth + 1) for s in (-1, 1))


def test(row):
    mode, _, _, p = row
    y = p[:5]
    X, V, m = request(mode, y)
    cache.clear()
    a = cover(*build(y, m, cell(0, ".0055")))
    return a, cover(X, V, 0), cover(X, V, 1)


def deletions():
    selections()
    # Products above alpha: constant + (b + e*epsilon)*beta. Compare
    # the affine differences at the ends 0 < beta < 1/3, 0 < epsilon <= 55/10^6.
    offset = {
        "C": (0, 0, 0),
        "E": (0, 0, 1),
        "Y": (0, F(1, 4), 1),
        "w": (F(3, 16), 0, 0),
        "x": (F(3, 8), 0, 0),
    }
    for j, expected in enumerate("xwwYE"):
        paths = pathsD[:j] + pathsD[3 : 6 - j] if j < 4 else []
        present = set("CE" + "".join(paths)) & offset.keys()
        assert expected in present
        for alt in present - {expected}:
            a, b, e = [x - y for x, y in zip(offset[expected], offset[alt])]
            values = [a + (b + e * t) * v for v in (0, F(1, 3)) for t in (0, F(55, 10**6))]
            assert min(values) >= 0 and max(values) > 0 and max(values[1::2]) > 0
    print("Spacing maximizers without DEX, DXY, DYW, DWI or the whole D row: x w w Y E")


if __name__ == "__main__":
    deletions()
    with ProcessPoolExecutor(max_workers=3) as pool:
        result = list(pool.map(test, read(sys.argv[1])))
        print("CLVC strip and projection signs on", len(result), "rectangles")
        print(
            "1001 tests covering all D deletions, cell counts for bridge, free and unit",
            *[sum(a) for a in zip(*result)],
        )
