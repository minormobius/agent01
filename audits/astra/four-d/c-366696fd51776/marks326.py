"""R326 at A and B. Rebuild the dyadic controls and independently search for cuts."""

from collections import Counter, deque
from itertools import combinations, product
from fractions import Fraction
from math import isqrt
import json
import gzip
from extend import extend, pack, B, norm
from covers import D, shape, arc, solve, sign, tri, adj
from contacts import signs
from catalogue import split


# Specialize the earlier Astra covers.py to fixed labels on both sides of ring five.
def cover(i, X, trees, count):
    a, b, j, left_label, r, u, v = shape(i)
    left = arc(X[i], X[left_label], X[u])
    right = arc(X[i], X[r], X[v])
    used = {i, left_label, r, u, v}

    def contact(proofs, A, C, J=None):
        missing = []
        for side, skip, *labels in proofs:
            assert side in (-1, 1) and len(set(labels)) == len(labels) == 5
            assert labels[0] in adj[labels[1]] and tuple(sorted(labels[2:])) in tri
            assert set(labels) <= X.keys() | {a, b, j} and (j not in labels or J is not None)
            used.update(X.keys() & set(labels))
            for h, coeff in enumerate((1, -1, -1, 1, -1)):
                ids = labels[:h] + labels[h + 1 :]
                if h == skip:
                    inv = sum(p > q for p, q in combinations(ids, 2))
                    missing.append((sorted(ids), side * coeff * (-1) ** inv))
                    continue

                def choices(t):
                    if t == a:
                        return [x for x, z in A if not z or u not in ids]
                    if t == b:
                        return [x for x, z in C if not z or v not in ids]
                    return [J if t == j else X[t]]

                groups = list(map(choices, ids))
                assert all(groups)
                for args in product(*groups):
                    assert sign(*args) == side * coeff, (i, ids)
        if len(proofs) == 1:
            assert not missing
        else:
            assert len(proofs) == 2 and len(missing) == 2
            assert missing[0] == (missing[1][0], -missing[1][1])
            count["paired"] += 1

    stack = [
        ((q, 0, 1), (w, 0, 1), t)
        for (q, w), t in zip(product(range(4), repeat=2), trees, strict=True)
    ]
    while stack:
        x, y, (tag, *args) = stack.pop()
        if tag in (0, 1):
            count["splits"] += 1
            assert len(args) == 2
            q, h, m = (x, y)[tag]
            for k, t in enumerate(args):
                part = q, 2 * h + k, 2 * m
                stack.append((x, part, t) if tag else (part, y, t))
            continue
        A, C = left(x), right(y)
        count[tag] += 1
        if tag == 2:
            (pf,) = args
            contact(pf, A, C)
        else:
            roots = solve(X[i], [t for t, _ in A], [t for t, _ in C])
            if tag == 3:
                assert not args and roots is None
            else:
                assert tag == 4 and roots is not None
                for w, pf in zip(roots, args, strict=True):
                    contact(pf, A, C, w)
    return used


def distances(i):
    d = {i: 0}
    q = deque([i])
    while q:
        a = q.popleft()
        for b in adj[a]:
            if b not in d:
                d[b] = d[a] + 1
                q.append(b)
    return d


# Coordinate intervals, in units of 1/D. Only the final quotient needs fractions.
def diff(x, y):
    return (x[0] - y[1], x[1] - y[0])


def times(x, y):
    v = [a * b for a in x for b in y]
    return min(v), max(v)


def inner(x, y):
    return tuple(map(sum, zip(*(times(a, b) for a, b in zip(x, y, strict=True)))))


def minus(x, y):
    return [diff(a, b) for a, b in zip(x, y, strict=True)]


