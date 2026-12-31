"""Close 193 sixth-ring stars at once and identify every face."""

from collections import Counter, defaultdict
from itertools import combinations
import json
from pathlib import Path

from long_straight_gaps6 import complete, repair, start, structure, third, disjoint
from long_straight_disk4 import identify, disk, edges, faces, choose
from long_straight_disk5 import reference
from check import Q, sub, norm2


def identify6(p, f):
    _, h = reference()
    names = identify(h, 5)
    target = set(faces(dict(enumerate(disk(6)[:617]))))
    assert len(target) == 2240
    third_points = defaultdict(set)
    for tri in target:
        for e in combinations(tri, 2):
            third_points[e].update(set(tri)-set(e))
    seen = set()
    for tri in f:
        fresh = set(tri) - names.keys()
        if fresh:
            i, = fresh
            e = tuple(sorted(names[j] for j in tri if j != i))
            k, = third_points[e] - set(names.values())
            names[i] = k
        image = tuple(sorted(names[j] for j in tri))
        assert image in target and image not in seen
        seen.add(image)
    assert set(names) == set(range(len(p))) and len(set(names.values())) == len(p)
    es = edges([tuple(sorted(t)) for t in f])
    for i, j in es:
        d = norm2(sub(p[i], p[j]))
        assert d.lo <= Q <= d.hi
    n = Counter(i for tri in f for i in tri)
    assert max(n.values()) == 7
    print("vertices, edges, faces, complete stars", len(p), len(es), len(f), sum(x == 7 for x in n.values()))
    print("missing vertices and faces", 1625-len(p), 2240-len(f))
    return n


def check_pairs(p, f, changed):
    # Axis separation is already a strict separation of the whole faces.
    # Only overlapping boxes need the finer partition tests.
    boxes = [[(min(p[j][a].lo for j in t), max(p[j][a].hi for j in t))
              for a in range(3)] for t in f]
    pairs = fine = 0
    touch = [not changed.isdisjoint(u) for u in f]
    for i, u in enumerate(f):
        if not touch[i]:
            continue
        for j, v in enumerate(f):
            if touch[j] and j <= i:
                continue
            pairs += 1
            if any(h < a or b < l for (l, h), (a, b) in zip(boxes[i], boxes[j])):
                continue
            disjoint(p, u, v)
            fine += 1
    print("affected pairs, overlapping boxes", pairs, fine)
    return pairs, fine


def place(p, f, rows):
    links = structure(f)
    q, g = list(p), list(f)
    for t, sign, guide in rows:
        n, a, b = links.pop(t)
        assert n == 1 + bool(guide)
        k = len(q)
        g.append((t, a, k))
        if guide:
            q.append(choose([q[t], q[a]], guide, 10**9))
            g.append((t, k, k+1))
            a = k
            k += 1
        q.append(third(q[t], q[a], q[b], sign))
        g.append((t, b, k))
    return q, g


def close(p, f):
    rows = json.loads(Path(__file__).with_suffix(".json").read_text())
    assert len(rows) == 193 and sum(bool(g) for _, _, g in rows) == 136
    q, g = place(p, f, rows)
    assert (len(q), len(g)) == (1331, 1754)
    counts = identify6(q, g)
    assert {i for i in counts if counts[i] == 7} == set(range(232)) | {t for t, _, _ in rows}
    check_pairs(q, g, set(range(1002, len(q))))
    return q, g


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    close(*complete(*repair(*start())))
