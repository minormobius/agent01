"""Coarse chord symmetries with at most eight long chords per center."""

from collections import defaultdict
from itertools import product
from pathlib import Path
import json

from long_straight_signed import (
    V,
    forced as triple_sign,
    tr,
    edge,
    examples,
    read,
    key,
    orbit_signed,
    initial,
    basic,
    extras,
    marks,
)
from long_straight_thirteen import flags, rooted


def compare(D, j, k, gap):
    # Constraint t_j >= t_k, or t_1 + 1/16 >= t_5 on unmarked slots.
    corners = list(product(*D))
    a, b = 1 << (6 - j), 1 << (6 - k)
    for m in range(128):
        if m & (a | b):
            continue
        F = [0] * 128
        for i in (m, m | a, m | b, m | a | b):
            (C, S), (E, T) = corners[i][j], corners[i][k]
            F[i] = abs(S) * E - C * abs(T)
            if gap:
                assert C == E == 1
                F[i] = 16 * F[i] + 1
        yield F


def certify(L, h, D, proof, cmp=None, uniform=False):
    assert h[0] == 1 and len(proof) == 2
    rows = list(basic(L, h, D))
    last = list(compare(D, *cmp)) if cmp else []
    for sign, z in zip((1, -1), proof):
        more = extras(L, h, D, sign)
        y = [0] * 128
        strict = False
        for j, m in z:
            assert type(j) is int and type(m) is int and j >= 0 and (j < 21 or m > 0)
            if j < len(rows):
                r = rows[j]
            elif j < len(rows) + 64:
                r, positive = more(j - len(rows))
                strict |= positive
            else:
                r = last[j - len(rows) - 64]
            for i, u in enumerate(r):
                y[i] += u * m
        assert max(y) < 0 if uniform else (max(y) <= 0 and (strict or y[-1] < 0))


def orders(hits):
    cert = json.loads(Path(__file__).with_suffix(".json").read_text())
    out = defaultdict(set)
    for L, h, i, p in cert["comparisons"]:
        L, h = tuple(map(tuple, L)), tuple(h)
        assert key(L, h) in hits and i in (1, 2)
        certify(L, h, initial(L, h), p, (i + 1, i, False))
        for k, d in product(V, (-1, 1)):
            l = tuple(sorted(edge(d * (a - k) % 7, d * (b - k) % 7) for a, b in L))
            for s in (-1, 1):
                v = tuple(s * h[(k + d * j) % 7] for j in V)
                out[l, v].add((d * (i - k) % 7, d * (i + 1 - k) % 7))
    L, h, p = cert["bound"]
    L, h = tuple(map(tuple, L)), tuple(h)
    assert key(L, h) in hits and h[3] == h[4] == 1
    assert set(marks(L)) == {0, 3, 4, 6}
    D = initial(L, h)
    certify(L, h, D[:3] + (((1, 3), (0, 1)),) + D[4:], p, uniform=True)
    certify(L, h, D[:4] + (((1, 1), (1, 3)),) + D[5:], cert["gap"], (1, 5, True), True)
    bounds = []
    for j, (l, z, k, b) in enumerate(cert["mismatch"]):
        l, z = tuple(map(tuple, l)), tuple(z)
        assert key(l, z) in hits and k in marks(l)
        box = initial(l, z)
        mid = (1, 2 * z[k])
        narrow = (mid, box[k][1]) if j == 0 else (box[k][0], mid)
        certify(l, z, box[:k] + (narrow,) + box[k + 1 :], b)
        bounds.append((l, z, k))
    assert len(bounds) == 2
    return out, (L, h), bounds


def ro(i):
    return i // 7 * 7 + (i + 1) % 7


def back(i):
    return i // 7 * 7 + (i - 1) % 7


