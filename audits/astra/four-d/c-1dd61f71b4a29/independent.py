"""An abstract disk built by rings and two different comparison graphs."""

from collections import Counter, defaultdict, deque
from itertools import combinations, permutations
from fractions import Fraction
import runpy

D = runpy.run_path("check_fcc.py")
F = D["F"]


def shift(v, i, j):
    return (v[0], v[1] + i, v[2] + j)


def name(t):
    a = min(t)
    return tuple(sorted(shift(v, -a[1], -a[2]) for v in t))


H = {}
for t in F:
    for i, v in enumerate(t):
        b, c = t[i - 2], t[i - 1]
        H[(v[0], shift(b, -v[1], -v[2]))] = shift(c, -v[1], -v[2])


def third(u, v):
    return shift(H[(u[0], shift(v, -u[1], -u[2]))], u[1], u[2])


def special(t):
    return name(t) == name(D["SPECIAL"])


def side(a, b):
    return frozenset((a, b))


def cross(a, b, c, door):
    if door and door != side(a, b):
        return c, (door ^ side(a, b))
    d, e = third(a, b), third(b, a)
    assert c in (d, e) and d != e
    w = d if c == e else e
    return w, side(a, b) if special((a, b, w)) else None


# Test the generators of all dual null loops, including every exit-side state.

states = 0
for t in F:
    for a, b, c in permutations(t):
        for door in [side(x, y) for x, y in combinations(t, 2)] if special(t) else [None]:
            d, op = cross(a, b, c, door)
            assert cross(a, b, d, op) == (c, door)
            x, y, s = b, c, door
            for _ in range(7):
                z, s = cross(a, y, x, s)
                x, y = y, z
            assert (x, y, s) == (b, c, door)
            states += 1
print("dual backtracks and seven-step circuits", states)


def mesh(R):
    rim = list(range(1, 8))
    T = [(0, i, rim[i % 7]) for i in rim]
    n = 8
    for _ in range(1, R):
        deg = Counter(v for t in T for v in t)
        bridge = list(range(n, n + len(rim)))
        n += len(rim)
        new = []
        for j, u in enumerate(rim):
            v = rim[(j + 1) % len(rim)]
            T.append((v, u, bridge[j]))
            fan = [bridge[j - 1]] + list(range(n, n + 4 - deg[u])) + [bridge[j]]
            n += 4 - deg[u]
            T.extend((u, a, b) for a, b in zip(fan, fan[1:]))
            new += fan[1:]
        rim = new
    deg = Counter(v for t in T for v in t)
    assert all(deg[v] in (2, 3) if v in set(rim) else deg[v] == 7 for v in range(n))
    return T, n


def fold(T, o):
    a = (o, 0, 0)
    b = next(b for (u, b) in H if u == o)
    c = third(a, b)
    image = {0: a, 1: b, 2: c}
    doors = {0: side(a, b) if special([a, b, c]) else None}
    across = {
        (x, y): (f, z)
        for f, t in enumerate(T)
        for i, z in enumerate(t)
        for x, y in [(t[i - 2], t[i - 1])]
    }
    assert len(across) == 3 * len(T)
    q = deque([0])
    pairs = defaultdict(dict)
    while q:
        f = q.popleft()
        t = T[f]
        for i, z in enumerate(t):
            x, y = t[i - 2], t[i - 1]
            if (y, x) not in across:
                continue
            g, u = across[y, x]
            A, B = image[x], image[y]
            d, e = cross(A, B, image[z], doors[f])
            assert image.setdefault(u, d) == d
            pairs[f][side(A, B)] = g
            if g not in doors:
                q.append(g)
                doors[g] = e
            else:
                assert doors[g] == e
    assert len(doors) == len(T)
    return image, pairs


