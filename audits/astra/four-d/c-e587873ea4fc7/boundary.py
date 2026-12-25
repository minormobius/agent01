"""Verify the two-face calculation, new duals and certificate transport."""

from collections import defaultdict
from itertools import combinations
from math import isqrt
from pathlib import Path
import sys
from lift import frame, read, fans, labels, short, develop, normals, sub, dot, cross, Q

base = Path(sys.argv[1]) / "seven"
p = base / "papers/p18"
g = 10**80
y = 2 * 10**24


def extra(group, q, flow):
    B = defaultdict(lambda: [0] * 3)
    val = {}
    for i, j, k in flow:
        assert j in L[i] and abs(k) <= 10**6 * y and (i, j) not in val
        for a, b in [(i, j), (j, i)]:
            val[a, b] = k
            for u, v in enumerate(sub(X[a], X[b])):
                B[a][u] += v * k
    assert set(group) <= B.keys() and root in B
    count = 0
    for i, w in B.items():
        assert dot(w, w) < (g * y * 10**8) ** 2
        if i in group:
            assert dot(w, w) * 10**20 < (g * y * (10**10 - 1)) ** 2
            continue
        ns = N[i]
        if len(ns) == 2:
            a, b, c = L[i][:3]
            assert 2 * val.get((i, b), 0) + val.get((i, a), 0) + val.get((i, c), 0) == 0
            assert b in B and None not in L[b]
            v = cross(*ns)
            assert dot(v, v) * 10**24 > g**8
            pairs = [(tuple(t * g for t in sub(X[b], X[i])), n) for n in ns]
            count += 1
        else:
            assert max(abs(dot(cross(a, b), c)) for a, b, c in combinations(ns, 3)) * 10**12 > g**6
            pairs = combinations(ns, 2)
        retained = 0
        for a, b in pairs:
            d = cross(a, b)
            sq = dot(d, d)
            assert sq * 10**24 > g**8
            for sign in [1, -1]:
                if min(sign * dot(d, n) for n in ns) * 10**32 >= -(g**6):
                    assert sign * dot(d, w) * 10**14 > (int(root == i) * q * 10**5 + 1) * g * y * (
                        isqrt(sq) + 1
                    )
                    retained += 1
        assert retained
    return count


for tag in "CD":
    z = frame(base, tag)
    L = fans(z["T"])
    X = [[g * t // Q for t in row] for row in z["X"]]
    N = normals(X, z["T"])
    assert all(
        500 * min(dot(u, n) for n in block) > (isqrt(dot(u, u)) + 1) * g * g
        for u, block in zip(z["V"], N)
    )
    cuts = labels(base, z, tag)
    rows = [(r, j, 4, groups, False) for r, j, groups in read(p / (tag + "proof.json")) if groups]
    rows.extend([(*read(p / ("Cfar55.json" if tag == "C" else "Dfar126.json")), False)])
    rows.extend((*data, True) for key, *data in read(base / "papers/p19/extra.json") if tag == key)
    assert len({tuple(row[:2]) for row in rows}) == len(rows) == 392
    bad = set()
    total = 0
    low = 10**12
    for root, j, h, groups, new in rows:
        dest = []
        for sign in [-1, 1]:
            layer = list(short(L, cuts, sign, h, (root, j, 2)))[-1]
            end = {v[0]: w for v, w in layer}
            assert len(end) == len(layer)
            dest.append(end)
        remain = dest[0].keys() & dest[1].keys()
        cost = 0
        for group, q, flow in groups:
            if new:
                total += extra(group, q, flow)
            assert 0 < q <= 10**9 and root not in group
            cost += isqrt(isqrt(q * 10**23))
            for i in group:
                remain.remove(i)
            G = defaultdict(set)
            for i, k, _ in flow:
                G[i].add(k)
                G[k].add(i)
            for i in list(G):
                if i not in group and len(N[i]) == 2:
                    b = L[i][1]
                    assert b in G and len(N[b]) == 7
                    G[i].add(b)
                    G[b].add(i)
            w = develop(G, root, cuts)
            if w is None:
                bad.add((root, j, "cycle"))
            else:
                target = w.keys() & set(group)
                assert target
                if any(w[i] != d[i] for i in target for d in dest):
                    bad.add((root, j, "lift"))
        low = min(low, cost)
    assert low > 101600000
    print(tag, "two-face uses", total, "minimum in 1e-8", low, "transport failures", sorted(bad))
