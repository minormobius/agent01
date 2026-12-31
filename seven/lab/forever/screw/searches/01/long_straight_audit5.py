"""Identify the whole partial fifth disk afresh and grid-check all pairs."""

from collections import defaultdict
from itertools import combinations
import json
from pathlib import Path

from long_straight_disk4 import build, disk, edges, faces, identify, norm2, Q, rat, separate, sub
from long_straight_double import add_fans, controls


def topology(p, f, size=(548, 742)):
    _, h, _ = build(rat(0))
    names = identify(h)
    target = set(faces(dict(enumerate(disk(5)[:232]))))
    third = defaultdict(set)
    for tri in target:
        for e in combinations(tri, 2):
            third[e].update(set(tri) - set(e))
    assert len(target) == 847
    seen = set()
    for tri in f:
        fresh = set(tri) - names.keys()
        if fresh:
            i, = fresh
            e = tuple(sorted(names[j] for j in tri if j != i))
            k, = third[e] - set(names.values())
            names[i] = k
        image = tuple(sorted(names[j] for j in tri))
        assert image in target and image not in seen
        seen.add(image)
    assert set(names) == set(range(len(p))) and len(set(names.values())) == len(p)
    print("identified vertices, faces, missing vertices, missing faces",
          len(names), len(seen), 617-len(names), len(target-seen))
    assert (len(names), len(seen)) == size


def direct(p, f, count=274911):
    for i, j in edges(f):
        z = norm2(sub(p[i], p[j]))
        assert z.lo <= Q <= z.hi and (z.hi-z.lo)*10**25 < Q
    grid = [tuple(x.grid() for x in v) for v in p]
    pairs = tests = 0
    for u, v in combinations(f, 2):
        common = sorted(set(u) & set(v))
        pairs += 1
        for mask in range(1 << len(common)):
            drop = {i for j, i in enumerate(common) if mask >> j & 1}
            left, right = set(u)-drop, set(v)-(set(common)-drop)
            assert separate([grid[i] for i in left], [grid[i] for i in right]), (u, v)
            tests += 1
    print("direct final pairs, partitions", pairs, tests)
    assert pairs == count


def verify():
    rows = json.loads(Path(__file__).with_name("long_straight_double.json").read_text())
    p, f = add_fans(*next(controls()), rows)
    topology(p, f)
    direct(p, f)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    verify()
