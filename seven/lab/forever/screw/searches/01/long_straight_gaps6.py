"""Exact compatibility of all 147 one-vertex gaps of the bridge patch."""

from collections import Counter
from itertools import combinations
import json
from pathlib import Path

from long_straight_385 import complete, repair, start, edges, separated
from long_straight_gates import valid, terms, volume
from check import Q, add, cross, norm2, rat, scale, sub


def third(t, a, b, sign):
    """The three unit spheres centered at t,a,b, with |t-a|=|t-b|=1."""
    assert sign in (-1, 1)
    u, v = sub(a, t), sub(b, t)
    d = norm2(sub(a, b))
    assert 0 < d.lo and d.hi < 3*Q
    z = (rat(4)-d).inv()
    r = cross(u, sub(b, a))
    assert norm2(r).lo > 0
    h = rat(sign)*((rat(3)-d)*z*norm2(r).inv()).root()
    return add(t, add(scale(add(u, v), z), scale(r, h)))


def collision(p, old, old_edges, new, case):
    valid(case, old+new, old_edges | edges([tuple(sorted(t)) for t in new]))
    signed = [volume(*(p[j] for j in key))*rat(s) for key, s in terms(*case)]
    assert all(all(x.lo > 0 for x in g) or all(x.hi < 0 for x in g)
               for g in (signed[:2], signed[2:]))


def disjoint(p, u, v):
    common = sorted(set(u) & set(v))
    for m in range(1 << len(common)):
        drop = {j for i, j in enumerate(common) if m >> i & 1}
        a, b = set(u)-drop, set(v)-(set(common)-drop)
        assert separated([sub(p[i], p[j]) for i in a for j in b]), (u, v, m)


def structure(f):
    counts = Counter(i for tri in f[:847] for i in tri)
    tips = {i: [] for i in range(232, 617)}
    for a, b, v in f[847:1232]:
        tips[a].append(v)
        tips[b].append(v)
    assert all(len(v) == 2 for v in tips.values())
    return {i: (4-counts[i], *v) for i, v in tips.items()}


def classify(p, f):
    assert len(p) == 1002 and len(f) == 1232
    data = json.loads(Path(__file__).with_suffix(".json").read_text())
    links = structure(f)
    todo = {i for i, (n, _, _) in links.items() if n == 1}
    assert len(todo) == 147
    es = edges([tuple(sorted(t)) for t in f])
    w = list(p)
    hits = {}
    rejected = long = 0
    for t, row in data["sites"]:
        todo.remove(t)
        _, a, b = links[t]
        if not row:
            assert norm2(sub(p[a], p[b])).lo > 3*Q
            long += 1
            continue
        assert len(row) == 2
        for sign, case in zip((1, -1), row):
            k = len(w)
            new = [(t, a, k), (t, b, k)]
            w.append(third(p[t], p[a], p[b], sign))
            if case:
                assert 1002 in case
                collision(w, f, es, new, [k if j == 1002 else j for j in case])
                w.pop()
                rejected += 1
                continue
            for u in new:
                for v in f:
                    disjoint(w, u, v)
            disjoint(w, *new)
            hits[t, sign] = new
    assert not todo and (long, rejected, len(hits)) == (14, 184, 82)
    counts = Counter(i for i, s in hits)
    assert Counter(counts.values()) == {1: 36, 2: 23}

    conflicts = {(tuple(i), tuple(j)): c for i, j, c in data["conflicts"]}
    expected = {((253, 1), (277, -1)), ((260, -1), (373, -1)),
                ((280, 1), (281, -1)), ((288, -1), (294, 1)),
                ((288, -1), (294, -1)), ((316, 1), (317, 1))}
    assert set(conflicts) == expected
    for t in {253, 260, 277, 280, 288}:
        assert counts[t] == 1
    for t in {281, 294, 316, 317, 373}:
        assert counts[t] == 2
    checked = 0
    for i, j in combinations(hits, 2):
        if i[0] == j[0]:
            continue
        checked += 1
        if (i, j) in conflicts:
            collision(w, [], set(), hits[i]+hits[j], conflicts.pop((i, j)))
        else:
            for u in hits[i]:
                for v in hits[j]:
                    disjoint(w, u, v)
    assert not conflicts and checked == 3298
    print("too far, rejected, accepted, site pairs with signs", long, rejected, len(hits), checked)
    return hits


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    classify(*complete(*repair(*start())))
