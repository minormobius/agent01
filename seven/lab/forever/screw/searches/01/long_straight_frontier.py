"""Exact single-star opportunities on the frontier of the rebuilt third ring."""

from collections import Counter
from itertools import combinations
import json
from pathlib import Path

from long_straight_19_refit import rebuild, cover, ball, grow, separation, sub, norm2, Q
from long_straight_diamond import identify
from check import scale, rat, dot, cross


UPDATES = {
    70: [
        [69, [70,52,44,78], [[1004,2051,525], [337,2689,911]], 1, 7],
        [70, [69,52,71], [[1372,1592,1382], [1168,2286,692], [225,2188,1011]], -1, 6],
        [71, [66,52,70], [[1387,1613,1964], [794,2382,2203], [1050,1451,2462]], 1, 6],
    ],
    78: [
        [69, [70,52,44,78], [[802,1484,374], [320,799,920]], 1, 12],
        [78, [69,44,77], [[196,2954,-207], [916,2677,429], [706,2132,-383]], -1, 8],
    ],
}


def mirror(points, links, r, k):
    if not k:
        return points
    p = list(points)
    neighbors = {i for t, row in links.items() for j, a in enumerate(row)
                 if k in (t, a, row[j-1]) for i in (t, a, row[j-1]) if i != k}
    assert neighbors == ({52,69,71} if k == 70 else {44,69,77})
    o, a, b = [p[i] for i in sorted(neighbors)]
    n = cross(sub(a, o), sub(b, o))
    d = dot(n, sub(p[k], o))
    assert d.lo > 0 or d.hi < 0
    p[k] = sub(p[k], scale(n, rat(2)*d*norm2(n).inv()))
    assert separation(p, links, r) == (128, 8128, 9096, 58)
    return p


def witnesses(k):
    data = json.loads(Path(__file__).with_suffix(".json").read_text())
    assert len(data) == len({w[0] for w in data}) == 51
    return {w[0]: w for w in data + UPDATES.get(k, [])}


def singles(points, links, r, k):
    missing = ball(links, 5, 3) - set(links)
    assert len(missing) == 52
    data = witnesses(k)
    assert set(data) == (missing if k else missing - {69})
    costs = Counter()
    count = pairs = tests = 0
    for t, row, guides, s, cost in data.values():
        p, h = list(points), dict(links)
        grow(p, h, t, row, guides, s, 1000)
        _, ids = identify(h)
        assert set(ids) == set(range(len(p))) and len(set(ids.values())) == len(p)
        v = [sub(p[i], p[t]) for i in h[t]]
        d = [norm2(sub(v[i], v[j])) for i, j in combinations(range(7), 2)
             if j-i not in (1, 6)]
        assert sum(k.lo > Q for k in d) == cost
        assert sum(k.hi < Q for k in d) == 14-cost
        costs[cost] += 1
        f, n, m, _ = separation(p, h, r, first_new=97)
        assert f == 128 + 8-len(row) and n == f*(f-1)//2 - 8128
        count += f-128
        pairs += n
        tests += m
    print("reflection, single additions, faces, pairs, partitions", k, len(data), count, pairs, tests)
    print("costs", sorted(costs.items()))


def together(points, links, r):
    p = mirror(points, links, r, 70)
    h = dict(links)
    data = witnesses(70)
    selected = [9, 14, 15, 17, 38, 39, 54, 58, 59, 61, 63, 66, 68,
                72, 78, 79, 81, 83, 89, 90, 92, 95]
    for t in selected:
        _, row, guides, s, _ = data[t]
        grow(p, h, t, row, guides, s, 1000)
    _, ids = identify(h)
    assert set(ids) == set(range(len(p))) and len(set(ids.values())) == len(p)
    counts = separation(p, h, r)
    assert (len(p), len(h), *counts) == (171, 55, 224, 24976, 26661, 58)
    print("joint vertices, centers, faces, pairs, partitions, rescaled", len(p), len(h), *counts)


def verify():
    points, links, r = cover(rebuild, pieces=8)
    for k in (0, 70, 78):
        singles(mirror(points, links, r, k), links, r, k)
    together(points, links, r)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    verify()
