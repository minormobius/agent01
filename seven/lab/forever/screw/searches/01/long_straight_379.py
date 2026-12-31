"""Reopen 609-610 and 504-505 together, retaining all 377 previous bridges."""

from itertools import combinations
import json
from pathlib import Path

from long_straight_gates6 import verify, edges, choose, separated, sub
from check import norm2


def repair(q, f):
    p, g = q.copy(), f.copy()
    rows = json.loads(Path(__file__).with_suffix(".json").read_text())
    assert [(i, j) for a, i, j, *_ in rows] == [(609, 610), (504, 505)]
    tips = {(t, u): v for t, u, v in f[847:]}
    steps = []
    for a, i, j, b, k, s, left, mid, first, last in rows:
        assert (i, j) not in tips and (i, j) in edges(f[:847])
        y = len(p)
        g.append((i, j, y))
        p.append(None)
        steps.extend([(i, [k, a], left), (j, [k, i, b], s), (y, [i, j], mid),
                      (tips[a, i], [i, a], first), (tips[b, j], [j, b], last)])
    active = {i for i, _, _ in steps}
    assert len(active) == 10 and {i for i in active if i < 617} == {609, 610, 504, 505}
    es = edges(g)
    assert (len(p), len(es), len(g)) == (996, 2221, 1226)
    fixed = set(range(len(p))) - active
    for t, anchors, guide in steps:
        assert set(anchors) == {j for j in fixed if tuple(sorted((t, j))) in es}
        p[t] = choose([p[x] for x in anchors], guide, 10**9)
        if t < 617:
            assert norm2(sub(p[t], q[t])).lo > 0
        fixed.add(t)
    pairs = tests = 0
    for u, v in combinations(g, 2):
        if active.isdisjoint(u+v):
            continue
        pairs += 1
        common = sorted(set(u) & set(v))
        for m in range(1 << len(common)):
            drop = {j for i, j in enumerate(common) if m >> i & 1}
            a, b = set(u)-drop, set(v)-(set(common)-drop)
            assert separated([sub(p[i], p[j]) for i in a for j in b]), (u, v, m)
            tests += 1
    print("bridges, affected pairs, partitions", len(g)-847, pairs, tests)
    assert (pairs, tests) == (14634, 14730)
    return p, g


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    repair(*verify())
