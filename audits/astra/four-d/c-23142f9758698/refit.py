"""Independent elementary collapses, boundary links and signed shell optimization."""

from collections import Counter
from fractions import Fraction as F
from math import isqrt
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "c-e587873ea4fc7"))
from lift import read, frame, audit, fans, dot, sub, Q, edges, labels, short  # noqa: E402
from geometry import right_inverse, clearance  # noqa: E402


def collapse(original, add):
    frozen = edges(original)
    EE = edges(add) - frozen
    TT = [edges([t]) for t in add]
    while TT:
        freq = Counter(e for face in TT for e in face)
        e = min(t for t in EE if freq[t] == 1)
        TT.remove(next(t for t in TT if e in t))
        EE.remove(e)
    fixed = {i for e in frozen for i in e}
    while EE:
        freq = Counter(i for e in EE for i in e)
        i = min(v for v in freq if v not in fixed and freq[v] == 1)
        EE.remove(next(e for e in EE if i in e))
    print(
        "elementary collapses", len(add), "triangles", len(edges(add) - frozen) - len(add), "edges"
    )


def bound(T):
    L = fans(T)
    succ = {i: v[0] for i, v in L.items() if None in v}
    assert set(succ) == set(succ.values()) and len(succ) == len(set(succ.values()))
    assert all(L[j][L[j].index(None) - 1] == i for i, j in succ.items())
    unseen = set(succ)
    cycles = []
    while unseen:
        i = min(unseen)
        cyc = []
        while i in unseen:
            unseen.remove(i)
            cyc.append(i)
            i = succ[i]
        assert i == cyc[0] and len(cyc) >= 9
        cycles.append(cyc)
    return cycles, {i: L[i].index(None) - 1 for i in succ}


def collar(T):
    cycles, d = bound(T)
    extra = []
    k = 1 + max(max(t) for t in T)
    # Walk each cycle from a non-five. A five keeps the preceding apex.
    for row in cycles:
        pos = next(j for j, x in enumerate(row) if d[x] < 5)
        row = row[pos:] + row[:pos]
        tip = {}
        for i in row:
            if d[i] < 5:
                k += 1
            tip[i] = k
        k += 1
        for j, i in enumerate(row):
            prev = row[j - 1]
            extra.append((i, prev, tip[prev]))
            if d[i] < 5:
                chain = [tip[prev], *range(k, k + 4 - d[i]), tip[i]]
                k += 4 - d[i]
                extra.extend((i, a, b) for a, b in zip(chain, chain[1:]))
    enlarged = T + extra
    outer, d2 = bound(enlarged)
    assert d2.keys().isdisjoint(d) and len(outer) == len(cycles)
    assert set(d2) == {x for t in extra for x in t} - set(d)
    assert len(d2) - len(edges(enlarged) - edges(T)) + len(extra) == 0
    print(
        "cycle lengths",
        sorted(map(len, cycles)),
        "next counts",
        sorted(Counter(d2.values()).items()),
    )
    return enlarged


def solve(A, b):
    aug = [[*a, v] for a, v in zip(A, b)]
    for j in range(3):
        z = aug[j][j]
        aug[j] = [a / z for a in aug[j]]
        for i in range(3):
            if i != j:
                aug[i] = [a - aug[i][j] * b for a, b in zip(aug[i], aug[j])]
    return [row[-1] for row in aug]


def shell(X, indices, target):
    # Solve all four radial equalities first. Obtain the signed weights
    # by barycentric inversion, without reading the supplied multipliers.
    a, *pts = [[F(c, Q) for c in X[i]] for i in indices]
    mat = [sub(x, a) for x in pts]
    u = solve(mat, [dot(v, v) / 2 for v in mat])
    v = solve(mat, [F(0), F(-2), F(-2)])

    def poly(d):
        z = [x + y * d for x, y in zip(u, v)]
        return dot(z, z) - (1 - d) ** 2

    lo, hi = F(target, 10**8), F(target + 1, 10**8)
    assert poly(lo) * poly(hi) < 0
    for _ in range(160):
        m = (lo + hi) / 2
        if poly(lo) * poly(m) < 0:
            hi = m
        else:
            lo = m
    d = (lo + hi) / 2
    c = [x + y * d for x, y in zip(u, v)]
    tail = solve(list(zip(*mat)), c)
    w = [1 - sum(tail), *tail]
    assert [i > 0 for i in w] == [False, False, True, True]
    M = sum(map(abs, w))
    R = [dot(c, c)] + [dot(sub(c, x), sub(c, x)) for x in mat]
    V = sum(x * y for x, y in zip(w, R))
    scale = 10**25
    n = int(d * scale)
    upper = F(n + 1, scale) - F(1, 10**100)
    lower = F(n, scale) + F(1, 10**100)
    assert V > 1 + 2 * M * lower + lower * lower
    assert all((1 - upper) ** 2 < v < (1 + upper) ** 2 for v in R)
    print(indices, "floor error times 1e25", n)


def run(base):
    old = frame(base, "D")
    p = base / "papers/p20"
    z = read(p / "frame.json")
    T = z["T"]
    X = z["X"]
    oldstrip = [t for t in old["T"] if any(1965 <= x <= 1972 for x in t)]
    assert len(oldstrip) == 10 and T[:2906] == [t for t in old["T"] if t not in oldstrip]
    move = {1524: 2167, 1525: 2168}
    assert [[move.get(x, x) for x in t] for t in oldstrip] == T[2925:2935]
    collapse(T[:2240], T[2906:2925])
    collapse(T[:2935], T[2935:])
    disk = T[:2240] + T[2906:2925]
    (rim,), _ = bound(disk)
    both = edges(disk) & edges(T[2240:2906] + T[2925:2935])
    assert len(both) == 144 and len({x for e in both for x in e}) == 288
    assert all(
        a in rim and b in rim and abs(rim.index(b) - rim.index(a)) in [1, len(rim) - 1]
        for a, b in both
    )
    assert len(X) - len(edges(T)) + len(T) == -71
    second = collar(collar(T))
    assert max(bound(second)[1].values()) <= 4
    right_inverse(X, T, Q)
    clearance(X, T, 21778)
    miss = audit(base, z, read(p / "W.json"))
    assert len(miss) == 28
    L = fans(T)
    cut = labels(base, z)
    sixth = []
    for s in [-1, 1]:
        levels = list(short(L, cut, s, 6))
        sites = [v[0] for row in levels for v, w in row]
        assert len(set(sites)) == len(sites)
        assert sum(None not in L[v[0]] for v, w in levels[5]) == 60
        sixth.append({v[0] for v, w in levels[6]})
    assert len(sixth[0]) == 202 and sixth[0] == sixth[1]
    wide = []
    for i in sorted(miss):
        row = L[i]
        if row.count(None) == 1:
            v = sub(X[row[0]], X[row[5]])
            t = dot(v, v)
            assert abs(t - 3 * Q * Q) * 10**10 > Q * Q
            if t > 3 * Q * Q:
                wide.append(i)
            if i in wide or i in [2163, 2158]:
                print("chord", i, isqrt(t * 10**16) // Q)
    assert wide == [921, 1493, 1494]
    for i, j, a, b, k in [(1493, 1494, 2223, 2224, 39191778), (2163, 2158, 2241, 2236, 12685993)]:
        assert all(v in miss and L[v].count(None) == 1 for v in (i, j))
        assert [L[t][0] for t in (a, i, j)] == [i, j, b]
        shell(X, [i, j, a, b], k)


if __name__ == "__main__":
    run(Path(sys.argv[1]) / "seven")
