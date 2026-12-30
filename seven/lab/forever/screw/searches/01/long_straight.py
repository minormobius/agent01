"""Exact replay for a translating ladder and its complete metric disks."""

from collections import Counter
import json
from pathlib import Path
from long_five import ball, clearance, shifted
from long_cubic import close
from check import rat, choose, add, sub, norm2

here = Path(__file__).resolve().parent
zero = rat(0)
half = rat(1, 2)
O = (zero, zero, zero)
P = (-half.root(), half, -half)
D = (zero, rat(1), zero)
V = (P[0], -half, -half)


def move(x, i):
    return x[0], x[1], x[2] + rat(i)


def tower(depth):
    """One side. The last rim edge goes to the next translate."""
    faces = [
        ((0, 0), (0, 1), (1, 1)),
        ((0, 0), (1, 1), (2, 0)),
        ((0, 0), (2, 0), (1, 0)),
    ]
    rim = [1, 2]
    rows = [[], [], []]
    levels = [0, 1, 1]
    for level in range(2, depth + 1):
        degree = Counter(t for f in faces for t, _ in f)
        apex = []
        for i, v in enumerate(rim):
            edge = [(v, 0), (rim[(i + 1) % len(rim)], int(i == len(rim) - 1))]
            apex.append(len(rows))
            faces.append((*edge, (len(rows), 0)))
            rows.append(edge)
        outer = []
        for i, v in enumerate(rim):
            a = (apex[i - 1], -int(i == 0))
            b = (apex[i], 0)
            assert degree[v] in (2, 3)
            for j in range(4 - degree[v]):
                private = len(rows)
                rows.append([(v, 0), a] + ([b] if j == 3 - degree[v] else []))
                faces.append(((v, 0), a, (private, 0)))
                a = (private, 0)
                outer.append(private)
            faces.append(((v, 0), a, b))
            outer.append(apex[i])
        levels.extend([level] * (len(rows) - len(levels)))
        rim = outer
    return rows, faces, levels, rim


def realize(data):
    rows, faces, levels, rim = tower(data["depth"])
    pts = [O, P, D]
    grid = data["grid"]
    assert type(grid) is int and grid > 0
    for row, q in zip(rows[3:], data["choices"], strict=True):
        pts.append(choose([move(pts[t], m) for t, m in row], q, grid))
    assert all(x[1].lo > 0 for x in pts[1:])
    # Mirror the outer half, then attach it to the other rail.
    n = len(pts)
    pts += [add(V, (x, -y, z)) for x, y, z in pts]
    faces += [tuple((t + n, m) for t, m in f) for f in faces]
    faces.extend([((0, 0), (n, 0), (n, 1)), ((0, 0), (n, 1), (0, 1))])
    for f in faces:
        p = [move(pts[t], m) for t, m in f]
        for i, u in enumerate(p):
            close(norm2(sub(u, p[i - 1])) - rat(1))
    return pts, faces, levels + levels, n


def canonical(edge):
    return tuple(sorted(shifted(edge, -min(i for t, i in edge))))


def topology(block, levels, n, h):
    assert len(set(map(canonical, block))) == len(block)
    links = [set() for _ in levels]
    edges = Counter()
    for f in block:
        for i, (t, k) in enumerate(f):
            e = tuple(sorted(shifted((f[i - 1], f[(i + 1) % 3]), -k)))
            links[t].add(e)
            edges[canonical(e)] += 1
    assert set(edges.values()) == {1, 2}
    assert len(levels) + len(block) == len(edges)
    for t, link in enumerate(links):
        deg = Counter(v for e in link for v in e)
        assert max(deg.values()) == 2
        component = {next(iter(deg))}
        while True:
            nxt = component | {v for e in link if component.intersection(e) for v in e}
            if nxt == component:
                break
            component = nxt
        assert component == set(deg)
        if levels[t] < h:
            assert len(link) == 7 and min(deg.values()) == 2
        else:
            assert len(link) in (2, 3) and list(deg.values()).count(1) == 2
    counts = [1, 7]
    while len(counts) <= h:
        counts.append(21 if len(counts) == 2 else 3 * counts[-1] - counts[-2])
    size = sum(counts)
    for root in (0, n):
        relabel = [tuple(((t + root) % (2 * n), j) for t, j in f) for f in block]
        assert ball(relabel, h) == (
            counts,
            3 * size - 3 - counts[-1],
            2 * size - 2 - counts[-1],
        )
    print("orbits V E F", len(levels), len(edges), len(block))
    print(
        "both disk centers",
        counts,
        "vertices",
        size,
        "edges",
        3 * size - 3 - counts[-1],
        "faces",
        2 * size - 2 - counts[-1],
    )


def run(path):
    data = json.loads(path.read_text())
    pts, block, levels, n = realize(data)
    topology(block, levels, n, data["depth"])
    clearance(pts, block, move, rat(1), data["clearance_grid"])


if __name__ == "__main__":
    run(here / "long_straight4.json")