def mirror(X, k, anchors):
    assert len(set(anchors)) == 3 and set(anchors) <= adj[k]

    def box(v):
        p, e = X[v]
        return [(a - e, a + e) for a in p]

    x, y, z = map(box, anchors)
    p = box(k)
    a, b = minus(y, x), minus(z, x)
    n = [diff(times(a[h], b[j]), times(a[j], b[h])) for h, j in [(1, 2), (2, 0), (0, 1)]]
    q = inner(n, n)
    assert q[0] > 0
    d = inner(minus(p, x), n)
    values = [Fraction(2 * u, v) for u, v in product(d, q)]
    bounds = minus(p, [times(c, (min(values), max(values))) for c in n])
    center = tuple((x + y) // 2 for x, y in bounds)
    wide = [max(abs(x - v), abs(y - v)) for v, (x, y) in zip(center, bounds)]
    return center, isqrt(norm(wide) // 1) + 1


def find_cut(X, k):
    # Search for a disjoint edge and triangle through the tested root.
    nearby = {
        23,
        41,
        71,
        72,
        120,
        197,
        198,
        199,
        287,
        325,
        326,
        469,
        470,
        531,
        532,
        533,
        763,
        764,
        862,
        1400,
    }
    ids = (nearby | adj[k] | {k}) & X.keys()
    edges = [(u, v) for u in sorted(ids) for v in sorted(adj[u] & ids) if u < v]
    triangles = sorted(t for t in tri if set(t) <= ids)
    for edge, face in product(edges, triangles):
        row = edge + face
        if k not in row or len(set(row)) != 5:
            continue
        s = signs([X[v] for v in row])
        if 0 not in s and len(set(s)) == 1:
            return row
    raise AssertionError(("no strict obstruction", k))


def radius_two(X, d, used):
    # Compute the maximal fixed set by four-anchor propagation.
    fixed = {i for i in X if d[i] > 2}
    order = []
    while True:
        more = []
        for i in sorted(X.keys() - fixed):
            if any(sign(*(X[v] for v in g)) for g in combinations(sorted(adj[i] & fixed), 4)):
                more.append(i)
        if not more:
            break
        fixed.update(more)
        order.append(more)
    free = X.keys() - fixed
    parents = {326, 531, 532}
    assert free == parents | {863, 864, 865, 866, 1401, 1402, 1404, 1405}
    assert used <= fixed | parents
    print("four-anchor layers", order, "free", sorted(free))
    root = {v: X[v] for v in fixed}
    # If any parent is fixed, all three parents become fixed. The fan rules this out.
    for a, b in [(326, 531), (326, 532), (531, 326), (532, 326)]:
        anchors = sorted(adj[b] & (fixed | {a}))
        assert len(anchors) == 3 and a in anchors
        print(a, "forces", b, find_cut(root | {a: X[a], b: mirror(X, b, anchors)}, b))
    for rim in sorted(free - parents):
        (k,) = adj[rim] & {531, 532}
        anchors = sorted(adj[k] & (fixed | {rim}))
        assert len(anchors) == 3 and rim in anchors
        alt = mirror(X, k, anchors)
        # If the adjacent side parent were old, the preceding argument applies.
        a, b = sorted(adj[326] & fixed)
        if k not in adj[a]:
            a, b = b, a
        assert {326, b, k} <= adj[a] and {a, b, k} <= adj[326]
        branches = solve(X[a], [X[b]], [alt])
        if rim == 866:
            assert branches is None
            print(rim, "no common point")
        else:
            assert branches is not None and len(branches) == 2
            print(rim, [find_cut(root | {rim: X[rim], k: alt, 326: p}, 326) for p in branches])


def main():
    history, Y, *_ = extend()
    before, after = history[3:5]
    d = distances(326)
    changed = {i for i in before if before[i] != after[i]}
    assert Counter(d[i] for i in changed) == {1: 2, 2: 4, 11: 5}
    assert d[764] == 11 and [d[i] for i in (862, 1400, 840)] == [3, 3, 8]
    assert shape(326) == (864, 865, 1403, 531, 532, 120, 199)
    _, owner = split(history[:4])
    support = {
        40,
        69,
        72,
        105,
        116,
        117,
        120,
        193,
        198,
        199,
        287,
        316,
        317,
        325,
        326,
        468,
        469,
        470,
        516,
        517,
        530,
        531,
        532,
        533,
        862,
        1400,
        840,
        764,
    }
    assert len(support) == 28 and support.isdisjoint(owner)
    trees = json.loads(
        gzip.decompress((pack / "lab/refit/fanlimit/circle326.json.gz").read_bytes())
    )
    assert len(trees) == 2 and B % D == 0
    for m, tree in enumerate(trees):
        X = {i: (tuple(t * D // B for t in Y[m][v]), 4) for i, v in before.items()}
        fixed = {
            i: (X[i][0], 4 + (D * (2 + m) // 20 if i == 764 else D // 100000)) for i in support
        }
        stats = Counter()
        used = cover(326, fixed, tree, stats)
        assert used <= support and {862, 1400, 840, 764} <= used
        assert stats[2] + stats[3] + stats[4] == 16 + stats["splits"]
        print(
            "AB"[m],
            "controls",
            stats,
            "used",
            len(used),
            "including all rim anchors, unused",
            sorted(support - used),
        )
        radius_two(X, d, used)


if __name__ == "__main__":
    main()
