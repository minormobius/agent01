"""Maximize simultaneous one-triangle extensions of the fifth disk."""

from collections import Counter
from itertools import combinations
import json
from pathlib import Path

from long_straight_disk5 import reference, faces, edges
from long_straight_gates import blocked, valid, open_edge, separated
from check import choose, Q, I, add, cross, scale, sub, rat

NEXT = 617


def near(p, f, t, u, v, j):
    assert j and tuple(sorted((t, u, v))) in f
    z = rat(j, 10**10)
    b, c = sub(p[u], p[t]), sub(p[v], p[t])
    # Keep the tip minus v as a single expression even on a thin fold.
    y = add(scale(cross(b, c), rat(2)), scale(sub(b, scale(c, rat(2))), z))
    delta = scale(y, z*(rat(1)+z*z).inv())
    w = p + [add(p[v], delta)]
    n = 0
    new = {t, u, NEXT}
    for old in f:
        common = sorted(new.intersection(old))
        for m in range(1 << len(common)):
            drop = {i for k, i in enumerate(common) if m >> k & 1}
            left = new-drop
            right = set(old)-(set(common)-drop)
            assert separated([delta if i == NEXT and l == v else sub(w[i], w[l])
                              for i in left for l in right]), (t, u, old, m)
            n += 1
    return n, w[NEXT]


def inputs():
    data = json.loads(Path(__file__).with_suffix(".json").read_text())
    p, h = reference()
    e = 3*Q//10**6
    w = [[I(z.lo-e, z.hi+e) for z in v] for v in p]
    return data, w, faces(h)


def verify():
    data, p, f = inputs()
    uses = Counter(e for t in f for e in combinations(t, 2))
    rim = {e for e in uses if uses[e] == 1}
    assert len(rim) == 385 and set(uses.values()) == {1, 2}
    for edge, cs in data["blocked"]:
        t, u, v = edge
        rim.remove((t, u))
        assert tuple(sorted(edge)) in f
        pool = f + [(t, u, NEXT)]
        es = edges(pool)
        for c in cs:
            valid(c, pool, es)
        print("blocked, leaves, paired", t, u, *blocked(p, edge, cs, tip=NEXT))
    n = 0
    tips = []
    for t, u, v, j in data["charts"]:
        rim.remove((t, u))
        count, x = near(p, f, t, u, v, j)
        n += count
        tips.append((t, u, x))
    for t, u, g in data["open"]:
        rim.remove((t, u))
        n += open_edge(p, f, t, u, g, tip=NEXT)
        tips.append((t, u, choose([p[t], p[u]], g, 10**6)))
    assert len(tips) == 377
    assert not rim and len(data["blocked"]) == 8
    print("open, pairs, partitions", 377, 377*len(f), n)


    # Each boundary edge has its own distinct new vertex.
    q = p.copy()
    new = []
    pairs = tests = 0
    for t, u, x in tips:
        tri = (t, u, len(q))
        q.append(x)
        for other in new:
            pairs += 1
            common = sorted(set(tri) & set(other))
            for k in range(1 << len(common)):
                drop = {v for j, v in enumerate(common) if k >> j & 1}
                a, b = set(tri)-drop, set(other)-(set(common)-drop)
                assert separated([sub(q[i], q[j]) for i in a for j in b]), (tri, other, k)
                tests += 1
        new.append(tri)
    print("mutual pairs, partitions", pairs, tests)
    assert pairs == 70876
    return q, f + new


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    verify()
