"""Check the refit after the baseline check with python3 -S audit.py before."""

from audit import geometric_exclusions, load, edges, sub, cross, dot, surface, paths, loops
from geometry import inverse, certify_pairs, G
from band import band, identify, lifted, orientation
from collections import Counter, defaultdict
from itertools import combinations
from math import isqrt
from walks import lower_bound
import retip

if not __debug__:
    raise RuntimeError("Assertions required")


def triangulation(old):
    # Give canonical disk vertices stable indices. Keep all previously assigned numbers.
    T = list(map(tuple, old["T"]))
    _, r, _ = surface(1802, T[:2371])
    _, A = band(1802, T[:2371], r)
    m = identify(1802, A, T[2371:])
    C = lifted(A)
    ids = {j: i for i, j in enumerate(m)}
    for f in C:
        for i in f:
            if i not in ids:
                ids[i] = len(ids)
    return [tuple(ids[i] for i in f) for f in C]


def peel(X, E, H):
    adj = [set() for _ in X]
    for i, j in E:
        adj[i].add(j)
        adj[j].add(i)
    order = []
    rem = set(range(len(X)))
    while rem:
        rr = sorted(i for i in rem if len(adj[i]) <= 3)
        assert rr
        for i in rr:
            order.append(i)
            rem.remove(i)
            for j in adj[i]:
                adj[j].remove(i)
    # adj[i] now holds precisely the predecessors of i in reverse removal order.
    K = {}
    count = Counter()
    for i in order[::-1]:
        js = sorted(adj[i])
        count[len(js)] += 1
        if not js:
            K[i] = 0
            continue
        rows = [sub(X[i], X[j]) for j in js]
        D, h = inverse(rows)
        assert h and all(
            dot(r, d) == (h if a == b else 0) for a, r in enumerate(rows) for b, d in enumerate(D)
        )
        b = [H + sum(map(abs, r)) * K[j] for r, j in zip(rows, js)]
        K[i] = max(-(-sum(q * abs(d[k]) for d, q in zip(D, b)) // abs(h)) for k in range(3))
    print("Predecessor counts", dict(count), "right inverse bound", max(K.values()))
    assert sum(i * v for i, v in count.items()) == len(E)
    return max(K.values())


def collapse(T):
    base = set(edges(T[:2371]))
    A = Counter(e for f in T for e in edges([f]))
    extra = set(T[2371:])
    assert len(extra) == len(T) - 2371
    while extra:
        for f in sorted(extra):
            e = next((e for e in edges([f]) if e not in base and A[e] == 1), None)
            if e is None:
                continue
            extra.remove(f)
            for j in edges([f]):
                A[j] -= 1
            del A[e]
            break
        else:
            raise AssertionError("No free side")
    rem = set(A) - base
    while rem:
        deg = Counter(i for e in A for i in e)
        good = (
            [e for e in rem if min(deg[v] for v in e if v >= 1802) < 2]
            if all(max(e) >= 1802 for e in rem)
            else []
        )
        assert good
        e = good[0]
        del A[e]
        rem.remove(e)
    assert set(A) == base
    print("Elementary collapse to the rank-69 core passed")


def cuts(old, T):
    # A cut between two interior rungs of each bridge.
    label = defaultdict(int)
    m = 1294
    for j, b in enumerate(old["strips"], 1):
        p = m + 2 * (b["L"] // 4 - 1)
        for a, c in [(p, p + 2), (p + 1, p + 2), (p + 1, p + 3)]:
            label[a, c] = j
            label[c, a] = -j
        m += b["L"]
    for a, b, c in T:
        word = [v for v in (label[a, b], label[b, c], label[c, a]) if v]
        assert not word or len(word) == 2 and sum(word) == 0
    for j, r in enumerate(loops(old), 1):
        assert [label[a, b] for a, b in zip(r, r[1:]) if label[a, b]] == [j]
    print("Transport around every face is trivial. Each of 69 loops crosses its own cut once.")


def span(X, H, i, j):
    y = sub(X[i], X[j])
    return isqrt(dot(y, y) * 10**16) // H


def check_surface(z, old):
    H = z["Q"]
    X = z["X"]
    V = z["V"]
    T = list(map(tuple, z["T"]))
    I = z["ids"]
    n = len(X)
    E = edges(T)
    assert (
        H == 10**220
        and len(V) == n == len(I)
        and I == sorted(set(I))
        and I[:1975] == list(range(1975))
    )
    assert all(len(x) == 3 and all(type(h) is int and abs(h) < 100 * H for h in x) for x in X + V)
    assert T[:2544] == list(map(tuple, old["T"]))
    C = triangulation(old)
    lookup = {orientation(f): i for i, f in enumerate(C)}
    order = [lookup.get(orientation(tuple(I[i] for i in f)), -1) for f in T]
    assert all(k >= 847 for k in order[2544:])
    seen = {k for k in order if k >= 0}
    assert set(range(847)) <= seen and len(seen) == len(T) - 635
    fans, rim, rs = surface(n, T, True)
    paths(n, T)
    assert n - len(E) + len(T) == -68 and len(rs) == 12
    collapse(T)
    cuts(old, T)
    print("V E F", n, len(E), len(T), "rim lengths", sorted(map(len, rs)))
    print("Through six", len(seen), "in sixth band", len(seen) - 847, "missing", 2240 - len(seen))
    print(
        "Complete stars",
        n - len(rim),
        "fifth rim",
        dict(Counter(len(fans[i]) - 1 for i in range(232, 617))),
    )
    return T, E, fans, rim, seen


def check_geometry(z, T, E, fans):
    H, X, V = z["Q"], z["X"], z["V"]
    K = peel(X, E, H)
    assert K < 10**16
    err = tan = 0
    for i, j in E:
        y = sub(X[i], X[j])
        err = max(err, abs(dot(y, y) - H * H))
        tan = max(tan, abs(dot(y, sub(V[i], V[j]))))
    print("Squared length and tangency errors below 1e-180")
    assert max(err, tan) * 10**180 < H * H
    pos = lo = 10**9 * H**3
    for i, f in enumerate(fans):

        def side(a, b):
            return dot(cross(sub(X[a], X[i]), sub(X[b], X[i])), V[i])

        pos = min(pos, *(side(a, b) for a, b in zip(f, f[1:])))
        lo = min(lo, *(abs(side(a, b)) for a, b in combinations(sorted(set(f)), 2)))
        signs = [side(f[0], b) > 0 for b in f[1:] if b != f[0]]
        assert signs == sorted(signs, reverse=True), (i, f, signs)
    h = 2 * dot(sub(X[2], X[7]), sub(V[2], V[7]))
    print(
        "Minimum corner, absolute fan determinant, signed squared chord derivative in 1e-15 units",
        pos * 10**15 // H**3,
        lo * 10**15 // H**3,
        h * 10**15 // H**2,
    )
    # Pin the signs and margins used by Sections 4 and 6 of the note.
    assert min(pos, lo) * 10**10 > H**3
    assert h > 0
    certify_pairs([[a * G // H for a in p] for p in X], T)
    return h


def replay():
    z = load("frame")
    old = load("before")
    H, X = z["Q"], z["X"]
    n = len(X)
    T, E, fans, rim, seen = check_surface(z, old)
    assert Counter(len(fans[i]) - 1 for i in range(232, 617)) == {
        2: 6,
        3: 6,
        4: 25,
        5: 39,
        6: 76,
        7: 233,
    }
    before = surface(1975, old["T"], True)[0]
    added = [i for i in range(232, 617) if len(fans[i]) == 8 and len(before[i]) < 8]
    assert 297 in added and 360 in added
    print("Newly closed", len(added), added)
    cleared = sorted(set(added).intersection(geometric_exclusions(old)))
    assert cleared == [241, 270, 297, 340, 360, 370]
    print("Former geometric exclusions now closed", cleared)
    print(
        "Site 297 span in hundred-millionths before and after",
        span(old["X"], old["Q"], 764, 765),
        span(X, H, 764, 765),
    )
    assert (n, len(E), len(T), len(seen), len(added), n - len(rim)) == (
        2041,
        4751,
        2642,
        2007,
        32,
        465,
    )
    assert span(X, H, 764, 765) == 172572470 and span(X, H, 908, 909) == 169304904
    assert [f for f in T[2544:] if 297 in f] == [(297, 764, 2006), (297, 2006, 765)]
    moved = []
    for i, x in enumerate(old["X"]):
        diff = sub(X[i], [y * (H // old["Q"]) for y in x])
        moved.append(isqrt(dot(diff, diff) * 10**16) // H)
    assert (moved[764], moved[765], max(moved[:85])) == (39002641, 35451608, 4142681)
    print(
        "Endpoint motions and largest first-85 motion in hundred-millionths",
        moved[764],
        moved[765],
        max(moved[:85]),
    )
    gaps = [
        (abs(10**8 - span(X, H, f[0], f[-1])), i, span(X, H, f[0], f[-1]))
        for i, f in enumerate(fans)
        if 232 <= i < 617 and len(f) == 7
    ]
    assert len(gaps) == 76 and sorted(gaps)[:2] == [
        (101290, 403, 100101290),
        (2022428, 607, 102022428),
    ]
    print(
        "Nearest chord to one among 76 six-face fans is at 403, floor in hundred-millionths 100101290"
    )
    assert check_geometry(z, T, E, fans) * 10**8 > 572 * H**2
    lower_bound(old, 1411, 1000)
    assert retip.check(z, fans)[0] == {(1, True): 67, (2, True): 9}
    print("PASS all integer checks.")


if __name__ == "__main__":
    replay()
