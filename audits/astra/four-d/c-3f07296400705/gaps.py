"""Common reference meshes via difference polytopes. Integer positions in 1e-18."""

from itertools import product
from functools import lru_cache
import sys
from interval import R, load, mag, speed, minus, evaluate
from annuli import grids, faces
from geometry import separate


def pairs(tri, boxes, g):
    ranges = [
        [(min(boxes[i][j][0] for i in t), max(boxes[i][j][1] for i in t)) for j in range(3)]
        for t in tri
    ]
    order = sorted(range(len(tri)), key=lambda i: ranges[i][0][0])
    for h, i in enumerate(order):
        x, y, z = ranges[i]
        a = set(tri[i])
        for j in order[h + 1 :]:
            u, v, w = ranges[j]
            if x[1] + g < u[0]:
                break
            if y[1] + g < v[0] or v[1] + g < y[0] or z[1] + g < w[0] or w[1] + g < z[0]:
                continue
            b = set(tri[j])
            both = a & b
            for flags in product([0, 1], repeat=len(both)):
                s = {p for p, on in zip(sorted(both), flags) if on}
                yield (a - b) | s, b - s


def midpoint(p, k, m):
    return tuple(x // m**31 for x in evaluate(p, k, m))


def five(tri, C):
    g = 104 * R // 10000 + 4
    count = 0
    for k in range(-63, 64, 2):
        pts = [midpoint(p, k, 64) for p in C]
        for a, b in pairs(tri, [[(x, x) for x in p] for p in pts], g):
            assert separate([pts[i] for i in a], [pts[i] for i in b], g)
            count += 1
        if k % 16 == 15:
            print("through", k, "tests", count, flush=True)
    print("64 reference meshes >0.0104", count)


def six(tri, C, folder):
    g = R // 500
    v = list(map(speed, C))
    h = [2 * 10**13 + 2] * len(C)
    for k in range(2, 10):
        for i, p in enumerate(load(folder, k)):
            h[i] = max(h[i], 2 * 10**13 + 2 + mag(minus(p, C[i])))
    assert max(h) < 10**15
    box = [
        [(a[0] - e - sum(map(abs, a[1:])), a[0] + e + sum(map(abs, a[1:]))) for a in p]
        for p, e in zip(C, h)
    ]

    @lru_cache(None)
    def point(i, k, m):
        return midpoint(C[i], k, m)

    total = depth = 0
    for a, b in pairs(tri, box, g):
        intervals = [(0, 1)]
        while intervals:
            k, m = intervals.pop()
            depth = max(depth, m)
            total += 1
            gap = g + sum(max(h[i] + (v[i] + m - 1) // m for i in f) for f in (a, b))
            if not separate([point(i, k, m) for i in a], [point(i, k, m) for i in b], gap):
                assert m < 4096
                intervals.extend([(2 * k - 1, 2 * m), (2 * k + 1, 2 * m)])
    print("partial rim >0.002", total, depth, max(h))


if __name__ == "__main__":
    mode = "six" in sys.argv
    _, ids, _ = grids(mode)
    tri = [f for f in faces if set(f) <= ids]
    C = load(sys.argv[2], 1)
    if mode:
        six(tri, C, sys.argv[2])
    else:
        five(tri, C)
