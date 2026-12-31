"""Close each turn in the balance test. All geometry enters through the preceding certificates."""

from collections import Counter
from pathlib import Path
import json
from long_straight_balance import (
    expand,
    certificates,
    examples,
    read,
    prepare,
    members,
    buckets,
)
from long_straight_control import disk
from functools import cache


def advance(m, turn, d):
    return sum(1 << turn[i][-d] for i in members(m))


def loop(U, Q):
    @cache
    def flip(m, d):
        return advance(m, U, d)

    A = [flip(Q[t[-1]], 1) for t in U]
    B = [flip(Q[t[1]], -1) for t in U]
    f = buckets(A)
    r = buckets(B)

    @cache
    def step(m, n, d):
        groups = f if d else r
        matrix = A if d else B
        z = 0
        if m.bit_count() * 3 > len(groups):
            for w, g in groups.items():
                if g & m:
                    z |= w
                    if not n & ~z:
                        break
        else:
            for j in members(m):
                z |= matrix[j]
                if not n & ~z:
                    break
        return z & n

    S = [0] * len(U)
    for i, t0 in enumerate(U):
        if min(t0) != i or not all(Q[j] for j in t0):
            continue
        start = min(t0, key=lambda j: Q[j].bit_count())
        t = U[start]
        # Group first neighbors with identical sets of successors. Any
        # member of such a group can be used at the beginning of a path
        # that ends at it. Prune backwards to recover all supported pairs.
        for w, g in f.items():
            a = w & Q[t[1]]
            if not a:
                continue
            g = g & Q[start]
            if not g:
                continue
            p = [g, a]
            for j in t[2:]:
                z = step(p[-1], Q[j], True)
                if not z:
                    break
                p.append(z)
            if len(p) < 7:
                continue
            y = step(p[-1], g, True)
            if not y:
                continue
            S[start] |= y
            for j in range(6, 0, -1):
                y = step(y, p[j], False)
                assert y
                S[t[j]] |= y
    reverse = [0] * len(S)
    for m, g in buckets(S).items():
        for j in members(m):
            reverse[j] |= g
    return [p & q for p, q in zip(S, reverse)], S


def control(states, U, Q):
    t = disk(2)
    idx = json.loads(Path(__file__).with_suffix(".json").read_text())
    assert len(idx) == len(t) == 29
    n = 0
    for u, row in enumerate(t):
        assert 0 <= idx[u] < len(states)
        for i, v in enumerate(row):
            if v >= u:
                continue
            j = t[v].index(u)
            assert Q[U[idx[u]][i]] >> U[idx[v]][j] & 1
            n += 1
    assert n == 63
    print("radius two control", len(idx), n)


def patch(U, limits, directed):
    t = disk(3)
    assert len(t) == 85
    depth = [3 if i == 0 else 2 if i < 8 else 1 if i < 29 else 0 for i in range(85)]
    adj = [
        [
            (v, i, t[v].index(u), min(depth[u], depth[v]))
            for i, v in enumerate(row)
            if v < 85
        ]
        for u, row in enumerate(t)
    ]
    assert sum(map(len, adj)) == 392
    for u, row in enumerate(adj):
        for v, i, j, r in row:
            assert t[u][i - 1] == t[v][(j + 1) % 7] and abs(depth[u] - depth[v]) <= 1

    # Entries in the domains use the fixed cyclic indexing of the disk.
    @cache
    def target(m, j):
        return sum(1 << U[k][-j] for k in members(m))

    @cache
    def image(D, i, j, r):
        m = 0
        for k in members(D):
            m |= limits[r][U[k][i]]
        return target(m, j)

    def kill(D, todo):
        visited = 1
        while todo:
            u = todo.pop()
            # Skipping propagation from large sets only weakens pruning.
            if D[u].bit_count() > 50:
                continue
            for v, i, j, r in adj[u]:
                a = D[v] & image(D[u], i, j, r)
                if not a:
                    return visited
                if a != D[v]:
                    D[v] = a
                    todo.add(v)
        sizes = [(m.bit_count(), u) for u, m in enumerate(D) if m.bit_count() > 1]
        assert sizes, "a singleton assignment survived"
        _, u = min(sizes)
        for z in members(D[u]):
            E = D[:]
            E[u] = 1 << z
            visited += kill(E, {u})
        return visited

    mask = [(1 << len(U)) - 1] + [
        sum(1 << i for i, m in enumerate(a) if m) for a in directed
    ]
    D = [mask[k] for k in depth]
    assert D[0].bit_count() == 560
    counts = Counter(kill([1 << z] + D[1:], {0}) for z in members(D[0]))
    print("radius three search nodes per root", sorted(counts.items()))
    assert counts == {1: 448, 4: 112}


def verify():
    states = expand(certificates(set.union(*examples(read()))))
    U, Q = prepare(states)
    print("initial", len(states), sum(z.bit_count() for z in Q))
    assert sum(z.bit_count() for z in Q) == 6443556
    limits = [Q]
    directed = []
    for a, b in [(1481500, 1016028), (384208, 187032), (5432, 0)]:
        Q, S = loop(U, Q)
        limits.append(Q)
        directed.append(S)
        print("directed and reciprocal", a, b)
        assert sum(z.bit_count() for z in S) == a
        assert sum(z.bit_count() for z in Q) == b
    assert not any(Q)
    patch(U, limits, directed)
    control(states, U, limits[0])


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    verify()
