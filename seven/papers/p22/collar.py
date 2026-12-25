"""Two annuli, a triangular order for the constraints and four-position tests."""

import json
import sys
from itertools import combinations
from math import isqrt

from fourth import cross
from verify22 import D, disk, dot, edges, example, here, norm2, prev, read, stars, sub

B = 10**80
knots = (-3, -1, 1, 3)
weights = ((-1, 9, 9, -1), (1, -27, 27, -1), (9, -9, -9, 9), (-9, 27, -27, 9))


def graph():
    _, labels, _, _, S = disk()
    n, T, h = prev.disk(6)
    links = stars(n, T)[0]
    active = set(S)
    for d in range(4, 7):
        active.update(
            {j for i in active if h[i] == d - 1 for j in links[i] if h[j] == d}
        )
    assert [sum(h[i] == k for i in active) for k in range(7)] == [
        1,
        5,
        14,
        22,
        66,
        176,
        462,
    ]
    original = set(example(4)[0])
    assert original <= active and len(original) == 84
    assert len(active.intersection(range(232)) - original) == 24
    for o in (1, -1):
        layer = [(0, links[0][2], 2)]
        for d in range(1, 7):
            layer = [v for state in layer for v, _ in prev.choices(links, {}, o, state)]
            assert all(i not in active and h[i] == d for i, _, _ in layer)
            if d == 3:
                sites = {i for i, _, _ in layer}
                assert len(sites) == 13 and all(
                    not active.intersection(links[i]).intersection(range(85))
                    for i in sites
                )
    ready = set(range(85))
    plan = []
    depth = [0] * 617
    for d in (4, 5):
        for on in (False, True):
            for parents in (2, 1):
                for i in range(85, 617):
                    if (
                        h[i] != d
                        or (i in active) != on
                        or sum(h[j] < d for j in links[i]) != parents
                    ):
                        continue
                    b = sorted(ready.intersection(links[i]))
                    assert 1 <= len(b) <= 3 and (on or not active.intersection(b))
                    depth[i] = 1 + max(depth[j] for j in b)
                    plan.append((i, b))
                    ready.add(i)
    t = [f for f in T if max(f) < 617]
    assert ready == set(range(617)) and max(depth) == 8 and len(t) == 847
    assert sorted(tuple(sorted((i, j))) for i, b in plan for j in b) == [
        e for e in edges(t) if max(e) >= 85
    ]
    print(
        "Active counts 1 5 14 22 66 176 462, extra fourth-ring changes 24, both orders quiet"
    )
    return labels, plan, active, t, h, links


def base(name, n):
    data = read(name)
    return [
        [
            [
                sum(data[c][i][r] * k**j * n ** (3 - j) for j, c in enumerate("xvwu"))
                * B
                // (D * n**3)
                for r in range(3)
            ]
            for i in range(85)
        ]
        for k in knots
    ]


def determinant(a):
    if len(a) == 2:
        return a[0][0] * a[1][1] - a[0][1] * a[1][0]
    return sum(
        (-1) ** j * v * determinant([r[:j] + r[j + 1 :] for r in a[1:]])
        for j, v in enumerate(a[0])
    )


def force(Y, active, h, links, d):
    groups = [[], [], []]
    for i in sorted(active):
        if h[i] != d:
            continue
        anchors = [j for j in links[i] if h[j] <= d and j not in active]
        r = [y[i] for y in Y]
        a, b, c = [sub(p, r[0]) for p in r[1:]]
        k = len(anchors)
        if k == 0:
            g = [[2 * B * B - norm2(sub(p, q)) for p in r] for q in r]
            assert abs(determinant(g)) * 10**32 > (2 * B * B) ** 4, i
        if k == 1:
            assert abs(dot(a, cross(b, c))) * 10**18 > B**3
        if k == 2:
            assert norm2(cross(a, b)) * 10**30 > B**4
        groups[k].append(i)
    assert list(map(len, groups)) == {3: [4, 18, 0], 4: [48, 0, 18], 5: [158, 0, 18]}[d]
    print(
        "Exhausted unit centers on ring", d, "by anchor count", list(map(len, groups))
    )


def gauges(plan, Z):
    normals = {}
    for i, b in plan:
        a = [sub(Z[i], Z[j]) for j in b]
        if len(b) == 1:
            j = max(range(3), key=lambda k: abs(a[0][k]))
            normals[i] = [
                tuple(B * int(h == k) for k in range(3)) for h in range(3) if h != j
            ]
        elif len(b) == 2:
            u = cross(*a)
            normals[i] = [tuple(v * B // isqrt(norm2(u)) for v in u)]
        else:
            normals[i] = []
    return normals


def data(plan):
    Y = base("nine", 200)
    outer = read("collar")
    assert len(outer) == 4
    for y, row in zip(Y, outer, strict=True):
        assert len(row) == 532 and all(
            len(p) == 3 and all(type(x) == int and abs(x) < 6 * B for x in p)
            for p in row
        )
        y.extend(row)
    # The cubic through the four grid positions, denominator 16 B.
    Z = [[[dot(w, c) for c in zip(*p)] for p in zip(*Y)] for w in weights]
    normals = gauges(plan, Z[0])
    return Y, Z, normals


def check():
    _, plan, active, t, h, links = graph()
    force(base("four", 30), active, h, links, 3)
    Y, _, normals = data(plan)
    for d in range(3, 6):
        force(Y, active, h, links, d)
    for i, p in enumerate(zip(*Y)):
        if i in active:
            assert all(norm2(sub(u, v)) * 10**8 > B**2 for u, v in combinations(p, 2))
        else:
            assert len(set(map(tuple, p))) == 1
    for y in Y:
        for i, b in plan:
            rows = [sub(y[i], y[j]) for j in b]
            assert all(abs(norm2(r) - B**2) * 10**76 < B**2 for r in rows)
            m = rows + normals[i]
            assert sum(map(norm2, m)) < 4 * B**2
            assert abs(determinant(m)) * 50 > B**3, i
    extra = sorted(active.intersection(range(232)) - set(example(4)[0]))

    def scaled(v, den):
        return [(x * 10**14 + den // 2) // den for x in v]

    display = {
        "marks": [[scaled(p, B) for p in y[85:]] for y in Y],
        "order": [[i, b, [scaled(r, B) for r in normals[i]]] for i, b in plan],
        "extra": extra,
        "T": t,
        "active": sorted(active.intersection(range(617))),
    }
    out = here / "rings.json"
    view = json.dumps(display, separators=(",", ":")) + "\n"
    if "--write" in sys.argv:
        out.write_text(view)
    else:
        assert out.read_text() == view
    print(
        "Four common placements, 284 pairwise changes, 333 quiet, marked block determinants above 0.02"
    )


if __name__ == "__main__":
    check()
