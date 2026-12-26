"""Circumradii and the second jet test with integer perturbation budgets."""

from itertools import combinations
from math import isqrt
from mesh import old, adj, core, rings, D, data, dot, sub

ring = set(rings[3]) & old
pairs = {i: adj[i] - old for i in ring}
single = {i for i, k in pairs.items() if len(k) == 1}
assert single == {33, 57}
assert len(ring) == 22 and len(ring & core) == 14 and not single & core
used = set()
for i, k in pairs.items():
    child = k & set(rings[4])
    assert child and child.isdisjoint(used)
    used.update(child)
    if i not in single:
        a, b = k
        assert a in adj[b]
    assert len(child) == 1 + (i in {52, 73})
table = data("radii")
assert table["neighbors"] == {str(i): sorted(k) for i, k in pairs.items()}
print("parents, pairs, single, distinct new", len(ring), len(ring - single), single, len(used))


def norm(v):
    return dot(v, v)


def det(x, y):
    return norm(x) * norm(y) - dot(x, y) ** 2


for name, n, budget in [("triple", 10, 120), ("four", 30, 700), ("nine", 200, 80)]:
    z = data(name)
    p = 2 if name == "triple" else 3
    m = D * n**p
    delta = (budget + 1) * m // 10**8
    knots = (-1, 0, 1) if p == 2 else (-3, -1, 1, 3)
    ratios = []
    for i in ring - (single if p == 2 else set()):
        pts = [
            [
                sum(t**j * n ** (p - j) * z[key][i][d] for j, key in enumerate("xvwu"[: p + 1]))
                for d in range(3)
            ]
            for t in knots
        ]
        for k, (a, b, c) in enumerate(combinations(pts, 3)):
            x, y = sub(a, b), sub(a, c)
            v = [norm(t) for t in [x, y, sub(c, b)]]
            area = det(x, y)
            assert (
                isqrt(10**12 * v[0] * v[1] * v[2] // (4 * m * m * area)) == table[name][str(i)][k]
            )
            # Use the two shortest sides at their common vertex for the area bound.
            shortest, h, t = sorted(map(isqrt, v))
            low, high = isqrt(area), isqrt(area) + 1
            err = 2 * delta * (shortest + h + 2 + 2 * delta)
            assert low > err and shortest > 2 * delta
            f = (4 if i in single else 3) * m * m
            lo = (shortest - 2 * delta) * (h - 2 * delta) * (t - 2 * delta)
            hi = (shortest + 1 + 2 * delta) * (h + 1 + 2 * delta) * (t + 1 + 2 * delta)
            a, b = lo**2, f * (high + err) ** 2
            if a <= b:
                assert i not in single
                a, b = f * (low - err) ** 2, hi**2
            assert a > b
            ratios.append((a - b) * 10**9 // b)
    print(name, len(ratios), "min relative separation floor x1e9", min(ratios))
for name in ["second", "secondB", "third"]:
    z = data(name)
    gaps = []
    for i in ring - (set() if name == "third" else single):
        v, w = z["v"][i], z["w"][i]
        err = norm(v) ** 3 - (4 if i in single else 3) * det(v, w) * D**2
        assert norm(v) > 0 and (i not in single or err > 0)
        gaps.append(abs(err) * 10**20 // D**6)
    assert min(gaps) >= 1
    print(name, len(gaps), "min polynomial mismatch floor x1e20", min(gaps))
