"""Complete two-point gaps simultaneously while preserving all 53 fans."""

from collections import Counter
from itertools import combinations
import json
from pathlib import Path

from long_straight_53 import controls, choose, sub, edges, separated


def add_fans(p, f, rows):
    w, g = list(p), list(f)
    old = Counter(i for face in f[:315] for i in face)
    todo = {i for i, d in old.items() if d == 2}
    assert len(todo) == 91
    tests = pairs = 0
    for t, guide, sign in rows:
        todo.remove(t)
        a, b = [face[-1] for face in f[315:462] if t in face]
        k = len(w)
        u = choose([w[t], w[a]], guide, 10**11)
        v = choose([w[t], w[b], u], sign, 1)
        w.extend((u, v))
        for x in ((t, a, k), (t, k, k+1), (t, b, k+1)):
            for y in g:
                pairs += 1
                common = sorted(set(x) & set(y))
                for mask in range(1 << len(common)):
                    drop = {z for i, z in enumerate(common) if mask >> i & 1}
                    left, right = set(x)-drop, set(y)-(set(common)-drop)
                    assert separated([sub(w[i], w[j]) for i in left for j in right]), (t, x, y)
                    tests += 1
            g.append(x)
    counts = Counter(i for face in g for i in face)
    assert {i for i, n in counts.items() if n == 4} == todo
    assert {i for i, n in counts.items() if n == 5} == {27, 29, 170}
    full = sum(n == 7 for n in counts.values())
    print("vertices, edges, faces, stars, pairs, partitions", len(w), len(edges(g)), len(g), full, pairs, tests)
    print("two-point gaps left", sorted(todo))
    assert (len(w), len(edges(g)), len(g), full) == (548, 1289, 742, 196)
    return w, g


def verify():
    steps = json.loads(Path(__file__).with_suffix(".json").read_text())
    for p, f in controls():
        add_fans(p, f, steps)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    verify()