def maps(n):
    # Start with an inter-orbit edge at slots 0 and 7 when n>1.
    def rec(t):
        if len(t) == n * 7:
            yield tuple(t[i] for i in range(n * 7))
            return
        i = next(k for k in range(n * 7) if k not in t)
        end = (max(t) // 7 + 1) * 7 if t else 7
        if i >= end:
            return
        for j in range(i, min(end + 1, n * 7)):
            if j in t:
                continue
            q = t.copy()
            requests = [(i, j)]
            while requests:
                a, b = requests.pop()
                if a in q or b in q:
                    if q.get(a) != b:
                        break
                    continue
                q[a] = b
                q[b] = a
                for u in q:
                    v = ro(q[u])
                    if v in q:
                        requests.append((ro(q[v]), back(u)))
            else:
                yield from rec(q)

    yield from rec({} if n == 1 else {0: 7, 7: 0})


def canonical(T):
    def generate():
        for first in range(len(T)):
            if T[first] // 7 == first // 7 and len(T) > 7:
                continue
            for d in (-1, 1):
                h = {}
                z = []

                def label(i):
                    if i not in h:
                        for k in V:
                            h[i // 7 * 7 + (i + k * d) % 7] = len(h)
                            z.append(i // 7 * 7 + (i + k * d) % 7)
                    return h[i]

                label(first)
                u = tuple(label(T[x]) for x in z)
                if len(u) == len(T):
                    yield u

    return min(generate(), default=None)


def letters(L):
    return "".join(
        "c" if flags(rooted(L, i)) else "b" if i in marks(L) else "a" for i in V
    )


def labels(T, W):
    def rec(Y, z):
        if len(z) == len(T):
            yield Y
            return
        for L, w in W.items():
            t = z + w
            if all(
                t[i] + t[T[i]] in ("aa", "bc", "cb")
                for i in range(len(z), len(t))
                if T[i] < len(t)
            ):
                yield from rec(Y + (L,), t)

    yield from rec((), "")


def center(T, Y, H, u):
    # The neighbors can choose their signs independently except on shared edges.
    for h in H[Y[u]]:
        paths = {(1, 1), (-1, -1)}
        for i in V:
            v, j = divmod(T[7 * u + i], 7)
            opts = {(z[(j + 1) % 7], z[j - 1]) for z in H[Y[v]] if z[j] == h[i]}
            paths = {(x, t) for x, y in paths for s, t in opts if y == s}
        if any(x == y for x, y in paths):
            yield h


def long_arc(L, h, i, d):
    # All projections are relative to the axis through ray i.
    if i in marks(L):
        return False

    def z(j):
        return (i + d * j) % 7

    if any(edge(i, z(j)) in L for j in (2, 3)):
        return False
    h = tuple(x * h[0] for x in h)

    def sign(j, k):
        n = tr(i, z(j), z(k))
        return (1 if n > 0 else -1) * triple_sign(L, h, abs(n))

    direction = d * h[z(1)]
    if sign(2, 3) != direction:
        return False
    if edge(i, z(4)) not in L and sign(3, 4) == direction:
        return True
    return sign(1, 3) == -direction


def test(T, Y, H, order, gap, bounds):
    possible = [list(center(T, Y, H, u)) for u in range(len(Y))]
    if not all(possible):
        return 0

    def forced(j):
        u, i = divmod(j, 7)
        return all(((i - 1) % 7, i) in order[Y[u], h] for h in possible[u]) or all(
            (i, (i - 1) % 7) in order[Y[u], h] for h in possible[u]
        )

    for j in range(len(T)):
        if ro(T[j]) == j and forced(j):
            return 1
    L, h = gap
    if Y[0] == L and all(z == h or z == tuple(-x for x in h) for z in possible[0]):
        if T[4] == 3 and T[5] == 1:
            return 2
    for j in range(len(T)):
        u, i = divmod(j, 7)
        v, k = divmod(T[j], 7)
        for d in (-1, 1):
            if all(long_arc(Y[u], h, i, d) for h in possible[u]) and all(
                long_arc(Y[v], h, k, d) for h in possible[v]
            ):
                return 3
    for j in range(len(T)):
        for slot, (l, h, k) in zip((j, T[j]), bounds):
            u, i = divmod(slot, 7)
            if (
                i != k
                or l != Y[u]
                or any(tuple(x * z[0] for x in z) != h for z in possible[u])
            ):
                break
        else:
            return 4
    raise AssertionError((T, Y))


def verify():
    hits = set.union(*examples(read()))
    order, gap, bounds = orders(hits)
    H = defaultdict(set)
    for L, h in hits:
        if len(L) <= 8:
            for l, y in orbit_signed(L, h):
                H[l].add(y)
    W = {l: letters(l) for l in H}
    for l, w in W.items():
        assert w.count("c") >= w.count("b")
        if len(l) < 8:
            assert w.count("c") > w.count("b")
        assert 0 < len(marks(l)) < 7
    W = {l: w for l, w in W.items() if w.count("c") == w.count("b")}
    print("balanced labeled lists", len(W))
    assert len(W) == 98
    for n in (1, 2, 3, 4):
        raw = list(maps(n))
        A = sorted({canonical(q) for q in raw})
        assert (len(raw), len(A)) == [(14, 1), (38, 6), (122, 5), (802, 25)][n - 1]
        print("vertex orbits, raw, reduced", n, len(raw), len(A))
        count = [0] * 5
        for k, T in enumerate(A):
            assert all(
                T[T[i]] == i and ro(T[ro(T[ro(T[i])])]) == i for i in range(7 * n)
            )
            for Y in labels(T, W):
                z = test(T, Y, H, order, gap, bounds)
                count[z] += 1
        print("assignments and exclusions", sum(count), *count)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    verify()
