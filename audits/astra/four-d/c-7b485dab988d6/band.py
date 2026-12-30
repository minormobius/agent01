"""Integer reconstruction of the band and based edge words by elementary collapses."""

from collections import Counter, deque
from fractions import Fraction as Q
from itertools import combinations, product
from math import log


def neg(t):
    return tuple(-x for x in t)


def plus(u, v):
    return tuple(a + b for a, b in zip(u, v, strict=True))


def distance(p, q):
    # Squared norm of twice the displacement in Z[phi], phi^2 = 1+phi.
    a = b = 0
    for (x, y), (u, v) in zip(p, q, strict=True):
        m, n = x - u, y - v
        a += m * m + n * n
        b += n * n + 2 * m * n
    return a, b


def band():
    dirs = [(1, 1, 1), (1, -1, -1), (-1, 1, -1), (-1, -1, 1)]
    assert len({plus(a, neg(b)) for a in dirs for b in dirs if a != b}) == 12
    shifts = [plus(dirs[0], neg(t)) for t in dirs[1:]]
    xyz = set()
    for k, triple in enumerate(sorted(product(range(16), repeat=3), key=max), 1):
        v = tuple(sum(a * t[j] for a, t in zip(triple, shifts, strict=True)) for j in range(3))
        assert v not in xyz and max(triple) ** 3 < k <= (max(triple) + 1) ** 3
        assert sum(v) % 4 == 0 and all(a % 2 == 0 for a in v)
        xyz.add(v)
    print(len(xyz), "distinct sparse base translations in successive shells")
    # A six-cycle with no repeated site and no chord.
    path = [(0, 0, 0)]
    for i in range(6):
        t = dirs[i % 3]
        path.append(plus(path[-1], neg(t) if i % 2 else t))
    assert path.pop() == path[0] and len(set(path)) == 6
    bonds = []
    for i in (0, 2, 4):
        for j in (1, 3, 5):
            d = plus(path[j], neg(path[i]))
            if d in dirs:
                bonds.append((i, j, d))
    assert len(bonds) == 6

    points = []
    for x, y in product((-1, 1), repeat=2):
        p = ((0, 0), (x, 0), (0, y))
        points.extend(p[i:] + p[:i] for i in range(3))
    antipode = [points.index(tuple(neg(v) for v in p)) for p in points]

    def mouth(i, t):
        # At its maximum, the support functional has both nonzero entries aligned.
        ids = [
            12 * i + j
            for j, p in enumerate(points)
            if all((u + v) * d >= 0 for (u, v), d in zip(p, t, strict=True))
        ]
        assert len(ids) == 3
        return tuple(ids)

    mouths = {mouth(i, t if i % 2 == 0 else neg(t)) for i in range(6) for t in dirs}
    assert len(mouths) == 24 and len(set().union(*mouths)) == 72
    edges = {
        (12 * i + a, 12 * i + b)
        for a, b in combinations(range(12), 2)
        if distance(points[a], points[b]) == (4, 0)
        for i in range(6)
    }
    assert len(edges) == 180
    for i, j, d in bonds:
        for x, y in product(mouth(i, d), mouth(j, neg(d))):
            if antipode[x % 12] != y % 12:
                edges.add(tuple(sorted((x, y))))
    faces = [
        tri
        for tri in combinations(range(72), 3)
        if tri not in mouths and all(e in edges for e in combinations(tri, 2))
    ]
    counts = Counter(e for tri in faces for e in combinations(tri, 2))
    assert set(counts) == edges and Counter(counts.values()) == {1: 36, 2: 180}
    assert len(faces) == 132
    assert 7 * 72 - 2 * len(edges) == 72
    print("12 distinct ordered direction differences, 6 sites, 216 edges, 132 faces, 72 exits")
    return sorted(edges), faces, mouths


def inverse(w):
    return tuple(-x for x in reversed(w))


