"""Exact replay for the seven fixed sites and the two complete radius-three disks."""

import json
import sys
from itertools import combinations
from pathlib import Path

here = Path(__file__).resolve().parent
sys.path.insert(0, str(here.parent / "p21"))
import verify21 as old
from renewal import example
from verify21 import clearance, norm2, prev, stars, sub

if not __debug__:
    raise RuntimeError("Run with assertions enabled")

D = 10**100
G = 10**40
pins = {576, 1506, 1508, 1509, 1514, 1515, 1517}
keep = {
    6,
    7,
    13,
    14,
    26,
    27,
    28,
    32,
    40,
    43,
    46,
    47,
    48,
    49,
    50,
    53,
    55,
    59,
    62,
    67,
    70,
    72,
    78,
    79,
    80,
    81,
    82,
    83,
    84,
}
wing = {51, 52, 56, 57, 33, 58, 73, 74}


def read(name):
    return json.loads((here / (name + ".json")).read_text())


def dot(x, y):
    return sum(a * b for a, b in zip(x, y, strict=True))


def edges(t):
    return sorted({tuple(sorted(e)) for f in t for e in combinations(f, 2)})


def height(x, v, i, j, k, b):
    a, c = sub(x[j], x[i]), sub(x[k], x[i])
    return dot([a[d - 2] * c[d - 1] - a[d - 1] * c[d - 2] for d in range(3)], v[b])


def transpose(rows):
    cols = {}
    for i, row in enumerate(rows):
        for j, value in row.items():
            if value:
                cols.setdefault(j, {})[i] = value
    return cols


