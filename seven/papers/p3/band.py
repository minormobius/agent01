from disk import disk
from collections import Counter


def band(n, T, rim):
    # Every d=5 joins the two adjacent edge tips. There are no adjacent fives.
    old = n
    rev = {j: i for i, j in rim.items()}
    count = Counter(i for f in T for i in f)
    tip = {}
    for i in sorted(rim):
        if count[i] != 5:
            tip[i] = n
            n += 1
    for i in rim:
        if count[i] == 5:
            tip[i] = tip[rev[i]]
    out = T + [(j, i, tip[i]) for i, j in rim.items()]
    for i in rim:
        if count[i] < 5:
            fresh = 4 - count[i]
            chain = [tip[rev[i]], *range(n, n + fresh), tip[i]]
            n += fresh
            out.extend((i, a, b) for a, b in zip(chain, chain[1:]))
    assert max(Counter(i for t in out for i in t if i >= old).values()) <= 4
    return n, out


def index(F):
    s = {}
    for i, j, k in F:
        for a, b, c in ((i, j, k), (j, k, i), (k, i, j)):
            assert (a, b) not in s
            s[a, b] = c
    return s


def identify(n, F, extra):
    side = index(F)
    mapto = list(range(n))
    used = set(mapto)
    for a, b, i in extra:
        assert i == len(mapto) and a < i and b < i
        tip = side[mapto[a], mapto[b]]
        assert tip not in used
        mapto.append(tip)
        used.add(tip)
    return mapto


def lifted(F):
    # Propagate the oriented edge 0,1 of the standard disk through radius six.
    n, D, r = disk(6)
    S = index(D)
    A = index(F)
    m = {0: 0, 1: 1}
    todo = [(0, 1), (1, 0)]
    seen = set()
    for i, j in todo:
        if (i, j) in seen or (i, j) not in S:
            continue
        seen.add((i, j))
        k = S[i, j]
        v = A[m[i], m[j]]
        assert m.setdefault(k, v) == v
        todo.extend([(k, j), (i, k)])
    assert len(m) == len(set(m.values())) == n == 1625
    assert all(A[m[i], m[j]] == m[k] for (i, j), k in S.items())
    return [tuple(m[v] for v in t) for t in D]


def orientation(f):
    return min(f, f[1:] + f[:1], f[2:] + f[:2])


def location(patch, T, mapto):
    lookup = {orientation(q): i for i, q in enumerate(patch)}
    return [lookup.get(orientation(tuple(mapto[j] for j in f)), -1) for f in T]
