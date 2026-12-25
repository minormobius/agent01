"""Check the extended D130 frame, its marked tree and all possible returns."""

import sys
from pathlib import Path
from collections import Counter

here = Path(__file__).resolve().parent
sys.path.insert(0, str(here.parent / "p19"))
from escape import cuts, read, json, cycles, avoid, patch, choices, START
from flex import m, base, clearance, geometry, norm2, isqrt, order
from check import collapse, edges, surface, margin
from replay import strip, paths, disk
from check import sub
from lifts import follow


RIM = [1524, 1525, 940, 1526, 941]


def load():
    return json.loads((here / "frame.json").read_text())


def stars(n, T):
    fans, rim, rims = surface(n, T, True)
    assert all(len(fans[i]) <= 6 for i in rim)
    L = [
        row + [None] * (7 - len(row)) if i in rim else row[:-1]
        for i, row in enumerate(fans)
    ]
    assert all(len(row) == 7 for row in L)
    return L, fans, rim, rims


def annulus(n, T, fans, rim, rims):
    # In a run of two fives the corresponding three edge apices coalesce.
    rev = {j: i for i, j in rim.items()}
    tip = {}
    k = n
    for i in sorted(rim):
        if len(fans[i]) != 6:
            tip[i] = k
            k += 1
    paired = 0
    for i in rim:
        if len(fans[i]) == 6:
            j = rev[i]
            if len(fans[j]) == 6:
                j = rev[j]
                paired += 1
            assert len(fans[j]) < 6
            tip[i] = tip[j]
    A = T + [(j, i, tip[i]) for i, j in rim.items()]
    for i in rim:
        d = len(fans[i]) - 1
        if d < 5:
            chain = [tip[rev[i]], *range(k, k + 4 - d), tip[i]]
            A.extend((i, a, b) for a, b in zip(chain, chain[1:]))
            k += 4 - d
    f, b, r = surface(k, A)
    assert not set(b).intersection(range(n)) and len(b) == k - n
    assert len(r) == len(rims) and min(map(len, r)) >= 9
    assert k - len(edges(A)) + len(A) == n - len(edges(T)) + len(T)
    print(
        "Consecutive pairs of fives",
        paired,
        "next rim incidences",
        dict(Counter(len(f[i]) - 1 for i in b)),
    )


def structure(z):
    n = len(z["X"])
    T = list(map(tuple, z["T"]))
    old = read("D")
    rows = json.loads((base / "side_6b/strips.json").read_text())["strips"]
    N, t, _ = disk(6)
    assert N == 1625 and len(t) == 2240 and len(rows) == 72
    original = t.copy()
    for letter, (a, b, c, d, l) in enumerate(rows, 1):
        F = strip(N, [a, b, c, d], l)
        original.extend(F)
        if letter == 49:
            assert [a, b, c, d, l, N] == [1524, 1525, 1507, 929, 8, 1965]
        else:
            t.extend(F)
        N += l
    assert original == list(map(tuple, old["T"])) and len(t) == 2906 and N == 2157
    assert T[: len(t)] == t
    # The first extension adds a disk collar; it is disjoint from strip interiors.
    cap = T[2906:2925]
    assert {i for tri in cap for i in tri if i >= 1625} == set(range(N, 2171))
    collar = T[:2240] + cap
    collapse(collar, 1625, 2240)
    ids = sorted(set(i for tri in collar for i in tri))
    idx = {i: j for j, i in enumerate(ids)}
    fan, bd, rs = surface(len(ids), [tuple(idx[i] for i in f) for f in collar], True)
    assert len(rs) == 1 and bd[idx[2167]] == idx[2168] and bd[1507] == 929
    taken = set()
    for letter, (a, b, c, d, length) in enumerate(rows, 1):
        if letter == 49:
            a, b = 2167, 2168
        assert bd[idx[a]] == idx[b] and bd[idx[c]] == idx[d]
        assert len({a, b, c, d} - taken) == 4
        taken.update([a, b, c, d])
        assert length >= 4 and length % 2 == 0
    assert T[2925:2935] == strip(1965, (2167, 2168, 1507, 929), 8)
    assert set(i for tri in T[:2935] for i in tri) == set(range(2171))
    collapse(T, 2171, 2935)
    labels = cuts("D", old)
    assert not (set(edges(T[2935:])) & labels.keys())
    for i, j, k in T:
        w = [labels[e] for e in [(i, j), (j, k), (k, i)] if e in labels]
        assert not w or len(w) == 2 and sum(w) == 0
    L, fans, rim, rims = stars(n, T)
    E = edges(T)
    assert all(None not in L[i] for i in RIM)
    assert n - len(E) + len(T) == 1 - 72 and len(paths(n, T)) == n
    assert min(map(len, rims)) >= 9
    print(
        "V E F",
        n,
        len(E),
        len(T),
        "full stars",
        n - len(rim),
        "rims",
        sorted(map(len, rims)),
    )
    annulus(n, T, fans, rim, rims)
    return T, E, L, fans, labels


