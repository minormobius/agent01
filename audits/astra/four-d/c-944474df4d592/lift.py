"""Recreate the infinite strip first, without selecting offsets by a residue rule."""

from collections import Counter, defaultdict
from itertools import combinations, permutations

# A parent entry k is at i, (k,d) at i+d. Each row is one path in the earlier boundary.
paths = [
    [0, (0, 2)],
    [(1, -2), 0, 1],
    [1, 2],
    [(1, -2), 2],
    [(3, -2), (1, -2), 4],
    [2, 4],
    [6, 2, 3],
    [3, 7],
    [(3, -2), 5],
    [(8, -2), (3, -2), 9],
    [4, 5],
    [5, 9],
    [12, 5, 11],
    [4, 6],
    [11, 4, 14],
    [6, 7],
    [6, 14],
    [17, 6, 16],
    [7, 16],
    [19, 7, 8],
]


def key(simplex):
    left = min(i for _, i in simplex)
    return tuple(sorted((k, i - left) for k, i in simplex))


def complex_check(T):
    first = ((0, 0), (0, 1), (0, 2))
    triples = [first]
    used = Counter(key(e) for e in combinations(first, 2))
    # Verify that each old path is present once, then attach the whole family.
    for k, path in enumerate(paths, 1):
        old = [x if isinstance(x, tuple) else (x, 0) for x in path]
        assert all(a < k for a, _ in old) and len(old) == len(set(old))
        for a, b in zip(old, old[1:]):
            assert used[key((a, b))] == 1
            f = (a, b, (k, 0))
            used.update(key(e) for e in combinations(f, 2))
            triples.append(f)
    assert len(triples) == len(set(map(key, triples))) == 29
    assert set(used.values()) == {1, 2}
    # Translate each of the three corners to place zero in turn. No finite box.
    links = [defaultdict(set) for _ in range(21)]
    for f in triples:
        for a, b, c in permutations(f):
            k, i = a
            p = (b[0], b[1] - i)
            q = (c[0], c[1] - i)
            assert q not in links[k][p]
            links[k][p].add(q)
    layer = [0]
    distances = {0: 0}
    for k in layer:
        for j, _ in links[k]:
            if j not in distances:
                distances[j] = distances[k] + 1
                layer.append(j)
    assert [distances[k] for k in range(21)] == [0] + [1] * 2 + [2] * 5 + [3] * 13
    counts = Counter()
    for k, g in enumerate(links):
        reached = set()
        stack = [min(g)]
        while stack:
            a = stack.pop()
            if a not in reached:
                reached.add(a)
                stack.extend(g[a])
        assert reached == g.keys()
        degrees = sorted(map(len, g.values()))
        length = sum(degrees) // 2
        if distances[k] < 3:
            assert degrees == [2] * 7
        else:
            assert degrees == [1, 1] + [2] * (length - 1) and length <= 3
        counts[length] += 1

    labels = set()
    offsets = defaultdict(set)
    arrows = []
    for f in triples:
        if f != first:
            assert all(abs(a[1] - b[1]) in (0, 2) for a, b in combinations(f, 2))
        for shift in range(3):
            face = [3 * k + (j + shift) % 3 for k, j in f]
            labels.add(tuple(sorted(face)))
            if f != first:
                for i, j in permutations(range(3), 2):
                    offsets[face[i], face[j]].add(f[j][1] - f[i][1])
    assert labels == set(tuple(sorted(f)) for f in T) and len(labels) == len(T) == 85
    assert T[0] == [0, 1, 2] and all(len(set(t)) == 3 for t in T)
    for a, b, c in T:
        arrows += [(a, b), (b, c), (c, a)]
    assert len(arrows) == len(set(arrows))
    edges = sorted({tuple(sorted(e)) for e in arrows})
    assert len(edges) == 147 and len(offsets) == 294
    assert all(len(s) == 1 for s in offsets.values())
    for a, b in edges:
        (d,) = offsets[a, b]
        assert (a + d - b) % 3 == 0 and abs(d) in (0, 2)
        if a // 3 == b // 3:
            assert b < 3 and abs(d) == 2
    for a in range(3, 63):
        before = [b for b, c in edges if c == a]
        assert len(before) == len(paths[a // 3 - 1])
        assert all(b // 3 < a // 3 for b in before)
    print(
        "types by layer",
        list(Counter(distances.values()).values()),
        "faces per shift",
        len(triples),
    )
    print("link length -> types", sorted(counts.items()))
    print("quotient labels/edges/faces", len(links) * 3, len(edges), len(labels))
    print(
        "directed outer offsets", sorted(Counter(next(iter(s)) for s in offsets.values()).items())
    )
    return edges
