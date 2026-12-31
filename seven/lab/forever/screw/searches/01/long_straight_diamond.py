"""Exact low-chord patch with a flat interior edge."""

from itertools import combinations

from long_straight_signed import Q, star, test_star, norm2, fold_sign, sub, dot, rat
from long_straight_control import disk
from check import G, add, choose, scale, separate


def seed():
    p = star([(-1, 0, 0), (4, 7, 1), (-4, 2, 6), (0, 2, 3)], 1)
    assert all(q[2].lo > 0 for q in p[3:])
    assert all(3 * norm2(sub(p[i-1], p[i+1])).hi < Q for i in (0, 2))
    u = p[1]
    p.append((rat(0),) * 3)
    for q in p[3:7]:
        x, y, z = add(q, scale(u, rat(1) - rat(2) * dot(q, u)))
        p.append((x, y, -z))
    return p, {7: [0, 1, 2, 3, 4, 5, 6], 1: [0, 7, 2, 8, 9, 10, 11]}


def grow(p, links, t, chain, guides, sign, den=1):
    cycle = chain.copy()
    for g in guides:
        p.append(choose([p[t], p[cycle[-1]]], g, den))
        cycle.append(len(p)-1)
    p.append(choose([p[t], p[cycle[-1]], p[cycle[0]]], sign, 1))
    cycle.append(len(p)-1)
    assert len(cycle) == 7
    links[t] = cycle


def patch():
    p, links = seed()
    grow(p, links, 0, [11, 1, 7, 6], [(0, 5, -6), (-6, -8, -2)], -1)
    grow(p, links, 2, [8, 1, 7, 3], [(-6, 3, -8), (-5, -8, -4)], 1)
    grow(p, links, 3, [15, 2, 7, 4], [(-4, 2, 2), (-1, -7, 4)], -1)
    grow(p, links, 8, [17, 2, 1, 9], [(-5, -7, -3), (-3, 3, -6)], -1)
    grow(p, links, 6, [12, 0, 7, 5], [(8, 7, 0), (-8, -8, -1)], 1)
    grow(p, links, 11, [14, 0, 1, 10], [(1, -5, -6), (8, 7, -7)], 1)
    grow(p, links, 4, [18, 3, 7, 5], [(7, 4, -4), (6, -1, 0)], 1)
    return p, links


def verify(close, guide=(6, 1, 2)):
    p, links = patch()
    if close:
        grow(p, links, 5, [30, 4, 7, 6, 24], [guide], 1)
    result = audit(p, links, 11)
    if close:
        L, h = result[5]
        assert set(L) == {(i, j) for i, j in combinations(range(7), 2)
                           if j-i not in (1, 6)} - {(0, 3), (0, 4), (4, 6)}
        assert h == [1, -1, -1, 1, 1 if guide == (6, 1, 2) else -1, -1, -1]


def identify(links):
    g = disk(4)
    ids = {7: 0, 0: 1, 1: 2}
    for t, row in links.items():
        options = []
        for d in (-1, 1):
            for r in range(7):
                m = {w: g[ids[t]][(r + d*j) % 7] for j, w in enumerate(row)}
                if all(ids.get(w, i) == i for w, i in m.items()):
                    options.append(m)
        assert len(options) == 1
        ids.update(options[0])
    return g, ids


def audit(p, links, last, extra=None, size=None):
    counts = {3: 7, 4: 7, 5: last, **(extra or {})}
    close = 5 in links
    result = {}
    _, ids = identify(links)
    assert len(set(ids.values())) == len(ids) == len(p)
    if close:
        assert set(range(8)) <= {ids[t] for t in links}
    faces = set()
    for t, row in links.items():
        v = [sub(p[j], p[t]) for j in row]
        L = test_star(v)
        h = [fold_sign(v, i) for i in range(7)]
        result[t] = (L, h)
        print(t, L, h)
        assert len(L) == counts.get(t, 8)
        assert [i for i, s in enumerate(h) if not s] == ([1] if t in (7, 1) else [])
        for i, j in enumerate(row):
            faces.add(tuple(sorted((t, j, row[i-1]))))
    def rounded(a):
        k = ((a.lo + a.hi) * G + Q) // (2 * Q)
        assert (k - 1) * Q <= a.lo * G and a.hi * G <= (k + 1) * Q
        return k

    grid = [tuple(rounded(q) for q in v) for v in p]
    n = 0
    for f, g in combinations(sorted(faces), 2):
        common = sorted(set(f) & set(g))
        for mask in range(1 << len(common)):
            drop = {v for i, v in enumerate(common) if mask >> i & 1}
            assert separate([grid[v] for v in set(f) - drop],
                            [grid[v] for v in set(g) - (set(common) - drop)]), (f, g)
        n += 1
    print("vertices, faces, pairs", len(p), len(faces), n)
    if size is None:
        size = (35, 43, 903) if close else (33, 40, 780)
    assert (len(p), len(faces), n) == size
    return result


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    verify(False)
    verify(True)
    verify(True, (2, 0, 2))