def stricter(
    over,
    K,
    coords,
    pairs,
):
    from pysat.solvers import Solver

    solver = Solver(name="g4")
    rank = {}

    def lit(a, b):
        assert a != b
        return rank.setdefault(tuple(sorted((a, b))), len(rank) + 1) * (1 if a < b else -1)

    for x in K:
        for y in K[x]:
            solver.add_clause([-lit(*x), lit(*y)])
    for base, ids in over.items():
        for i, j, k in combinations(ids, 3):
            q = [lit(i, j), lit(j, k), lit(k, i)]
            solver.add_clause(q)
            solver.add_clause([-e for e in q])

        for p, q in combinations(base, 2):
            e = side(p, q)
            folded = [
                (i, M[e])
                for i in ids
                for M in [pairs[i]]
                if e in M and i < M[e] and coords[M[e]].keys() == base
            ]
            for (a, b), (c, d) in combinations(folded, 2):
                for x, y in [(a, b), (b, a)]:
                    for u, v in [(c, d), (d, c)]:
                        solver.add_clause([-lit(x, u), -lit(u, y), -lit(y, v)])
                        solver.add_clause([-lit(u, x), -lit(x, v), -lit(v, y)])
    assert solver.solve()
    model = set(solver.get_model())
    solver.delete()
    # Recheck the resulting permutations directly, without using any clauses.
    position = {}
    for base, ids in over.items():
        for a in ids:
            position[a] = sum(lit(b, a) in model for b in ids if b != a)
        assert sorted(position[a] for a in ids) == list(range(len(ids)))
        for a, b in combinations(ids, 2):
            assert (lit(a, b) in model) == (position[a] < position[b])
    through = wedges = unlinked = nested = 0
    for base, ids in over.items():
        for p, q in combinations(base, 2):
            e = side(p, q)
            straight = [i for i in ids if e in pairs[i] and coords[pairs[i][e]].keys() != base]
            bends = [
                (i, pairs[i][e])
                for i in ids
                if e in pairs[i] and i < pairs[i][e] and coords[pairs[i][e]].keys() == base
            ]
            for i, j in combinations(straight, 2):
                u, v = pairs[i][e], pairs[j][e]
                assert coords[u].keys() == coords[v].keys()
                assert (position[i] < position[j]) == (position[u] < position[v])
                through += 1
            for a, b in bends:
                lo, hi = sorted((position[a], position[b]))
                for i in straight:
                    assert not lo < position[i] < hi
                    wedges += 1
            for (a, b), (c, d) in combinations(bends, 2):
                lo, hi = sorted((position[a], position[b]))
                assert (lo < position[c] < hi) == (lo < position[d] < hi)
                nested += lo < position[c] < hi or min(position[c], position[d]) < lo < max(
                    position[c], position[d]
                )
                unlinked += 1
    print(
        "verified total orders, through, fold vs through, fold pairs",
        len(over),
        through,
        wedges,
        unlinked,
    )
    if len(coords) == 2240:
        assert nested > 0


def inequality_graph(T, o):
    image, pairs = fold(T, o)
    over = defaultdict(list)
    coords = []
    for f, t in enumerate(T):
        coords.append({image[v]: v for v in t})
        over[frozenset(coords[-1])].append(f)
    # Signed comparison in both orientations. A conflict is a path to the reverse.
    J = defaultdict(set)
    K = defaultdict(set)

    def tie(G, x, y):
        if x[0] == x[1] or y[0] == y[1]:
            return
        for a, b in [(x, y), (x[::-1], y[::-1])]:
            G[a].add(b)
            G[b].add(a)

    for base, ids in over.items():
        for f, g in combinations(ids, 2):
            verts = [(coords[f][v], coords[g][v]) for v in base if coords[f][v] != coords[g][v]]
            for v, w in combinations(verts, 2):
                tie(J, v, w)
            for e in pairs[f].keys() & pairs[g].keys():
                a, b = pairs[f][e], pairs[g][e]
                fa = coords[a].keys() == base
                fb = coords[b].keys() == base
                if not fa and not fb:
                    tie(K, (f, g), (a, b))
                if fa and not fb:
                    tie(K, (f, g), (a, g))
                if fb and not fa:
                    tie(K, (f, g), (f, b))
    stricter(over, K, coords, pairs)
    return max(map(len, over.values())), J, K


def witness(G):
    seen = set()
    for v in sorted(G):
        if v in seen:
            continue
        q = deque([v])
        seen.add(v)
        prev = {v: None}
        while q:
            w = q.popleft()
            for x in sorted(G[w]):
                if x not in seen:
                    prev[x] = w
                    seen.add(x)
                    q.append(x)
        if v[::-1] in prev:
            path = []
            u = v[::-1]
            while u is not None:
                path.append(u)
                u = prev[u]
            return path[::-1]
    return []


for r in (3, 4, 5, 6):
    T, n = mesh(r)
    for o in (0, 1):
        height, J, K = inequality_graph(T, o)
        w, z = witness(J), witness(K)
        print(
            "rings",
            r,
            "center",
            o,
            "vertices",
            n,
            "max layers",
            height,
            "inconsistent corner model",
            bool(w),
            "inconsistent through/fold model",
            bool(z),
        )
        if w:
            print("corner reversal", w)
        if z:
            print("face reversal", z)
        assert bool(w) == (r == 6)
# Exact nested-fold countertest, tan(theta/2) = t, lengths normalized by altitude.
for i in [2, 6, 12]:
    d = Fraction(1, 10**i)

    def C(t):
        return (1 - t * t) / (1 + t * t)

    def S(t):
        return 2 * t / (1 + t * t)

    assert all(C(t) ** 2 + S(t) ** 2 == 1 for t in (d, 2 * d))
    assert 0 < d < C(2 * d) and 0 < S(d) / C(d) < S(2 * d) / C(2 * d)
print("nested unit folds, offsets and angles tending to zero, pass")
