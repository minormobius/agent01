"""Finite layer comparisons on the folded FCC disk. See fcc_order.md.

python3 -BS fcc_order.py [--paths]    (standard library, assertions required)
"""
import sys
from collections import Counter, defaultdict, deque
from itertools import combinations, permutations
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[4]))
from disk import disk

if not __debug__:
    raise RuntimeError("Run without -O")

# Thread 04, stack/accordion/check_fcc.py, ae47d2e4. Coordinates in units 1/sqrt(2).
X = [(0, 0, 0), (2, 0, 0), (1, -1, 0), (1, 0, -1), (2, 1, -1), (3, 0, -1)]
L = [(1, 1, -2), (2, -1, -1)]
F = [((1, 0, 0), (2, 0, 0), (3, 0, 0)), ((0, 0, 0), (1, 0, -1), (5, 0, -1)), ((2, 0, 0), (3, -1, 1), (5, -1, 0)), ((1, 0, 0), (3, 0, 0), (4, 0, 0)),
     ((0, 0, 0), (3, -1, 0), (2, 0, -1)), ((2, 0, 0), (5, -1, 0), (4, -1, 0)), ((0, 0, 0), (2, 0, -1), (1, 0, -1)), ((0, 0, 0), (4, -1, 0), (3, -1, 0)),
     ((0, 0, 0), (2, 0, 0), (4, -1, 0)), ((0, 0, 0), (3, 0, 0), (2, 0, 0)), ((0, 0, 0), (5, 0, -1), (3, 0, 0)), ((1, 0, 0), (4, 0, 0), (5, 0, 0))]

SPECIAL = F[-1]


def pos(v):
    i, p, q = v
    return tuple(x + p*a + q*b for x, a, b in zip(X[i], *L))


def minus(a, b):
    return tuple(x-y for x, y in zip(a, b))


def d2(a, b):
    return sum(x*x for x in minus(pos(a), pos(b)))


def translate(v, base, sign=1):
    return v[0], v[1] + sign*base[1], v[2] + sign*base[2]


def edge(a, b):
    return frozenset((a, b))


# Build the oriented cell table. Check projection along (1,1,1).
table = {}
for t in F:
    a, b, c = map(pos, t)
    x, y, z = minus(b, a)
    u, v, w = minus(c, a)
    shadow = y*w-z*v + z*u-x*w + x*v-y*u
    assert shadow in (-1, -3)
    if t == SPECIAL:
        assert shadow == -3
    for i, a in enumerate(t):
        b, c = t[i-2], t[i-1]
        k = a[0], translate(b, a, -1)
        assert d2(a, b) == 2 and k not in table
        table[k] = translate(c, a, -1), t == SPECIAL
assert Counter(i for i, _ in table) == dict(enumerate([7, 5, 7, 7, 5, 5]))


def other(a, b):
    c, special = table[a[0], translate(b, a, -1)]
    return translate(c, a), special


def step(a, b, c, exit_edge):
    e = edge(a, b)
    if exit_edge and e != exit_edge:
        return c, e ^ exit_edge  # same triangle, remaining side is the new exit
    left, right = other(a, b), other(b, a)
    if c == right[0]:
        left, right = right, left
    assert left == (c, bool(exit_edge)) and c != right[0]
    if left[1] or right[1]:
        assert d2(c, right[0]) == 4
    return right[0], e if right[1] else None


def check_seeds():
    # Around a chosen center all ordered initial flags occur up to reflection.
    flags = defaultdict(set)
    for t in F:
        for a, b, c in permutations(t):
            for e in ([edge(*p) for p in combinations(t, 2)] if t == SPECIAL else [None]):
                b0, c0 = translate(b, a, -1), translate(c, a, -1)
                e0 = e and frozenset(translate(x, a, -1) for x in e)
                flags[a[0]].add((b0, c0, e0))
                d, f = step(a, b, c, e)
                assert step(a, b, d, f) == (c, e)
    for o in range(6):
        a = (o, 0, 0)
        b = next(b for i, b in table if i == o)
        c, special = other(a, b)
        assert not special
        state = b, c, None
        orbit = set()
        for _ in range(7):
            x, y, e = state
            orbit.update((state, (y, x, e)))
            z, f = step(a, y, x, e)
            state = y, z, f
        assert state == (b, c, None) and orbit == flags[o] and len(orbit) == 14
        yield a, b, c


def label(T, seed):
    assert T[0] == (0, 1, 2)
    across = {(t[k-2], t[k-1]): (i, z)
              for i, t in enumerate(T) for k, z in enumerate(t)}
    assert len(across) == 3*len(T)
    at, exits = dict(enumerate(seed)), {0: None}
    nbr = [dict() for _ in T]
    queue = deque([0])
    while queue:
        i = queue.popleft()
        for k, z in enumerate(T[i]):
            x, y = T[i][k-2], T[i][k-1]
            if (y, x) not in across:
                continue
            j, w = across[y, x]
            a, b = at[x], at[y]
            d, e = step(a, b, at[z], exits[i])
            assert at.setdefault(w, d) == d
            nbr[i][edge(a, b)] = j
            if j not in exits:
                queue.append(j)
            assert exits.setdefault(j, e) == e
    assert len(exits) == len(T)
    image = [frozenset(at[v] for v in t) for t in T]
    return at, exits, nbr, image