def tree(L, labels, o, h=7):
    rows = [[START]]
    for _ in range(h):
        rows.append([v for state in rows[-1] for v, _ in choices(L, labels, o, state)])
    return rows


def missing(L, o, row):
    out = []
    for i, j, m in row:
        k = L[i].index(j)
        slots = [a for a in range(3, 3 + m) if L[i][(k + o * a) % 7] is None]
        if slots:
            out.append([i, j, slots])
    return out


def run():
    z = load()
    T, E, L, fans, labels = structure(z)
    geometry(z, E, fans)
    print("Normal margin, millionths", margin(z, T))
    assert margin(z, T) >= 18890
    clearance(z, T, 21778, 21778, initial=2240)
    m.here = here
    W, _, _ = m.flex("W", z, T, E, fans)
    S = {i for i, w in enumerate(W) if any(w)}
    U = patch(L, labels)
    assert S == U.keys()
    print("Support by word", Counter(U.values()))

    # Each squared speed has denominator 10^130. Correction costs < 10^-50.
    def bounds(i):
        if i not in S:
            return (0, 0)
        return (norm2(W[i]) - 10**80, norm2(W[i]) + 10**80)

    def eighth(n):
        return isqrt(isqrt(isqrt(n)))

    def score(ids):
        low, high = 0, 0
        for i in set(ids) & S:
            low += min(10**6, eighth(bounds(i)[0] * 10**48 // bounds(130)[1]))
            high += min(10**6, eighth(bounds(i)[1] * 10**48 // bounds(130)[0]) + 1)
        return low, high

    low, high = score(order[130])
    assert 4877812 <= low <= high <= 4877814
    print("First-ring score, millionths", low, high)
    boundary = {i for i in S if None in L[i]}
    assert len(boundary) == 64 and 2144 in boundary
    assert sum(bounds(i)[0] > bounds(130)[1] for i in boundary) == 60
    assert sum(bounds(i)[1] < bounds(130)[0] for i in boundary) == 4
    assert bounds(2144)[0] > 2304**2 * bounds(130)[1]
    assert all(bounds(i)[1] < 2305**2 * bounds(130)[0] for i in boundary)
    assert all(bounds(i)[1] < 8**2 * bounds(130)[0] for i in S - boundary)
    assert score(boundary)[0] > 62800000 and score(S)[1] < 75630000
    print("Boundary and total scores, millionths", score(boundary), score(S))
    print(
        "64 active rim sites, 60 faster than root, 2144 between 2304 and 2305 times root speed"
    )
    old = read("D")
    base_links = stars(len(old["X"]), old["T"])[0]
    sixth = []
    for o in (1, -1):
        old_tree = tree(base_links, labels, o)
        assert list(map(len, old_tree)) == [1, 2, 5, 13, 34, 78, 122, 189]
        assert {i for i, j, m in old_tree[4] if None in base_links[i]} == set(RIM)
        rows = tree(L, labels, o)
        assert list(map(len, rows)) == [1, 2, 5, 13, 34, 89, 202, 189]
        assert rows[:5] == old_tree[:5]
        assert sum(None not in L[i] for i, j, m in rows[5]) == 60
        sixth.append({i for i, j, m in rows[6]})
        assert sixth[-1] & S == {1965, 1966}
        words = follow(L, *START[:2], o, 6, labels)
        assert words[1965] == words[1966] == ()
        prefix = [i for row in rows[:7] for i, _, _ in row]
        assert len(set(prefix)) == len(prefix)
        assert S.intersection(prefix[:144]) == {130}
        assert set(i for i, j, m in rows[4] if i in RIM) == set(RIM)
        holes = missing(L, o, rows[5])
        assert len(rows[6]) + sum(len(a) for i, j, a in holes) == 233
        print(
            "Direction",
            o,
            "levels",
            list(map(len, rows)),
            "missing at",
            len(holes),
            "parents",
        )
        print("Missing [site, incoming, slots]", holes)
        print("Base support at level six", sorted(S.intersection(prefix[144:])))
        cycles(L, labels, o)
        avoid(L, labels, U, o)
    assert sixth[0] == sixth[1]


if __name__ == "__main__":
    run()
