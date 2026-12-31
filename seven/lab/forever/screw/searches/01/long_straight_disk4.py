"""An exact fourth disk centered at 5, plus its singular limit."""

import json
from itertools import combinations
from pathlib import Path

from long_straight_frontier import rebuild, ball, mirror, rat, Q, sub, norm2
from long_straight_control import disk
from check import choose, separate


def faces(h):
    return sorted({tuple(sorted((t, j, row[i-1]))) for t, row in h.items()
                   for i, j in enumerate(row)})


def edges(f):
    return {e for tri in f for e in combinations(tri, 2)}


def identify(h, depth=4):
    # Identify the rooted disk independently, starting with the seven
    # neighbors of 5 in their given order.
    g = disk(depth)
    labels = {5: 0, **{j: i+1 for i, j in enumerate(h[5])}}
    for layer in range(1, depth):
        for t in sorted(ball(h, 5, layer) - ball(h, 5, layer-1)):
            candidates = []
            for d in (-1, 1):
                for r in range(7):
                    m = {w: g[labels[t]][(r+d*j) % 7] for j, w in enumerate(h[t])}
                    if all(labels.get(i, z) == z for i, z in m.items()):
                        candidates.append(m)
            assert len(candidates) == 1
            labels.update(candidates[0])
    assert set(h) == ball(h, 5, depth-1)
    assert len(set(labels.values())) == len(labels)
    return labels


def build(k):
    p, h, r = rebuild(k)
    p = mirror(p, h, r, 70)
    data = json.loads(Path(__file__).with_suffix(".json").read_text())
    old = edges(faces(h))
    h.update(data["links"])
    assert len(h) == 85 and all(len(set(row)) == len(row) == 7 for row in h.values())
    ids = identify(h)
    assert set(ids) == set(ids.values()) == set(range(232))
    f = faces(h)
    assert len(f) == 315 and len(edges(f)) == 546
    assert old == {e for e in edges(f) if max(e) < 97}
    p.extend([None]*135)
    constructed = set(old)
    for j, row, guide in data["steps"]:
        assert p[j] is None and len(set(row)) == len(row) in (2, 3)
        assert all(p[i] is not None for i in row)
        p[j] = choose([p[i] for i in row], guide, 10**7)
        for i in row:
            constructed.add(tuple(sorted((i, j))))
    assert all(p) and constructed == edges(f)
    for i, j in constructed:
        d = norm2(sub(p[i], p[j]))
        assert d.lo <= Q <= d.hi and (d.hi-d.lo)*10**30 < Q
    return p, h, r


def grid_check(p, h):
    # At a positive parameter use a direct test without any rescaling.
    grid = [tuple(x.grid() for x in v) for v in p]
    n = m = 0
    for f, g in combinations(faces(h), 2):
        common = sorted(set(f) & set(g))
        n += 1
        for mask in range(1 << len(common)):
            drop = {v for i, v in enumerate(common) if mask >> i & 1}
            assert separate([grid[v] for v in set(f) - drop],
                            [grid[v] for v in set(g) - (set(common)-drop)]), (f, g)
            m += 1
    return n, m


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    p, h, _ = build(rat(1, 10**6))
    counts = grid_check(p, h)
    print("vertices, stars, faces, pairs, partitions", len(p), len(h), len(faces(h)), *counts)
    assert counts == (49455, 51898)