def windows(exits, nbr):
    # Start from both possible fold directions. Require each exit to be present.
    groups = defaultdict(list)
    for i in range(len(nbr)):
        if not exits[i]:
            continue
        for e, j in nbr[i].items():
            if e == exits[i]:
                continue
            run = [i, j]
            while len(run) < 6:
                k = run[-1]
                following = [n for f, n in nbr[k].items()
                             if f != exits[k] and n != run[-2]]
                if not following:
                    break
                assert len(following) == 1
                run.append(following[0])
            if len(run) == 6 and all(exits[k] in nbr[k] for k in run):
                groups[tuple(exits[k] for k in run)].append(tuple(run))
    return groups


def vertices(T, run):
    return {v for i in run for v in T[i]}


def contradiction(graph):
    seen = set()
    for start in graph:
        if start in seen:
            continue
        queue, prev = [start], {start: None}
        for a in queue:
            for b in graph[a]:
                if b not in prev:
                    prev[b] = a
                    queue.append(b)
        seen.update(queue)
        target = start[::-1]
        if target in prev:
            path = [target]
            while path[-1] != start:
                path.append(prev[path[-1]])
            return path[::-1]
    return []


def search(T, exits, nbr, image):
    graph = defaultdict(dict)

    def tie(a, b, reason):
        if a == b:
            return
        for s, t in ((a, b), (a[::-1], b[::-1])):
            graph[s][t] = graph[t][s] = reason

    crossings = defaultdict(list)
    for i, adj in enumerate(nbr):
        for e, j in adj.items():
            if image[i] != image[j]:
                crossings[image[i], e].append((i, j))
    for group in crossings.values():
        for (i, a), (j, b) in combinations(group, 2):
            assert image[a] == image[b] and a != b
            tie((i, j), (a, b), None)
    assert not contradiction(graph)  # control

    for group in windows(exits, nbr).values():
        for p, q in combinations(group, 2):
            if vertices(T, p) & vertices(T, q):
                continue
            reason = p, q
            for i in range(6):
                for j in range(max(0, i-2), min(6, i+3)):
                    tie((p[0], q[0]), (p[i], q[j]), reason)
    path = contradiction(graph)
    return path, [graph[s][t] for s, t in zip(path, path[1:])]



def replay(T, at, image, path, reasons):
    """Check each witness from the face list and vertex labels alone."""
    assert path[-1] == path[0][::-1] and len(reasons) == len(path)-1
    incident = defaultdict(list)
    for i, t in enumerate(T):
        for x, y in combinations(t, 2):
            incident[edge(x, y)].append(i)

    def shared(i, j):
        e = frozenset(T[i]) & frozenset(T[j])
        assert len(e) == 2 and image[i] != image[j]
        return frozenset(at[v] for v in e)

    def strip(run):
        assert len(run) == 6
        faces = [set(T[i]) for i in run]
        v = [next(iter(a-b)) for a, b in zip(faces, faces[1:])]
        v.append(next(iter(faces[3] & faces[4] & faces[5])))
        v.append(next(iter((faces[4] & faces[5])-faces[3])))
        v.append(next(iter(faces[5]-faces[4])))
        assert len(set(v)) == 8
        labels = [at[x] for x in v]
        assert labels[:5] == labels[3:] and len(set(labels)) == 3
        assert len({sum(pos(a)) for a in labels}) == 1  # horizontal
        for k, i in enumerate(run):
            assert set(v[k:k+3]) == faces[k]
            x, y = v[k], v[k+2]
            flap, = set(incident[edge(x, y)]) - {i}
            w, = set(T[flap]) - {x, y}
            assert d2(at[w], at[v[k+1]]) == 4
        return labels

    for i, j in path:
        assert i != j and image[i] == image[j]
    for a, b, why in zip(path, path[1:], reasons):
        if why is None:
            assert shared(a[0], b[0]) == shared(a[1], b[1])
        else:
            p, q = why
            assert not (vertices(T, p) & vertices(T, q))
            assert strip(p) == strip(q)
            if a[0] in q:
                p, q = q, p
            for x, y in (a, b):
                assert abs(p.index(x)-q.index(y)) <= 2


if __name__ == "__main__":
    for radius in (6, 7):
        n, T, _ = disk(radius)
        print(f"R{radius}  {n} vertices  {len(T)} faces")
        for o, seed in enumerate(check_seeds()):
            at, exits, nbr, image = label(T, seed)
            assert len(at) == n
            path, reasons = search(T, exits, nbr, image)
            assert bool(path) == (radius == 7)
            if path:
                replay(T, at, image, path, reasons)
                through = reasons.count(None)
                print(o, path[0], through, "through +", len(reasons)-through, "strip")
                if "--paths" in sys.argv:
                    for a, b, why in zip(path, path[1:], reasons):
                        print(" ", a, b, why or "through")
            else:
                print(o, "no reversal")
