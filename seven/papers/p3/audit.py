"""A finite integer audit for the disk, each connecting strip and the combined surface."""

from pathlib import Path
import json
from band import band, identify, lifted, location
from walks import lower_bound
from partial import chords, long_chords
import seal
from collections import Counter
from itertools import combinations
from geometry import sub, cross, inverse, topology, certify_pairs, G

if not __debug__:
    raise RuntimeError("Do not disable assertions")


def dot(a, b):
    return sum(x * y for x, y in zip(a, b, strict=True))


home = Path(__file__).resolve().parent
H = 10**140
B = 10**12


def load(name):
    return json.loads((home / (name + ".json")).read_text())


def edges(F):
    return sorted({tuple(sorted(e)) for t in F for e in combinations(t, 2)})


def strip(n, anchors, L):
    a, b, c, d = anchors
    left = [a] + list(range(n, n + L, 2)) + [d]
    right = [b] + list(range(n + 1, n + L, 2)) + [c]
    return [
        (right[i], left[i], left[i + 1]) if j == 0 else (right[i], left[i + 1], right[i + 1])
        for i in range(len(left) - 1)
        for j in range(2)
    ]


def anchored(X, es, start):
    # Jacobian of the half squared edge lengths, in new variables only. Scale H.
    out = []
    for i, j in es:
        r = [0] * (3 * (len(X) - start))
        for a, b in ((i, j), (j, i)):
            if a >= start:
                r[(a - start) * 3 : (a - start) * 3 + 3] = sub(X[a], X[b])
        out.append(r)
    return out


