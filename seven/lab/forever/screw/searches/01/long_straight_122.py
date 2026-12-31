"""Refit a partial fifth ring, including two stars on one common bridge."""

from collections import Counter
from itertools import combinations
import json
from pathlib import Path

from long_straight_53 import choose, edges, norm2, separated, sub, Q
from long_straight_audit5 import direct, topology
from long_straight_double import add_fans, controls


def read(name):
    return json.loads(Path(__file__).with_name("long_straight_"+name+".json").read_text())


def extend(p, f, groups, digits=11):
    q, g = list(p), list(f)
    active = set()
    targets = set()
    for centers, steps in groups:
        old = len(q)
        for t in centers:
            assert t not in targets and t < 232
            targets.add(t)
            a, b = [face[-1] for face in f[315:462] if t in face]
            n = 6 - sum(t in face for face in g)
            assert n in (1, 2)
            i = len(q)
            g.append((t, a, i))
            if n == 2:
                g.append((t, i, i+1))
            g.append((t, b, i+n-1))
            q.extend([None]*n)
        e = edges(g)
        changed = {i for i, _, _ in steps}
        assert len(changed) == len(steps) and changed <= set(range(len(q)))
        assert set(range(old, len(q))) <= changed
        active.update(changed)
        done = set(range(len(q))) - changed
        for i, anchors, guide in steps:
            assert i not in done and len(anchors) == len(set(anchors)) in (2, 3)
            assert set(anchors) == {j for j in done if tuple(sorted((i, j))) in e}
            new = choose([q[j] for j in anchors], guide, 10**digits)
            if i < old:
                assert norm2(sub(new, q[i])).lo > 0
            q[i] = new
            done.add(i)
    for i, j in edges(g):
        d = norm2(sub(q[i], q[j]))
        assert d.lo <= Q <= d.hi
    tests = pairs = 0
    for u, v in combinations(g, 2):
        if active.isdisjoint(u+v):
            continue
        pairs += 1
        common = sorted(set(u) & set(v))
        for mask in range(1 << len(common)):
            drop = {z for j, z in enumerate(common) if mask >> j & 1}
            left, right = set(u)-drop, set(v)-(set(common)-drop)
            assert separated([sub(q[i], q[j]) for i in left for j in right]), (u, v)
            tests += 1
    counts = Counter(i for face in g for i in face)
    assert all(counts[t] == 7 for t in targets)
    print("vertices, edges, faces, stars, pairs, partitions",
          len(q), len(edges(g)), len(g), sum(d == 7 for d in counts.values()), pairs, tests)
    print("old changes, new stars", len([i for i in active if i < len(p)]), sorted(targets))
    print("missing centers", sorted(i for i in range(232) if counts[i] != 7))
    return q, g


def samples():
    groups = read("122")
    assert min(i for _, steps in groups for i, _, _ in steps) >= 232
    for p, f in controls(20):
        q, g = add_fans(p, f, read("double"))
        w, h = extend(q, g, groups)
        assert (len(w), len(edges(h)), len(h)) == (570, 1344, 775)
        assert sum(n == 7 for n in Counter(i for face in h for i in face).values()) == 207
        yield w, h


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    for i, (w, h) in enumerate(samples()):
        if not i:
            topology(w, h, (570, 775))
            direct(w, h, 299925)
