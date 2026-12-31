"""Independent metric tests for four consecutive faces of a unit star."""

from collections import defaultdict, Counter
from itertools import combinations
from long_straight_refits import endpoint, realize, changes, req
from long_straight_limits import order, fans
from long_straight_restore import faces
from long_rim import Q, I, rat, sub, dot


def shortcuts(path):
    a, b, _, d, e = path
    return (a, d), (b, d), (b, e)


def margin(p, path):
    """Minimum coordinate radius at which at least one chord can reach one."""
    costs = []
    for i, j in shortcuts(path):
        x = sub(p[i], p[j])
        r = sum((I(max(t.lo, -t.hi, 0), max(t.hi, -t.lo)) for t in x), rat(0))
        norm = dot(x, x)
        if norm.lo > Q:
            return None
        assert norm.hi < Q
        costs.append(((r * r + rat(3) * (rat(1) - norm)).root() - r) * rat(1, 6))
    return I(min(a.lo for a in costs), min(a.hi for a in costs))


def link(ext, v):
    neighbors = defaultdict(set)
    for f in ext:
        if (v, 0) in f:
            assert all(m == 0 for t, m in f)
            a, b = [t for t, m in f if t != v]
            neighbors[a].add(b)
            neighbors[b].add(a)
    assert len(neighbors) == 7 and all(len(w) == 2 for w in neighbors.values())
    path = [min(neighbors)]
    while len(path) < 7:
        path.append(min(neighbors[path[-1]] - set(path)))
    assert path[0] in neighbors[path[-1]]
    return path


def census(n):
    p, ext, full, _ = realize(changes(endpoint(n)))
    hist = Counter()
    tight = set()
    degrees = Counter()
    for v in full:
        path = link(ext, v)
        for i in range(7):
            assert margin(p, (path * 2)[i : i + 5]) is None
        marks = []
        for j in range(7):
            w = sub(p[path[j - 1]], p[path[(j + 1) % 7]])
            distance = dot(w, w)
            assert distance.hi < Q or distance.lo > Q
            if distance.lo > Q:
                marks.append(j)
        assert any(b - a in (1, 3, 4, 6) for a, b in combinations(marks, 2))
        degrees[len(marks)] += 1
        length = 0
        for i, j in combinations(range(7), 2):
            if (j - i) % 7 in (1, 6):
                continue
            w = sub(p[path[i]], p[path[j]])
            length += dot(w, w).lo > Q
        assert length >= 6
        hist[length] += 1
        if length == 6:
            tight.add(v)
    blocked = {}
    eligible = 0
    universe = {frozenset(f) for f in faces}
    for v in set(req[11]) - full:
        k = order.index(v)
        left, right, *private = fans[v]
        path = [order[k - 1], left, *private, right, order[k + 1]][-5:]
        assert all(
            frozenset([(v, 0), (a, 0), (b, 0)]) in universe
            for a, b in zip(path, path[1:])
        )
        assert p[path[2]] is None
        if any(p[t] is None for t in path[:2] + path[3:]):
            continue
        eligible += 1
        r = margin(p, path)
        if r is not None:
            blocked[v] = r.lo * 10**8 // Q
    print(len(full), "centers", 7 * len(full), "windows", hist)
    print("marked degrees", degrees)
    print("testable", eligible, "blocked", blocked)
    if n == 6:
        assert tight == {9428, 9431, 15195, 15219, 15230}
    return eligible, blocked


def run():
    common = {15253: 966635, 15268: 9197202, 15167: 4572581}
    assert census(5) == (44, common | {15214: 6697427})
    assert census(6) == (43, common)


if __name__ == "__main__":
    run()
