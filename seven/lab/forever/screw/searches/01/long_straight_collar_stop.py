"""No tip on edge 19-20 for the full collar family, including all tangencies."""

from collections import Counter
from long_straight_collar import ball, cover, I, Q, rat, sub
from long_straight_diamond import identify
from long_straight_slit import separation
from itertools import combinations
from check import add, choose, cross, dot, norm2, scale

TESTS = [
    (4, 32, 20, 19, 91), (2, 3, 20, 19, 91),
    (19, 91, 3, 4, 18), (19, 91, 4, 18, 32),
    (2, 17, 20, 19, 91), (20, 91, 18, 19, 73),
]


def collision(p, way, i, j, a, b, c):
    def det(*ids):
        v = [p[q] for q in ids]
        if 3 in ids and 91 in ids:
            v[ids.index(91)] = add(p[3], way)
        o, u, w, z = v
        return dot(cross(sub(u, o), sub(w, o)), sub(z, o))

    return (det(a, b, c, i), -det(a, b, c, j),
            det(i, j, a, b), det(i, j, b, c), det(i, j, c, a))


def same(*values):
    return all(z.lo > 0 for z in values) or all(z.hi < 0 for z in values)


def why(p, way):
    tests = [collision(p, way, *test) for test in TESTS]
    for j, (a, b, c, d, e) in enumerate(tests):
        if same(a, b) and same(c, d, e):
            return j
    # Edge 2-3 or 2-17 pierces the proposed triangle. If vertex 2
    # lies exactly on the plane, it is inside the triangle.
    a, b, c, d, e = tests[1]
    x, y, u, v, w = tests[4]
    if b.hi < 0 < y.lo and same(c, d, e) and same(u, v, w):
        return 6
    # The new edge meets one of two faces sharing 4-18.
    a, b, c, d, e = tests[2]
    x, y, u, v, w = tests[3]
    if same(a, b) and same(x, y) and max(c.hi, e.hi) < 0 < min(v.lo, w.lo):
        return 7
    return None


def verify():
    p, links, r = cover()
    graph, ids = identify(links)
    assert {19, 20} <= ball(links, 5, 3) - ball(links, 5, 2)
    opposite = set(graph[ids[19]]) & set(graph[ids[20]])
    assert len(opposite) == 2 and opposite & set(ids.values()) == {ids[3]}
    faces = {frozenset((t, j, row[i-1])) for t, row in links.items()
             for i, j in enumerate(row)}
    assert {f for f in faces if {19, 20} <= f} == {frozenset((3, 19, 20))}
    assert len(p) == 91
    p.append(None)
    for i, j, a, b, c in TESTS:
        assert any({i, j} <= f for f in faces | {frozenset((19, 20, 91))})
        assert frozenset((a, b, c)) in faces | {frozenset((19, 20, 91))}
        assert not {i, j} & {a, b, c}
    axis = sub(p[19], p[20])
    m = scale(add(p[19], p[20]), rat(1, 2))
    v = sub(p[3], m)
    n = cross(axis, v)
    hist = Counter()

    def go(s, rev, lo, hi, depth):
        t = I(lo, hi)
        q = t*t
        u = add(scale(v, rat(rev)*(rat(1)-q)), scale(n, rat(2*s)*t))
        p[91] = add(m, scale(u, (rat(1)+q).inv()))
        way = sub(scale(n, rat(s)), scale(v, t)) if rev == 1 else sub(p[91], p[3])
        i = why(p, way)
        if i is not None:
            hist[i] += 1
            return
        assert depth < 24
        mid = (lo+hi)//2
        go(s, rev, lo, mid, depth+1)
        go(s, rev, mid, hi, depth+1)

    for s in (-1, 1):
        for rev in (-1, 1):
            go(s, rev, 0, Q, 0)
    print("leaves", sum(hist.values()), sorted(hist.items()))
    assert [hist[i] for i in range(8)] == [23, 5, 4, 1, 3, 14, 2, 2]

    # Positive control with only 72 and 73 moved. The two-entry
    # row adds one face to the separation check, no complete star.
    assert {t for t, row in links.items() if set(row) & {72, 73}} == {18}
    assert links[18] == [19, 3, 4, 32, 71, 72, 73]
    p[72] = choose([p[18], p[71]], (-587, 1544, -767), 1000)
    p[73] = choose([p[18], p[72], p[19]], 1, 1)
    p[91] = choose([p[19], p[20]], (-839, 581, -277), 1000)
    counts = separation(p, links | {91: [19, 20]}, r)
    assert counts == (121, 7260, 8173, 58)
    v = [sub(p[j], p[18]) for j in links[18]]
    distances = [norm2(sub(v[i], v[j])) for i, j in combinations(range(7), 2)
                 if j-i not in (1, 6)]
    assert sum(d.lo > Q for d in distances) == 10
    assert sum(d.hi < Q for d in distances) == 4
    print("refit", *counts)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    verify()
