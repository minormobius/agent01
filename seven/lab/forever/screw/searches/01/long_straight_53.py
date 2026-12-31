"""Six more stars on the same 147-bridge construction."""

from collections import Counter
from itertools import combinations
import json
from pathlib import Path

from long_straight_fix159 import initial, repair, positive, pad, edges, choose, Q, sub, norm2, separated
from long_straight_gates import valid, volume, terms
from check import rat


def last_three(p, f):
    # Label 432 is local to each branch. Only fourth-disk obstacles
    # are used. The current two incident bridges are fixed.
    cases = {
        27: ((95, 196, 27, 295, 432), (11, 29, 27, 295, 432)),
        29: ((296, 432, 2, 8, 17), (296, 432, 0, 13, 14)),
        170: ((54, 55, 170, 351, 432), (186, 187, 170, 352, 432)),
    }
    used = set()
    for t, tests in cases.items():
        a, b = [v[-1] for v in f[315:462] if t in v]
        assert used.isdisjoint((a, b))
        used.update((a, b))
        pool = f[:315] + [(t, a, 432), (t, b, 432)]
        for s, test in zip((1, -1), tests):
            w = p + [choose([p[t], p[a], p[b]], s, 1)]
            valid(test, pool, edges(pool))
            z = [volume(*(w[j] for j in key))*rat(parity) for key, parity in terms(*test)]
            assert all(all(x.lo > 0 for x in g) or all(x.hi < 0 for x in g)
                       for g in (z[:2], z[2:]))


def extend(p, f, centers, steps):
    # The bridge faces stay indexed by the boundary edge. All subsequent
    # new triangles join one bridge to the new private point at a site.
    g = list(f)
    for i, t in enumerate(centers, len(p)):
        a, b = [v[-1] for v in f[315:462] if t in v]
        assert sum(t in v for v in f) == 5
        g.extend([(t, a, i), (t, b, i)])
    q = p + [None]*len(centers)
    e = edges(g)
    active = {i for i, _, _ in steps}
    assert len(active) == len(steps)
    done = set(range(len(q))) - active
    assert not done - set(range(len(p)))
    for i, anchors, guide in steps:
        assert i not in done and len(anchors) == len(set(anchors)) in (2, 3)
        assert set(anchors) == {j for j in done if tuple(sorted((i, j))) in e}
        q[i] = choose([q[j] for j in anchors], guide, 10**10)
        done.add(i)
    assert all(q) and all(norm2(sub(q[i], p[i])).lo > 0 for i in active if i < len(p))
    for i, j in e:
        d = norm2(sub(q[i], q[j]))
        assert d.lo <= Q <= d.hi
    for t, n in Counter(i for face in g[:315] for i in face).items():
        if n == 3:
            a, b = [v[-1] for v in g[315:462] if t in v]
            d = norm2(sub(q[a], q[b]))
            assert d.lo > 0 and d.hi < 3*Q
    pairs = tests = 0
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
    print("vertices, edges, faces, checked pairs, partitions", len(q), len(e), len(g), pairs, tests)
    return q, g


def controls(digits=8):
    assert isinstance(digits, int) and 8 <= digits <= 80
    steps = json.loads(Path(__file__).with_suffix(".json").read_text())
    data, base, fans, q, sample, h, f = initial()
    for disk in (sample, pad(q, Q//10**digits)):
        w, g = positive(disk, f, base, fans)
        v, a = repair(w, g, data["nine"])
        z, b = extend(v, a, [203, 114, 184, 187, 35, 157], steps)
        assert (len(z), len(edges(b)), len(b)) == (432, 999, 568)
        counts = Counter(i for face in b for i in face)
        assert sum(n == 7 for n in counts.values()) == 138
        assert {i for i, n in counts.items() if n == 5} == {27, 29, 170}
        last_three(z, b)
        yield z, b


def verify():
    assert len(list(controls())) == 2


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    verify()