def original(X, T):
    K = []
    A = [[] for _ in X]
    for j, i in edges(T):
        A[i].append(j)
    for i, js in enumerate(A):
        if not i:
            K.append(0)
            continue
        assert 1 <= len(js) <= 3
        R = [sub(X[i], X[j]) for j in js]
        D, h = inverse(R)
        assert h and all(
            dot(r, d) == (h if a == b else 0) for a, r in enumerate(R) for b, d in enumerate(D)
        )
        v = [H + sum(map(abs, r)) * K[j] for r, j in zip(R, js)]
        K.append(max(-(-sum(y * abs(d[k]) for d, y in zip(D, v)) // abs(h)) for k in range(3)))
    print("Disk right inverse bound", max(K))
    assert max(K) < 10**14


def teststrip(X, F, n, D):
    es = [e for e in edges(F) if e[1] >= n]
    J = anchored(X, es, n)
    assert len(D) == 3 * (len(X) - n) and len(J) == len(es) == 2 * (len(X) - n) + 3
    assert all(len(d) == len(es) and all(type(a) == int for a in d) for d in D)
    q = max(sum(map(abs, d)) for d in D)
    assert q < 10**6 * B
    cols = list(zip(*D))
    worst = max(
        sum(abs(dot(r, c) - H * B * (i == j)) for j, c in enumerate(cols)) for i, r in enumerate(J)
    )
    assert 2 * worst < H * B
    return (q + B - 1) // B


def surface(n, T, fringe=False):
    links = [{} for _ in range(n)]
    rim = {}
    for t in T:
        assert len(t) == len(set(t)) == 3 and 0 <= min(t) <= max(t) < n
        for h, i in enumerate(t):
            j, k = t[h - 2], t[h - 1]
            assert j not in links[i]
            links[i][j] = k
    fans = []
    for i, L in enumerate(links):
        assert L and len(set(L.values())) == len(L)
        first = set(L) - set(L.values())
        assert len(first) <= 1
        p = [next(iter(first)) if first else min(L)]
        for _ in L:
            p.append(L[p[-1]])
        assert len(set(p[:-1])) == len(L)
        if first:
            assert len(L) <= (6 if fringe else 5) and p[-1] not in L
            rim[i] = p[0]
        else:
            assert len(L) == 7 and p[-1] == p[0]
        fans.append(p)
    assert set(rim) == set(rim.values())
    if not fringe:
        assert all(len(links[i]) + len(links[j]) < 10 for i, j in rim.items())
    unseen = set(rim)
    rims = []
    while unseen:
        i = min(unseen)
        start = i
        p = []
        while i in unseen:
            unseen.remove(i)
            p.append(i)
            i = rim[i]
        assert i == start and len(p) >= 6
        rims.append(p)
    return fans, rim, rims


def paths(n, T):
    adj = [set() for _ in range(n)]
    for i, j in edges(T):
        adj[i].add(j)
        adj[j].add(i)
    q = [0]
    P = {0: [0]}
    for i in q:
        for j in sorted(adj[i]):
            if j not in P:
                P[j] = P[i] + [j]
                q.append(j)
    assert len(P) == n
    return P


def loops(z):
    n = 1294
    P = paths(n, z["T"][:1725])
    routes = []
    for b in z["strips"]:
        a, _, _, d = b["anchors"]
        l = b["L"]
        routes.append(P[a] + list(range(n, n + l, 2)) + P[d][::-1])
        n += l
    return routes


def geometric_exclusions(z):
    """Recompute the field-independent obstructions against the original disk."""
    disk_fans = surface(1294, z["T"][:1725])[0]
    counts, ids = seal.check(z, disk_fans, original=True, metric=True)
    assert counts == {(1, True): 20, (1, False): 24, (2, True): 1}
    return ids


def replay(name="before"):
    z = load(name)
    old = load("outer")
    n, T = topology(old)
    assert n == 1294 and len(T) == 1725 and old["Q"] == z["Q"] == H
    X = z["X"]
    V = z["V"]
    assert len(X) == len(V) and all(
        len(p) == 3 and all(type(v) == int and abs(v) < 100 * H for v in p) for p in X + V
    )
    assert X[:n] == old["X"] and V[:n] == old["V"]
    original(X[:n], T)
    fans, rim, rs = surface(n, T)
    assert len(rs) == 1
    P = paths(n, T)
    assert [sum(len(p) == k + 1 for p in P.values()) for k in range(7)] == [
        1,
        7,
        21,
        56,
        147,
        385,
        677,
    ]
    assert sum(f[0] == f[-1] for f in fans) == 433
    basefans = fans
    long_chords(fans, X, H)
    assert len(edges(T)) == 3018 and Counter(len(fans[i]) - 1 for i in range(232, 617)) == {
        2: 7,
        3: 45,
        4: 88,
        5: 44,
        7: 201,
    }
    used = set()
    bounds = []
    for s in z["strips"]:
        a, b, c, d = s["anchors"]
        L = s["L"]
        assert len({a, b, c, d} - used) == 4 and L >= 4 and not L % 2
        assert rim[a] == b and rim[c] == d
        used.update([a, b, c, d])
        F = strip(n, s["anchors"], L)
        T.extend(F)
        bounds.append(teststrip(X[: n + L], F, n, s["D"]))
        n += L
    core = n
    corefaces = len(T)
    fans, rim, rs = surface(n, T)
    assert min(map(len, rs)) == 9 and len(rs) == 12 and len(edges(T)) == 4241
    n1, F = band(n, T, rim)
    surface(n1, F)
    extra = list(map(tuple, z["T"][len(T) :]))
    assert len(extra) == z["leafcount"]
    m = identify(n, F, extra)
    levels = [0] * n
    for a, b, i in extra:
        assert min(a, b) < 617 and a < i and b < i and i == len(levels)
        levels.append(1 + max(levels[a], levels[b]))

    print("Added rim faces", len(extra), "longest dependency chain", max(levels))
    T.extend(extra)
    n += len(extra)
    assert T == list(map(tuple, z["T"])) and n == len(X)
    patch = lifted(F)
    loc = location(patch, T, m)
    present = {k for k in loc if k >= 0}
    assert len(present) == sum(k >= 0 for k in loc)
    assert set(range(847)) <= present
    print(
        "Through ring six",
        len(present),
        "of 2240. Sixth band",
        len(present) - 847,
        "of 1393. Strip contributions",
        sum(k >= 847 for k in loc[1725:corefaces]),
    )
    assert all(k >= 847 for k in loc[corefaces:])
    assert max(levels) <= 6
    E = edges(T)
    chi = n - len(E) + len(T)
    R = len(z["strips"])
    assert chi == 1 - R
    print(
        "Strips",
        R,
        "by face count",
        dict(Counter(s["L"] + 2 for s in z["strips"])),
        "max rounded inverse norm",
        max(bounds),
    )
    fans, rim, rs = surface(n, T, True)
    genus, rem = divmod(2 - len(rs) - chi, 2)
    assert not rem and genus >= 0
    assert (R, n, len(E), len(T), genus, len(rs), len(present)) == (
        69,
        1975,
        4587,
        2544,
        29,
        12,
        1909,
    )
    assert (core, corefaces, len(extra), n - len(rim)) == (1802, 2371, 173, 433)
    chords(fans, X, F, m, H)
    assert Counter(len(fans[i]) - 1 for i in range(232, 617)) == {
        2: 7,
        3: 9,
        4: 44,
        5: 55,
        6: 69,
        7: 201,
    }
    print(
        "Vertices, edges, faces",
        n,
        len(E),
        len(T),
        "genus",
        genus,
        "rim lengths",
        sorted(map(len, rs)),
    )
    W = paths(n, T)
    assert min(len(W[i]) - 1 for i in rim) == 5
    assert all(W[i] == p for i, p in P.items() if len(p) <= 6)
    assert sum(min(len(W[i]) - 1 for i in f) < 5 for f in T) == 847
    print("Complete stars", n - len(rim), "largest complete centered radius", 5)
    routes = loops(z)
    es = set(E)
    assert all(tuple(sorted(p)) in es for r in routes for p in zip(r, r[1:]))
    print("Circuit lengths", dict(sorted(Counter(len(r) - 1 for r in routes).items())))
    lower_bound(z, 1411, 1000)
    err = tan = 0
    for i, j in E:
        u = sub(X[i], X[j])
        err = max(err, abs(dot(u, u) - H * H))
        tan = max(tan, abs(dot(u, sub(V[i], V[j]))))
    assert max(err, tan) * 10**110 < H * H
    lo = pos = 10**7 * H**3
    for i, f in enumerate(fans):

        def side(a, b):
            return dot(cross(sub(X[a], X[i]), sub(X[b], X[i])), V[i])

        pos = min(pos, *(side(a, b) for a, b in zip(f, f[1:])))
        lo = min(lo, *(abs(side(a, b)) for a, b in combinations(sorted(set(f)), 2)))
        signs = [side(f[0], b) > 0 for b in f[1:] if b != f[0]]
        assert signs == sorted(signs, reverse=True)
    print(
        "Minimum corner and absolute fan determinant in trillionths",
        pos * 10**12 // H**3,
        lo * 10**12 // H**3,
    )
    assert min(pos, lo) * 10**15 > H**3
    assert sorted(next(i for i in f if i not in (0, 1)) for f in T if {0, 1} <= set(f)) == [2, 7]
    h = 2 * dot(sub(X[2], X[7]), sub(V[2], V[7]))
    assert 5775 * H**2 < 10**9 * h < 5776 * H**2
    certify_pairs([[x * G // H for x in p] for p in X], T)
    print("Geometric test on 44 five-face sites and site 616. A False row is inconclusive.")
    geometric_exclusions(z)
    print("Original disk with the transverse field")
    assert seal.check(z, basefans, original=True)[0] == {(1, True): 44, (2, True): 88}
    print("Refitting terminal tips of the new frame")
    assert seal.check(z, fans)[0] == {(1, True): 56, (2, True): 13}
    print("PASS. All integer checks for", name)


if __name__ == "__main__":
    import sys

    replay(*sys.argv[1:])