def multiply(*words):
    out = []
    for w in words:
        for x in w:
            if out and out[-1] == -x:
                out.pop()
            else:
                out.append(x)
    return tuple(out)


def generators(edges, faces, mouths, root):
    adj = [[] for i in range(72)]
    for i, j in edges:
        adj[i].append(j)
        adj[j].append(i)
    queue = deque([root])
    dist = {root: 0}
    word = {}

    def record(i, j, w):
        assert (i, j) not in word
        word[i, j] = w
        word[j, i] = inverse(w)

    while queue:
        i = queue.popleft()
        for j in adj[i]:
            if j not in dist:
                dist[j] = dist[i] + 1
                record(i, j, ())
                queue.append(j)
    assert len(dist) == 72 and len(word) == 142
    # Collapse triangles along free sides without removing the vertex tree.
    open_faces = {t: set(combinations(t, 2)) for t in faces}
    counts = Counter(e for side in open_faces.values() for e in side)
    remove = []
    while open_faces:
        for t, side in open_faces.items():
            pivots = [e for e in side if e not in word and counts[e] == 1]
            if pivots:
                i, j = min(pivots)
                (k,) = set(t) - {i, j}
                remove.append((i, j, k))
                counts.subtract(side)
                del open_faces[t]
                break
        else:
            raise AssertionError("stalled collapse")
    pivots = {(i, j) for i, j, k in remove}
    basis = [e for e in edges if e not in pivots and e not in word]
    assert len(basis) == 13
    for index, (i, j) in enumerate(basis, 1):
        record(i, j, (index,))
    for i, j, k in reversed(remove):
        record(i, j, multiply(word[i, k], word[k, j]))
    assert len(word) == 432

    def cycle(t):
        a, b, c = t
        return multiply(word[a, b], word[b, c], word[c, a])

    assert all(not cycle(t) for t in faces)
    assert all(any(abelianize(cycle(t))) for t in mouths)
    nonzero = [dist[i] + 1 + dist[j] for (i, j), w in word.items() if w]
    stats = (max(nonzero), max(map(len, word.values())), len(nonzero), max(dist.values()))
    return stats, word


def abelianize(w):
    return tuple(w.count(g) - w.count(-g) for g in range(1, 14))


def growth():
    edges, faces, mouths = band()
    stats, root, word = min(
        (s, i, w) for i in range(72) for s, w in [generators(edges, faces, mouths, i)]
    )
    length, bound, nonzero, radius = stats
    print(
        f"vertex tree root {root}, L={length}, Lambda={bound}, nontrivial directed edges={nonzero}, tree radius={radius}"
    )
    print("all 72 trees reduce to rank 13 and detect 24 nonzero mouth classes")
    h = Q(223606, 100000)
    margin = (h - 1) * 72
    assert h * h < 5 and margin > Q(8899, 100)
    assert 1 + (Q(8899, 100) - 44) / 432 > Q(1104, 1000)
    growth = 1 + (margin - 44) / nonzero
    print(
        f"margin={margin}, improved growth factor before crossing > {growth} (~{float(growth):.8f})"
    )
    print(f"rate >= log(factor)/L ~ {log(growth) / length:.8f} per step")
    print(
        f"D >= log(factor)/(L log M + 2 Lambda log 2) ~ {log(growth) / ((16 * length + 2 * bound) * log(2)):.8f}"
    )
    shifts = Counter(map(abelianize, word.values()))
    zero = (0,) * 13
    assert zero in shifts
    ball = {zero}
    for j in range(3):
        nxt = set()
        out = 0
        for v in ball:
            for u, n in shifts.items():
                y = plus(v, u)
                nxt.add(y)
                if y not in ball:
                    out += n
        assert ball <= nxt and out <= nonzero * len(nxt - ball)
        deficit = margin * len(ball) - out
        print(
            f"abelian radius {j}, copies {len(ball)}, added {len(nxt - ball)}, internal exits {out}, deficit {deficit}"
        )
        ball = nxt


if __name__ == "__main__":
    growth()