def independent(rows, scale, threshold):
    """Test row Gram minus a scalar diagonal by rounded Schur complements."""
    n = len(rows)
    shift = (G**2 * threshold**2) // 10**16
    a = [{i: -shift} for i in range(n)]
    for col in transpose(rows).values():
        b = {i: x * G // scale for i, x in col.items()}
        for i, u in b.items():
            for j, v in b.items():
                a[i][j] = a[i].get(j, 0) + u * v
    for _ in range(n):
        k = min((i for i in range(n) if a[i]), key=lambda i: len(a[i]))
        block = a[k]
        pivot = block.pop(k)
        assert pivot > 0
        for i, u in block.items():
            assert a[i].pop(k) == u
            for j, v in block.items():
                a[i][j] = a[i].get(j, 0) - u * v // pivot
        block.clear()
    return n


def row(x, e, live, offset=0):
    i, j = e
    d = sub(x[i], x[j])
    return {
        offset + 3 * a + k: sg * b
        for a, sg in [(i, 1), (j, -1)]
        if a in live
        for k, b in enumerate(d)
    }


def identify(L, link, h):
    labels = {0: 130}
    labels.update(dict(enumerate([214, 351, 573, 352, 215, 78, 45], 1)))
    assert L[130] == [45, 214, 351, 573, 352, 215, 78]
    for i in range(1, 29):
        oldlink = L[labels[i]]
        j = next(j for j in link[i] if h[j] < h[i])
        start = oldlink.index(labels[j]) - link[i].index(j)
        for k, v in enumerate(link[i]):
            a = oldlink[(k + start) % 7]
            if a is not None:
                assert labels.setdefault(v, a) == a
    assert len(set(labels.values())) == len(labels) == 64
    return labels


def weighted_lock(x, q, C, moving):
    """Test the edge-weighted incidence inequality by exact leading minors."""
    assert moving == {215, 353, 574, 575}
    weights = [427, 212, 35, 430, 26, 41, 17, 19, 33, 1525, 666, 62]
    coordinates = [(i, k) for i in sorted(moving) for k in range(3)]
    a = [[0] * 12 for _ in coordinates]
    for (i, j), w in zip(sorted(C), weights, strict=True):
        direction = sub(x[i], x[j])
        for r, (b, h) in enumerate(coordinates):
            for c, (v, k) in enumerate(coordinates):
                signs = ((b == i) - (b == j)) * ((v == i) - (v == j))
                a[r][c] += (
                    w
                    * signs
                    * (
                        100000**2 * direction[h] * direction[k]
                        - (h == k) * (8405 * q) ** 2
                    )
                )
    assert a == list(map(list, zip(*a, strict=True)))
    last = 1
    for i in range(12):
        pivot = a[i][i]
        assert pivot > 0
        for j in range(i + 1, 12):
            for k in range(i + 1, 12):
                value, rem = divmod(a[j][k] * pivot - a[j][i] * a[i][k], last)
                assert rem == 0
                a[j][k] = value
        last = pivot
    print("12 positive weighted minors, edge threshold 0.08405, vertex radius 0.042")


def original(z, labels, active):
    x = z["X"]
    q = z["Q"]
    E = edges(z["T"])
    assert [78, 130, 215] in z["T"] and [78, 215, 216] in z["T"]
    assert all(
        tuple(sorted((v, w))) in E
        for v, neighbors in [(216, (78, 131, 576)), (130, (45, 78, 215))]
        for w in neighbors
    )
    assert len(set(labels) & active) == 30
    for moving, fixed, bound in [
        ({214, 350, 571, 572}, {45, 129, 570, 1506, 1508, 1509}, 1200000),
        ({215, 353, 575, 574}, {78, 216, 576, 1514, 1515, 1517}, 9900000),
    ]:
        C = [e for e in E if set(e) <= moving | fixed and set(e) & moving]
        assert len(C) == 12 and len({j for e in C for j in e} - moving) == 6
        independent([row(x, e, moving) for e in C], q, bound)
        if 215 in moving:
            weighted_lock(x, q, C, moving)
        print(
            "Block", sorted(moving), "12 independent bars at threshold", bound, "/ 10^8"
        )
    U = {int(i): v for i, v in read("refit").items()}
    S = set(U)
    assert len(S) == 136 and S <= set(range(len(x))) and S.isdisjoint(pins | {45, 78})
    extra = {j for i, j in labels.items() if i not in active and j in S}
    assert extra == {131, 216, 217, 354, 355, 570, 577, 578}
    assert all(j in S for i, j in labels.items() if i in active)
    assert all(
        len(v) == 3 and D**2 < norm2(v) * 10**12 and norm2(v) < 4 * D**2
        for v in U.values()
    )
    assert norm2(U[130]) * 10**6 > D**2
    C = [e for e in E if set(e) & S]
    for i, j in C:
        dif = sub(U.get(i, [0] * 3), U.get(j, [0] * 3))
        assert abs(dot(sub(x[i], x[j]), dif)) * 10**88 < q * D
    assert independent([row(x, e, S) for e in C], q, 2000) == 363
    assert height(x, U, 78, 130, 215, 215) * 1000 < -q * q * D
    assert height(x, U, 78, 215, 216, 215) * 3000 > q * q * D
    print(
        "D130",
        len(S),
        "moving,",
        len(C),
        "rows, 45 free parameters. Extra labels",
        sorted(extra),
    )


def local(tag, E, T, active, ends):
    data = read(("ends" if ends else "disk") + str(tag))
    x = data["x"]
    w = data["v"]
    allv = set(range(85))
    assert len(x) == len(w) == 85
    assert all(
        len(r) == 3 and all(isinstance(a, int) and abs(a) < 100 * D for a in r)
        for r in x + w
    )
    assert {i for i, u in enumerate(w) if any(u)} == active
    assert min(norm2(w[i]) for i in active) * 10**8 > D**2
    assert max(map(norm2, w)) < 4 * D**2
    C = [e for e in E if set(e) & active]
    assert len(C) == 131
    jac = []
    for e in E:
        i, j = e
        u, v = sub(x[i], x[j]), sub(w[i], w[j])
        assert abs(25 * (norm2(u) - D**2) + int(ends) * norm2(v)) * 10**90 < D**2
        rx = {a: 25 * b for a, b in row(x, e, allv).items()}
        jac.append(rx | (row(w, e, active, 255) if ends else {}))
    for e in C:
        i, j = e
        assert abs(dot(sub(x[i], x[j]), sub(w[i], w[j]))) * 10**90 < D**2
        jac.append(
            {a: 25 * b for a, b in (row(w, e, allv) | row(x, e, active, 255)).items()}
        )
    assert independent(jac, 25 * D, 1000) == 327
    print(
        "Disk",
        tag,
        "endpoint pair" if ends else "initial tangent",
        "327 independent rows",
    )
    core = active - wing
    F = [e for e in E if set(e) & core and not set(e) & wing]
    assert len(core) == 34 and len(F) == 111 and 0 in core
    if not ends:
        F0 = [e for e in E if not set(e) <= keep]
        assert independent([row(x, e, allv - keep) for e in F0], D, 200) == 156
        # Drop column 0 and add the squared velocity differences.
        aug = []
        for i, j in F:
            r = {a: b * D for a, b in row(x, (i, j), core).items() if a != 0}
            r[255] = norm2(sub(w[i], w[j]))
            aug.append(r)
        assert independent(list(transpose(aug).values()), D * D, 100) == 102
        print("29 pins, 156 independent rows. Quadratic obstruction rank at least 102")
        clearance({"Q": D, "X": x}, T, 39000, 39000)
    else:
        if tag == 4:
            assert 4 * norm2(w[0]) * 10**12 > 25 * 266**2 * D**2
        else:
            assert 4 * norm2(w[0]) * 10**12 > 25 * 1845**2 * D**2
        assert 4 * max(map(norm2, w)) * 10000 > 25 * 36**2 * D**2
        for sign in [-1, 1]:
            p = [[5 * a + sign * b for a, b in zip(X, V)] for X, V in zip(x, w)]
            assert (
                independent(
                    list(transpose([row(p, e, core) for e in F]).values()), 5 * D, 5
                )
                == 102
            )
            goal = 20000 if tag == 4 else 53000
            clearance({"Q": 5 * D, "X": p}, T, goal, goal)
        print("Both endpoint cores have column rank 102")


def disk():
    n, T, h = prev.disk(3)
    E = edges(T)
    L = stars(n, T)[0]
    active = set(example(3)[0])
    assert (n, len(E), len(T), len(active), len(keep)) == (85, 196, 112, 42, 29)
    assert active.isdisjoint(keep)
    z = old.load()
    labels = identify(stars(len(z["X"]), z["T"])[0], L, h)
    assert pins <= {labels[i] for i in keep if i in labels}
    return z, labels, E, T, active


def check():
    z, labels, E, T, active = disk()
    original(z, labels, active)
    for tag in [4, 2]:
        for ends in [False, True]:
            local(tag, E, T, active, ends)


if __name__ == "__main__":
    check()
