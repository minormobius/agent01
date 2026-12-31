"""Bound the number of vertex orbits of the comparison data, allowing variable folds."""

import json
from pathlib import Path
from itertools import product
from collections import defaultdict

from long_straight_thresholds import (
    certificates,
    relation,
    members,
    spin,
    V,
    examples,
    read,
    check,
    initial,
)
from long_straight_orbits import ro, back, maps


def grow(n, reduce=True):
    N = 7 * n
    a = [-1] * N
    P = list(map(ro, range(N)))
    M = list(map(back, range(N)))

    def canonical(i, r):
        for start in range(r):
            if a[start] < 0 or (r > 7 and a[start] // 7 == start // 7):
                continue
            for d in (1, -1):
                seen = [-1] * N
                seq = []

                def add(j):
                    for k in range(7):
                        z = j // 7 * 7 + (j + d * k) % 7
                        seen[z] = len(seq)
                        seq.append(z)

                add(start)
                for k, z in enumerate(seq):
                    if k >= i or a[z] < 0:
                        break
                    if seen[a[z]] < 0:
                        add(a[z])
                    u = seen[a[z]]
                    if u < a[k]:
                        return False
                    if u > a[k]:
                        break
        return True

    def visit(i, r):
        old = i
        while i < N and a[i] != -1:
            i += 1
        if reduce and (i == N or i // 7 > old // 7) and not canonical(i, r):
            return
        if i == N:
            yield tuple(a)
            return
        if i >= r:
            return
        for j in range(i, min(N, r + 1)):
            if a[j] != -1:
                continue
            q = [(i, j)]
            touched = []
            while q:
                x, y = q.pop()
                if a[x] != -1 or a[y] != -1:
                    if a[x] != y:
                        break
                    continue
                a[x] = y
                a[y] = x
                touched.extend((x, y))
                for u, v in ((x, P[y]), (y, P[x])):
                    if a[v] != -1:
                        q.append((P[a[v]], M[u]))
                    if a[M[u]] != -1:
                        q.append((v, M[a[M[u]]]))
            else:
                yield from visit(i + 1, r + 7 * (j == r))
            for b in touched:
                a[b] = -1

    if n == 1:
        yield from visit(0, 7)
    else:
        a[0] = 7
        a[7] = 0
        yield from visit(1, 14)


class Tables:
    def __init__(self, words, index, turn, R):
        labels = sorted(set(L for (L, h), m in zip(words, R) if m))
        self.labels = labels
        n = len(labels)
        self.mask = (1 << n) - 1
        lab = {l: i for i, l in enumerate(labels)}
        # Rebase a word rooted on an edge into its designated slot.
        pos = [
            [lab[words[row[-i]][0]] for i in V] if m else None
            for row, m in zip(turn, R)
        ]
        self.tri = defaultdict(int)
        for u, row in enumerate(R):
            for v in members(row):
                # First edge u,v, next edge v+1,w, last edge w+1,u-1
                for w in members(R[turn[v][1]]):
                    if R[turn[w][1]] >> turn[u][-1] & 1:
                        a, b, c = (pos[z][0] for z in (u, turn[v][1], turn[w][1]))
                        self.tri[a, b] |= 1 << c
        print(
            "lists and projected face triples",
            n,
            sum(z.bit_count() for z in self.tri.values()),
        )
        self.shift = [[lab[spin(l, (1,) * 7, i)[0]] for l in labels] for i in V]
        self.support = {}
        for i, j in product(V, repeat=2):
            self.support[i, j] = [
                sum(1 << k for k, v in enumerate(self.shift[j]) if (u, v) in self.tri)
                for u in self.shift[i]
            ]
        self.rotate = {}
        for m in set(self.tri.values()):
            for i in V:
                self.rotate[m, i] = sum(
                    1 << k for k, v in enumerate(self.shift[i]) if (m >> v) & 1
                )

    def solve(self, T):
        n = len(T) // 7
        domains = [self.mask] * n
        adj = [[] for u in domains]
        for d, e in enumerate(T):
            a, b, c = d, ro(e), ro(T[ro(e)])
            assert ro(T[c]) == a
            u, i = divmod(a, 7)
            v, j = divmod(b, 7)
            w, k = divmod(c, 7)
            S = self.support[i, j]
            adj[u].append((i, v, j, w, k, S))
            if u == v:
                domains[u] &= sum(1 << r for r, m in enumerate(S) if (m >> r) & 1)

        def visit(D, pending):
            while pending:
                u = pending.pop()
                assert D[u].bit_count() == 1
                r = D[u].bit_length() - 1
                for i, v, j, w, k, S in adj[u]:
                    m = D[v] & S[r]
                    if not m:
                        return
                    if D[v] != m and m.bit_count() == 1:
                        pending.add(v)
                    D[v] = m
                    if m.bit_count() == 1:
                        z = self.tri[
                            self.shift[i][r], self.shift[j][m.bit_length() - 1]
                        ]
                        a = D[w] & self.rotate[z, k]
                        if not a:
                            return
                        if D[w] != a and a.bit_count() == 1:
                            pending.add(w)
                        D[w] = a
                    if D[w].bit_count() == 1:
                        z = self.tri.get(
                            (self.shift[k][D[w].bit_length() - 1], self.shift[i][r]), 0
                        )
                        if not z:
                            return
                        a = D[v] & self.rotate[z, j]
                        if not a:
                            return
                        if D[v] != a and a.bit_count() == 1:
                            pending.add(v)
                        D[v] = a
            sizes = [(m.bit_count(), i) for i, m in enumerate(D) if m.bit_count() > 1]
            if not sizes:
                for a in range(len(T)):
                    b = ro(T[a])
                    c = ro(T[b])
                    x, y, z = (
                        self.shift[d % 7][D[d // 7].bit_length() - 1] for d in (a, b, c)
                    )
                    assert self.tri.get((x, y), 0) >> z & 1
                yield tuple(self.labels[m.bit_length() - 1] for m in D)
                return
            _, u = min(sizes)
            for r in members(D[u]):
                E = D[:]
                E[u] = 1 << r
                yield from visit(E, {u})

        if all(domains):
            yield from visit(
                domains, {u for u, m in enumerate(domains) if m.bit_count() == 1}
            )


def supported(T, Y, words, index, turn, R):
    D = [{z for z, (M, h) in enumerate(words) if L == M and R[z]} for L in Y]

    # Every chosen sign word must have a closed cycle of neighbors.
    def compatible(u, z):
        paths = None
        for i in V:
            v, j = divmod(T[7 * u + i], 7)
            candidates = [turn[a][j] for a in D[v] if R[turn[z][i]] >> turn[a][j] & 1]
            if paths is None:
                paths = {(x, x) for x in candidates}
            else:
                paths = {
                    (x, b)
                    for x, a in paths
                    for b in candidates
                    if R[turn[a][-1]] >> turn[b][1] & 1
                }
            if not paths:
                return False
        return any(R[turn[a][-1]] >> turn[x][1] & 1 for x, a in paths)

    while True:
        E = [{z for z in d if compatible(u, z)} for u, d in enumerate(D)]
        if not all(E):
            return None
        if E == D:
            return E
        D = E


def final_case(B, T, Y, W):
    words = W[0]
    D = supported(T, Y, *W)
    assert D and all(len(d) == 2 for d in D)
    H = []
    for l, d in zip(Y, D):
        h, other = sorted([words[j][1] for j in d], reverse=True)
        assert other == tuple(-x for x in h)
        H.append(h)

    L, h, proof = json.loads(Path(__file__).with_suffix(".json").read_text())
    L, h = tuple(map(tuple, L)), tuple(h)
    assert Y[0] == L and H[0] == h and h[0] == 1 and h[3] == -1

    # Intersect with the bound from the other end of each actual edge.
    def limit(j):
        a, b = B[L][h][j]
        v, k = divmod(T[j], 7)
        c, d = B[Y[v]][H[v]][k]
        return max(a, c), min(b, d)

    assert limit(0) == (3, 4) and limit(3) == (1, 2)
    box = list(initial(L, h))
    box[0] = ((1, 2), (1, 5))
    box[3] = ((2, -1), (1, -1))
    assert check(L, h, tuple(box), {"real": proof}) == 2


def verify():
    B = certificates(set.union(*examples(read())))
    W = relation(B)
    A = Tables(*W)
    assert len(A.labels) == 84 and sum(z.bit_count() for z in A.tri.values()) == 3260
    for n, count in enumerate([1, 6, 5, 25, 47, 137, 352, 1034, 2227, 7663], 1):
        if n <= 5:
            assert list(grow(n, False)) == list(maps(n))
        found = 0
        size = 0
        for T in grow(n):
            size += 1
            assert all(
                T[T[i]] == i and ro(T[ro(T[ro(T[i])])]) == i for i in range(7 * n)
            )
            for Y in A.solve(T):
                found += 1
                print("candidate", n, T, [A.labels.index(l) for l in Y])
                final_case(B, T, Y, W)
        assert size == count and found == int(n == 6)
        print("orbits, tables, assignments before joint test", n, size, found)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    verify()
